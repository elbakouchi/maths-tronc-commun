"""Add YouTube video ids to raw/manifest.json for course pages that have no PDF."""
import re, sys, os, json, time, urllib.request
sys.stdout.reconfigure(encoding='utf8')
P = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'raw', 'manifest.json')
m = json.load(open(P, encoding='utf8'))
n = 0
for s in m:
    for it in s['items']:
        if it.get('files') or 'videos' in it: continue
        try:
            h = urllib.request.urlopen(urllib.request.Request(f'https://www.alloschool.com/element/{it["id"]}', headers={'User-Agent': 'Mozilla/5.0'}), timeout=60).read().decode('utf8', 'replace')
        except Exception as e:
            print('fail', it['id'], e); continue
        it['videos'] = list(dict.fromkeys(re.findall(r'youtube\.com/embed/([A-Za-z0-9_-]{11})', h)))
        n += len(it['videos']); time.sleep(0.7)
json.dump(m, open(P, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('videos', n)
