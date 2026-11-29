import React, { useEffect, useRef, useState } from "react";

import "./chatbot.css";

/* =====================================================
   API CONFIGURATION
   ===================================================== */

// .env available असेल तर तो वापरेल.
// .env load न झाल्यासही backend URL automatically वापरेल.
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:5000/api";

/* =====================================================
   AI CHATBOT
   ===================================================== */

export default function AIChatbot() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "assistant",
      text:
        "Hello! 👋 I’m Health AI, your medical skin-health assistant. You can ask me about skin symptoms, common conditions, skincare, or general health questions.",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const messagesEndRef = useRef(null);

  // Prevent multiple API requests even if user clicks very quickly.
  const requestInFlightRef = useRef(false);

  // Voice recognition refs
  const recognitionRef = useRef(null);
  const voiceTranscriptRef = useRef("");
  const voiceSendingRef = useRef(false);

  /* =====================================================
     AUTO SCROLL
     ===================================================== */

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  /* =====================================================
     SEND MESSAGE
     ===================================================== */

  const sendMessage = async (text = input) => {
    const question = String(text || "").trim();

    // Empty message
    if (!question) {
      return;
    }

    // Prevent duplicate requests
    if (requestInFlightRef.current) {
      return;
    }

    requestInFlightRef.current = true;
    setLoading(true);

    // Add user message
    const userMessage = {
      id: Date.now(),
      role: "user",
      text: question,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    try {
      console.log("SENDING CHAT REQUEST:", question);
      console.log("CHAT API URL:", `${API_BASE_URL}/chat`);

      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          message: question,
        }),
      });

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (!response.ok) {
        throw new Error(
          data?.error ||
            `Chat API failed with status ${response.status}`
        );
      }

      const answer =
        data?.answer ||
        "I received your message, but I couldn't generate a response.";

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          text: answer,
        },
      ]);
    } catch (error) {
      console.error("AI Chat Error:", error);

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          error: true,
          text:
            "I'm unable to connect to the AI service right now. Please try again later.",
        },
      ]);
    } finally {
      requestInFlightRef.current = false;
      setLoading(false);
    }
  };

  /* =====================================================
     KEYBOARD HANDLER
     ===================================================== */

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();

      if (!requestInFlightRef.current) {
        sendMessage();
      }
    }
  };

  /* =====================================================
     QUICK QUESTIONS
     ===================================================== */

  const quickQuestions = [
    "What can I do for itchy skin?",
    "What are common causes of skin rash?",
    "How can I take care of my skin?",
    "When should I see a dermatologist?",
  ];

  /* =====================================================
     VOICE INPUT
     ===================================================== */

  const startVoiceInput = () => {
    if (loading || requestInFlightRef.current) {
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        "Voice input is not supported in this browser. Please use Google Chrome."
      );
      return;
    }

    // Stop an existing recognition session
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    voiceTranscriptRef.current = "";
    voiceSendingRef.current = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let finalTranscript = "";
      let interimTranscript = "";

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {
        const transcript =
          event.results[i][0]?.transcript || "";

        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      const combinedTranscript =
        `${finalTranscript} ${interimTranscript}`.trim();

      voiceTranscriptRef.current = combinedTranscript;

      if (combinedTranscript) {
        setInput(combinedTranscript);
      }
    };

    recognition.onerror = (event) => {
      console.error("Voice recognition error:", event.error);

      setIsListening(false);

      if (event.error === "not-allowed") {
        alert(
          "Microphone permission is blocked. Please allow microphone access in your browser."
        );
      }
    };

    recognition.onend = () => {
      setIsListening(false);

      const transcript =
        voiceTranscriptRef.current.trim();

      // Send voice message only once
      if (
        transcript &&
        !voiceSendingRef.current &&
        !requestInFlightRef.current
      ) {
        voiceSendingRef.current = true;

        setTimeout(() => {
          sendMessage(transcript);

          voiceTranscriptRef.current = "";
          voiceSendingRef.current = false;
        }, 100);
      }
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch (error) {
      console.error("Unable to start voice recognition:", error);
      setIsListening(false);
    }
  };

  /* =====================================================
     STOP VOICE INPUT
     ===================================================== */

  const stopVoiceInput = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
    }

    setIsListening(false);
  };

  /* =====================================================
     UI
     ===================================================== */

  return (
    <div
      style={{
        minHeight: "calc(100vh - 40px)",
        padding: "28px",
        background:
          "linear-gradient(135deg, #f7f9fc 0%, #eef4ff 50%, #f8fbff 100%)",
        boxSizing: "border-box",
      }}
    >
      {/* =================================================
          HEADER
          ================================================= */}

      <div
        style={{
          maxWidth: "1100px",
          margin: "0 auto 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "14px",
                background:
                  "linear-gradient(135deg, #2563eb, #06b6d4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontSize: "23px",
                boxShadow:
                  "0 8px 20px rgba(37, 99, 235, 0.25)",
              }}
            >
              ✨
            </div>

            <div>
              <h1
                style={{
                  margin: 0,
                  fontSize: "25px",
                  fontWeight: 750,
                  color: "#172033",
                }}
              >
                AI Health Assistant
              </h1>

              <p
                style={{
                  margin: "4px 0 0",
                  color: "#64748b",
                  fontSize: "14px",
                }}
              >
                Smart medical guidance powered by AI
              </p>
            </div>
          </div>
        </div>

        {/* Online Status */}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "9px",
            padding: "9px 14px",
            background: "rgba(255,255,255,0.85)",
            border: "1px solid #e2e8f0",
            borderRadius: "999px",
            boxShadow: "0 4px 15px rgba(15,23,42,0.05)",
          }}
        >
          <span
            style={{
              width: "9px",
              height: "9px",
              borderRadius: "50%",
              background: "#22c55e",
              boxShadow: "0 0 0 4px rgba(34,197,94,0.12)",
            }}
          />

          <span
            style={{
              fontSize: "13px",
              fontWeight: 650,
              color: "#334155",
            }}
          >
            AI Service Ready
          </span>
        </div>
      </div>

      {/* =================================================
          MAIN CHAT CARD
          ================================================= */}

      <div
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          background: "rgba(255,255,255,0.96)",
          border: "1px solid #e5eaf1",
          borderRadius: "24px",
          overflow: "hidden",
          boxShadow:
            "0 20px 60px rgba(15,23,42,0.10)",
        }}
      >
        {/* Chat Header */}

        <div
          style={{
            padding: "18px 22px",
            borderBottom: "1px solid #edf1f5",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "11px",
            }}
          >
            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "12px",
                background: "#eff6ff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "18px",
              }}
            >
              🩺
            </div>

            <div>
              <div
                style={{
                  fontWeight: 750,
                  color: "#172033",
                  fontSize: "15px",
                }}
              >
                Health AI
              </div>

              <div
                style={{
                  color: "#94a3b8",
                  fontSize: "12px",
                  marginTop: "2px",
                }}
              >
                General medical & skin-health assistance
              </div>
            </div>
          </div>

          <div
            style={{
              color: "#64748b",
              fontSize: "12px",
              padding: "7px 11px",
              background: "#f8fafc",
              borderRadius: "9px",
            }}
          >
            Gemini AI
          </div>
        </div>

        {/* =================================================
            MESSAGES
            ================================================= */}

        <div
          style={{
            height: "480px",
            overflowY: "auto",
            padding: "24px",
            background:
              "linear-gradient(180deg, #fbfdff 0%, #f8fafc 100%)",
          }}
        >
          {messages.map((message) => {
            const isUser = message.role === "user";

            return (
              <div
                key={message.id}
                style={{
                  display: "flex",
                  justifyContent: isUser
                    ? "flex-end"
                    : "flex-start",
                  marginBottom: "18px",
                }}
              >
                <div
                  style={{
                    maxWidth: "78%",
                    display: "flex",
                    gap: "10px",
                    flexDirection: isUser
                      ? "row-reverse"
                      : "row",
                    alignItems: "flex-start",
                  }}
                >
                  {/* Avatar */}

                  <div
                    style={{
                      width: "34px",
                      height: "34px",
                      minWidth: "34px",
                      borderRadius: "11px",
                      background: isUser
                        ? "#dbeafe"
                        : "#e0f2fe",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "15px",
                    }}
                  >
                    {isUser ? "👤" : "✨"}
                  </div>

                  {/* Bubble */}

                  <div
                    style={{
                      padding: "13px 16px",
                      borderRadius: isUser
                        ? "18px 5px 18px 18px"
                        : "5px 18px 18px 18px",
                      background: isUser
                        ? "linear-gradient(135deg, #2563eb, #1d4ed8)"
                        : "white",
                      color: isUser
                        ? "white"
                        : "#334155",
                      border: isUser
                        ? "none"
                        : "1px solid #e8edf3",
                      boxShadow: isUser
                        ? "0 7px 18px rgba(37,99,235,0.18)"
                        : "0 5px 16px rgba(15,23,42,0.05)",
                      fontSize: "14px",
                      lineHeight: 1.65,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {message.text}
                  </div>
                </div>
              </div>
            );
          })}

          {/* =================================================
              TYPING INDICATOR
              ================================================= */}

          {loading && (
            <div
              style={{
                display: "flex",
                justifyContent: "flex-start",
                marginBottom: "18px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    width: "34px",
                    height: "34px",
                    borderRadius: "11px",
                    background: "#e0f2fe",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  ✨
                </div>

                <div
                  style={{
                    background: "white",
                    border: "1px solid #e8edf3",
                    borderRadius: "5px 18px 18px 18px",
                    padding: "13px 17px",
                    color: "#94a3b8",
                    fontSize: "13px",
                  }}
                >
                  AI is thinking...
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* =================================================
            QUICK QUESTIONS
            ================================================= */}

        <div
          style={{
            padding: "14px 20px 8px",
            borderTop: "1px solid #edf1f5",
            background: "white",
          }}
        >
          <div
            style={{
              fontSize: "12px",
              color: "#94a3b8",
              marginBottom: "9px",
              fontWeight: 650,
            }}
          >
            Quick questions
          </div>

          <div
            style={{
              display: "flex",
              gap: "8px",
              flexWrap: "wrap",
            }}
          >
            {quickQuestions.map((question) => (
              <button
                key={question}
                type="button"
                disabled={loading}
                onClick={() => sendMessage(question)}
                style={{
                  border: "1px solid #dbe5f0",
                  background: "#f8fafc",
                  color: "#475569",
                  borderRadius: "999px",
                  padding: "8px 12px",
                  fontSize: "12px",
                  cursor: loading
                    ? "not-allowed"
                    : "pointer",
                  opacity: loading ? 0.55 : 1,
                }}
              >
                {question}
              </button>
            ))}
          </div>
        </div>

        {/* =================================================
            INPUT AREA
            ================================================= */}

        <div
          style={{
            padding: "16px 20px 20px",
            background: "white",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: "10px",
              padding: "10px",
              border: isListening
                ? "1px solid #ef4444"
                : "1px solid #dce4ee",
              borderRadius: "18px",
              background: "#fbfdff",
              boxShadow: isListening
                ? "0 0 0 4px rgba(239,68,68,0.08)"
                : "none",
            }}
          >
            {/* Textarea */}

            <textarea
              value={input}
              onChange={(event) =>
                setInput(event.target.value)
              }
              onKeyDown={handleKeyDown}
              disabled={loading}
              placeholder={
                isListening
                  ? "Listening..."
                  : "Ask a medical or skin-health question..."
              }
              rows={2}
              style={{
                flex: 1,
                resize: "none",
                border: "none",
                outline: "none",
                background: "transparent",
                padding: "8px",
                fontSize: "14px",
                lineHeight: 1.5,
                color: "#1e293b",
                fontFamily: "inherit",
              }}
            />

            {/* Voice button */}

            <button
              type="button"
              onClick={
                isListening
                  ? stopVoiceInput
                  : startVoiceInput
              }
              disabled={loading}
              title={
                isListening
                  ? "Stop listening"
                  : "Voice input"
              }
              style={{
                width: "42px",
                height: "42px",
                border: "none",
                borderRadius: "12px",
                background: isListening
                  ? "#fee2e2"
                  : "#f1f5f9",
                color: isListening
                  ? "#dc2626"
                  : "#475569",
                cursor: loading
                  ? "not-allowed"
                  : "pointer",
                fontSize: "18px",
                opacity: loading ? 0.5 : 1,
              }}
            >
              {isListening ? "⏹" : "🎙️"}
            </button>

            {/* Send button */}

            <button
              type="button"
              onClick={() => sendMessage()}
              disabled={
                loading ||
                !input.trim() ||
                requestInFlightRef.current
              }
              title="Send message"
              style={{
                width: "42px",
                height: "42px",
                border: "none",
                borderRadius: "12px",
                background:
                  loading || !input.trim()
                    ? "#cbd5e1"
                    : "linear-gradient(135deg, #2563eb, #1d4ed8)",
                color: "white",
                cursor:
                  loading || !input.trim()
                    ? "not-allowed"
                    : "pointer",
                fontSize: "17px",
                boxShadow:
                  loading || !input.trim()
                    ? "none"
                    : "0 7px 16px rgba(37,99,235,0.22)",
              }}
            >
              ➤
            </button>
          </div>

          {/* =================================================
              DISCLAIMER
              ================================================= */}

          <div
            style={{
              marginTop: "11px",
              textAlign: "center",
              color: "#94a3b8",
              fontSize: "11px",
              lineHeight: 1.5,
            }}
          >
            ⚠️ AI responses are for general information only and
            are not a substitute for professional medical advice,
            diagnosis, or treatment.
          </div>
        </div>
      </div>
    </div>
  );
}