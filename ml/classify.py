import sys
import json
import pickle
import os
import re

import nltk
from nltk.stem import WordNetLemmatizer
from nltk.corpus import stopwords

# Ensure NLTK data is available
try:
    nltk.data.find('corpora/wordnet')
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('wordnet')
    nltk.download('stopwords')
    nltk.download('omw-1.4')

lemmatizer = WordNetLemmatizer()
stop_words = set(stopwords.words('english'))

def preprocess_text(text):
    if not isinstance(text, str):
        return ""
    # Lowercase, remove special characters
    text = text.lower()
    text = re.sub(r'[^a-zA-Z\s]', '', text)
    # Tokenize and Lemmatize
    tokens = text.split()
    tokens = [lemmatizer.lemmatize(t) for t in tokens if t not in stop_words]
    return " ".join(tokens)

HIERARCHY = {
    # Police Domain
    "Traffic Management": {"domain": "Law Enforcement", "category": "Traffic Control", "subCategory": "Traffic Management"},
    "Theft/Robbery": {"domain": "Law Enforcement", "category": "Crimes & Theft", "subCategory": "Theft/Robbery"},
    "Noise Pollution": {"domain": "Law Enforcement", "category": "Public Nuisance", "subCategory": "Noise Pollution"},
    "Violence/Assault": {"domain": "Law Enforcement", "category": "Major Crimes", "subCategory": "Violence/Assault"},
    "Emergency Response": {"domain": "Law Enforcement", "category": "Emergency", "subCategory": "Emergency Response"},
    "General Law & Order": {"domain": "Law Enforcement", "category": "General", "subCategory": "General Law & Order"},
    # Municipal Domain
    "Garbage Collection": {"domain": "Municipal Corporation", "category": "Sanitation", "subCategory": "Garbage Collection"},
    "Water & Sanitation": {"domain": "Municipal Corporation", "category": "Water/Sewage", "subCategory": "Water & Sanitation"},
    "Street Lighting": {"domain": "Municipal Corporation", "category": "Electrical", "subCategory": "Street Lighting"},
    "Stray Animals": {"domain": "Municipal Corporation", "category": "Animal Control", "subCategory": "Stray Animals"},
    "Property Tax & Services": {"domain": "Municipal Corporation", "category": "Revenue", "subCategory": "Property Tax & Services"},
    "General Municipal Services": {"domain": "Municipal Corporation", "category": "General", "subCategory": "General Municipal Services"},
    # Public Works Domain
    "Pothole Repair": {"domain": "Public Works (PWD)", "category": "Road Maintenance", "subCategory": "Pothole Repair"},
    "Road Construction/Maintenance": {"domain": "Public Works (PWD)", "category": "Infrastructure", "subCategory": "Road Construction/Maintenance"},
    "Drainage/Water Logging": {"domain": "Public Works (PWD)", "category": "Sewage/Water", "subCategory": "Drainage/Water Logging"},
    "Public Parks & Trees": {"domain": "Public Works (PWD)", "category": "Horticulture", "subCategory": "Public Parks & Trees"},
    "General Infrastructure Maintenance": {"domain": "Public Works (PWD)", "category": "General", "subCategory": "General Infrastructure Maintenance"},
    # Development Domain
    "Unauthorized Construction": {"domain": "Town Planning", "category": "Zoning Enforcement", "subCategory": "Unauthorized Construction"},
    "Zoning Violations": {"domain": "Town Planning", "category": "Zoning Enforcement", "subCategory": "Zoning Violations"},
    "Building Permit/Approval": {"domain": "Town Planning", "category": "Permits/Paperwork", "subCategory": "Building Permit/Approval"},
    "Urban Planning & Development": {"domain": "Town Planning", "category": "General", "subCategory": "Urban Planning & Development"},
    # CM / Misc Domain
    "Official Misconduct/Corruption": {"domain": "Anti-Corruption Bureau", "category": "Misconduct", "subCategory": "Official Misconduct/Corruption"},
    "Government Schemes/Funds": {"domain": "Welfare Board", "category": "Schemes", "subCategory": "Government Schemes/Funds"},
    "Administrative Delay": {"domain": "General Administration", "category": "Staffing", "subCategory": "Administrative Delay"},
    "General Inquiry/Grievance": {"domain": "General Administration", "category": "General", "subCategory": "General Inquiry/Grievance"},
}

