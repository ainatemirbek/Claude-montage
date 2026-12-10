import math, random, os, json

W, H = 1080, 1920
OUT = os.path.dirname(os.path.abspath(__file__)) + "/build"
os.makedirs(OUT, exist_ok=True)
FONTS = os.path.dirname(os.path.abspath(__file__)) + "/fonts"

# ---------------------------------------------------------------- helpers
def f(x):
    return f"{x:.1f}"

def defs_common():
    return """
<defs>
  <linearGradient id="room" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1c0d05"/><stop offset=".35" stop-color="#5a2f12"/>
    <stop offset=".62" stop-color="#7a4419"/><stop offset="1" stop-color="#2b1307"/>
  </linearGradient>
  <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0b1633"/><stop offset=".7" stop-color="#1b2f5e"/><stop offset="1" stop-color="#2c3f6e"/>
  </linearGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff1b8"/><stop offset=".35" stop-color="#e2b24f"/>
    <stop offset=".6" stop-color="#b9842a"/><stop offset="1" stop-color="#f3d07a"/>
  </linearGradient>
  <linearGradient id="goldV" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#e0ac45"/><stop offset="1" stop-color="#8a5a17"/>
  </linearGradient>
  <linearGradient id="ribbon" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3f8f4e"/><stop offset=".5" stop-color="#1f6233"/><stop offset="1" stop-color="#0f3a1d"/>
  </linearGradient>
  <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fbf5e8"/><stop offset=".5" stop-color="#f5ecd9"/><stop offset="1" stop-color="#efe2c8"/>
  </linearGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".95"/>
    <stop offset=".35" stop-color="#ffcf6b" stop-opacity=".45"/><stop offset="1" stop-color="#ffb43a" stop-opacity="0"/></radialGradient>
  <radialGradient id="bulb"><stop offset="0" stop-color="#fffbe9"/><stop offset=".25" stop-color="#fff0b5" stop-opacity=".95"/>
    <stop offset=".55" stop-color="#ffd879" stop-opacity=".35"/><stop offset="1" stop-color="#ffcf5a" stop-opacity="0"/></radialGradient>
  <radialGradient id="berry" cx=".35" cy=".35"><stop offset="0" stop-color="#ff8a7a"/><stop offset=".45" stop-color="#c8162b"/><stop offset="1" stop-color="#6d0614"/></radialGradient>
  <radialGradient id="ball" cx=".35" cy=".3"><stop offset="0" stop-color="#fff6d0"/><stop offset=".4" stop-color="#e0ad48"/><stop offset="1" stop-color="#7a4d12"/></radialGradient>
  <radialGradient id="vign" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
  <filter id="b3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="b18" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
  <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
    <feDropShadow dx="0" dy="14" stdDeviation="18" flood-color="#1a0a00" flood-opacity=".55"/></filter>
  <filter id="softshadow" x="-30%" y="-30%" width="160%" height="160%">
    <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000" flood-opacity=".35"/></filter>
  <filter id="paperTex" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .55  0 0 0 0 .42  0 0 0 0 .25  0 0 0 .07 0" result="t"/>
    <feComposite in="t" in2="SourceGraphic" operator="in" result="tc"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="tc"/></feMerge>
  </filter>
</defs>"""

