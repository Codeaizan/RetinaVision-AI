import re

with open('index-BqHJwQr0.js', 'r', encoding='utf-8') as f:
    js = f.read()

# Find all section/tab id definitions or components
sections = re.findall(r'id:"([^"]+)"', js)
print("Section IDs:", set(sections))

# Find buttons
buttons = re.findall(r'>([A-Z][A-Za-z0-9\s]{2,30})</button>', js)
print("Buttons:", set(buttons))

# Search for any header or nav items
navs = re.findall(r'label:"([^"]+)",href:"([^"]+)"', js)
print("Navs:", navs)
