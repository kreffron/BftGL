"""Join the campaign source files (src/campaign/NN_*.js, in order) into campaign.js (at the top level, next to index.html).
Edit the files in src/campaign, then run: python3 build_campaign.py"""
import os, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'src', 'campaign')
parts = sorted(f for f in os.listdir(src) if f.endswith('.js'))
out = ''.join(open(os.path.join(src, f), encoding='utf-8').read() for f in parts)
dst = os.path.join(here, 'campaign.js')
open(dst, 'w', encoding='utf-8').write(out)
ok = subprocess.run(['node', '--check', dst]).returncode == 0
print(f"campaign.js built from {len(parts)} files, {len(out)//1024} KB" + ('' if ok else ' -- SYNTAX ERROR'))
sys.exit(0 if ok else 1)
