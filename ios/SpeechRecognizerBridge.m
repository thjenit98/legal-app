// SpeechRecognizerBridge.m
#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>

// Expose the Swift module to React Native
@interface RCT_EXTERN_MODULE(SpeechRecognizer, RCTEventEmitter)

// Methods exposed to JS
RCT_EXTERN_METHOD(requestPermissions:(RCTPromiseResolveBlock)resolve rejecter:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(startRecording)
RCT_EXTERN_METHOD(stopRecording)

@end
