
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, send_from_directory, request
from flask_cors import CORS

# =========================================================
# LOAD ENVIRONMENT VARIABLES
# =========================================================

load_dotenv()

# =========================================================
# IMPORT BLUEPRINTS
# =========================================================

from backend.routes.prediction import prediction_bp
from backend.routes.chat import chat_bp
from backend.routes.clinical_cases import clinical_cases_bp
from backend.routes.longitudinal_monitoring import longitudinal_bp

# =========================================================
# INITIALIZE FLASK APPLICATION
# =========================================================

app = Flask(__name__)

# =========================================================
# CONFIGURATION
# =========================================================

app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024

# =========================================================
# CORS CONFIGURATION
# =========================================================

CORS(app)

# =========================================================
# DIRECTORIES
# =========================================================

BASE_DIR = Path(__file__).resolve().parent

UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# =========================================================
# SERVE UPLOADED IMAGES
# =========================================================

@app.get("/uploads/<path:filename>")
def uploaded_file(filename):
    return send_from_directory(UPLOAD_DIR, filename)

# =========================================================
# REGISTER API BLUEPRINTS
# =========================================================

app.register_blueprint(
    prediction_bp,
    url_prefix="/api"
)

app.register_blueprint(
    chat_bp,
    url_prefix="/api"
)

app.register_blueprint(
    clinical_cases_bp,
    url_prefix="/api"
)

app.register_blueprint(
    longitudinal_bp,
    url_prefix="/api"
)

# =========================================================
# HEALTH CHECK
# =========================================================

@app.get("/api/health")
def health():
    return jsonify({
        "success": True,
        "status": "ok",
        "service": "DermaVision AI backend"
    }), 200

# =========================================================
# API 404 HANDLER
# =========================================================

@app.errorhandler(404)
def not_found(error):
    if request.path.startswith("/api/"):
        return jsonify({
            "success": False,
            "error": "API endpoint not found",
            "path": request.path
        }), 404

    return jsonify({
        "success": False,
        "error": "Resource not found"
    }), 404

# =========================================================
# FILE SIZE ERROR HANDLER
# =========================================================

@app.errorhandler(413)
def file_too_large(error):
    return jsonify({
        "success": False,
        "error": "File size exceeds the 5 MB limit."
    }), 413

# =========================================================
# GLOBAL EXCEPTION HANDLER
# =========================================================

@app.errorhandler(500)
def internal_server_error(error):
    app.logger.error(
        "Internal server error",
        exc_info=True
    )

    return jsonify({
        "success": False,
        "error": (
            "Internal server error. "
            "Check the Flask terminal for details."
        )
    }), 500

# =========================================================
# RUN FLASK SERVER
# =========================================================

if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