# ---------------------------------------------------------------- ballroom
def ballroom(seed=1, tables=True):
    r = random.Random(seed)
    s = [f'<rect width="{W}" height="{H}" fill="url(#room)"/>']
    # arched windows
    def window(x, y, w, h):
        g = []
        p = f"M{x},{y+h} V{y+w/2} A{w/2},{w/2} 0 0 1 {x+w},{y+w/2} V{y+h} Z"
        g.append(f'<path d="{p}" fill="url(#night)"/>')
        for _ in range(26):  # city lights / stars
            cx, cy = x + r.random()*w, y + w/2 + r.random()*(h - w/2)
            g.append(f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r.uniform(1,3))}" fill="#9fc0ff" opacity="{f(r.uniform(.3,.9))}"/>')
        g.append(f'<path d="{p}" fill="none" stroke="#c99a48" stroke-width="10"/>')
        g.append(f'<line x1="{x+w/2}" y1="{y}" x2="{x+w/2}" y2="{y+h}" stroke="#b88a3c" stroke-width="5"/>')
        for k in range(1, 4):
            yy = y + w/2 + (h - w/2)*k/4
            g.append(f'<line x1="{x}" y1="{f(yy)}" x2="{x+w}" y2="{f(yy)}" stroke="#b88a3c" stroke-width="4"/>')
        # curtains
        g.append(f'<path d="M{x-40},{y-30} Q{x+20},{y+h*.5} {x-10},{y+h+20} L{x-60},{y+h+20} Z" fill="#7a3d12" opacity=".9"/>')
        g.append(f'<path d="M{x+w+40},{y-30} Q{x+w-20},{y+h*.5} {x+w+10},{y+h+20} L{x+w+60},{y+h+20} Z" fill="#7a3d12" opacity=".9"/>')
        return "".join(g)
    for (x, w) in [(-60, 230), (300, 200), (580, 200), (910, 230)]:
        s.append(window(x, 330, w, 820))
    # columns
    for x in [215, 520, 830]:
        s.append(f'<rect x="{x-22}" y="250" width="44" height="1000" fill="url(#goldV)" opacity=".55"/>')
    # ceiling cornice
    s.append(f'<rect x="0" y="230" width="{W}" height="30" fill="url(#gold)" opacity=".6"/>')
    s.append(f'<rect x="0" y="0" width="{W}" height="230" fill="#2a1408"/>')
    # chandeliers
    for (cx, cy, sc) in [(250, 150, 1), (830, 150, 1), (540, 90, 1.3)]:
        s.append(f'<ellipse cx="{cx}" cy="{cy+30}" rx="{230*sc}" ry="{150*sc}" fill="url(#glow)"/>')
        for i in range(40):
            a = r.uniform(0, math.pi)
            rr = r.uniform(30, 120)*sc
            s.append(f'<circle cx="{f(cx+math.cos(a)*rr)}" cy="{f(cy+math.sin(a)*rr*.5+10)}" r="{f(r.uniform(2,5))}" fill="#fff6d8" opacity="{f(r.uniform(.6,1))}"/>')
    # floor & tables
    s.append(f'<rect x="0" y="1180" width="{W}" height="{H-1180}" fill="#3d1d09" opacity=".55"/>')
    if tables:
        tb = []
        for (cx, cy, rx) in [(120, 1330, 170), (960, 1330, 170), (540, 1290, 140), (60, 1560, 220), (1020, 1560, 220)]:
            tb.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{rx*.28}" fill="#f6ead2"/>')
            tb.append(f'<path d="M{cx-rx},{cy} Q{cx-rx*.9},{cy+rx*.8} {cx-rx*.8},{cy+rx*.9} H{cx+rx*.8} Q{cx+rx*.9},{cy+rx*.8} {cx+rx},{cy} Z" fill="#e8d6b2"/>')
            for k in range(3):
                tb.append(f'<circle cx="{cx-40+k*40}" cy="{cy-30}" r="10" fill="#ffe39a"/>')
        s.append(f'<g filter="url(#b8)" opacity=".85">{"".join(tb)}</g>')
    # bokeh
    for blur, n, rmin, rmax in [("b18", 40, 25, 70), ("b8", 70, 8, 26), ("b3", 90, 2, 7)]:
        g = []
        for _ in range(n):
            cx, cy = r.uniform(0, W), r.uniform(0, H)
            col = r.choice(["#ffe6a3", "#ffd27a", "#fff3d6", "#f5b955"])
            g.append(f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r.uniform(rmin,rmax))}" fill="{col}" opacity="{f(r.uniform(.15,.55))}"/>')
        s.append(f'<g filter="url(#{blur})">{"".join(g)}</g>')
    s.append(f'<rect width="{W}" height="{H}" fill="url(#vign)"/>')
    return "".join(s)

