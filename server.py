from flask import Flask, jsonify, request, send_from_directory, abort
from flask_cors import CORS
import json
import os

app = Flask(__name__)
CORS(app)

# Get correct path to centers.json
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
file_path = os.path.join(BASE_DIR, "centers.json")

# Load data safely (utf-8 so names like "Murang’a" are read correctly)
try:
    with open(file_path, "r", encoding="utf-8") as f:
        centers = json.load(f)
except Exception as e:
    print("Error loading centers.json:", e)
    centers = []

@app.route("/api/centers", methods=["GET"])
def get_centers():
    location = request.args.get("location", "").strip()

    # No location given: return every center
    if not location:
        return jsonify(centers)

    location = location.lower()

    filtered = [
        c for c in centers
        if location in c.get("location", "").lower()
        or location in c.get("county", "").lower()
    ]

    return jsonify(filtered)

@app.route("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")

@app.route("/<path:filename>")
def frontend_files(filename):
    if filename in ("style.css", "script.js", "centers.json"):
        return send_from_directory(BASE_DIR, filename)
    abort(404)

if __name__ == "__main__":
    # Local development only. In production run: gunicorn --bind 127.0.0.1:5000 wsgi:app
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
