import urllib.request
import urllib.parse
import re

def search(query):
    url = 'https://html.duckduckgo.com/html/?q=' + urllib.parse.quote(query)
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
    try:
        html = urllib.request.urlopen(req).read().decode('utf-8')
        snippets = re.findall(r'<a class="result__snippet[^>]*>(.*?)</a>', html, re.IGNORECASE | re.DOTALL)
        titles = re.findall(r'<h2 class="result__title">.*?<a[^>]*>(.*?)</a>', html, re.IGNORECASE | re.DOTALL)
        
        for t, s in zip(titles, snippets):
            t = re.sub(r'<[^>]+>', '', t).strip()
            s = re.sub(r'<[^>]+>', '', s).strip()
            print(f"TITLE: {t}\nSNIPPET: {s}\n")
    except Exception as e:
        print("Error:", e)

search('Andrej Karpathy "wiki" memory')