# ---------------------------------------------------------------- foliage & ornaments
def sprig(x, y, ang, length, r, scale=1.0):
    a = math.radians(ang)
    dx, dy = math.cos(a), math.sin(a)
    ex, ey = x + dx*length, y + dy*length
    out = [f'<line x1="{f(x)}" y1="{f(y)}" x2="{f(ex)}" y2="{f(ey)}" stroke="#4a3018" stroke-width="{f(4*scale)}" stroke-linecap="round"/>']
    steps = int(length / (6*scale))
    for i in range(steps):
        t = i/steps
        px, py = x + dx*length*t, y + dy*length*t
        nl = (22 + 14*math.sin(math.pi*min(1, t*1.2)))*scale*(1 - .35*t)
        for side in (-1, 1):
            na = a + side*math.radians(r.uniform(40, 62))
            col = r.choice(["#1d4d27", "#24602f", "#2f7a3a", "#16401f", "#3b8a45"])
            out.append(f'<line x1="{f(px)}" y1="{f(py)}" x2="{f(px+math.cos(na)*nl)}" y2="{f(py+math.sin(na)*nl)}" stroke="{col}" stroke-width="{f(3*scale)}" stroke-linecap="round"/>')
    return "".join(out)

def bell(cx, cy, s=1.0, rot=0):
    p = (f"M{-30*s},{36*s} C{-26*s},{8*s} {-22*s},{-28*s} 0,{-30*s} C{22*s},{-28*s} {26*s},{8*s} {30*s},{36*s} "
         f"Q{34*s},{44*s} {38*s},{46*s} L{-38*s},{46*s} Q{-34*s},{44*s} {-30*s},{36*s} Z")
    return (f'<g transform="translate({f(cx)},{f(cy)}) rotate({rot})" filter="url(#softshadow)">'
            f'<circle cx="0" cy="{-34*s}" r="{6*s}" fill="none" stroke="#b8862f" stroke-width="{3*s}"/>'
            f'<path d="{p}" fill="url(#gold)" stroke="#8a5d18" stroke-width="{1.5*s}"/>'
            f'<path d="M{-14*s},{-18*s} C{-18*s},0 {-20*s},{20*s} {-22*s},{36*s}" stroke="#fff6cf" stroke-width="{4*s}" fill="none" opacity=".7" stroke-linecap="round"/>'
            f'<ellipse cx="0" cy="{46*s}" rx="{38*s}" ry="{5*s}" fill="#9b6a1f"/>'
            f'<circle cx="0" cy="{52*s}" r="{8*s}" fill="url(#ball)"/></g>')

