import pandas as pd
import pickle
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report
import os
import sys

# 1. Load data
base_dir = os.path.dirname(os.path.abspath(__file__))
data_path = os.path.join(base_dir, 'prepared_grievances_with_subcats.csv')

if not os.path.exists(data_path):
    print(f"Error: {data_path} not found.")
    sys.exit(1)

df = pd.read_csv(data_path)

# 2. Vectorization
print("Vectorizing data...")
vectorizer = TfidfVectorizer(max_features=5000, stop_words='english')
X = vectorizer.fit_transform(df['Description'])
y = df['SubCategory']  # Training directly on fine-grained SubCategories!

# 3. Split data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# 4. Train Model
print("Training RandomForest model...")
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# 5. Evaluate
y_pred = model.predict(X_test)
print("\nClassification Report:")
print(classification_report(y_test, y_pred))

# 6. Save Pickle files
model_out = os.path.join(base_dir, 'model.pkl')
vectorizer_out = os.path.join(base_dir, 'vectorizer.pkl')

with open(model_out, 'wb') as f:
    pickle.dump(model, f)

with open(vectorizer_out, 'wb') as f:
    pickle.dump(vectorizer, f)

print("\nModel and vectorizer saved as model.pkl and vectorizer.pkl")
