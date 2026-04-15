from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import pandas as pd

app = Flask(__name__)
CORS(app)

# ==============================
# ✅ LOAD MODEL + DATA
# ==============================
model = joblib.load("performance_model.pkl")
df = pd.read_csv("players_clean.csv")

df.columns = df.columns.str.strip().str.lower()
df["name"] = df["name"].str.strip().str.lower()

# ==============================
# ✅ IN-MEMORY TEAM
# ==============================
players = []

# ==============================
# ✅ POSITION ENCODING
# ==============================
position_map = {
    "gk": 0, "cb": 1, "lb": 2, "rb": 3,
    "cm": 4, "cdm": 5, "cam": 6,
    "lw": 7, "rw": 8,
    "st": 9, "cf": 10,
    "rm": 11, "lm": 12
}

# ==============================
# ✅ CLEAN NUMBER (fix 91+2)
# ==============================
def clean_number(value):
    try:
        if isinstance(value, str):
            value = value.strip()
            if "+" in value:
                a, b = value.split("+")
                return float(a) + float(b)
            return float(value)
        return float(value)
    except:
        return 0.0

# ==============================
# ✅ FIX POSITION STRING
# ==============================
def get_position_encoded(pos):
    if not pos:
        return 0
    pos = pos.lower().split(",")[0].strip()
    return position_map.get(pos, 0)

# ==============================
# ✅ SEARCH PLAYER
# ==============================
@app.route("/search-player", methods=["GET"])
def search_player():
    name = request.args.get("name", "").lower()

    result = df[df["name"].str.contains(name)]

    return jsonify(result.head(5).to_dict(orient="records"))

# ==============================
# ✅ ADD PLAYER
# ==============================
@app.route("/add-player", methods=["POST"])
def add_player():
    data = request.json

    players.append(data)
    return jsonify({"message": "Player added"})

# ==============================
# ✅ GET TEAM
# ==============================
@app.route("/players", methods=["GET"])
def get_players():
    return jsonify(players)

# ==============================
# ✅ DELETE PLAYER
# ==============================
@app.route("/delete-player/<int:index>", methods=["DELETE"])
def delete_player(index):
    if 0 <= index < len(players):
        players.pop(index)
    return jsonify({"message": "Deleted"})

# ==============================
# ✅ MULTI PLAYER PREDICTION
# ==============================
@app.route("/predict", methods=["POST"])
def predict():
    data = request.json  # list of players

    predictions = []

    for player in data:
        try:
            features = np.array([[
                clean_number(player.get("goals")),
                clean_number(player.get("assists")),
                clean_number(player.get("fitness")),
                clean_number(player.get("age")),
                get_position_encoded(player.get("position"))
            ]])

            pred = model.predict(features)[0]

            predictions.append({
                "name": player.get("name"),
                "rating": round(float(pred), 2)
            })

        except Exception as e:
            predictions.append({
                "name": player.get("name", "Unknown"),
                "rating": "Error"
            })

    return jsonify({"predictions": predictions})

# ==============================
# ✅ RUN
# ==============================
if __name__ == "__main__":
    app.run(debug=True)