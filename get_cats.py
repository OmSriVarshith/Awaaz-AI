import pandas as pd
import json
df = pd.read_csv('ml/prepared_grievances.csv')
cats = sorted(df['Category'].dropna().unique().tolist())
with open('categories.txt', 'w') as f:
    f.write(json.dumps(cats))
