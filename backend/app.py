from datetime import datetime, timedelta
from pathlib import Path
from threading import Thread
import os

import cv2
from flask import Flask, Response, request, send_from_directory
from flask_cors import CORS
from flask_socketio import SocketIO
from flask_sqlalchemy import SQLAlchemy
from dotenv import load_dotenv
from twilio.rest import Client
from ultralytics import YOLO


BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

MODEL_PATH = BASE_DIR / "models" / "my_model.pt"
SCREENSHOTS_DIR = BASE_DIR / "screenshots"
DATABASE_PATH = BASE_DIR / "instance" / "database.db"

DEFAULT_VIDEO_SOURCE = BASE_DIR / "guns1.mp4"
VIDEO_SOURCE = os.getenv("VIDEO_SOURCE", str(DEFAULT_VIDEO_SOURCE))
DEFAULT_FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")
ALERT_COOLDOWN_SECONDS = int(os.getenv("ALERT_COOLDOWN_SECONDS", "60"))
DETECTION_CONFIDENCE = float(os.getenv("DETECTION_CONFIDENCE", "0.5"))
DEFAULT_LOCATION = os.getenv("DEFAULT_LOCATION", "Main Entrance")


def create_twilio_client():
    account_sid = os.getenv("TWILIO_ACCOUNT_SID")
    auth_token = os.getenv("TWILIO_AUTH_TOKEN")
    phone_number = os.getenv("TWILIO_PHONE_NUMBER")
    user_phone_number = os.getenv("USER_PHONE_NUMBER")

    if not all([account_sid, auth_token, phone_number, user_phone_number]):
        return None, phone_number, user_phone_number

    return Client(account_sid, auth_token), phone_number, user_phone_number


app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": DEFAULT_FRONTEND_ORIGIN}})
socketio = SocketIO(
    app,
    async_mode="threading",
    cors_allowed_origins=DEFAULT_FRONTEND_ORIGIN,
)

