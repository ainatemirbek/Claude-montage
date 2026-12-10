import json
from gen import *
def el(name, w, h, content):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{defs_common()}{content}</svg>'
    open(f"{OUT}/el_{name}.html","w").write(f'<!DOCTYPE html><html><head><style>html,body{{margin:0;background:transparent}}</style></head><body>{s}</body></html>')
    return [f"{OUT}/el_{name}.html", f"{OUT}/el_{name}.png", w, h]
jobs=[el("bant_kolokolchiki",800,420,ornament_cluster(400,170,1,7)),
      el("razdelitel_vetka",560,200,garland_divider(280,80,1)),
      el("ramka_kartochki",1080,1920,card()),
      el("sneg_overlay",1080,1920,snow(31,260)),
      el("prishepka_polaroid",420,760,polaroid(210,50,380,680,0,None))]
json.dump(jobs,open(f"{OUT}/eljobs.json","w"))
