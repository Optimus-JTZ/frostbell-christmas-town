"""Recover the source archives in this folder. Python 3.11+. No network needed."""
import hashlib,json,sys,zipfile,tempfile,os,shutil
from pathlib import Path
base=Path(__file__).resolve().parent
root=base/'Frostbell'
def hashfile(path):
 with path.open('rb')as f:return hashlib.file_digest(f,'sha256').hexdigest()
def restore():
 if sys.version_info<(3,11):sys.exit('Please install Python 3.11 or newer.')
 data=json.loads((base/'PACKS.json').read_text(encoding='utf8'))
 chosen=[]
 for name,record in data.items():
  f=base/name
  if not f.is_file():
   if int(name[:2])<=5:sys.exit('Missing essential game archive: '+name)
   print('Optional development archive absent:',name)
   continue
  if not name.endswith('.zip') or f.parent.resolve()!=base or f.is_symlink() or hashfile(f)!=record['sha256']:sys.exit('Check download: '+name)
  chosen.append(f)
 if not chosen:sys.exit('No archives found.')
 missing=[];validated=0
 with tempfile.TemporaryDirectory(dir=base)as directory:
  tmp=Path(directory)
  for path in chosen:
   with zipfile.ZipFile(path) as archive:
    for item in archive.infolist():
     key=item.filename
     p=tmp/key
     if not p.resolve().is_relative_to(tmp) or '\\' in key or ':' in key or '..' in key.split('/') or p.exists():
      sys.exit('Bad archive entry: '+key)
     archive.extract(item,tmp)
     validated+=1
  for f in tmp.rglob('*'):
   if not f.is_file():continue
   target=root/f.relative_to(tmp)
   if not target.resolve().is_relative_to(root.resolve()) or root.is_symlink():sys.exit('Unexpected destination')
   if target.exists():
    if not target.is_file() or hashfile(f)!=hashfile(target):sys.exit('Existing edits detected. Use a fresh folder: '+str(target))
   else:missing.append((f,target))
  for f,t in missing:
   t.parent.mkdir(exist_ok=True,parents=True)
   with t.open('xb') as new,f.open('rb') as original:shutil.copyfileobj(original,new)
 print('Recovered',validated,'files to',root)
 print('Start from that folder: python -X utf8 start.py --no-browser')
if __name__=='__main__':restore()