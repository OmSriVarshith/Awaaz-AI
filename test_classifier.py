import subprocess, json

tests = [
    "huge pothole on main road which leads to danger accidents",
    "garbage not collected since 5 days which causes diseases",
    "no water supply in our area for 3 days",
    "theft happened in my house last night",
    "Potholes",
    "stray dogs attacking people in colony",
    "street lights not working in our area",
    "bribe demanded by officer for document",
    "road accident near signal due to no traffic control",
    "illegal construction happening next to my house"
]

with open('test_results.txt', 'w') as f:
    for t in tests:
        result = subprocess.run(['python', 'ml/classify.py', t], capture_output=True, text=True)
        out = json.loads(result.stdout.strip())
        f.write(f"Input: {t}\n")
        f.write(f"  domain: {out.get('domain')}\n")
        f.write(f"  category: {out.get('category')}\n")
        f.write(f"  subCategory: {out.get('subCategory')}\n")
        f.write(f"  priority: {out.get('priority')}\n\n")

print("Written to test_results.txt")
