import pandas as pd
from sklearn.preprocessing import MinMaxScaler
import os

file_path = os.path.join(os.path.dirname(__file__), 'players_clean.csv')
df = pd.read_csv(file_path)

# Clean numeric columns
cols = ['fitness', 'goals', 'assists']
for col in cols:
    if col in df.columns:
        df[col] = df[col].astype(str).str.replace(r'[^0-9]', '', regex=True)
        df[col] = pd.to_numeric(df[col], errors='coerce')

# Fill missing values
df.fillna(df.mean(numeric_only=True), inplace=True)

# Remove duplicates
if 'name' in df.columns:
    df.drop_duplicates(subset='name', inplace=True)

# Position encoding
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
    return None

if 'position' in df.columns:
    df['pos_enc'] = df['position'].apply(map_position)

# Scaling
cols = ['goals', 'assists', 'fitness']
existing_cols = [c for c in cols if c in df.columns]

if len(existing_cols) == 3:
    scaler = MinMaxScaler()
    df[['goals_n','assists_n','fitness_n']] = scaler.fit_transform(df[existing_cols])

print(df.head())