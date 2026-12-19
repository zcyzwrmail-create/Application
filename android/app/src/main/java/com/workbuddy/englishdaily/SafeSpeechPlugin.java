package com.workbuddy.englishdaily;

import android.Manifest;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.util.ArrayList;

/**
 * 安全的系统语音识别桥。
 *
 * 与 @capacitor-community/speech-recognition 的区别：
 * 1. 不使用 ACTION_RECOGNIZE_SPEECH 的 startActivityForResult（popup 模式）。国内 ROM 大多
 *    没有 Google 语音搜索 Activity，该调用会抛 ActivityNotFoundException 且插件未捕获，导致整包闪退。
 * 2. 所有原生调用都在主线程 Runnable 内以 try/catch 包裹，任何异常都转成一次 resolve，
 *    绝不把异常抛回 Bridge 的主线程消息循环。
 * 3. 带 12 秒超时和一次性 finish 保护，避免 PluginCall 悬挂或重复 resolve。
 */
@CapacitorPlugin(
    name = "SafeSpeech",
    permissions = { @Permission(strings = { Manifest.permission.RECORD_AUDIO }, alias = SafeSpeechPlugin.MIC) }
)
public class SafeSpeechPlugin extends Plugin {

    static final String MIC = "mic";

    private final Handler main = new Handler(Looper.getMainLooper());
    private SpeechRecognizer recognizer;
    private Runnable timeoutTask;
    private PluginCall pendingCall;
    private boolean finished = true;

    /** 查询能力，不申请权限，不启动任何识别服务。 */
    @PluginMethod
    public void check(PluginCall call) {
        boolean available = false;
        boolean granted = false;
        try {
            available = SpeechRecognizer.isRecognitionAvailable(getContext());
        } catch (Throwable t) {
            // 个别 ROM 会在这里抛 SecurityException / IllegalStateException
        }
        try {
            granted = getPermissionState(MIC) == PermissionState.GRANTED;
        } catch (Throwable t) {
            // 忽略
        }
        call.resolve(new JSObject().put("available", available).put("granted", granted));
    }

    /** 单独申请录音权限，结果通过 @PermissionCallback 返回。 */
    @PluginMethod
    public void request(PluginCall call) {
        boolean granted;
        try {
            granted = getPermissionState(MIC) == PermissionState.GRANTED;
        } catch (Throwable t) {
            granted = false;
        }
        if (granted) {
            call.resolve(new JSObject().put("granted", true));
            return;
        }
        try {
            requestPermissionForAlias(MIC, call, "permissionResult");
        } catch (Throwable t) {
            call.resolve(new JSObject().put("granted", false));
        }
    }

    @PermissionCallback
    private void permissionResult(PluginCall call) {
        boolean granted = false;
        try {
            granted = getPermissionState(MIC) == PermissionState.GRANTED;
        } catch (Throwable t) {
            // 忽略
        }
        call.resolve(new JSObject().put("granted", granted));
    }

    /**
     * 开始听写。无论成功、失败、超时、无服务都不会抛异常或 reject，
     * 统一返回 { reason, matches } 让前端决定提示或降级。
     */
    @PluginMethod
    public void listen(PluginCall call) {
        // 上一次听写尚未结束，直接回一个明确结果，不叠加新的 recognizer
        if (!finished) {
            call.resolve(new JSObject().put("reason", "BUSY").put("matches", new JSArray()));
            return;
        }
        call.setKeepAlive(true);
        // 先复位状态，保证 NO_SERVICE / NO_PERMISSION 等早退分支也能正常 finish
        finished = false;
        pendingCall = call;

        boolean available = false;
        try {
            available = SpeechRecognizer.isRecognitionAvailable(getContext());
        } catch (Throwable t) {
            // 忽略
        }
        if (!available) {
            finish(call, "NO_SERVICE", null);
            return;
        }

        boolean granted;
        try {
            granted = getPermissionState(MIC) == PermissionState.GRANTED;
        } catch (Throwable t) {
            granted = false;
        }
        if (!granted) {
            finish(call, "NO_PERMISSION", null);
            return;
        }

        final String language = call.getString("language", "en-US");
        final Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, language);
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3);
        intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, false);
        try {
            intent.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getActivity().getPackageName());
        } catch (Throwable t) {
            // 忽略
        }

        timeoutTask = () -> finish(call, "TIMEOUT", null);
        main.postDelayed(timeoutTask, 12000);

        main.post(() -> {
            try {
                releaseRecognizer();
                recognizer = SpeechRecognizer.createSpeechRecognizer(getContext());
                recognizer.setRecognitionListener(new RecognitionListener() {
                    @Override public void onReadyForSpeech(Bundle params) {}
                    @Override public void onBeginningOfSpeech() {}
                    @Override public void onRmsChanged(float rmsdB) {}
                    @Override public void onBufferReceived(byte[] buffer) {}
                    @Override public void onEndOfSpeech() {}
                    @Override public void onPartialResults(Bundle partialResults) {}
                    @Override public void onEvent(int eventType, Bundle params) {}

                    @Override
                    public void onError(int error) {
                        // 不调用 stopListening()：在部分 ROM 上 recognizer 已被销毁，
                        // stopListening 会抛 NPE 并再次冲击主线程。
                        finish(call, "ERR_" + error, null);
                    }

                    @Override
                    public void onResults(Bundle results) {
                        ArrayList<String> matches = null;
                        try {
                            if (results != null) {
                                matches = results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                            }
                        } catch (Throwable t) {
                            // 忽略
                        }
                        finish(call, "OK", matches);
                    }
                });
                recognizer.startListening(intent);
            } catch (Throwable t) {
                finish(call, "START_ERROR_" + t.getClass().getSimpleName(), null);
            }
        });
    }

    /** 主动结束当前听写（页面离开时用）。 */
    @PluginMethod
    public void stop(PluginCall call) {
        if (!finished) {
            finish(null, "STOPPED", null);
        }
        call.resolve();
    }

    /** 只 resolve 一次，且全部切到主线程执行；重复调用直接忽略。 */
    private void finish(PluginCall call, final String reason, final ArrayList<String> matches) {
        main.post(() -> {
            if (finished) {
                return;
            }
            finished = true;
            if (timeoutTask != null) {
                main.removeCallbacks(timeoutTask);
                timeoutTask = null;
            }
            releaseRecognizer();

            PluginCall target = call != null ? call : pendingCall;
            pendingCall = null;
            if (target == null) {
                return;
            }

            JSObject result = new JSObject();
            result.put("reason", reason);
            try {
                result.put("matches", matches == null ? new JSArray() : new JSArray(matches));
            } catch (Throwable t) {
                result.put("matches", new JSArray());
            }
            try {
                target.setKeepAlive(false);
                target.resolve(result);
            } catch (Throwable t) {
                // 调用已失效（页面已退出），忽略即可，绝不影响进程
            }
        });
    }

    private void releaseRecognizer() {
        if (recognizer != null) {
            SpeechRecognizer r = recognizer;
            recognizer = null;
            try { r.cancel(); } catch (Throwable t) { /* 忽略 */ }
            try { r.destroy(); } catch (Throwable t) { /* 忽略 */ }
        }
    }

    @Override
    protected void handleOnDestroy() {
        if (!finished) {
            finished = true;
            if (timeoutTask != null) {
                main.removeCallbacks(timeoutTask);
                timeoutTask = null;
            }
        }
        releaseRecognizer();
    }
}
