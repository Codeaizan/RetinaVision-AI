import urllib.request
import re
import json

url = 'https://pii-guardian-tau.vercel.app/'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
try:
    with urllib.request.urlopen(req) as resp:
        html = resp.read().decode('utf-8')
        print(f"Status 200, length: {len(html)}")
        with open('pii_guardian.html', 'w', encoding='utf-8') as f:
            f.write(html)
        
        # Extract stylesheets
        css_files = re.findall(r'href=["\'](/_next/static/css/[^"\']+)["\']', html)
        print("CSS files:", css_files)
        
        # Download CSS
        for css in css_files:
            css_url = 'https://pii-guardian-tau.vercel.app' + css
            with urllib.request.urlopen(urllib.request.Request(css_url, headers={'User-Agent': 'Mozilla/5.0'})) as cresp:
                css_content = cresp.read().decode('utf-8')
                with open('ref_style.css', 'w', encoding='utf-8') as cf:
                    cf.write(css_content)
                print(f"Saved {css} ({len(css_content)} chars)")
                
                # Extract colors & styles from CSS
                colors = set(re.findall(r'#(?:[0-9a-fA-F]{3,8})', css_content))
                print(f"Found {len(colors)} hex colors. Sample: {list(colors)[:15]}")
except Exception as e:
    print("Error:", e)