# Keyword-based deterministic rule engine (runs BEFORE ML model)
KEYWORD_RULES = [
    # Road / pothole
    (['pothole', 'road condition', 'bad road', 'broken road', 'road damage', 'uneven road', 'crater on road'], "Pothole Repair"),
    (['road accident', 'bridge', 'flyover', 'footpath', 'pavement', 'road work', 'road construction'], "Road Construction/Maintenance"),
    (['water logging', 'waterlog', 'flood', 'stagnant water', 'ponding', 'water stagnation'], "Drainage/Water Logging"),
    (['park', 'fallen tree', 'garden', 'playground', 'bench', 'public park', 'tree fell'], "Public Parks & Trees"),
    # Water / Sanitation
    (['garbage', 'trash', 'waste', 'dump', 'dustbin', 'sweep', 'litter', 'sanitation', 'uncollected'], "Garbage Collection"),
    (['no water', 'water supply', 'water pipe', 'pipe leak', 'sewage', 'gutter overflow', 'drainage choke'], "Water & Sanitation"),
    (['street light', 'light not working', 'dark street', 'lamp post', 'bulb fused', 'no electricity', 'power cut', 'power outage'], "Street Lighting"),
    (['stray dog', 'stray animal', 'stray cow', 'monkey attack', 'snake', 'cattle on road', 'animal menace'], "Stray Animals"),
    (['property tax', 'house tax', 'billing error', 'assessment'], "Property Tax & Services"),
    # Police
    (['traffic', 'signal', 'congestion', 'traffic jam', 'rash driving', 'hit and run'], "Traffic Management"),
    (['theft', 'steal', 'robbery', 'stolen', 'burglar', 'pickpocket', 'chain snatch'], "Theft/Robbery"),
    (['noise', 'loud music', 'dj sound', 'loudspeaker', 'disturbance at night'], "Noise Pollution"),
    (['rape', 'sexual assault', 'harassment', 'violence', 'attack', 'murder', 'assault', 'eve teasing', 'threaten'], "Violence/Assault"),
    (['emergency', 'ambulance', 'urgent help', 'fire brigade'], "Emergency Response"),
    # Development
    (['illegal construction', 'unauthorized building', 'encroachment', 'without permission'], "Unauthorized Construction"),
    (['zone violation', 'commercial zone', 'residential zone', 'land use'], "Zoning Violations"),
    (['building permit', 'noc', 'approval pending', 'construction plan', 'clearance'], "Building Permit/Approval"),
    # CM / Misc
    (['corruption', 'bribe', 'misconduct', 'rude officer', 'extortion', 'corrupt official'], "Official Misconduct/Corruption"),
    (['scheme', 'scholarship', 'pension', 'ration', 'subsidy', 'welfare', 'benefit not received'], "Government Schemes/Funds"),
    (['delay', 'no action', 'pending complaint', 'ignored', 'slow response', 'not resolved'], "Administrative Delay"),
]

def keyword_classify(text):
    """Returns subcategory label if any keyword rule matches, else None."""
    lower = text.lower()
    for keywords, label in KEYWORD_RULES:
        if any(kw in lower for kw in keywords):
            return label
    return None

def classify(description):
    try:
        # Step 1: Try keyword rules first
        keyword_result = keyword_classify(description)
        if keyword_result:
            hierarchical = HIERARCHY.get(keyword_result, {
                "domain": "General Administration",
                "category": "Miscellaneous",
                "subCategory": keyword_result
            })
        else:
            # Step 2: Fall back to ML model
            cleaned_text = preprocess_text(description)
            base_dir = os.path.dirname(os.path.abspath(__file__))
            model_path = os.path.join(base_dir, 'model.pkl')
            vectorizer_path = os.path.join(base_dir, 'vectorizer.pkl')

            if not os.path.exists(model_path) or not os.path.exists(vectorizer_path):
                return {"error": "Model files not found."}

            with open(model_path, 'rb') as f:
                model = pickle.load(f)
            with open(vectorizer_path, 'rb') as f:
                vectorizer = pickle.load(f)

            X = vectorizer.transform([cleaned_text])
            prediction = model.predict(X)[0]
            hierarchical = HIERARCHY.get(prediction, {
                "domain": "General Administration",
                "category": "Miscellaneous",
                "subCategory": prediction
            })

        # ─── Severity: Step 1 - Deterministic Rules (always run first) ───
        text_lower = description.lower()

        CRITICAL_RULES = {
            "emergency", "fire", "accident", "death", "murder", "rape", "assault",
            "kill", "blood", "gun", "weapon", "blast", "explosion", "collapse",
            "unconscious", "stroke", "suicide", "drowning", "electrocution",
            "terror", "molestation", "kidnap", "hostage", "fatal", "dying", "bomb"
        }
        HIGH_RULES = {
            "infection", "infected", "disease", "diseases", "illness", "fever",
            "sewage", "stagnated", "stagnant", "contamination", "toxic", "poison",
            "polluted", "flood", "flooding", "overflow", "epidemic", "outbreak",
            "hospital", "injured", "injury", "leakage", "chemical", "rotten", "hazard"
        }
        LOW_RULES = {
            "suggestion", "inquiry", "information", "query", "feedback",
            "compliment", "gratitude", "thanks", "how to", "procedural"
        }

        if any(w in text_lower for w in CRITICAL_RULES):
            priority = "5-Critical"
        elif any(w in text_lower for w in HIGH_RULES):
            priority = "4-High"
        elif any(w in text_lower for w in LOW_RULES):
            priority = "1-Low"
        else:
            # ─── Severity: Step 2 - ML Model for ambiguous cases ───
            base_dir = os.path.dirname(os.path.abspath(__file__))
            sev_model_path = os.path.join(base_dir, 'severity_model.pkl')
            sev_vec_path = os.path.join(base_dir, 'severity_vectorizer.pkl')

            if os.path.exists(sev_model_path) and os.path.exists(sev_vec_path):
                with open(sev_model_path, 'rb') as f:
                    sev_model = pickle.load(f)
                with open(sev_vec_path, 'rb') as f:
                    sev_vectorizer = pickle.load(f)
                processed_text = preprocess_text(description)
                X_sev = sev_vectorizer.transform([processed_text])
                priority = sev_model.predict(X_sev)[0]
            else:
                priority = "3-Medium"

        return {
            "domain": hierarchical["domain"],
            "category": hierarchical["category"],
            "subCategory": hierarchical["subCategory"],
            "priority": priority
        }
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No description provided"}))
    else:
        description = sys.argv[1]
        result = classify(description)
        print(json.dumps(result))
