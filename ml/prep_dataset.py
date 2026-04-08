import pandas as pd
import os

def prep_dataset(input_file, output_file):
    print(f"Loading dataset from {input_file}...")
    if not os.path.exists(input_file):
        print(f"Error: {input_file} not found.")
        return

    df = pd.read_csv(input_file)
    
    # Basic cleaning and selection
    # Assuming columns 'Description' and 'Category'
    if 'Description' not in df.columns or 'Category' not in df.columns:
        print("Error: Required columns 'Description' or 'Category' missing.")
        return

    df = df[['Description', 'Category']].dropna()
    
    print(f"Cleaning {len(df)} records...")
    # Add any specific cleaning logic here if needed
    
    df.to_csv(output_file, index=False)
    print(f"Prepared dataset saved to {output_file}")

if __name__ == "__main__":
    # Using the local dataset in the root
    input_csv = "../categorized_grievances_dataset.csv"
    output_csv = "prepared_grievances.csv"
    prep_dataset(input_csv, output_csv)
