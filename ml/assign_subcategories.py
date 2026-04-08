import pandas as pd

df = pd.read_csv('ml/prepared_grievances.csv')

def assign_subcategory(row):
    text = str(row['Description']).lower()
    cat = row['Category']
    
    if cat == 'Police':
        if any(w in text for w in ['traffic', 'accident', 'signal', 'congestion', 'road block', 'hit and run', 'rash driving']): return 'Traffic Management'
        if any(w in text for w in ['theft', 'steal', 'robbery', 'burglar', 'stolen', 'chain snatch', 'pickpocket']): return 'Theft/Robbery'
        if any(w in text for w in ['noise', 'loud', 'speaker', 'music', 'dj', 'disturbance']): return 'Noise Pollution'
        if any(w in text for w in ['harass', 'rape', 'sexual', 'assault', 'violence', 'attack', 'murder', 'fight', 'threaten', 'eve teas']): return 'Violence/Assault'
        if any(w in text for w in ['emergency', 'ambulance', 'urgent', 'immediate']): return 'Emergency Response'
        return 'General Law & Order'
        
    elif cat == 'Municipal':
        if any(w in text for w in ['garbage', 'trash', 'waste', 'dump', 'dustbin', 'sweep', 'clean', 'sanitation', 'litter']): return 'Garbage Collection'
        if any(w in text for w in ['water', 'pipe', 'leak', 'sewage', 'clog', 'gutter', 'drainage', 'sewer', 'overflow']): return 'Water & Sanitation'
        if any(w in text for w in ['light', 'lamp', 'bulb', 'street light', 'dark', 'electricity']): return 'Street Lighting'
        if any(w in text for w in ['dog', 'animal', 'stray', 'cow', 'monkey', 'snake', 'cattle', 'birds']): return 'Stray Animals'
        if any(w in text for w in ['tax', 'bill', 'property', 'assessment', 'certificate']): return 'Property Tax & Services'
        return 'General Municipal Services'
        
    elif cat == 'Public Works Department':
        if any(w in text for w in ['pothole', 'road condition', 'broken road', 'road damage', 'bad road', 'uneven road', 'crater']): return 'Pothole Repair'
        if any(w in text for w in ['bridge', 'flyover', 'construction', 'paving', 'road work', 'footpath', 'pavement']): return 'Road Construction/Maintenance'
        if any(w in text for w in ['water logging', 'flood', 'waterlog', 'stagnant', 'ponding']): return 'Drainage/Water Logging'
        if any(w in text for w in ['park', 'tree', 'fallen tree', 'garden', 'playground', 'bench']): return 'Public Parks & Trees'
        return 'General Infrastructure Maintenance'
        
    elif cat == 'Development Authority':
        if any(w in text for w in ['illegal', 'unauthorized', 'without permission', 'encroach', 'occupy', 'demolish']): return 'Unauthorized Construction'
        if any(w in text for w in ['zone', 'commercial', 'residential', 'land use']): return 'Zoning Violations'
        if any(w in text for w in ['approval', 'plan', 'permit', 'noc', 'clearance']): return 'Building Permit/Approval'
        return 'Urban Planning & Development'
        
    elif cat == 'CM Office (Miscellaneous)':
        if any(w in text for w in ['corruption', 'bribe', 'officer', 'misconduct', 'rude', 'behaviour', 'corrupt', 'extort']): return 'Official Misconduct/Corruption'
        if any(w in text for w in ['fund', 'scholarship', 'scheme', 'pension', 'ration', 'subsidy', 'welfare', 'benefit']): return 'Government Schemes/Funds'
        if any(w in text for w in ['delay', 'pending', 'ignore', 'no action', 'not resolved', 'slow', 'complaint not']): return 'Administrative Delay'
        return 'General Inquiry/Grievance'
        
    return 'Other'

df['SubCategory'] = df.apply(assign_subcategory, axis=1)
df = df.dropna(subset=['Description', 'Category', 'SubCategory'])

# Balance the dataset - cap each subcategory at 400 samples to prevent dominant class bias
df_balanced = df.groupby('SubCategory').apply(lambda x: x.sample(min(len(x), 400), random_state=42)).reset_index(drop=True)
df_balanced = df_balanced.sample(frac=1, random_state=42).reset_index(drop=True)

df_balanced.to_csv('ml/prepared_grievances_with_subcats.csv', index=False)
print("Balanced SubCategory distribution:")
print(df_balanced['SubCategory'].value_counts().to_string())

