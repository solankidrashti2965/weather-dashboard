import pandas as pd
import numpy as np
import json
import os
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_squared_error, r2_score
from sklearn.preprocessing import StandardScaler

# 1. Load Data
print("Loading real-world user dataset...")
if not os.path.exists('weatherHistorydrashti.xlsx'):
    print("Error: weatherHistorydrashti.xlsx not found! Make sure it is in this project folder.")
    exit(1)

try:
    df = pd.read_excel('weatherHistorydrashti.xlsx')
    print(f"Successfully loaded {len(df)} records from the Excel dataset.")
except Exception as e:
    print(f"Failed to read Excel file. Please ensure 'openpyxl' is installed: pip install openpyxl\nError: {e}")
    exit(1)

# 2. Preprocessing
print("Applying Preprocessing Techniques...")
# Normalize column names in case the new file has minor whitespace issues
df.columns = df.columns.str.strip() 

# Fill missing Precip Type with the mode or simple unknown string
if 'Precip Type' in df.columns:
    df['Precip Type'] = df['Precip Type'].fillna('unknown')
if 'Formatted Date' in df.columns:
    df['Formatted Date'] = pd.to_datetime(df['Formatted Date'], utc=True)
    df['Month'] = df['Formatted Date'].dt.month
else:
    # Fallback if no date column
    df['Month'] = 1

# Feature Selection for Modeling (Predicting Temperature)
features = ['Humidity', 'Wind Speed (km/h)', 'Pressure (millibars)', 'Visibility (km)']
target = 'Temperature (C)'

# Drop rows where critical numerical data might be missing
df = df.dropna(subset=features + [target])

X = df[features]
y = df[target]

# Scaling
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# Train Test Split
X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42)

# 3. Apply Multiples ML Algorithms
print("Training Machine Learning Models (Optimized)...")

# Model 1: Linear Regression
lr = LinearRegression()
lr.fit(X_train, y_train)
y_pred_lr = lr.predict(X_test)
lr_mse = mean_squared_error(y_test, y_pred_lr)
lr_r2 = r2_score(y_test, y_pred_lr)

# Model 2: Random Forest (Heavily Optimized using Sample Paper logic for accuracy)
# Replaced n_estimators=20 with 100, and removed max_depth constraints
rf = RandomForestRegressor(n_estimators=100, random_state=42, n_jobs=-1)
rf.fit(X_train, y_train)
y_pred_rf = rf.predict(X_test)
rf_mse = mean_squared_error(y_test, y_pred_rf)
rf_r2 = r2_score(y_test, y_pred_rf)

print(f"Linear Regression R2: {lr_r2:.2f}, RMSE: {np.sqrt(lr_mse):.2f}")
print(f"Random Forest R2: {rf_r2:.2f}, RMSE: {np.sqrt(rf_mse):.2f}")

# 4. Generate Output Data for D3.js Visualizations

# Create data output directory
os.makedirs('data', exist_ok=True)

# A: EDA Data (Scatter Plot data: Temp vs Humidity, aggregate monthly data)
# Give a random sample of 200 rows for scatter to avoid D3 massive render hit
scatter_data = df.sample(min(200, len(df)))[['Temperature (C)', 'Humidity', 'Summary']].to_dict(orient='records')

monthly_avg = df.groupby('Month')['Temperature (C)'].mean().reset_index()
bar_data = monthly_avg.to_dict(orient='records')

eda_json = {
    'scatter': scatter_data,
    'bar': bar_data
}
with open('data/eda_data.json', 'w') as f:
    json.dump(eda_json, f)

# B: ML Verification Data (Actual vs Predicted)
# We will use the Random Forest predictions for the chart. Let's select 50 random test points
results_df = pd.DataFrame({
    'Actual': y_test.values,
    'Predicted': y_pred_rf
}).sample(min(50, len(y_test))).reset_index(drop=True)

# Add an index for D3 x-axis
results_df['index'] = results_df.index

ml_json = {
    'metrics': {
        'Linear Regression': {'RMSE': np.sqrt(lr_mse), 'R2': lr_r2},
        'Random Forest': {'RMSE': np.sqrt(rf_mse), 'R2': rf_r2}
    },
    'predictions': results_df.to_dict(orient='records')
}
with open('data/ml_results.json', 'w') as f:
    json.dump(ml_json, f)

# C: Export Model "Brain" for Interactive Frontend Prediction
model_params = {
    'scaler_mean': scaler.mean_.tolist(),
    'scaler_scale': scaler.scale_.tolist(),
    'lr_coefficients': lr.coef_.tolist(),
    'lr_intercept': lr.intercept_
}
with open('data/model_params.json', 'w') as f:
    json.dump(model_params, f)

print("Data exported to `data/eda_data.json`, `data/ml_results.json`, and `data/model_params.json` successfully!")
print("Run a local web server to view index.html")
