from flask import Flask, render_template, redirect, url_for, send_file, jsonify, session
from flask import request
import markdown
from werkzeug.utils import secure_filename
import datetime
import os
import secrets
import hmac
import hashlib

from india import LOCATION_MAP, MARKET_DATA

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "kisan-setu-dev-secret-change-in-prod")

today_time = datetime.datetime.now()


# ---------------------------------------------------------------------------
# AUTH
# ---------------------------------------------------------------------------

@app.route('/')
def home():
    return render_template("Landing.html")


@app.route("/signup", methods=["POST"])
def signup_api():
    from user import signup

    data = request.json
    try:
        signup(
            data["name"],
            data["phone_no"],
            data.get("email"),
            data["password"]
        )
        return jsonify({"success": True, "message": "Account created! Please log in."})

    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 400


@app.route("/login", methods=["POST"])
def login_api():
    from user import login

    data = request.json
    try:
        if login(data["phone_no"], data["password"]):
            session["phone_no"] = data["phone_no"]
            return jsonify({"success": True, "message": "Login successful", "redirect": "/dashboard"})

        return jsonify({"success": False, "message": "Invalid phone number or password"}), 401
    except Exception as e:
        return jsonify({"success": False, "message": f"Server error: {str(e)}"}), 500


@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("home"))


# ---------------------------------------------------------------------------
# MOBILE TOKEN AUTH
# Simple signed token: base64(phone_no):hmac-sha256(phone_no, SECRET_KEY)
# The mobile app sends  Authorization: Bearer <token>  on every request.
# ---------------------------------------------------------------------------

def _make_token(phone_no: str) -> str:
    import base64
    key = app.secret_key.encode()
    sig = hmac.new(key, phone_no.encode(), hashlib.sha256).hexdigest()
    payload = base64.urlsafe_b64encode(phone_no.encode()).decode()
    return f"{payload}.{sig}"


def _verify_token(token: str):
    """Return phone_no if valid, else None."""
    import base64
    try:
        payload, sig = token.split(".", 1)
        phone_no = base64.urlsafe_b64decode(payload.encode()).decode()
        expected = hmac.new(app.secret_key.encode(), phone_no.encode(), hashlib.sha256).hexdigest()
        if hmac.compare_digest(sig, expected):
            return phone_no
    except Exception:
        pass
    return None


def get_current_user():
    """Works for both cookie session (web) and Bearer token (mobile)."""
    # 1. Cookie session
    if session.get("phone_no"):
        return session["phone_no"]
    # 2. Bearer token
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Bearer "):
        return _verify_token(auth[7:])
    return None


@app.route("/api/token", methods=["POST"])
def get_token():
    """Mobile login: returns a signed token instead of setting a cookie."""
    from user import login
    data = request.json
    try:
        if login(data["phone_no"], data["password"]):
            token = _make_token(data["phone_no"])
            return jsonify({"success": True, "token": token, "phone_no": data["phone_no"]})
        return jsonify({"success": False, "message": "Invalid phone number or password"}), 401
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


# ---------------------------------------------------------------------------
# PAGES
# ---------------------------------------------------------------------------

@app.route('/dash')
@app.route('/dashboard')
def dashboard():
    return render_template('Dashboard.html')


@app.route('/marketplace')
def marketplace():
    return render_template('marketplace.html')


@app.route('/govschemes')
def govschemes():
    return render_template('govschemes.html')


@app.route('/crop-soil')
def crop_soil():
    return render_template('crop_soil_health.html')


@app.route('/crop-tracker')
def crop_tracker_page():
    return render_template('crop_tracker.html')


# ---------------------------------------------------------------------------
# MARKETPLACE API
# ---------------------------------------------------------------------------

@app.route('/api/marketplace')
def marketplace_api():
    selected_state    = request.args.get('state')
    selected_district = request.args.get('district')
    selected_crop     = request.args.get('crop')

    records = MARKET_DATA

    if selected_state:
        records = [row for row in records if row['state'] == selected_state]
    if selected_district:
        records = [row for row in records if row['district'] == selected_district]
    if selected_crop:
        records = [row for row in records if row['commodity'] == selected_crop]

    payload = {
        'records':   records,
        'states':    sorted({row['state']     for row in MARKET_DATA}),
        'districts': sorted({row['district']  for row in MARKET_DATA}),
        'crops':     sorted({row['commodity'] for row in MARKET_DATA}),
    }
    return jsonify(payload)


@app.route('/api/locations')
def locations_api():
    return jsonify({
        'locationMap': LOCATION_MAP,
        'states':      sorted(LOCATION_MAP.keys())
    })


# ---------------------------------------------------------------------------
# FARMER PROFILE API
# ---------------------------------------------------------------------------