def bow(cx, cy, s=1.0):
    def P(pts):
        return " ".join(pts)
    L = (f"M{cx},{cy} C{cx-50*s},{cy-80*s} {cx-170*s},{cy-80*s} {cx-160*s},{cy-10*s} "
         f"C{cx-150*s},{cy+40*s} {cx-60*s},{cy+30*s} {cx},{cy} Z")
    R = (f"M{cx},{cy} C{cx+50*s},{cy-80*s} {cx+170*s},{cy-80*s} {cx+160*s},{cy-10*s} "
         f"C{cx+150*s},{cy+40*s} {cx+60*s},{cy+30*s} {cx},{cy} Z")
    TL = (f"M{cx-8*s},{cy+8*s} C{cx-40*s},{cy+60*s} {cx-70*s},{cy+100*s} {cx-95*s},{cy+150*s} "
          f"L{cx-70*s},{cy+138*s} L{cx-58*s},{cy+165*s} C{cx-40*s},{cy+110*s} {cx-15*s},{cy+60*s} {cx+8*s},{cy+10*s} Z")
    TR = (f"M{cx+8*s},{cy+8*s} C{cx+40*s},{cy+60*s} {cx+70*s},{cy+100*s} {cx+95*s},{cy+150*s} "
          f"L{cx+70*s},{cy+138*s} L{cx+58*s},{cy+165*s} C{cx+40*s},{cy+110*s} {cx+15*s},{cy+60*s} {cx-8*s},{cy+10*s} Z")
    hl = (f'<path d="M{cx-30*s},{cy-25*s} C{cx-70*s},{cy-58*s} {cx-130*s},{cy-55*s} {cx-140*s},{cy-20*s}" stroke="#7fd08a" stroke-width="{5*s}" fill="none" opacity=".5" stroke-linecap="round"/>'
          f'<path d="M{cx+30*s},{cy-25*s} C{cx+70*s},{cy-58*s} {cx+130*s},{cy-55*s} {cx+140*s},{cy-20*s}" stroke="#7fd08a" stroke-width="{5*s}" fill="none" opacity=".5" stroke-linecap="round"/>')
    edge = f'stroke="#d9b45a" stroke-width="{2.5*s}"'
    return (f'<g filter="url(#softshadow)"><path d="{TL}" fill="url(#ribbon)" {edge}/><path d="{TR}" fill="url(#ribbon)" {edge}/>'
            f'<path d="{L}" fill="url(#ribbon)" {edge}/><path d="{R}" fill="url(#ribbon)" {edge}/>{hl}'
            f'<ellipse cx="{cx}" cy="{cy}" rx="{26*s}" ry="{30*s}" fill="url(#ribbon)" {edge}/></g>')

def berries(cx, cy, r, n=3, s=1.0):
    out = []
    for _ in range(n):
        out.append(f'<circle cx="{f(cx+r.uniform(-14,14)*s)}" cy="{f(cy+r.uniform(-10,10)*s)}" r="{f(9*s)}" fill="url(#berry)"/>')
    return "".join(out)

def ornament_cluster(cx, cy, s=1.0, seed=7):
    """Bow with bells and pine – top decoration of the card."""
    r = random.Random(seed)
    g = []
    for ang, ln in [(180, 300), (195, 250), (168, 230), (210, 170), (150, 160), (0, 300), (-15, 250), (12, 230), (-30, 170), (30, 160)]:
        g.append(sprig(cx, cy, ang, ln*s, r, s))
    for ang, ln in [(-150, 120), (-30, 120), (-100, 90), (-80, 90)]:
        g.append(sprig(cx, cy, ang, ln*s, r, s*.9))
    g.append(f'<g filter="url(#softshadow)">')
    for dx in (-170, -120, 130, 175, -230, 235):
        g.append(berries(cx+dx*s, cy+r.uniform(-25, 25)*s, r, 3, s))
    for dx, dy, rr in [(-75, 40, 16), (95, 35, 14), (-200, -10, 12), (210, 5, 12)]:
        g.append(f'<circle cx="{cx+dx*s}" cy="{cy+dy*s}" r="{rr*s}" fill="url(#ball)"/>')
    g.append('</g>')
    g.append(bell(cx-48*s, cy+70*s, 1.05*s, 12))
    g.append(bell(cx+48*s, cy+70*s, 1.05*s, -12))
    g.append(bow(cx, cy-6*s, s))
    return "".join(g)

def garland_divider(cx, cy, s=1.0, seed=11):
    r = random.Random(seed)
    g = []
    for ang, ln in [(180, 210), (172, 150), (190, 140), (0, 210), (8, 150), (-10, 140)]:
        g.append(sprig(cx, cy, ang, ln*s, r, s*.8))
    g.append(berries(cx-110*s, cy+4*s, r, 3, s*.8) + berries(cx+110*s, cy+4*s, r, 3, s*.8))
    g.append(bell(cx-34*s, cy+38*s, .7*s, 14) + bell(cx+34*s, cy+38*s, .7*s, -14))
    g.append(bow(cx, cy-4*s, .55*s))
    return "".join(g)

