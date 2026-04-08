import pickle, os, re

def preprocess_text(text):
    text = text.lower()
    tokens = re.findall(r'\w+', text)
    stop_words = {"the", "is", "at", "which", "on", "and", "a", "an", "to", "in", "of", "for", "with", "it"}
    cleaned_tokens = [t for t in tokens if t not in stop_words]
    return " ".join(cleaned_tokens)

base_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ml')

with open(os.path.join(base_dir, 'model.pkl'), 'rb') as f:
    model = pickle.load(f)
with open(os.path.join(base_dir, 'vectorizer.pkl'), 'rb') as f:
    vectorizer = pickle.load(f)

test_cases = [
    "huge pothole on main road which leads to danger accidents",
    "garbage not collected since 5 days which causes diseases",
    "no water supply in our area for 3 days",
    "theft happened in my house last night",
    "stray dogs attacking people in the colony",
    "Potholes"
]

print("Model classes:", model.classes_[:10], "...")
print()
for t in test_cases:
    cleaned = preprocess_text(t)
    X = vectorizer.transform([cleaned])
    pred = model.predict(X)[0]
    proba = model.predict_proba(X)[0]
    top_idx = proba.argsort()[-3:][::-1]
    top_preds = [(model.classes_[i], round(proba[i], 3)) for i in top_idx]
    print(f"Input: '{t}'")
    print(f"  -> Predicted: {pred}")
    print(f"  -> Top 3: {top_preds}")
    print()
