import pandas as pd
from sklearn.ensemble import RandomForestRegressor
import pickle

df = pd.read_csv("dataset.csv")

X = df[['area','floors','material_quality','labor_hours']]
y = df['cost']

model = RandomForestRegressor(n_estimators=100)
model.fit(X, y)

pickle.dump(model, open("cost_model.pkl", "wb"))
print("Advanced model trained")
