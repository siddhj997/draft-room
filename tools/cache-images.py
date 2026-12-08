"""Mirror existing, selected reference images for cross-device delivery.
Only use the original reference candidates; keep attribution in the manifest.
"""
import concurrent.futures as cf
import hashlib, io, json, os, pathlib, subprocess, threading, time, urllib.request, urllib.parse
from PIL import Image, ImageOps
ROOT=pathlib.Path(__file__).resolve().parents[1]
DEST=ROOT/'docs'/'image-cache'
DEST.mkdir(exist_ok=True)
entries=json.loads(subprocess.check_output(['node',str(ROOT/'tools/image-cache-index.cjs')]))
lock=threading.Lock()
url_cache={}
pool=cf.ThreadPoolExecutor(max_workers=40)
def download(url):
    if not url.startswith('https://'): return None
    key=hashlib.sha256(url.encode()).hexdigest()[:24]
    path=DEST/(key+'.webp')
    if path.exists(): return path.name
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'DraftRoom/1.0 (reference image cache; github.com/siddhj997/draft-room)','Accept':'image/avif,image/webp,image/png,image/jpeg,image/*'})
        with urllib.request.urlopen(req,timeout=9) as res:
            raw=res.read(12_000_001)
        if len(raw)>12_000_000:return None
        with Image.open(io.BytesIO(raw)) as im:
            im=ImageOps.exif_transpose(im)
            im.thumbnail((760,760),Image.Resampling.LANCZOS)
            im=im.convert('RGBA' if 'A' in im.getbands() else 'RGB')
            im.save(path,'WEBP',quality=83,method=3)
        return path.name
    except Exception:
        if path.exists():path.unlink()
        return None
def get(url):
    with lock:
        if url not in url_cache:url_cache[url]=pool.submit(download,url)
        f=url_cache[url]
    return f.result()
def lookup(entry):
    # Existing loader's fallback uses a Wikipedia page thumbnail.
    spec=entry.get('spec')
    if not spec:return []
    try:
        params=urllib.parse.urlencode({'action':'query','format':'json','formatversion':'2','redirects':'1','titles':'|'.join(spec['titles']),'prop':'pageimages|pageprops','piprop':'thumbnail','pithumbsize':'480','pilicense':'free'})
        req=urllib.request.Request('https://en.wikipedia.org/w/api.php?'+params,headers={'User-Agent':'DraftRoom/1.0 (github.com/siddhj997/draft-room)'})
        with urllib.request.urlopen(req,timeout=8) as resp:d=json.load(resp)
        return [{'src':p['thumbnail']['source'],'file':'https://en.wikipedia.org/wiki/'+urllib.parse.quote(p['title'].replace(' ','_')),'label':spec['label']} for p in d.get('query',{}).get('pages',[]) if p.get('thumbnail') and 'disambiguation' not in p.get('pageprops',{})]
    except Exception:return []
def process(item):
    key,entry=item
    for ref in entry['refs'] or lookup(entry):
        filename=get(ref['src'])
        if filename:return key,{**ref,'local':'./image-cache/'+filename}
    return key,None
manifest={}
# Multiple category entries often share a URL. Deduplicate downloads.
with cf.ThreadPoolExecutor(max_workers=70) as executor:
    for i,(key,ref) in enumerate(executor.map(process,entries.items()),1):
        if ref:manifest[key]=ref
        if i%250==0:print(f'{i}/{len(entries)} reviewed; {len(manifest)} cached',flush=True)
pool.shutdown()
(DEST/'index.js').write_text('window.DraftLocalImages='+json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
print(f'Cached {len(manifest)} of {len(entries)} entries; {len(list(DEST.glob("*.webp")))} distinct assets.',flush=True)
if len(manifest)<len(entries)*.5:raise SystemExit('Too few images accessible; retain existing live references.')
