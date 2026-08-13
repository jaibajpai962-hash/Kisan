from flask import Flask, render_template, redirect, url_for, send_file, jsonify
from flask import request
import markdown
from werkzeug.utils import secure_filename
import datetime
import os

from india import LOCATION_MAP, MARKET_DATA

app = Flask(__name__)

today_time = datetime.datetime.now()



@app.route('/')
def home():
    return render_template("Landing.html")



@app.route("/signup", methods=["POST"])
def signup_api():
    from user import signup

    data = request.json
    print(data["name"], data["phone_no"], data.get("email"), data["password"])
    try:
        signup(
            data["name"],
            data["phone_no"],
            data.get("email"),
            data["password"]
        )

        return jsonify({"success": True})

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 400


@app.route("/login", methods=["POST"])
def login_api():
    from user import login

    data = request.json
    print(data["phone_no"], data["password"])

    try:
        if login(data["phone_no"], data["password"]):
            return jsonify({
                "success": True,
                "message": "Login successful"
            })

        return jsonify({
            "success": False,
            "message": "Invalid phone number or password"
        }), 401
    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"Server error: {str(e)}"
        }), 500





@app.route('/dash')
@app.route('/dashboard')
def dashboard():
    return render_template('Dashboard.html')


@app.route('/marketplace')
def marketplace():
    return render_template('marketplace.html')


@app.route('/api/marketplace')
def marketplace_api():
    selected_state = request.args.get('state')
    selected_district = request.args.get('district')
    selected_crop = request.args.get('crop')

    records = MARKET_DATA

    if selected_state:
        records = [row for row in records if row['state'] == selected_state]
    if selected_district:
        records = [row for row in records if row['district'] == selected_district]
    if selected_crop:
        records = [row for row in records if row['commodity'] == selected_crop]

    payload = {
        'records': records,
        'states': sorted({row['state'] for row in MARKET_DATA}),
        'districts': sorted({row['district'] for row in MARKET_DATA}),
        'crops': sorted({row['commodity'] for row in MARKET_DATA}),
    }

    return jsonify(payload)


@app.route('/api/locations')
def locations_api():
    return jsonify({
        'locationMap': LOCATION_MAP,
        'states': sorted(LOCATION_MAP.keys())
    })








if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)