"""Check downloaded Release files. No network or login is required."""
from pathlib import Path
import hashlib,sys
def main():
 target=Path(sys.argv[1]).resolve() if len(sys.argv)==2 else Path(__file__).resolve().parent
 digestfile=target/'SHA256SUMS.txt'
 if not digestfile.is_file():digestfile=Path(__file__).resolve().parent/'SHA256SUMS.txt'
 checked=0
 for line in digestfile.read_text(encoding='utf-8-sig').splitlines():
  if not line.strip():continue
  digest,filename=line.split(None,1)
  if Path(filename).name!=filename or '/' in filename or '\\' in filename or ':' in filename:raise SystemExit('Invalid file name')
  p=target/filename
  if not p.is_file():
   print('Not downloaded:',filename)
   continue
  h=hashlib.sha256()
  with p.open('rb')as f:
   while chunk:=f.read(2**20):h.update(chunk)
  if h.hexdigest()!=digest:raise SystemExit('Mismatch. Download again: '+filename)
  print('OK',filename,flush=True)
  checked+=1
 if not checked:raise SystemExit('No downloaded archive in this folder')
 print('Verified',checked,'archive(s)')
if __name__=='__main__':main()