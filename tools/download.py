"""Download every PDF of the alloschool course listed in index.txt.
Output: raw/<NN> <section>/<element-id> <title>.pdf and raw/manifest.json"""
import re, sys, os, json, time, html, urllib.request
sys.stdout.reconfigure(encoding='utf8')
ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(ROOT), 'raw')
UA = {'User-Agent': 'Mozilla/5.0'}
def get(url):
    for i in range(3):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except Exception as e:
            print('  retry', url, e); time.sleep(3)
    return None
def safe(s): return re.sub(r'[\/:*?"<>|]', '-', s).strip()[:100]
sections, cur = [], None
for line in open(os.path.join(ROOT, 'index.txt'), encoding='utf8'):
    if line.startswith('== SECTION:'):
        cur = {'name': line.split(':', 1)[1].strip(), 'items': []}; sections.append(cur)
    elif line.strip():
        eid, title = line.strip().split(' ', 1); cur['items'].append({'id': eid, 'title': title})
manifest_path = os.path.join(OUT, 'manifest.json')
for si, sec in enumerate(sections):
    d = os.path.join(OUT, f'{si:02d} {safe(sec["name"])}'); os.makedirs(d, exist_ok=True)
    sec['dir'] = os.path.relpath(d, OUT)
    for it in sec['items']:
        it['files'] = []
        page = get(f'https://www.alloschool.com/element/{it["id"]}')
        time.sleep(0.7)
        if not page: continue
        links = sorted(set(re.findall(r'href="(https://www\.alloschool\.com/assets/documents/[^"]+\.pdf)"', page.decode('utf8', 'replace'))))
        for k, url in enumerate(links):
            fn = safe(f'{it["id"]} {it["title"]}') + (f' ({k+1})' if len(links) > 1 else '') + '.pdf'
            p = os.path.join(d, fn)
            if not os.path.exists(p):
                data = get(url); time.sleep(0.7)
                if not data or not data.startswith(b'%PDF'): print('  NOT PDF', url); continue
                open(p, 'wb').write(data)
            it['files'].append(os.path.relpath(p, OUT)); it.setdefault('urls', []).append(url)
        print(si, it['id'], len(links), it['title'][:60], flush=True)
    json.dump(sections, open(manifest_path, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('DONE')
