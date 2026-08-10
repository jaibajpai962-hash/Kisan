# Kisan Setu 🌱

## Overview
**Kisan Setu** is a comprehensive, multilingual web application built during a hackathon to empower farmers. It provides an all-in-one platform for tracking crop progress, discovering government schemes, getting localized agricultural advice, and accessing real-time market prices to reduce middleman exploitation.

## 🚀 Features

### 1. Authentication & Accessibility
* **User Accounts:** Sign up and log in using Name, Phone Number, and an optional Email address. Secure password management via `bcrypt` with a "Forgot Password" feature.
* **Multilingual Support:** A global language dropdown selector at the top (EN, HI, MR, PB, etc.) ensures accessibility for farmers across different regions.

### 2. Central Farmer Dashboard
* **Weather Forecast:** View localized weather forecasts for the next 7 days.
* **Crop Progress Tracker (Hero Feature):** Monitor and track the lifecycle and health of your current crops.
* **Quick Navigation:** Intuitive buttons to easily relocate to other vital modules of the application.

### 3. Government Schemes Portal
* **Profile Parameter Bar:** Displays current user profile metrics (Land Size, State, Category) with an "Edit Profile" option for personalized results.
* **Filter Controls:** Toggle available schemes by category (Subsidies, Insurance, Equipment, Financial Aid).
* **Scheme Cards Grid:** 
  * **Scheme Title:** (e.g., PM-KISAN, PMFBY, Drip Irrigation Subsidies)
  * **Benefit Summary:** Quick overview (e.g., "₹6,000/year directly transferred")
  * **Eligibility Checklist:** Green checkmarks for matched criteria (e.g., state matched, land size limits).
  * **Apply Now:** Direct links to official government application portals.

### 4. Soil Analysis & Crop Recommendation
* **Smart Crop Finder:** Find the best crop suitable to grow based on non-scientific, easy-to-understand parameters: Location, Season, Crop Type preference, and basic visual Soil Tags (Black Soil, Sandy Soil, Clay).
* **Plant Disease Detection:** 
  * Upload an image of an affected plant.
  * Receive localized diagnosis output displaying the disease name.
  * Get actionable, region-specific organic remedies and chemical treatment steps in the farmer's chosen language.

### 5. Market Prices (Mandi Data)
* **Real-Time Data:** Access wholesale market prices to make informed selling decisions and avoid middleman exploitation.
* **Smart Filters:** Dropdowns to filter by State, District, and Specific Commodity/Crop.
* **Market Data Table:** View detailed metrics including Mandi Name, Commodity, Minimum Price, Maximum Price, and Modal Price per Quintal.
* **Price Trend Chart:** Dynamic line graph (powered by Chart.js) visualizing 30-day historical price trends for selected commodities.

## 🛠️ Tech Stack
* **Frontend:** HTML5, CSS3, JavaScript (Vanilla), Chart.js
* **Backend:** Python, Flask
* **Database:** MySQL (Aiven)
* **Key Python Libraries:** `python-dotenv` (environment management), `os`, `bcrypt` (secure password hashing)

## 💻 Local Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/kisan-setu.git
   cd kisan-setu
   ```

2. **Set up a virtual environment:**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows use `venv\Scripts\activate`
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Environment Variables:**
   Create a `.env` file in the root directory and configure your Aiven MySQL database and Flask secrets:
   ```env
   DB_HOST=your-aiven-mysql-host
   DB_USER=your-db-username
   DB_PASSWORD=your-db-password
   DB_NAME=kisan_setu
   FLASK_SECRET_KEY=your_secret_key
   ```

5. **Run the Application:**
   ```bash
   flask run
   # or python app.py
   ```
6. **Access the App:** Open your browser and navigate to `http://127.0.0.1:5000`

---
*Built with ❤️ for Farmers.*