def card_path(x0, y0, x1, y1, rr):
    return (f"M{x0+rr},{y0} H{x1-rr} A{rr},{rr} 0 0 0 {x1},{y0+rr} V{y1-rr} A{rr},{rr} 0 0 0 {x1-rr},{y1} "
            f"H{x0+rr} A{rr},{rr} 0 0 0 {x0},{y1-rr} V{y0+rr} A{rr},{rr} 0 0 0 {x0+rr},{y0} Z")

def card(x0=80, y0=230, x1=1000, y1=1760):
    s = [f'<path d="{card_path(x0,y0,x1,y1,56)}" fill="url(#paper)" filter="url(#shadow)"/>',
         f'<path d="{card_path(x0,y0,x1,y1,56)}" fill="url(#paper)" filter="url(#paperTex)"/>',
         f'<path d="{card_path(x0+22,y0+22,x1-22,y1-22,40)}" fill="none" stroke="#c4a26a" stroke-width="3"/>',
         f'<path d="{card_path(x0+32,y0+32,x1-32,y1-32,32)}" fill="none" stroke="#c4a26a" stroke-width="1.2"/>']
    # small corner flourishes
    for (cx, cy, sx, sy) in [(x0+60, y0+60, 1, 1), (x1-60, y0+60, -1, 1), (x0+60, y1-60, 1, -1), (x1-60, y1-60, -1, -1)]:
        s.append(f'<g transform="translate({cx},{cy}) scale({sx},{sy})" fill="none" stroke="#b8935a" stroke-width="2.2" stroke-linecap="round">'
                 f'<path d="M0,40 C0,10 10,0 40,0"/><path d="M10,52 C12,22 22,12 52,10"/><circle cx="14" cy="14" r="4" fill="#c9a865" stroke="none"/></g>')
    return "".join(s)

def snow(seed=3, n=140):
    r = random.Random(seed)
    g = []
    for _ in range(n):
        g.append(f'<circle cx="{f(r.uniform(0,W))}" cy="{f(r.uniform(0,H))}" r="{f(r.uniform(1.5,6))}" fill="#fff" opacity="{f(r.uniform(.35,.9))}"/>')
    return f'<g filter="url(#b3)" opacity=".9">{"".join(g[:n//2])}</g><g>{"".join(g[n//2:])}</g>'

def photo_placeholder(x, y, w, h, arch=True, label=True):
    p = (f"M{x},{y+h} V{y+w/2} A{w/2},{w/2} 0 0 1 {x+w},{y+w/2} V{y+h} Z" if arch
         else f"M{x},{y} H{x+w} V{y+h} H{x} Z")
    out = [f'<path d="{p}" fill="#efe3cb"/>']
    if label:
        cx, cy = x+w/2, y+h*.55
        out.append(f'<g opacity=".45" fill="#9b7f55"><circle cx="{cx-70}" cy="{cy-120}" r="44"/><path d="M{cx-150},{cy+40} C{cx-150},{cy-50} {cx+10},{cy-50} {cx+10},{cy+40} Z"/>'
                   f'<circle cx="{cx+70}" cy="{cy-110}" r="40"/><path d="M{cx-5},{cy+40} C{cx-5},{cy-45} {cx+145},{cy-45} {cx+150},{cy+40} Z"/></g>')
    return "".join(out), p

def gold_frame(p):
    return (f'<path d="{p}" fill="none" stroke="url(#gold)" stroke-width="18" filter="url(#softshadow)"/>'
            f'<path d="{p}" fill="none" stroke="#fff2c2" stroke-width="2" opacity=".8"/>')

