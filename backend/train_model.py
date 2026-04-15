from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score
import pandas as pd
import joblib
import os
import re

# Load data
file_path = os.path.join(os.path.dirname(__file__), 'players_clean.csv')
df = pd.read_csv(file_path)

# -------- CLEAN DATA -------- #

def clean_value(x):
    if pd.isna(x):
        return x
    nums = re.findall(r'\d+', str(x))
    return sum(map(int, nums)) if nums else None

for col in ['goals', 'assists', 'fitness']:
    if col in df.columns:
        df[col] = df[col].apply(clean_value)

# Fill missing values
df.fillna(df.mean(numeric_only=True), inplace=True)

# -------- POSITION ENCODING -------- #

def map_position(pos):
    pos = str(pos)
    if 'GK' in pos:
        return 0
    elif any(x in pos for x in ['CB','LB','RB']):
        return 1
    elif any(x in pos for x in ['CM','LM','RM']):
        return 2
    elif any(x in pos for x in ['ST','CF','LW','RW']):
        return 3
    return 0

df['pos_enc'] = df['position'].apply(map_position)

# -------- FEATURES -------- #

features = ['goals', 'assists', 'fitness', 'age', 'pos_enc']

# Drop rows with missing required data
df = df.dropna(subset=features + ['rating'])

X = df[features]
y = df['rating']

# -------- TRAIN TEST SPLIT -------- #

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# -------- MODEL -------- #

model = RandomForestRegressor(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# -------- EVALUATION -------- #

preds = model.predict(X_test)

print(f"MAE: {mean_absolute_error(y_test, preds):.2f}")
print(f"R² Score: {r2_score(y_test, preds):.3f}")

# -------- SAVE MODEL -------- #

joblib.dump(model, 'performance_model.pkl')
print("✅ Model saved as performance_model.pkl")