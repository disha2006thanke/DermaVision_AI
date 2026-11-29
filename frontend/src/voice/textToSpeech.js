let currentUtterance = null;

export function isTextToSpeechSupported() {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window
  );
}

function getVoice() {
  if (!isTextToSpeechSupported()) {
    return null;
  }

  const voices =
    window.speechSynthesis.getVoices();

  return (
    voices.find(
      (voice) =>
        voice.lang === "en-IN"
    ) ||
    voices.find(
      (voice) =>
        voice.lang
          ?.toLowerCase()
          .startsWith("en")
    ) ||
    null
  );
}

export function speak(text, onEnd) {
  if (!text) {
    onEnd?.();
    return;
  }

  if (!isTextToSpeechSupported()) {
    onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();

  const utterance =
    new SpeechSynthesisUtterance(
      String(text)
    );

  currentUtterance = utterance;

  utterance.lang = "en-IN";
  utterance.rate = 0.9;
  utterance.pitch = 1;
  utterance.volume = 1;

  const voice = getVoice();

  if (voice) {
    utterance.voice = voice;
  }

  utterance.onend = () => {
    if (
      currentUtterance === utterance
    ) {
      currentUtterance = null;
    }

    onEnd?.();
  };

  utterance.onerror = () => {
    if (
      currentUtterance === utterance
    ) {
      currentUtterance = null;
    }

    onEnd?.();
  };

  window.speechSynthesis.speak(
    utterance
  );
}

export function stopSpeaking() {
  if (isTextToSpeechSupported()) {
    window.speechSynthesis.cancel();
  }

  currentUtterance = null;
}

export function speakPageDetails() {
  const content =
    document.querySelector(".content");

  if (!content) {
    speak(
      "There are no page details available."
    );
    return;
  }

  const clone =
    content.cloneNode(true);

  clone
    .querySelectorAll(
      "button,input,select,textarea,script,style"
    )
    .forEach((element) => {
      element.remove();
    });

  const text = clone.innerText
    .replace(/\s+/g, " ")
    .trim();

  if (!text) {
    speak(
      "There are no readable details on this page."
    );
    return;
  }

  speak(
    text.length > 2500
      ? text.substring(0, 2500) +
          ". The remaining details are available on screen."
      : text
  );
}