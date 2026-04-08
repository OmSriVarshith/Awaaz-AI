import pandas as pd
import pickle
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report
import os
import sys
import re
import nltk
from nltk.stem import WordNetLemmatizer
from nltk.corpus import stopwords

# Download NLTK resources
try:
    nltk.data.find('corpora/wordnet')
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('wordnet')
    nltk.download('stopwords')
    nltk.download('omw-1.4')

lemmatizer = WordNetLemmatizer()
stop_words = set(stopwords.words('english'))

def advanced_preprocess(text):
    if not isinstance(text, str):
        return ""
    # Lowercase, remove special characters
    text = text.lower()
    text = re.sub(r'[^a-zA-Z\s]', '', text)
    # Tokenize and Lemmatize
    tokens = text.split()
    tokens = [lemmatizer.lemmatize(t) for t in tokens if t not in stop_words]
    return " ".join(tokens)

# 1. Load data
base_dir = os.path.dirname(os.path.abspath(__file__))
data_path = os.path.join(base_dir, 'prepared_grievances_with_subcats.csv')

if not os.path.exists(data_path):
    print(f"Error: {data_path} not found.")
    sys.exit(1)

df = pd.read_csv(data_path)

# Professional Severity Heuristics
CRITICAL_WORDS = {
    "emergency", "fire", "accident", "death", "violence", "robbery", "broken", "danger", "murder", "rape", 
    "assault", "kill", "blood", "gun", "weapon", "blast", "explosion", "collapse", "unconscious", "stroke", 
    "suicide", "drowning", "electrocution", "gas leak", "terror", "molestation", "kidnap", "hostage",
    "deadly", "fatal", "urgent", "immediate", "critical", "bleeding", "dying", "threat", "bomb"
}
HIGH_WORDS = {
    "flooding", "flood", "attack", "health", "hospital", "disease", "pollution", "serious",
    "riot", "epidemic", "outbreak", "contamination", "toxin", "chemical", "burst", "blackout", "bridge", 
    "eviction", "shortage", "leakage", "drainage", "overflow", "infection", "sewage", "stagnated",
    "stagnant", "smell", "rotten", "foul", "fever", "illness", "poison", "toxic", "hazard"
}
LOW_WORDS = {
    "suggestion", "request", "inquiry", "information", "query", "ask", "doubt", "status", "update", 
    "feedback", "gratitude", "compliment", "procedural", "form", "thanks", "process", "noise", "cleaning", 
    "routine", "paint", "sign", "application", "how-to", "question"
}

def assign_severity(row):
    text = str(row['Description']).lower()
    sub = str(row['SubCategory']).lower()
    
    # 1. Critical Priority (Life Threat / Major Crime)
    if any(word in text for word in CRITICAL_WORDS) or "accident" in text:
        return "5-Critical"
    if any(x in sub for x in ["violence", "theft", "robbery", "assault", "accident"]):
        return "5-Critical"

    # 2. High Priority (Health / Infrastructure Risk)
    if any(word in text for word in HIGH_WORDS) or "disease" in text or "infection" in text:
        return "4-High"
    if any(x in sub for x in ["sanitation", "waste", "drainage", "sewage", "health"]):
        return "4-High"

    # 3. Low Priority (Informational / Simple Requests)
    if any(word in text for word in LOW_WORDS):
        return "1-Low"
    if "inquiry" in sub or "suggestion" in sub:
        return "1-Low"
    
    # 4. Default
    return "3-Medium"

print("Bootstrapping severity labels with advanced NLP...")
df['SeverityLabel'] = df.apply(assign_severity, axis=1)

print("Distribution of generated Severity labels:")
print(df['SeverityLabel'].value_counts())

# 2. Vectorization
print("Vectorizing data for severity model (using Lemmatization)...")
df['CleanedDescription'] = df['Description'].apply(advanced_preprocess)

# Use balanced class weight in training
vectorizer = TfidfVectorizer(max_features=5000, ngram_range=(1, 3), stop_words='english')
X = vectorizer.fit_transform(df['CleanedDescription'])
y = df['SeverityLabel']

# 3. Split data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.15, random_state=42)

# 4. Train Model with balanced class weights
print("Training Balanced RandomForest model for severity...")
model = RandomForestClassifier(n_estimators=200, random_state=42, class_weight='balanced')
model.fit(X_train, y_train)

# 5. Evaluate
y_pred = model.predict(X_test)
print("\nSeverity Classification Report:")
print(classification_report(y_test, y_pred))

# 6. Save Pickle files
model_out = os.path.join(base_dir, 'severity_model.pkl')
vectorizer_out = os.path.join(base_dir, 'severity_vectorizer.pkl')

with open(model_out, 'wb') as f:
    pickle.dump(model, f)

with open(vectorizer_out, 'wb') as f:
    pickle.dump(vectorizer, f)

print("\nSeverity Model and vectorizer updated successfully.")
