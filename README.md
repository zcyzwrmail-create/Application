# 每日英语对话（English Daily）

一款面向英语初学者的 Android / PWA 学习应用。每天从 75 组分类日常对话中优先抽取**没看过**的内容，支持中英逐句朗读跟读、自动连读、本机历史记录，完全离线、无账号、无广告。

当前版本：**v3.1**（versionCode 10）

## 功能特性

- **75 组 / 375 句语料**，分 12 个类别（日常寒暄、居家、餐饮、工作、学习、出行、购物、健康、社交、情绪、天气、科技），顶部可切换分类，每个分类显示已读进度。
- **换组只给新内容**：优先抽取未看过的对话，看过的按最久未看排到最后，全部看完再循环。
- **中英朗读顺序**四档可切（英→中、中→英、仅英、仅中），英语与汉语语速可分开调节，字体大小可调。
- **自动连读**：播完一组自动进入下一组继续朗读；跟读切句自动先听一遍。
- **自动换组**：可设播完自动换 / 每 30 秒 / 每 60 秒。
- **一屏自适应**：整组对话尽量放进一屏，空间紧张时自动压缩顶部与气泡间距；手机与平板等比放大，横竖屏一致。
- **跟读练习**：麦克风识别并词级比对打分；设备无系统语音服务时自动降级为自评，不会闪退。
- **对话历史**：每天看过的对话自动存本机，保留最近 30 天，可回看并整组朗读。
- **完全离线**：无联网权限，不上传任何数据。

## 目录结构

```
www/            Web 应用源码（HTML / CSS / JS / 语料 data.js）
android/        Capacitor Android 工程
release/        发布页、隐私政策、最新安装包（v3.1）
capacitor.config.json
```

## 本地构建

需要 Node.js、JDK 17、Android SDK（可通过 Android Studio 安装）。

```bash
npm install
npm run cap:add          # 首次添加 android 平台（已存在可跳过）
npx cap copy android     # 把 www/ 同步到 Android 工程
cd android
./gradlew :app:assembleRelease :app:assembleDebug --max-workers=2
```

产物：
- `android/app/build/outputs/apk/release/app-release.apk`（正式签名）
- `android/app/build/outputs/apk/debug/app-debug.apk`

> 注意：修改 `www/` 后必须先 `npx cap copy android` 再构建，否则 APK 里仍是旧代码。
> 正式签名密钥放在 `release-signing/`，已加入 `.gitignore`，请离线妥善备份，切勿提交。

## 技术栈

Capacitor 6 · Android WebView · 原生 TTS / 语音识别插件 · Service Worker · localStorage

## 许可

语料与代码仅供个人学习使用。
