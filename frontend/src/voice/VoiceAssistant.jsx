// src/voice/VoiceAssistant.jsx

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  startVoiceRecognition,
  stopVoiceRecognition,
} from "./voiceRecognition";

import { speak } from "./textToSpeech";

import {
  parseVoiceCommand,
} from "./voiceCommand";

import {
  NEW_PREDICTION_FLOW,
  findFirstEmptyVoiceField,
  fillVoiceField,
} from "./voiceFormFlow";

/* =========================================================
   HELPERS
========================================================= */

function cleanText(value) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim();
}

/* =========================================================
   COMPONENT
========================================================= */

export default function VoiceAssistant({
  go,
  page,
}) {
  const [listening, setListening] =
    useState(false);

  const [isOpen, setIsOpen] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [transcript, setTranscript] =
    useState("");

  const [error, setError] =
    useState("");

  const [conversationMode, setConversationMode] =
    useState(false);

  /*
   IMPORTANT REFS
  */

  const conversationModeRef =
    useRef(false);

  const currentFieldRef =
    useRef(null);

  const processingAnswerRef =
    useRef(false);

  const mountedRef =
    useRef(true);

  const pageRef =
    useRef(page);

  /*
   This tells us that the user opened
   New Prediction through a voice command.
  */

  const autoStartNewPredictionRef =
    useRef(false);

  /* =======================================================
     PAGE REF
  ======================================================= */

  useEffect(() => {
    pageRef.current = page;
  }, [page]);

  /* =======================================================
     COMPONENT CLEANUP
  ======================================================= */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      conversationModeRef.current =
        false;

      processingAnswerRef.current =
        false;

      currentFieldRef.current =
        null;

      stopVoiceRecognition();

      window.speechSynthesis?.cancel();
    };
  }, []);

  /* =======================================================
     STOP EVERYTHING
  ======================================================= */

  const stopEverything =
    useCallback(() => {
      conversationModeRef.current =
        false;

      processingAnswerRef.current =
        false;

      currentFieldRef.current =
        null;

      setConversationMode(false);
      setListening(false);

      stopVoiceRecognition();

      window.speechSynthesis?.cancel();
    }, []);

  /* =======================================================
     GET ACTUAL PAGE INFORMATION
  ======================================================= */

  const getCurrentPageInformation =
    useCallback(() => {
      /*
       Prefer the application's main content.
      */

      const content =
        document.querySelector(
          ".content"
        );

      const source =
        content ||
        document.body;

      const clone =
        source.cloneNode(true);

      /*
       Remove controls and technical
       elements. We only want information
       visible to the user.
      */

      clone
        .querySelectorAll(
          "script, style, input, select, textarea, button, svg"
        )
        .forEach(
          (element) =>
            element.remove()
        );

      return cleanText(
        clone.innerText || ""
      );
    }, []);

  /* =======================================================
     READ PAGE INFORMATION
  ======================================================= */

  const readPageInformation =
    useCallback(() => {
      const information =
        getCurrentPageInformation();

      if (!information) {
        setMessage(
          "There is no page information available to read."
        );

        speak(
          "There is no page information available to read."
        );

        return;
      }

      setError("");
      setMessage(
        "Reading page information..."
      );

      /*
       Read the actual page content.
       No fake/hardcoded page values.
      */

      const sentences =
        information.match(
          /[^.!?]+[.!?]+/g
        ) || [information];

      let index = 0;

      const readNext =
        () => {
          if (
            !mountedRef.current
          ) {
            return;
          }

          if (
            index >=
            sentences.length
          ) {
            setMessage(
              "Page information completed."
            );

            return;
          }

          const sentence =
            cleanText(
              sentences[index]
            );

          index++;

          if (!sentence) {
            readNext();
            return;
          }

          speak(
            sentence,
            readNext
          );
        };

      readNext();
    }, [
      getCurrentPageInformation,
    ]);

  /* =======================================================
     START MICROPHONE
  ======================================================= */

  const startListening =
    useCallback(() => {
      if (
        !mountedRef.current
      ) {
        return;
      }

      if (
        conversationModeRef.current ===
        false
      ) {
        return;
      }

      setError("");
      setListening(true);

      startVoiceRecognition({
        onStart: () => {
          if (
            !mountedRef.current
          ) {
            return;
          }

          setListening(true);

          setMessage(
            "Listening..."
          );
        },

        onResult: (result) => {
          if (
            !mountedRef.current
          ) {
            return;
          }

          setListening(false);

          const text =
            cleanText(result);

          if (!text) {
            return;
          }

          setTranscript(text);

          /*
           Process immediately.
          */

          handleVoiceResult(text);
        },

        onEnd: () => {
          if (
            !mountedRef.current
          ) {
            return;
          }

          setListening(false);
        },

        onError: (err) => {
          if (
            !mountedRef.current
          ) {
            return;
          }

          setListening(false);

          const messageText =
            typeof err === "string"
              ? err
              : err?.message ||
                "Voice recognition could not start.";

          setError(
            messageText
          );
        },
      });
    }, []);

  /* =======================================================
     SPEAK QUESTION THEN START MIC
  ======================================================= */

  const speakQuestionAndListen =
    useCallback(
      (question) => {
        if (
          !mountedRef.current
        ) {
          return;
        }

        if (
          !conversationModeRef.current
        ) {
          return;
        }

        setMessage(question);
        setError("");

        /*
         Stop any previous recognition.
        */

        stopVoiceRecognition();

        /*
         Speak question.
        When speech ends, automatically
         start microphone.
        */

        speak(
          question,
          () => {
            if (
              !mountedRef.current
            ) {
              return;
            }

            if (
              !conversationModeRef.current
            ) {
              return;
            }

            /*
             Very small delay only to ensure
             speech synthesis has completely
             released audio.
            */

            window.setTimeout(
              () => {
                if (
                  !mountedRef.current
                ) {
                  return;
                }

                if (
                  !conversationModeRef.current
                ) {
                  return;
                }

                startListening();
              },
              80
            );
          }
        );
      },
      [startListening]
    );

  /* =======================================================
     ASK FIRST CURRENT EMPTY FIELD
     
     IMPORTANT:
     EVERY TIME WE CALL THIS,
     WE SCAN THE ACTUAL FORM AGAIN.
     
     Therefore:
     - filled fields skipped
     - stopped conversation resumes correctly
     - manually filled fields skipped
  ======================================================= */

  const askNextEmptyField =
    useCallback(() => {
      if (
        !conversationModeRef.current
      ) {
        return;
      }

      /*
       Scan CURRENT DOM values.
      */

      const result =
        findFirstEmptyVoiceField();

      /* ---------------------------------------------------
         ALL PATIENT FIELDS COMPLETE
      --------------------------------------------------- */

      if (!result) {
        currentFieldRef.current =
          null;

        const text =
          "All patient information is complete. Please upload the skin image.";

        setMessage(text);

        speak(text);

        return;
      }

      /* ---------------------------------------------------
         EMPTY FIELD FOUND
      --------------------------------------------------- */

      currentFieldRef.current =
        result.field;

      const question =
        result.field.question;

      /*
       ONLY ASK THE EMPTY FIELD.
       No filled-field announcement.
      */

      speakQuestionAndListen(
        question
      );
    }, [
      speakQuestionAndListen,
    ]);

  /* =======================================================
     START NEW PREDICTION CONVERSATION
     
     Can be called:
     1. after voice navigation
     2. after user clicks Speak/Start
  ======================================================= */

  const startNewPredictionConversation =
    useCallback(() => {
      stopVoiceRecognition();

      window.speechSynthesis?.cancel();

      processingAnswerRef.current =
        false;

      conversationModeRef.current =
        true;

      setConversationMode(true);
      setListening(false);
      setTranscript("");
      setError("");

      /*
       IMPORTANT:
       We DO NOT reset fields.
       We DO NOT reset index.
       We DO NOT clear values.
       
       We scan actual DOM.
      */

      window.setTimeout(
        () => {
          if (
            !mountedRef.current
          ) {
            return;
          }

          if (
            !conversationModeRef.current
          ) {
            return;
          }

          askNextEmptyField();
        },
        50
      );
    }, [
      askNextEmptyField,
    ]);

  /* =======================================================
     HANDLE ANSWER TO CURRENT FIELD
  ======================================================= */

  const handleNewPredictionAnswer =
    useCallback(
      (answer) => {
        if (
          !conversationModeRef.current
        ) {
          return;
        }

        if (
          processingAnswerRef.current
        ) {
          return;
        }

        const field =
          currentFieldRef.current;

        /*
         If there is no stored field,
         rescan actual DOM.
        */

        if (!field) {
          askNextEmptyField();
          return;
        }

        processingAnswerRef.current =
          true;

        /*
         Fill ACTUAL field.
        */

        const result =
          fillVoiceField(
            field.key,
            answer
          );

        /* -------------------------------------------------
           INVALID ANSWER
        ------------------------------------------------- */

        if (
          !result ||
          !result.success
        ) {
          processingAnswerRef.current =
            false;

          /*
           Ask SAME field again.
          */

          speakQuestionAndListen(
            result?.message ||
              field.question
          );

          return;
        }

        /* -------------------------------------------------
           VALID ANSWER
        ------------------------------------------------- */

        processingAnswerRef.current =
          false;

        /*
         IMPORTANT:
         Do NOT say:
         "Disha has been entered."

         Directly scan form again and
         ask next EMPTY field.
        */

        window.setTimeout(
          () => {
            if (
              !mountedRef.current
            ) {
              return;
            }

            if (
              !conversationModeRef.current
            ) {
              return;
            }

            askNextEmptyField();
          },
          50
        );
      },
      [
        askNextEmptyField,
        speakQuestionAndListen,
      ]
    );

  /* =======================================================
     OPEN ACTUAL FILE PICKER
  ======================================================= */

  const openImagePicker =
    useCallback(() => {
      const input =
        document.querySelector(
          'input[type="file"]'
        );

      if (!input) {
        const text =
          "The image upload control is not available.";

        setMessage(text);
        speak(text);

        return;
      }

      /*
       File picker is a browser-controlled
       UI. User selects the real image.
      */

      try {
        input.click();
      } catch (error) {
        console.error(
          "FILE PICKER ERROR:",
          error
        );

        speak(
          "I could not open the image picker."
        );
      }
    }, []);

  /* =======================================================
     FILE CHANGE
  ======================================================= */

  useEffect(() => {
    if (
      page !== "New Prediction"
    ) {
      return;
    }

    const input =
      document.querySelector(
        'input[type="file"]'
      );

    if (!input) {
      return;
    }

    const handleFileChange =
      () => {
        if (
          !input.files ||
          !input.files.length
        ) {
          return;
        }

        const file =
          input.files[0];

        const text =
          `Image ${file.name} has been selected. Say analyze image when you are ready.`;

        setMessage(text);

        /*
         Only speak confirmation if
         conversation is active.
        */

        if (
          conversationModeRef.current
        ) {
          speak(text);
        }
      };

    input.addEventListener(
      "change",
      handleFileChange
    );

    return () => {
      input.removeEventListener(
        "change",
        handleFileChange
      );
    };
  }, [page]);

  /* =======================================================
     CLICK ACTUAL BUTTON
  ======================================================= */

  const clickButton =
    useCallback(
      (keywords) => {
        const buttons =
          Array.from(
            document.querySelectorAll(
              "button"
            )
          );

        const found =
          buttons.find(
            (button) => {
              const text =
                cleanText(
                  button.innerText ||
                    button.textContent ||
                    ""
                ).toLowerCase();

              return keywords.some(
                (keyword) =>
                  text.includes(
                    keyword.toLowerCase()
                  )
              );
            }
          );

        if (!found) {
          return false;
        }

        found.click();

        return true;
      },
      []
    );

  /* =======================================================
     VOICE NAVIGATION
     
     Special handling for New Prediction:
     navigation → page changes → conversation starts.
  ======================================================= */

  const navigateToPage =
    useCallback(
      (targetPage) => {
        /*
         If target is New Prediction,
         mark that it came from voice.
        */

        if (
          targetPage ===
          "New Prediction"
        ) {
          autoStartNewPredictionRef.current =
            true;

          /*
           Don't stop after setting the
           flag. Page effect will use it.
          */

          conversationModeRef.current =
            false;

          processingAnswerRef.current =
            false;

          currentFieldRef.current =
            null;

          stopVoiceRecognition();

          window.speechSynthesis?.cancel();

          setConversationMode(false);
          setListening(false);
          setTranscript("");

          go(targetPage);

          return;
        }

        /*
         Normal page navigation.
        */

        autoStartNewPredictionRef.current =
          false;

        stopEverything();

        go(targetPage);
      },
      [
        go,
        stopEverything,
      ]
    );

  /* =======================================================
     PROCESS VOICE COMMAND
  ======================================================= */

  const processCommand =
    useCallback(
      (text) => {
        const command =
          cleanText(text)
            .toLowerCase();

        if (!command) {
          return;
        }

        /* -------------------------------------------------
           STOP
        ------------------------------------------------- */

        if (
          command === "stop" ||
          command.includes(
            "stop listening"
          ) ||
          command.includes(
            "stop voice"
          ) ||
          command.includes(
            "stop conversation"
          )
        ) {
          stopEverything();

          setMessage(
            "Voice assistant stopped."
          );

          return;
        }

        /* -------------------------------------------------
           ACTIVE NEW PREDICTION
           
           Any normal sentence is treated
           as the answer to current field.
        ------------------------------------------------- */

        if (
          pageRef.current ===
            "New Prediction" &&
          conversationModeRef.current
        ) {
          /* Upload image */

          if (
            command.includes(
              "upload image"
            ) ||
            command === "upload" ||
            command.includes(
              "select image"
            ) ||
            command.includes(
              "choose image"
            )
          ) {
            openImagePicker();
            return;
          }

          /* Analyze */

          if (
            command.includes(
              "analyze image"
            ) ||
            command === "analyze" ||
            command.includes(
              "analyse image"
            ) ||
            command === "analyse"
          ) {
            const clicked =
              clickButton([
                "analyze image",
                "analyse image",
                "analyze",
                "analyse",
              ]);

            if (clicked) {
              conversationModeRef.current =
                false;

              setConversationMode(
                false
              );

              stopVoiceRecognition();

              speak(
                "Starting image analysis."
              );
            } else {
              speak(
                "The Analyze Image button is not available."
              );
            }

            return;
          }

          /*
           Otherwise this is answer to
           current empty field.
          */

          handleNewPredictionAnswer(
            text
          );

          return;
        }

        /* -------------------------------------------------
           HELP
        ------------------------------------------------- */

        if (
          command === "help" ||
          command.includes(
            "what can you do"
          )
        ) {
          speak(
            "You can open application pages, read the current page information, complete a new prediction using voice, upload an image, analyze an image, submit a doctor review, finalize a clinical review, go back, or stop voice assistance."
          );

          return;
        }

        /* -------------------------------------------------
           READ
        ------------------------------------------------- */

        if (
          command === "read" ||
          command ===
            "read page" ||
          command.includes(
            "read this page"
          ) ||
          command.includes(
            "read page information"
          )
        ) {
          readPageInformation();
          return;
        }

        /* -------------------------------------------------
           UPLOAD
        ------------------------------------------------- */

        if (
          command.includes(
            "upload image"
          ) ||
          command === "upload"
        ) {
          openImagePicker();
          return;
        }

        /* -------------------------------------------------
           ANALYZE
        ------------------------------------------------- */

        if (
          command.includes(
            "analyze image"
          ) ||
          command === "analyze" ||
          command.includes(
            "analyse image"
          ) ||
          command === "analyse"
        ) {
          const clicked =
            clickButton([
              "analyze image",
              "analyse image",
              "analyze",
              "analyse",
            ]);

          if (clicked) {
            speak(
              "Starting image analysis."
            );
          } else {
            speak(
              "The Analyze Image button is not available."
            );
          }

          return;
        }

        /* -------------------------------------------------
           DOCTOR REVIEW
        ------------------------------------------------- */

        if (
          command.includes(
            "submit doctor review"
          ) ||
          command.includes(
            "submit review"
          )
        ) {
          const clicked =
            clickButton([
              "submit doctor review",
              "submit review",
            ]);

          if (clicked) {
            speak(
              "Doctor review submitted."
            );
          } else {
            speak(
              "The Submit Doctor Review button is not available."
            );
          }

          return;
        }

        /* -------------------------------------------------
           FINAL REVIEW
        ------------------------------------------------- */

        if (
          command.includes(
            "finalize review"
          ) ||
          command.includes(
            "final clinical review"
          )
        ) {
          const clicked =
            clickButton([
              "finalize review",
              "finalize",
            ]);

          if (clicked) {
            speak(
              "Final clinical review finalized."
            );
          } else {
            speak(
              "The Finalize Review button is not available."
            );
          }

          return;
        }

        /* -------------------------------------------------
           BACK
        ------------------------------------------------- */

        if (
          command === "back" ||
          command === "go back"
        ) {
          window.history.back();
          return;
        }

        /* -------------------------------------------------
           LOGOUT
        ------------------------------------------------- */

        if (
          command.includes("logout")
        ) {
          clickButton(["logout"]);
          return;
        }

        /* -------------------------------------------------
           NAVIGATION
        ------------------------------------------------- */

        const parsed =
          parseVoiceCommand(text);

        if (
          parsed?.type ===
            "navigation" &&
          parsed.page
        ) {
          navigateToPage(
            parsed.page
          );

          return;
        }

        if (
          parsed?.page
        ) {
          navigateToPage(
            parsed.page
          );

          return;
        }

        /* -------------------------------------------------
           UNKNOWN
        ------------------------------------------------- */

        speak(
          `I did not understand "${text}". Please try again.`
        );
      },
      [
        clickButton,
        handleNewPredictionAnswer,
        navigateToPage,
        openImagePicker,
        readPageInformation,
        stopEverything,
      ]
    );

  /* =======================================================
     VOICE RESULT
  ======================================================= */

  const handleVoiceResult =
    useCallback(
      (text) => {
        if (
          !mountedRef.current
        ) {
          return;
        }

        processCommand(text);
      },
      [processCommand]
    );

  /* =======================================================
     MAIN PAGE CHANGE EFFECT
     
     IMPORTANT:
     Only New Prediction opened through
     voice navigation automatically starts
     conversation.
     
     Other pages remain silent.
  ======================================================= */

  useEffect(() => {
    pageRef.current = page;

    stopVoiceRecognition();

    window.speechSynthesis?.cancel();

    setListening(false);
    setTranscript("");
    setError("");

    /*
     If user used:
     "Open New Prediction"
     
     then start conversation.
    */

    if (
      page === "New Prediction" &&
      autoStartNewPredictionRef.current
    ) {
      autoStartNewPredictionRef.current =
        false;

      window.setTimeout(
        () => {
          if (
            !mountedRef.current
          ) {
            return;
          }

          startNewPredictionConversation();
        },
        100
      );

      return;
    }

    /*
     IMPORTANT:
     Normal page open = SILENT.
    */

    conversationModeRef.current =
      false;

    processingAnswerRef.current =
      false;

    currentFieldRef.current =
      null;

    setConversationMode(false);
    setMessage("");
  }, [
    page,
    startNewPredictionConversation,
  ]);

  /* =======================================================
     MANUAL START FOR NEW PREDICTION
     
     If user is already on New Prediction
     and wants to start/resume conversation,
     clicking the main voice button does it.
  ======================================================= */

  const handleVoiceButton =
    () => {
      if (
        page === "New Prediction"
      ) {
        startNewPredictionConversation();
        return;
      }

      /*
       On other pages, the button can
       activate normal voice command.
      */

      conversationModeRef.current =
        true;

      setConversationMode(true);
      setError("");

      speak(
        "I am listening.",
        () => {
          if (
            mountedRef.current
          ) {
            startListening();
          }
        }
      );
    };

  /* =======================================================
     STOP BUTTON
  ======================================================= */

  const handleStop =
    () => {
      stopEverything();

      setMessage(
        "Voice assistant stopped."
      );
    };

  /* =======================================================
     UI
  ======================================================= */

  return (
    <div className="voice-assistant-wrapper">

      {/* =====================================================
          VOICE ASSISTANT PANEL
          Hidden when minimized
      ====================================================== */}

      {isOpen && (
        <div className="voice-assistant-panel">

          {/* HEADER */}

          <div className="voice-assistant-header">
            <div>
              <strong>
                Voice Assistant
              </strong>

              <div className="voice-assistant-subtitle">
                {conversationMode
                  ? "Conversational Mode"
                  : "Ready"}
              </div>
            </div>
          </div>


          {/* BODY */}

          <div className="voice-assistant-body">

            {/* STATUS MESSAGE */}

            {message && (
              <div className="voice-message">
                {message}
              </div>
            )}


            {/* USER TRANSCRIPT */}

            {transcript && (
              <div className="voice-transcript">
                <strong>
                  You:
                </strong>{" "}
                {transcript}
              </div>
            )}


            {/* ERROR */}

            {error && (
              <div className="voice-error">
                {error}
              </div>
            )}


            {/* ACTIONS */}

            <div className="voice-assistant-actions">

              {/* MAIN VOICE BUTTON */}

              <button
                type="button"
                className="voice-speak-button"
                onClick={handleVoiceButton}
              >
                🎙️{" "}
                {page === "New Prediction"
                  ? "Start / Resume Voice"
                  : "Voice Assistant"}
              </button>


              {/* READ PAGE */}

              <button
                type="button"
                className="voice-read-button"
                onClick={readPageInformation}
              >
                🔊 Read Page Information
              </button>


              {/* STOP */}

              <button
                type="button"
                className="voice-stop-button"
                onClick={handleStop}
              >
                ⏹ Stop
              </button>

            </div>


            {/* LIVE STATUS */}

            <div className="voice-status">

              {listening ? (
                <>
                  🎤 Listening...
                </>
              ) : conversationMode ? (
                <>
                  💬 Voice conversation active
                </>
              ) : (
                <>
                  Ready
                </>
              )}

            </div>

          </div>
        </div>
      )}


      {/* =====================================================
          BOTTOM VOICE BUTTON
          Click = Open / Minimize
      ====================================================== */}

      <button
        type="button"
        className="voice-toggle-button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={
          isOpen
            ? "Minimize Voice Assistant"
            : "Open Voice Assistant"
        }
        title={
          isOpen
            ? "Minimize Voice Assistant"
            : "Open Voice Assistant"
        }
      >
        🎙️ Voice Assistant
      </button>

    </div>
  );
}
