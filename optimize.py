from pathlib import Path
from PIL import Image,ImageOps
import json
sizes={}
for p in Path('public').rglob('*.jpg'):
 im=ImageOps.exif_transpose(Image.open(p))
 if im.width<600: continue
 variants=[]
 for w in sorted({min(im.width,640),im.width}):
  f=p.with_suffix('.'+str(w)+'.webp')
  im.resize((w,round(im.height*w/im.width)),Image.Resampling.LANCZOS).save(f,quality=86,method=4)
  if f.stat().st_size<p.stat().st_size: variants.append('/'+f.relative_to('public').as_posix()+' '+str(w)+'w')
  else: f.unlink()
 if variants and variants[-1].endswith(' '+str(im.width)+'w'):sizes['/'+p.relative_to('public').as_posix()]=', '.join(variants)
Path('images.json').write_text(json.dumps(sizes))
print(len(sizes))