def string_lights(seed=5):
    r = random.Random(seed)
    s = [f'<rect width="{W}" height="{H}" fill="#a39a8b"/>',
         f'<radialGradient id="tl" cx=".5" cy=".3" r=".9"><stop offset="0" stop-color="#d8cfbe"/><stop offset="1" stop-color="#6f675b"/></radialGradient>',
         f'<rect width="{W}" height="{H}" fill="url(#tl)"/>']
    g = []
    for _ in range(60):
        g.append(f'<circle cx="{f(r.uniform(0,W))}" cy="{f(r.uniform(0,H))}" r="{f(r.uniform(10,60))}" fill="#fff4d6" opacity="{f(r.uniform(.08,.3))}"/>')
    s.append(f'<g filter="url(#b18)">{"".join(g)}</g>')
    wires = [((-40, 560), (540, 1000), (1120, 540)), ((-40, 300), (540, 640), (1120, 280))]
    pts_all = []
    for (a, c, b) in wires:
        s.append(f'<path d="M{a[0]},{a[1]} Q{c[0]},{c[1]} {b[0]},{b[1]}" fill="none" stroke="#f4efe6" stroke-width="3"/>')
        for i in range(1, 14):
            t = i/14
            x = (1-t)**2*a[0] + 2*(1-t)*t*c[0] + t*t*b[0]
            y = (1-t)**2*a[1] + 2*(1-t)*t*c[1] + t*t*b[1]
            s.append(f'<circle cx="{f(x)}" cy="{f(y+12)}" r="46" fill="url(#bulb)"/><circle cx="{f(x)}" cy="{f(y+12)}" r="7" fill="#fffdf2"/>')
        pts_all.append((a, c, b))
    return "".join(s), pts_all

def qpoint(w, t):
    a, c, b = w
    return ((1-t)**2*a[0] + 2*(1-t)*t*c[0] + t*t*b[0], (1-t)**2*a[1] + 2*(1-t)*t*c[1] + t*t*b[1])

def polaroid(x, y, w, h, rot, img=None):
    inner = (f'<image href="{img}" x="{-w/2+16}" y="16" width="{w-32}" height="{h-32}" preserveAspectRatio="xMidYMid slice"/>' if img
             else f'<rect x="{-w/2+16}" y="16" width="{w-32}" height="{h-32}" fill="#efe3cb"/>')
    pin = ('<g><rect x="-11" y="-38" width="22" height="70" rx="4" fill="#c79a63" stroke="#8b6337" stroke-width="2"/>'
           '<line x1="0" y1="-34" x2="0" y2="28" stroke="#8b6337" stroke-width="1.5"/><circle cx="0" cy="-8" r="4" fill="#9aa1a6"/></g>')
    return (f'<g transform="translate({f(x)},{f(y)}) rotate({rot})">'
            f'<rect x="{-w/2}" y="0" width="{w}" height="{h}" fill="#fbfaf7" filter="url(#shadow)"/>{inner}{pin}</g>')

# ---------------------------------------------------------------- pages
TEXT_CSS = """
@font-face{font-family:'CG';src:url('FONTS/CG-SemiBoldItalic.ttf');font-style:italic;font-weight:600}
@font-face{font-family:'CG';src:url('FONTS/CG-BoldItalic.ttf');font-style:italic;font-weight:700}
@font-face{font-family:'CG';src:url('FONTS/CG-Medium.ttf');font-weight:500}
@font-face{font-family:'CSC';src:url('FONTS/CSC-SemiBold.ttf');font-weight:600}
@font-face{font-family:'CSC';src:url('FONTS/CSC-Bold.ttf');font-weight:700}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#000}
.page{position:relative;width:1080px;height:1920px;overflow:hidden}
.page>svg,.page>img.bg{position:absolute;inset:0;width:1080px;height:1920px}
.t{position:absolute;left:0;right:0;text-align:center}
.script{font-family:'CG';font-style:italic;font-weight:700;color:#2e6a3a;font-size:104px;line-height:1.0}
.body{font-family:'CSC';font-weight:600;color:#6f604f;font-size:50px;line-height:1.38;letter-spacing:2px;padding:0 150px}
.big{font-family:'CSC';font-weight:700;color:#5d4e3e;font-size:58px;line-height:1.3;letter-spacing:2px}
.goldtitle{font-family:'CSC';font-weight:700;font-size:76px;line-height:1.1;letter-spacing:3px;color:#ffe9a6;
  text-shadow:0 0 18px rgba(255,200,80,.85),0 0 4px #8a5a10,0 3px 0 #6b430c}
.goldscript{font-family:'CG';font-style:italic;font-weight:700;font-size:120px;color:#fff1c0;
  text-shadow:0 0 22px rgba(255,190,70,.9),0 3px 0 #6b430c}
.contact{position:absolute;left:150px;right:150px;bottom:40px;background:rgba(255,255,255,.94);border-radius:26px;
  padding:12px 10px 14px;text-align:center;font-family:'CG';font-weight:500;color:#2b2016;font-size:36px;line-height:1.2;
  box-shadow:0 4px 16px rgba(0,0,0,.35)}
"""

