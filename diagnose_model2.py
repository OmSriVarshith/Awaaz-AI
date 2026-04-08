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
    "Potholes"
]

classes = list(model.classes_)
results = []
for t in test_cases:
    cleaned = preprocess_text(t)
    X = vectorizer.transform([cleaned])
    pred = model.predict(X)[0]
    proba = model.predict_proba(X)[0]
    top_idx = sorted(range(len(proba)), key=lambda i: proba[i], reverse=True)[:3]
    top_preds = [(classes[i], round(proba[i], 3)) for i in top_idx]
    results.append((t, pred, top_preds))

output_file = 'diag_results.txt'
with open(output_file, 'w') as f:
    for t, pred, tops in results:
        f.write(f"Input: {t}\n")
        f.write(f"Predicted: {pred}\n")
        for cls, prob in tops:
            f.write(f"  {cls}: {prob}\n")
        f.write("\n")

print("Results written to diag_results.txt")
