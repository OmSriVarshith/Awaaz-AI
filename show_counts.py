import pandas as pd

df = pd.read_csv('ml/prepared_grievances_with_subcats.csv')
counts = df['SubCategory'].value_counts()

print('Total rows:', len(df))
print()
for k in counts.index:
    print(f'{k}: {counts[k]}')
