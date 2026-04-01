import pandas as pd
import numpy as np
import os

# Generate 1000 rows of mock Weather data
np.random.seed(42)
num_rows = 1000

dates = pd.date_range(start='2006-01-01', periods=num_rows, freq='h') # 'H' is deprecated
summaries = np.random.choice(['Partly Cloudy', 'Mostly Cloudy', 'Overcast', 'Clear'], num_rows)
precip_types = np.random.choice(['rain', 'snow', 'null'], num_rows, p=[0.8, 0.1, 0.1])
precip_types = [p if p != 'null' else np.nan for p in precip_types]

temp = np.random.normal(loc=15, scale=10, size=num_rows)
app_temp = temp + np.random.normal(0, 2, num_rows)
humidity = np.clip(np.random.normal(0.6, 0.2, num_rows), 0, 1)
wind_speed = np.abs(np.random.normal(10, 8, num_rows))
wind_bearing = np.random.randint(0, 360, num_rows)
visibility = np.clip(np.random.normal(10, 4, num_rows), 0, 16)
loud_cover = np.zeros(num_rows)
pressure = np.random.normal(1010, 15, num_rows)
daily_summary = summaries

df = pd.DataFrame({
    'Formatted Date': dates.strftime('%Y-%m-%d %H:%M:%S.000 +0100'),
    'Summary': summaries,
    'Precip Type': precip_types,
    'Temperature (C)': temp,
    'Apparent Temperature (C)': app_temp,
    'Humidity': humidity,
    'Wind Speed (km/h)': wind_speed,
    'Wind Bearing (degrees)': wind_bearing,
    'Visibility (km)': visibility,
    'Loud Cover': loud_cover,
    'Pressure (millibars)': pressure,
    'Daily Summary': daily_summary
})

# Save to the CSV
df.to_csv('weatherHistory.csv', index=False)
print("Generated mock weatherHistory.csv!")
