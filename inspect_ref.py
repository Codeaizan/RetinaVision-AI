import re

with open('index-YQcXhwFs.css', 'r', encoding='utf-8') as f:
    css = f.read()

root_vars = re.findall(r'--[\w\-]+:\s*[^;]+;', css)
print("=== CSS ROOT VARIABLES ===")
for v in root_vars:
    print(v)

with open('index-BqHJwQr0.js', 'r', encoding='utf-8') as f:
    js = f.read()

print("\n=== JS STRINGS INSPECTION ===")
# Find components and labels
strings = re.findall(r'"([A-Z][A-Za-z0-9\s\-_–—:,]{4,40})"', js)
unique_strings = sorted(list(set(strings)))
print(f"Total interesting strings: {len(unique_strings)}")
for s in unique_strings[:50]:
    print(" -", s)
