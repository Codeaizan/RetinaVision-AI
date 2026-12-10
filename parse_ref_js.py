import re

with open('index-BqHJwQr0.js', 'r', encoding='utf-8') as f:
    js = f.read()

# Look for navigation links or labels
nav_patterns = re.findall(r'\{[^{}]*name:[^{}]*path:[^{}]*\}', js)
print("Nav patterns:", nav_patterns)

# Look for router routes
routes = re.findall(r'path:"([^"]+)",(?:element|children)', js)
print("Routes:", routes)

# Let's search for tab names or header names
tabs = re.findall(r'label:"([^"]+)"', js)
print("Tab labels:", set(tabs))

# Look for headings in JSX
headings = re.findall(r'<h[1-3][^>]*>([^<]+)</h[1-3]>', js)
print("Headings:", headings[:20])

# Look for cards / stat items
stats = re.findall(r'\{[^}]*value:[^}]*label:[^}]*\}', js)
print("Stats sample:", stats[:5])