@app.route('/api/profile', methods=['GET'])
def get_profile():
    phone_no = get_current_user()
    if not phone_no:
        return jsonify({"success": False, "message": "Not logged in"}), 401

    from database import db
    conn = db()
    cur  = conn.cursor(dictionary=True)
    try:
        # Also pull the name from sign_up_data as the source of truth
        cur.execute(
            "SELECT name FROM sign_up_data WHERE phone_no = %s",
            (phone_no,)
        )
        user_row = cur.fetchone()

        cur.execute(
            "SELECT * FROM farmer_profile WHERE phone_no = %s",
            (phone_no,)
        )
        profile = cur.fetchone()

        if not profile:
            profile = {
                "phone_no":   phone_no,
                "name":       user_row["name"] if user_row else "",
                "state":      "",
                "district":   "",
                "land_acres": 0,
                "category":   "Small Farmer",
                "main_crop":  "",
            }
        else:
            # Always use the name from sign_up_data (canonical)
            if user_row:
                profile["name"] = user_row["name"]
            # Decimal → float for JSON serialisation
            profile["land_acres"] = float(profile["land_acres"])

        return jsonify({"success": True, "profile": profile})
    finally:
        cur.close()
        conn.close()


@app.route('/api/profile', methods=['POST'])
def save_profile():
    phone_no = get_current_user()
    if not phone_no:
        return jsonify({"success": False, "message": "Not logged in"}), 401

    data = request.json
    from database import db
    conn = db()
    cur  = conn.cursor()
    try:
        cur.execute(
            """
            INSERT INTO farmer_profile (phone_no, state, district, land_acres, category, main_crop)
            VALUES (%s, %s, %s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
                state       = VALUES(state),
                district    = VALUES(district),
                land_acres  = VALUES(land_acres),
                category    = VALUES(category),
                main_crop   = VALUES(main_crop)
            """,
            (
                phone_no,
                data.get("state", ""),
                data.get("district", ""),
                float(data.get("land_acres", 0)),
                data.get("category", "Small Farmer"),
                data.get("main_crop", ""),
            )
        )
        conn.commit()
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 400
    finally:
        cur.close()
        conn.close()


# ---------------------------------------------------------------------------
# CROP TRACKER API
# ---------------------------------------------------------------------------

@app.route('/api/crops', methods=['GET'])
def get_crops():
    phone_no = get_current_user()
    if not phone_no:
        return jsonify({"success": False, "message": "Not logged in"}), 401

    from database import db
    conn = db()
    cur  = conn.cursor(dictionary=True)
    try:
        cur.execute(
            "SELECT * FROM crop_tracker WHERE phone_no = %s ORDER BY created_at DESC",
            (phone_no,)
        )
        crops = cur.fetchall()
        # Convert date objects to ISO strings for JSON
        for c in crops:
            if c.get("sown_date"):
                c["sown_date"] = c["sown_date"].isoformat()
            if c.get("expected_harvest"):
                c["expected_harvest"] = c["expected_harvest"].isoformat()
            if c.get("created_at"):
                c["created_at"] = c["created_at"].isoformat()
        return jsonify({"success": True, "crops": crops})
    finally:
        cur.close()
        conn.close()


@app.route('/api/crops', methods=['POST'])
def add_crop():
    phone_no = get_current_user()
    if not phone_no:
        return jsonify({"success": False, "message": "Not logged in"}), 401

    data = request.json
    from database import db
    conn = db()
    cur  = conn.cursor()
    try:
        cur.execute(
            """
            INSERT INTO crop_tracker
                (phone_no, crop_name, variety, field_name, sown_date,
                 expected_harvest, stage, health, notes)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                phone_no,
                data.get("crop_name", ""),
                data.get("variety", ""),
                data.get("field_name", ""),
                data.get("sown_date"),
                data.get("expected_harvest") or None,
                data.get("stage", "Sowing"),
                data.get("health", "Good"),
                data.get("notes", ""),
            )
        )
        conn.commit()
        crop_id = cur.lastrowid
        return jsonify({"success": True, "id": crop_id})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 400
    finally:
        cur.close()
        conn.close()


@app.route('/api/crops/<int:crop_id>', methods=['DELETE'])
def delete_crop(crop_id):
    phone_no = get_current_user()
    if not phone_no:
        return jsonify({"success": False, "message": "Not logged in"}), 401

    from database import db
    conn = db()
    cur  = conn.cursor()
    try:
        # Only delete if it belongs to this farmer
        cur.execute(
            "DELETE FROM crop_tracker WHERE id = %s AND phone_no = %s",
            (crop_id, phone_no)
        )
        conn.commit()
        if cur.rowcount == 0:
            return jsonify({"success": False, "message": "Not found"}), 404
        return jsonify({"success": True})
    finally:
        cur.close()
        conn.close()


@app.route('/api/crops/<int:crop_id>', methods=['PATCH'])
def update_crop(crop_id):
    phone_no = get_current_user()
    if not phone_no:
        return jsonify({"success": False, "message": "Not logged in"}), 401

    data = request.json
    allowed = {"stage", "health", "notes", "expected_harvest"}
    updates = {k: v for k, v in data.items() if k in allowed}
    if not updates:
        return jsonify({"success": False, "message": "Nothing to update"}), 400

    from database import db
    conn = db()
    cur  = conn.cursor()
    try:
        set_clause = ", ".join(f"{k} = %s" for k in updates)
        values     = list(updates.values()) + [crop_id, phone_no]
        cur.execute(
            f"UPDATE crop_tracker SET {set_clause} WHERE id = %s AND phone_no = %s",
            values
        )
        conn.commit()
        if cur.rowcount == 0:
            return jsonify({"success": False, "message": "Not found"}), 404
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 400
    finally:
        cur.close()
        conn.close()


# ---------------------------------------------------------------------------
# ENTRY POINT
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