# Sample text (Kazakh). Everything here is editable in Canva.
TXT = {
    "team": "№ 25 мектеп-гимназия<br>ұжымы",
    "cover_script": "Жаңа жыл кеші",
    "year": "2027",
    "greet": "Құрметті<br>әріптестер!",
    "invite": "Сіздерді Жаңа жылға арналған салтанатты кешімізге шақырамыз! Жарқын көңіл-күй, әсем әуен мен ұмытылмас сәттер сізді күтеді!",
    "dress_h": "Дресс-код:",
    "dress": "Жарқыраған кештік көйлектер мен сәнді костюмдер",
    "time_h": "Кеш уақыты:",
    "date": "24 желтоқсан 2026 ж.<br>сағат 18:00-де",
    "place_h": "Өтетін орны:",
    "place": "«Grand Hall»<br>мейрамханасы",
    "addr": "Абай даңғылы, 10",
    "final_h": "Сіздерді<br>асыға күтеміз!",
    "final": "Жаңа жылыңызбен!<br>Құрметпен, ұйымдастырушылар",
    "contact": "+7 (7__) ___-__-__ · @your_instagram<br>Шақыру билетіне тапсырыс беріңіз",
}

def svg(content):
    return f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{defs_common()}{content}</svg>'

def page_cover():
    ph, p = photo_placeholder(130, 470, 820, 1060)
    art = ballroom(21) + ph + gold_frame(p) + ornament_cluster(540, 470, .9, 3) + snow(9, 90)
    text = (f'<div class="t goldtitle" style="top:110px">{TXT["team"]}</div>'
            f'<div class="t goldscript" style="top:1555px">{TXT["cover_script"]}</div>'
            f'<div class="t goldtitle" style="top:1688px;font-size:64px;letter-spacing:12px">{TXT["year"]}</div>')
    return art, text

def page_greet():
    art = ballroom(5) + card() + ornament_cluster(540, 240, 1, 7) + snow(4, 110)
    text = (f'<div class="t script" style="top:470px">{TXT["greet"]}</div>'
            f'<div class="t body" style="top:760px">{TXT["invite"]}</div>')
    return art, text

def page_dress():
    ph, p = photo_placeholder(250, 1040, 580, 620, arch=True)
    art = ballroom(6) + card() + ornament_cluster(540, 240, 1, 8) + ph + f'<path d="{p}" fill="none" stroke="#c4a26a" stroke-width="4"/>' + snow(5, 110)
    text = (f'<div class="t script" style="top:500px">{TXT["dress_h"]}</div>'
            f'<div class="t body" style="top:660px;padding:0 170px;font-size:54px">{TXT["dress"]}</div>')
    return art, text

def page_info():
    art = ballroom(7) + card() + ornament_cluster(540, 240, 1, 9) + garland_divider(540, 1050, 1) + snow(6, 110)
    text = (f'<div class="t script" style="top:500px;font-size:92px">{TXT["time_h"]}</div>'
            f'<div class="t big" style="top:640px">{TXT["date"]}</div>'
            f'<div class="t script" style="top:1170px;font-size:92px">{TXT["place_h"]}</div>'
            f'<div class="t big" style="top:1300px">{TXT["place"]}</div>'
            f'<div class="t body" style="top:1500px">{TXT["addr"]}</div>')
    return art, text

