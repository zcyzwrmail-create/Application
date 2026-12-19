package com.workbuddy.englishdaily;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SafeSpeechPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