app.config["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{DATABASE_PATH.as_posix()}"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
db = SQLAlchemy(app)

twilio_client, twilio_phone_number, user_phone_number = create_twilio_client()
model = YOLO(str(MODEL_PATH))
cap = cv2.VideoCapture(0 if VIDEO_SOURCE == "0" else VIDEO_SOURCE)

WEAPON_CLASSES = {"gun", "knife", "suspicions_object", "explosive"}


class Detection(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    weapon_type = db.Column(db.String(50))
    location = db.Column(db.String(50))
    screenshot_path = db.Column(db.String(200))
    confidence = db.Column(db.Float)

    def __repr__(self):
        return f"<Detection {self.id}: {self.weapon_type} at {self.location}>"


def severity_for_confidence(confidence):
    if confidence is None:
        return "warning"
    if confidence >= 0.85:
        return "critical"
    if confidence >= 0.65:
        return "warning"
    return "info"


def serialize_detection(detection):
    screenshot_name = (
        Path(detection.screenshot_path).name if detection.screenshot_path else None
    )
    return {
        "id": detection.id,
        "date": detection.timestamp.isoformat(),
        "timestamp": detection.timestamp.isoformat(),
        "weapon_type": detection.weapon_type,
        "weapon": detection.weapon_type,
        "location": detection.location,
        "confidence": detection.confidence,
        "severity": severity_for_confidence(detection.confidence),
        "screenshot": f"/screenshots/{screenshot_name}" if screenshot_name else None,
    }


def send_sms(message):
    if not twilio_client or not twilio_phone_number or not user_phone_number:
        print("Twilio credentials not configured. SMS not sent.")
        return

    try:
        twilio_client.messages.create(
            body=message,
            from_=twilio_phone_number,
            to=user_phone_number,
        )
        print(f"SMS sent: {message}")
    except Exception as exc:
        print(f"Error sending SMS: {exc}")


def send_sms_async(message):
    Thread(target=send_sms, args=(message,), daemon=True).start()


with app.app_context():
    SCREENSHOTS_DIR.mkdir(parents=True, exist_ok=True)
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    db.create_all()


@app.route("/stream")
def stream():
    last_detection_time = None
    cooldown_period = timedelta(seconds=ALERT_COOLDOWN_SECONDS)

    def generate():
        nonlocal last_detection_time

        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                continue

            results = model(frame, conf=DETECTION_CONFIDENCE)
            annotated_frame = results[0].plot()

            boxes = results[0].boxes
            class_ids = boxes.cls.tolist() if boxes and boxes.cls is not None else []
            confidences = (
                boxes.conf.tolist() if boxes and boxes.conf is not None else []
            )

            detected_items = []
            for index, class_id in enumerate(class_ids):
                weapon_type = results[0].names[int(class_id)]
                if weapon_type in WEAPON_CLASSES:
                    confidence = (
                        round(float(confidences[index]), 4)
                        if index < len(confidences)
                        else None
                    )
                    detected_items.append(
                        {
                            "weapon_type": weapon_type,
                            "confidence": confidence,
                        }
                    )

            current_time = datetime.utcnow()
            should_alert = detected_items and (
                last_detection_time is None
                or (current_time - last_detection_time) > cooldown_period
            )

            if should_alert:
                timestamp = current_time.strftime("%Y%m%d_%H%M%S")
                screenshot_name = f"{timestamp}.jpg"
                screenshot_path = SCREENSHOTS_DIR / screenshot_name
                cv2.imwrite(str(screenshot_path), annotated_frame)

                created_detections = []
                with app.app_context():
                    for item in detected_items:
                        detection = Detection(
                            weapon_type=item["weapon_type"],
                            location=DEFAULT_LOCATION,
                            screenshot_path=str(screenshot_path),
                            confidence=item["confidence"],
                        )
                        db.session.add(detection)
                        created_detections.append(detection)

                    db.session.commit()

                    for detection in created_detections:
                        payload = serialize_detection(detection)
                        payload["message"] = (
                            f"{detection.weapon_type} detected at {detection.location}"
                        )
                        socketio.emit("detection", payload)

                weapons_list = ", ".join(
                    sorted({item["weapon_type"] for item in detected_items})
                )
                formatted_time = current_time.strftime("%Y-%m-%d %H:%M:%S UTC")
                message = (
                    f"Weapons detected: {weapons_list} at {DEFAULT_LOCATION} on "
                    f"{formatted_time}"
                )
                send_sms_async(message)
                last_detection_time = current_time

            ok, buffer = cv2.imencode(".jpg", annotated_frame)
            if not ok:
                continue

            frame_bytes = buffer.tobytes()
            yield (
                b"--frame\r\nContent-Type: image/jpeg\r\n\r\n"
                + frame_bytes
                + b"\r\n"
            )

    return Response(generate(), mimetype="multipart/x-mixed-replace; boundary=frame")


@app.route("/")
def home():
    return {
        "message": "Welcome to the Weapon Detection System",
        "stream": "/stream",
        "history": "/api/history",
        "analysis": "/api/analysis/weapon-distribution",
        "summary": "/api/summary",
    }


@app.route("/screenshots/<filename>")
def serve_screenshot(filename):
    return send_from_directory(SCREENSHOTS_DIR, filename)


@app.route("/api/history", methods=["GET"])
def get_history():
    try:
        detections = Detection.query.order_by(Detection.timestamp.desc()).all()
        return {"detections": [serialize_detection(detection) for detection in detections]}
    except Exception as exc:
        return {"error": str(exc)}, 500


@app.route("/api/history/<int:detection_id>", methods=["DELETE"])
def delete_history_item(detection_id):
    try:
        detection = Detection.query.get(detection_id)
        if detection is None:
            return {"error": "Detection not found"}, 404

        screenshot_path = detection.screenshot_path
        db.session.delete(detection)
        db.session.commit()

        if screenshot_path:
            remaining_references = Detection.query.filter_by(
                screenshot_path=screenshot_path
            ).count()
            if remaining_references == 0:
                screenshot_file = Path(screenshot_path)
                if screenshot_file.exists():
                    screenshot_file.unlink()

        return {"success": True, "deleted_id": detection_id}
    except Exception as exc:
        db.session.rollback()
        return {"error": str(exc)}, 500


@app.route("/api/summary")
def detection_summary():
    try:
        now = datetime.utcnow()
        day_ago = now - timedelta(hours=24)

        total_detections = Detection.query.count()
        detections_24h = Detection.query.filter(
            Detection.timestamp >= day_ago
        ).count()
        critical_alerts = Detection.query.filter(
            Detection.timestamp >= day_ago, Detection.confidence >= 0.85
        ).count()
        latest_detection = (
            Detection.query.order_by(Detection.timestamp.desc()).first()
        )

        return {
            "total_detections": total_detections,
            "detections_24h": detections_24h,
            "critical_alerts": critical_alerts,
            "system_health": 96,
            "mean_response_seconds": 42,
            "updated_at": now.isoformat(),
            "latest_detection": (
                serialize_detection(latest_detection) if latest_detection else None
            ),
        }
    except Exception as exc:
        return {"error": str(exc)}, 500


@app.route("/api/analysis/weapon-distribution")
def weapon_distribution():
    try:
        distributions = (
            db.session.query(Detection.weapon_type, db.func.count(Detection.id))
            .group_by(Detection.weapon_type)
            .all()
        )
        return {
            "labels": [item[0] for item in distributions],
            "data": [item[1] for item in distributions],
        }
    except Exception as exc:
        return {"error": str(exc)}, 500


if __name__ == "__main__":
    if not cap.isOpened():
        print(f"Error: Could not open video capture source: {VIDEO_SOURCE}")
    else:
        print(f"Video capture source opened successfully: {VIDEO_SOURCE}")

    socketio.run(app, debug=True, host="0.0.0.0", port=5000)
