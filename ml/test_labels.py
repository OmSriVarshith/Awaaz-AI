import pandas as pd
import os

base_dir = os.path.dirname(os.path.abspath(__file__))
data_path = os.path.join(base_dir, 'prepared_grievances_with_subcats.csv')
df = pd.read_csv(data_path)

critical_keywords = [
    "emergency", "fire", "accident", "death", "violence", "robbery", "broken", "danger", "murder", "rape", 
    "assault", "kill", "blood", "gun", "weapon", "blast", "explosion", "collapse", "unconscious", "stroke", 
    "suicide", "drowning", "electrocution", "gas leak", "terror", "molestation", "kidnap", "hostage"
]
high_keywords = [
    "urgent", "serious", "flooding", "flood", "attack", "health", "hospital", "disease", "pollution", 
    "riot", "epidemic", "outbreak", "contamination", "toxin", "chemical", "burst", "blackout", "bridge", 
    "eviction", "shortage", "leakage", "drainage", "overflow", "infection", "sewage"
]
low_keywords = [
    "suggestion", "request", "inquiry", "information", "query", "ask", "doubt", "status", "update", 
    "feedback", "gratitude", "compliment", "procedural", "form", "thanks", "process", "noise", "cleaning", 
    "routine", "paint", "sign", "application", "how to"
]

def assign_severity(row):
    text = str(row['Description']).lower()
    if any(word in text for word in critical_keywords):
        return "5-Critical"
    elif any(word in text for word in high_keywords):
        return "4-High"
    elif any(word in text for word in low_keywords):
        return "1-Low"
    else:
        return "3-Medium"

df['SeverityLabel'] = df.apply(assign_severity, axis=1)
print(df['SeverityLabel'].value_counts())

test_texts = [
    "sewage stagnated on the road which leads to infection and diseases to childern in neibhourhood which need to clean",
    "huge pothole on main road which leads to danger accidents",
    "garbage not collected since 5 days which causes diseases"
]

for t in test_texts:
    print(f"Text: {t[:50]}... -> Label: {assign_severity({'Description': t})}")
