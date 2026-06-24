import urllib.request, urllib.parse, re, sys
from html.parser import HTMLParser

class DDGParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.in_result = False
        self.current_link = ""
        self.current_title = ""

    def handle_starttag(self, tag, attrs):
        if tag == 'a':
            attrs_dict = dict(attrs)
            if 'class' in attrs_dict and 'result-snippet' in attrs_dict['class']:
                href = attrs_dict.get('href', '')
                if href:
                    if href.startswith('//duckduckgo.com/l/?uddg='):
                        href = urllib.parse.unquote(href.split('uddg=')[1].split('&')[0])
                    self.links.append(href)

def search(query):
    url = 'https://html.duckduckgo.com/html/?q=' + urllib.parse.quote(query)
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
    try:
        html = urllib.request.urlopen(req).read().decode('utf-8')
        parser = DDGParser()
        parser.feed(html)
        return parser.links[:10]
    except Exception as e:
        return []

if __name__ == "__main__":
    links = search(sys.argv[1])
    for link in links:
        print(link)
