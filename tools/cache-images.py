"""Mirror existing, selected reference images for cross-device delivery.
Only use the original reference candidates; keep attribution in the manifest.
"""
import concurrent.futures as cf
import hashlib, io, json, os, pathlib, subprocess, threading, time, urllib.request, urllib.parse
from PIL import Image, ImageOps
import cairosvg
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
        if b'<svg' in raw[:4096] or b'<svg' in raw[:4096].lower():
            raw=cairosvg.svg2png(bytestring=raw,output_width=600,output_height=600,unsafe=False)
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
        params=urllib.parse.urlencode({'action':'query','format':'json','formatversion':'2','redirects':'1','titles':'|'.join(spec['titles']),'prop':'pageimages|pageprops|pageterms','wbptterms':'description','piprop':'thumbnail','pithumbsize':'480','pilicense':'any' if entry['category'] in ('movies','games','tv','anime','dc','starwars','pokemon') else 'free'})
        req=urllib.request.Request('https://en.wikipedia.org/w/api.php?'+params,headers={'User-Agent':'DraftRoom/1.0 (github.com/siddhj997/draft-room)'})
        with urllib.request.urlopen(req,timeout=8) as resp:d=json.load(resp)
        def appropriate(p):
            c=entry['category'];detail=' '.join([p['title'],*p.get('terms',{}).get('description',[])])
            if c in ('nba','nba_modern','wnba','nfl','soccer','mlb','nhl','tennis','f1','golf'):
                return any(x in detail.lower() for x in ('player','athlete','racing','driver','golfer','footballer','tennis','basketball','baseball','hockey','quarterback','coach'))
            return False
        return [{'src':p['thumbnail']['source'],'file':'https://en.wikipedia.org/wiki/'+urllib.parse.quote(p['title'].replace(' ','_')),'label':spec['label']} for p in d.get('query',{}).get('pages',[]) if p.get('thumbnail') and 'disambiguation' not in p.get('pageprops',{}) and appropriate(p)]
    except Exception:return []
def process(item):
    key,entry=item
    for ref in entry['refs']:
        filename=get(ref['src'])
        if filename:return key,{**ref,'local':'./image-cache/'+filename}
    # The original game already uses Wikipedia athlete photo fallbacks when
    # a direct reference is absent or fails. Do not invent replacement images.
    for ref in lookup(entry) if entry['category'] in ('nba','nba_modern','wnba','nfl','soccer','mlb','nhl','tennis','f1','golf') else []:
        filename=get(ref['src'])
        if filename:return key,{**ref,'local':'./image-cache/'+filename}
    return key,None
manifest_path=DEST/'index.js'
manifest=json.loads(manifest_path.read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';')) if manifest_path.exists() else {}
manifest={k:v for k,v in manifest.items() if k in entries and (DEST/pathlib.Path(v['local']).name).exists()}
remaining={k:v for k,v in entries.items() if k not in manifest}
print(f'{len(manifest)} previously cached; retrying {len(remaining)} unavailable entries.',flush=True)
# Multiple category entries often share a URL. Deduplicate downloads.
with cf.ThreadPoolExecutor(max_workers=70) as executor:
    for i,(key,ref) in enumerate(executor.map(process,remaining.items()),1):
        if ref:manifest[key]=ref
        if i%250==0:print(f'{i}/{len(remaining)} reviewed; {len(manifest)} cached',flush=True)
pool.shutdown()
(DEST/'index.js').write_text('window.DraftLocalImages='+json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
print(f'Cached {len(manifest)} of {len(entries)} entries; {len(list(DEST.glob("*.webp")))} distinct assets.',flush=True)
if len(manifest)<len(entries)*.5:raise SystemExit('Too few images accessible; retain existing live references.')
