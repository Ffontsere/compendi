import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import ROOT, OUT, SINGLE, BASE as _BASE, SAMPLE, launch_args
import sys, asyncio
from playwright.sync_api import sync_playwright
url, out = sys.argv[1], sys.argv[2]
w = int(sys.argv[3]) if len(sys.argv)>3 else 960
with sync_playwright() as p:
    b = p.chromium.launch(**launch_args())
    pg = b.new_page(viewport={'width': w, 'height': 900}, device_scale_factor=1)
    errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console:'+m.text) if m.type=='error' else None)
    pg.goto(url); pg.wait_for_timeout(1500)
    pg.screenshot(path=out, full_page=True)
    print('errors:', errs[:10])
    b.close()
