const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

let recognition = null;
let isListening = false;
let resultReceived = false;

export function isVoiceRecognitionSupported() {
  return !!SpeechRecognition;
}

export function startVoiceRecognition({
  onStart,
  onResult,
  onEnd,
  onError,
}) {
  if (!SpeechRecognition) {
    onError?.(
      "Speech recognition is not supported. Please use Google Chrome."
    );
    return;
  }

  // Prevent duplicate microphone sessions
  if (isListening || recognition) {
    console.log(
      "VOICE: recognition already active"
    );
    return;
  }

  try {
    recognition =
      new SpeechRecognition();

    resultReceived = false;

    // IMPORTANT FOR CONVERSATION
    recognition.lang = "en-IN";

    // Keep listening until we receive
    // one complete answer.
    recognition.continuous = true;

    // We only process final speech.
    recognition.interimResults = false;

    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListening = true;

      console.log(
        "VOICE MIC STARTED"
      );

      onStart?.();
    };

    recognition.onresult = (event) => {
      try {
        let finalText = "";

        for (
          let i = event.resultIndex;
          i < event.results.length;
          i++
        ) {
          if (
            event.results[i].isFinal
          ) {
            finalText +=
              event.results[i][0]
                .transcript;
          }
        }

        finalText =
          finalText.trim();

        console.log(
          "VOICE FINAL RESULT:",
          finalText
        );

        if (
          !finalText ||
          resultReceived
        ) {
          return;
        }

        resultReceived = true;

        // Stop microphone AFTER
        // complete answer is received.
        try {
          recognition?.stop();
        } catch (error) {
          console.warn(
            "VOICE STOP AFTER RESULT:",
            error
          );
        }

        onResult?.(finalText);
      } catch (error) {
        console.error(
          "VOICE RESULT ERROR:",
          error
        );
      }
    };

    recognition.onerror = (event) => {
      console.error(
        "VOICE MIC ERROR:",
        event.error
      );

      isListening = false;

      let message =
        "Microphone error.";

      if (
        event.error ===
        "not-allowed"
      ) {
        message =
          "Microphone permission is blocked. Allow microphone access in Chrome.";
      } else if (
        event.error ===
        "no-speech"
      ) {
        message =
          "I could not hear you. Please speak again.";
      } else if (
        event.error ===
        "audio-capture"
      ) {
        message =
          "No microphone was detected.";
      } else if (
        event.error ===
        "network"
      ) {
        message =
          "Speech recognition network error.";
      } else if (
        event.error ===
        "aborted"
      ) {
        // Aborted is normally caused
        // when we intentionally stop
        // after receiving an answer.
        message = "";
      } else {
        message =
          "Voice error: " +
          event.error;
      }

      if (message) {
        onError?.(message);
      }
    };

    recognition.onend = () => {
      console.log(
        "VOICE MIC ENDED"
      );

      isListening = false;

      recognition = null;

      onEnd?.();
    };

    console.log(
      "STARTING VOICE RECOGNITION..."
    );

    recognition.start();
  } catch (error) {
    console.error(
      "VOICE MIC START ERROR:",
      error
    );

    isListening = false;
    recognition = null;

    onError?.(
      error?.message ||
        "Unable to start microphone."
    );
  }
}

export function stopVoiceRecognition() {
  if (!recognition) {
    isListening = false;
    return;
  }

  console.log(
    "STOPPING VOICE RECOGNITION..."
  );

  try {
    recognition.onresult = null;
    recognition.onerror = null;
    recognition.onend = null;

    recognition.stop();
  } catch (error) {
    console.warn(
      "VOICE MIC STOP ERROR:",
      error
    );
  }

  recognition = null;
  isListening = false;
  resultReceived = false;
}