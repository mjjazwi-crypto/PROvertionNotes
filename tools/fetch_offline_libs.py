#!/usr/bin/env python3
"""اختياري: يحمّل OCR والخطوط إلى مجلد المشروع ليعمل التطبيق محلياً 100% بلا أي CDN.
التشغيل مرة واحدة على حاسوب متصل:  python3 tools/fetch_offline_libs.py
بعدها ارفع مجلدي lib/tess و fonts مع بقية الملفات."""
import os,re,urllib.request,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA='Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36'
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=60).read()
def save(p,b):
    os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'wb').write(b);print('ok',os.path.relpath(p,R),len(b)//1024,'KB')
T='https://cdn.jsdelivr.net/npm/tesseract.js@5.0.5/dist/worker.min.js'
save(R+'/lib/tess/worker.min.js',get(T))
C='https://cdn.jsdelivr.net/npm/tesseract.js-core@5.0.0/'
for f in ['tesseract-core.wasm.js','tesseract-core-simd.wasm.js','tesseract-core-lstm.wasm.js','tesseract-core-simd-lstm.wasm.js']:
    save(R+'/lib/tess/'+f,get(C+f))
for l in ['ara','eng']:
    save(R+'/lib/tess/lang/%s.traineddata.gz'%l,get('https://tessdata.projectnaptha.com/4.0.0_fast/%s.traineddata.gz'%l))
# fonts
idx=open(R+'/index.html',encoding='utf8').read()
m=re.search(r'href="(https://fonts\.googleapis\.com/css2[^"]+)"',idx)
if m:
    css=get(m.group(1).replace('&amp;','&')).decode()
    def fix(mm):
        u=mm.group(1);n=re.sub(r'[^A-Za-z0-9._-]','_',u.split('//')[1])[-60:]
        save(R+'/fonts/'+n,get(u));return 'url(%s)'%n
    css=re.sub(r'url\((https://[^)]+)\)',fix,css)
    save(R+'/fonts/fonts.css',css.encode())
    print('\nأضف في <head>:  <link rel="stylesheet" href="fonts/fonts.css">  (وأزل رابط Google Fonts)')