def page_final():
    ph, p = photo_placeholder(250, 900, 580, 720, arch=True)
    art = ballroom(8) + card() + ornament_cluster(540, 240, 1, 10) + ph + f'<path d="{p}" fill="none" stroke="#c4a26a" stroke-width="4"/>' + snow(7, 110)
    text = (f'<div class="t script" style="top:480px">{TXT["final_h"]}</div>'
            f'<div class="t body" style="top:720px;font-size:46px">{TXT["final"]}</div>')
    return art, text

def page_lights(imgs):
    base, wires = string_lights()
    w1, w2 = wires
    pols = []
    specs = [(w2, .24, 330, 560, -7), (w1, .5, 420, 700, 3), (w2, .78, 330, 560, 7)]
    for i, (w, t, pw, phh, rot) in enumerate(specs):
        x, y = qpoint(w, t)
        pols.append((i, polaroid(x, y+10, pw, phh, rot, imgs[i] if imgs else None)))
    pols = [p for i, p in sorted(pols, key=lambda q: q[0] == 1)]
    art = base + "".join(pols) + snow(12, 120)
    return art, ""

PAGES = [("01_oblozhka", page_cover), ("02_perehod_girlyanda", None), ("03_privetstvie", page_greet),
         ("04_dress_kod", page_dress), ("05_data_mesto", page_info), ("06_final", page_final)]

def html(art, text, with_text, contact=True, bg_img=None):
    css = TEXT_CSS.replace("FONTS", "file://" + FONTS)
    layer = (f'<img class="bg" src="{bg_img}">' if bg_img else svg(art))
    t = text if with_text else ""
    c = f'<div class="contact">{TXT["contact"]}</div>' if (with_text and contact) else ""
    return f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{css}</style></head><body><div class="page">{layer}{t}{c}</div></body></html>'

if __name__ == "__main__":
    import sys
    stage = sys.argv[1]
    jobs = []
    if stage == "1":  # all but lights
        for name, fn in PAGES:
            if fn is None: continue
            art, text = fn()
            for mode in ("bg", "full"):
                path = f"{OUT}/{name}_{mode}.html"
                open(path, "w").write(html(art, text, mode == "full"))
                jobs.append([path, f"{OUT}/{name}_{mode}.png"])
            json.dump({"name": name, "text": text}, open(f"{OUT}/{name}_text.json", "w"))
    elif stage == "2":  # lights page with thumbnails of other pages
        imgs = [f"file://{OUT}/01_oblozhka_full.png", f"file://{OUT}/03_privetstvie_full.png", f"file://{OUT}/05_data_mesto_full.png"]
        art, _ = page_lights(imgs)
        open(f"{OUT}/02_perehod_girlyanda_full.html", "w").write(html(art, "", True))
        jobs.append([f"{OUT}/02_perehod_girlyanda_full.html", f"{OUT}/02_perehod_girlyanda_full.png"])
        art, _ = page_lights(None)
        open(f"{OUT}/02_perehod_girlyanda_bg.html", "w").write(html(art, "", False))
        jobs.append([f"{OUT}/02_perehod_girlyanda_bg.html", f"{OUT}/02_perehod_girlyanda_bg.png"])
    elif stage == "pdf":  # editable PDF: bg image + live text, one page per scene
        css = TEXT_CSS.replace("FONTS", "file://" + FONTS) + "@page{size:1080px 1920px;margin:0}.page{page-break-after:always}html,body{height:auto;overflow:visible}"
        body = ""
        for name, fn in PAGES:
            if fn is None:
                art, text = page_lights(None)
            else:
                art, text = fn()
            body += f'<div class="page"><img class="bg" src="file://{OUT}/{name}_bg.png">{text}<div class="contact">{TXT["contact"]}</div></div>'
        open(f"{OUT}/template_pdf.html", "w").write(f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{css}</style></head><body>{body}</body></html>')
    json.dump(jobs, open(f"{OUT}/jobs.json", "w"))
