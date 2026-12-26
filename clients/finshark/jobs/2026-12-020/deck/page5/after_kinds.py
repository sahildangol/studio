"""Page 6 "after" picture for the consultancy and legal pitches: after.html with another topic -> ../assets/after_<kind>.webp. Usage: engine/.venv/bin/python page5/after_kinds.py"""
import os, re, subprocess, sys, tempfile
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, ".."); sys.dont_write_bytecode = True
from PIL import Image
from kinds import KINDS
base = open("after.html").read(); t = tempfile.mkdtemp()
TICK = '<svg width="24" height="24" style="flex:none"><circle cx="12" cy="12" r="12" fill="#1f6247"/><path d="M7 12.5l3.500 3.500 7-7.500" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
FRONT = {"passport": '<rect x="46" y="6" width="128" height="172" rx="14" fill="#1f6247" stroke="#0c1210" stroke-width="5"/><circle cx="110" cy="78" r="33" fill="none" stroke="#ffd23f" stroke-width="6"/><path d="M77 78H143M110 45c-20 18-20 48 0 66M110 45c20 18 20 48 0 66" stroke="#ffd23f" stroke-width="5" fill="none"/><text x="110" y="146" font-family="Pop" font-weight="800" font-size="19" text-anchor="middle" fill="#ffd23f">PASSPORT</text>',
         "contract": '<rect x="46" y="6" width="128" height="172" rx="12" fill="#fff" stroke="#0c1210" stroke-width="5"/><text x="110" y="42" font-family="Pop" font-weight="800" font-size="21" text-anchor="middle" fill="#15171c">Contract</text><path d="M66 64H154M66 100H140" stroke="#ddd6c9" stroke-width="9" stroke-linecap="round"/><path d="M66 82H154" stroke="#ffd23f" stroke-width="9" stroke-linecap="round"/><path d="M68 150c8-28 18-20 14-4s14 8 20-6 12 10 30 0" stroke="#1f6247" stroke-width="6" fill="none" stroke-linecap="round"/>'}
COIN = {"passport": '<path d="M36 60L82 36 64 84 56 66z" fill="#16241f" stroke="#16241f" stroke-width="4" stroke-linejoin="round"/>', "contract": '<path d="M36 58l15 15 29-31" stroke="#16241f" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'}
def swap(h, a, b, new):
    i = h.index(a); return h[:i] + new + h[h.index(b, i):]
for k, v in KINDS.items():
    if "after" not in v: continue
    a = v["after"]; f = a["front"]
    h = base.replace('<div class="ttl">Gold</div>', f'<div class="ttl">{a["ttl"]}</div>').replace("bhau <em>kasari tokinchha?</em>", f'{a["cap"][0]} <em>{a["cap"][1]}</em>')
    rows = "".join(f'<div style="display:flex;align-items:center;gap:9px;margin-top:13px;font-weight:700;font-size:19px;line-height:1.2;white-space:nowrap">{TICK}{x}</div>' for x in a["card"][1])
    h = swap(h, '<div style="display:flex;justify-content:space-between', "\n\n<!-- gold bars", f'<div style="font-weight:800;font-size:21px;line-height:1">{a["card"][0]}</div>{rows}</div>')
    h = re.sub(r'(<svg class="abs" style="left:0;top:786px;.*?viewBox="0 0 250 190">).*?</svg>', lambda m: m[1] + f'<g transform="rotate(-8 110 92)">{FRONT[f]}</g></svg>', h, flags=re.S)
    h = re.sub(r'<text x="57" y="73".*?</text>', COIN[f], h).replace('fill="#c98500"/><circle cx="57" cy="57" r="54" fill="#ffd23f"/><circle cx="57" cy="57" r="42" fill="none" stroke="#eda80c"', 'fill="#1f6247"/><circle cx="57" cy="57" r="54" fill="#9fe3c4"/><circle cx="57" cy="57" r="42" fill="none" stroke="#6cc3a0"')
    assert h != base and "Sun ko" not in h and "#bar" not in h
    open("_kind.html", "w").write(h)
    subprocess.run(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless", "--disable-gpu", f"--user-data-dir={t}/p", "--hide-scrollbars", "--allow-file-access-from-files", "--window-size=900,1080", "--force-device-scale-factor=2.4", "--default-background-color=00000000", "--virtual-time-budget=4000", f"--screenshot={t}/{k}.png", f"file://{os.getcwd()}/_kind.html"], stderr=subprocess.DEVNULL, check=True, timeout=90)
    os.remove("_kind.html"); Image.open(f"{t}/{k}.png").save(f"../assets/after_{k}.webp", quality=92, method=6); print(k)
