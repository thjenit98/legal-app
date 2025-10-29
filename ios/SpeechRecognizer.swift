import Foundation
import Speech
import React

@objc(SpeechRecognizer)
class SpeechRecognizer: RCTEventEmitter {
    private let audioEngine = AVAudioEngine()
    private var request: SFSpeechAudioBufferRecognitionRequest?
    private var recognitionTask: SFSpeechRecognitionTask?
    private let recognizer = SFSpeechRecognizer(locale: Locale(identifier: "en-US"))

    override init() {
        super.init()
    }

    // MARK: - React Native Module Setup
    @objc override static func requiresMainQueueSetup() -> Bool {
        return true
    }

    @objc override func supportedEvents() -> [String]! {
        return ["onTranscription"]
    }

    // MARK: - Permissions
    @objc func requestPermissions(_ resolve: @escaping RCTPromiseResolveBlock,
                                  rejecter reject: @escaping RCTPromiseRejectBlock) {
        SFSpeechRecognizer.requestAuthorization { authStatus in
            DispatchQueue.main.async {
                if authStatus == .authorized {
                    resolve(true)
                } else {
                    reject("PERMISSION_DENIED", "Speech recognition permission denied", nil)
                }
            }
        }
    }

    // MARK: - Start Recording
    @objc func startRecording() {
        stopRecording() // reset previous session

        let node = audioEngine.inputNode
        request = SFSpeechAudioBufferRecognitionRequest()
        guard let request = request else { return }

        request.shouldReportPartialResults = true  // ⚡ realtime partial results

        let recordingFormat = node.outputFormat(forBus: 0)
        node.installTap(onBus: 0, bufferSize: 1024, format: recordingFormat) { (buffer, _) in
            request.append(buffer)
        }

        audioEngine.prepare()
        do {
            try audioEngine.start()
        } catch {
            print("AudioEngine start error: \(error)")
        }

        recognitionTask = recognizer?.recognitionTask(with: request, resultHandler: { result, error in
            if let result = result {
                let transcription = result.bestTranscription.formattedString
                self.sendEvent(withName: "onTranscription", body: ["text": transcription])
            }

            if error != nil || (result?.isFinal ?? false) {
                self.audioEngine.stop()
                node.removeTap(onBus: 0)
                self.request = nil
                self.recognitionTask = nil
            }
        })
    }

    // MARK: - Stop Recording
    @objc func stopRecording() {
        if audioEngine.isRunning {
            audioEngine.stop()
            request?.endAudio()
            audioEngine.inputNode.removeTap(onBus: 0)
        }
        recognitionTask?.cancel()
        recognitionTask = nil
    }
}
