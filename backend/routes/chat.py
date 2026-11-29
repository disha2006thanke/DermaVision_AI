
from flask import Blueprint, request, jsonify
from backend.services.chat_service import chat_with_gemini
import traceback

chat_bp = Blueprint("chat", __name__)


@chat_bp.route("/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True) or {}

    message = data.get("message", "")

    if not isinstance(message, str):
        return jsonify({
            "error": "Message must be a string"
        }), 400

    message = message.strip()

    if not message:
        return jsonify({
            "error": "Please enter a message."
        }), 400

    try:
        answer = chat_with_gemini(message)

        if not answer or not answer.strip():
            return jsonify({
                "error": "The AI returned an empty response."
            }), 502

        return jsonify({
            "answer": answer
        }), 200

    except Exception as e:
        print("\n========== GEMINI CHAT ERROR ==========")
        print(repr(e))
        traceback.print_exc()
        print("=======================================\n")

        return jsonify({
            "error": "AI service is temporarily unavailable."
        }), 500
