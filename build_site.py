"""Builds index.html (home) and birthday.html from the design-canvas sources in canvas/."""
import re, os, shutil
import pages
C = 'canvas/'
SIZE = {os.path.getsize(p): p for d in ('assets/site', 'assets/clubs') for p in (d + '/' + f for f in os.listdir(d))}
BLOB = {  # canvas image id -> byte size of the uploaded file (svg sizes differ after upload, mapped by hand)
 '7c5fbd83744ec49bba036e53a34c4ed7': 61068, '458926dae40fa6301c0391829f4b10cb': 49232, 'f2a6b5c647e5cc9bfd2332099bd0cc39': 11164,
 '3e6495a62e9976e0b7212823b31038a3': 9228, 'a560b6e644865ddbb1059b4a22d2dc4f': 9768, '4d5c38d71f59798dab165c5ac8f14901': 9270,
 '292c6ba959a6638ca833bc834fc1e42c': 245274, '88ded37e2f785f80d286fba08c0dc80c': 280892, '41208f105f49ffbac3fb4dfc7bcd27bf': 314456,
 '1fe51cb5a75af780f81d93dc80dd1672': 3210, '50aac7f042628e856a5152236249ed16': 14052, 'd3b711c6f0d5b78b0ed04d4c025457fc': 7942,
 'b0f2792c5c75369666c3002c35af0f35': 10725, 'd89f9aafe3eea90c5be24bb504a342b1': 11510, '29292301e977039b8335310557bd9cae': 22857,
 'f93ff72e72b26ef8ac56a08fb45d8403': 8705, '95a634e6b4c2022719e1b9ba853d6bf0': 6091, '6ca90d8aa566bead0696c98525834e48': 7820,
 '52ff1345553a8754c1ed24389fb07029': 4463, 'faaff664d3b9a3fa843a76a92534f540': 9386, '5bb052c7124555b6827873d18371b423': 5445,
 '9ef270e5090f275bd90b1de49e1c6759': 5561, '39c471d2a7dd8fbc4b3c3c9c7243957e': 3830, 'bd93bd63a070b4c460dd8594a220d893': 7054,
 'e9058bf5a3f2d0eca69ede7aca444ccf': 5743, '334b1715cf9c87dc011b9c778baa8583': 3992, '54df5c707625950fcec8d3269bd34d3e': 75000,
 'dcca5b284c643ed0d8f0881cf51bd3e3': 47812}
FILES = {k: SIZE[v] for k, v in BLOB.items()}
FILES['1d47a0694685c53f0f35d5e60a00644f'] = 'assets/site/fg-mark.svg'
FILES['6e63d04a0e26f420b159a3350f47ea36'] = 'assets/site/full-games-logo.svg'

WA = 'https://wa.me/972533873891'
TEL = 'tel:+972533873891'
WAZE = 'https://waze.com/ul?q=%D7%94%D7%9E%D7%A8%D7%9B%D7%91%D7%94%2040%20%D7%97%D7%95%D7%9C%D7%95%D7%9F&navigate=yes'
GMAPS = 'https://www.google.com/maps/search/?api=1&query=Full+Games+%D7%97%D7%95%D7%9C%D7%95%D7%9F'
LINKS = [('להזמנת משחק לייזר', 'tickets.html?type=laser20'), ('תיאום בוואטסאפ', WA), ('כרטיסים', 'tickets.html'), ('מחירון', 'prices.html'), ('מידע שימושי', 'info.html'),
         ('צור קשר', 'contact.html'), ('שיתופי פעולה', 'partners.html'), ('איך מממשים', 'partners.html#redeem'), ('תקנון', 'terms.html'), ('נגישות', 'accessibility.html'),
         ('וואטסאפ', WA), ('חייגו', TEL), ('053-387-3891', TEL), ('Waze', WAZE), ('contact@', 'mailto:contact@full-games.co.il'), ("לג'ימבורי", 'jimbori.html'),
         ('לטרמפולינות', 'jump.html'), ('לכל המשחקים', 'arcade.html'), ('עוד על הלייזר', 'laser.html'), ('ביקורות בגוגל', GMAPS), ('כתבו לנו ביקורת', GMAPS)]
def linkify(html):
    """Every placeholder link (href="#") gets its real destination, chosen by the link's own text."""
    def fix(m):
        text = re.sub(r'<[^>]+>', '', m.group(3))
        for key, href in LINKS:
            if key in text:
                ext = ' target="_blank" rel="noopener"' if href.startswith('http') else ''
                return '<a%shref="%s"%s%s>%s</a>' % (m.group(1), href, ext, m.group(2), m.group(3))
        return m.group(0)
    return re.sub(r'<a\b([^>]*?)href="#"([^>]*)>(.*?)</a>', fix, html, flags=re.S)

def raw(name):
    t = open(C + name + '.dc.html', encoding='utf-8').read()
    b = t[t.index('<x-dc>') + 6:t.index('</x-dc>')]
    return re.sub(r'<helmet>.*?</helmet>', '', b, flags=re.S).strip(), t

def clubs():
    b, t = raw('Clubs')
    rows = {}
    for key, var in (('rowA', 'a'), ('rowB', 'b')):
        arr = t[t.index('var %s = [' % var):]; arr = arr[:arr.index('];')]
        items = re.findall(r"src: '([^']+)', alt: '([^']+)'", arr)
        rows[key] = ''.join('<span class="fg-club"><img src="%s" alt="%s"></span>\n' % i for i in items + items)
    return re.sub(r'<sc-for list="\{\{(\w+)\}\}"[^>]*>.*?</sc-for>', lambda m: rows[m.group(1)], b, flags=re.S)

def header(out):
    h, _ = raw('Header')
    if out == 'index-v2.html': h = h.replace('<a href="#">מחירון</a>', '<a href="#benefits">הטבות</a>\n<a href="#">מחירון</a>'); assert '#benefits' in h
    # laser tag is a product of its own (like birthdays): its own entry in the main menu, with its prop
    bd = re.search(r'<a href="[^"]*" style="[^"]*">ימי הולדת <span class="fg-tag"[^>]*>[^<]*</span></a>', h)
    assert bd, 'birthday nav link changed'
    h = h.replace(bd.group(0), bd.group(0) + '\n<a class="fg-nav__laser" href="laser.html"><img src="assets/props/laser.webp" alt="" width="34" height="34" aria-hidden="true">לייזר טאג</a>')
    h = h.replace('<a href="HeaderMenu.dc.html" style', '<a href="#" id="fgMegaBtn" aria-expanded="false" aria-controls="fgMega" style')
    h = h.replace('href="MobileMenu.dc.html" aria-label="פתיחת התפריט"', 'href="#" id="fgBurger" aria-label="פתיחת התפריט"')
    m, _ = raw('HeaderMenu')
    k = '<div style="max-width: 1320px; margin: -8px auto 0; padding: 0 48px">'
    mega = m[m.index(k):m.rindex('</div>')]
    mega = re.sub(r'data-theme="(jimbori|jump|arcade|laser)" href="#"', lambda x: 'data-theme="%s" href="%s.html"' % (x.group(1), x.group(1)), mega)
    mega = re.sub(r'<img src="/_blob/[0-9a-f]{32}" alt="" style="[^"]*margin-bottom: auto">', '<span style="margin-bottom: auto"></span>', mega)
    mega = re.sub(r'(<a class="fg-world fg-world--(\w+) fg-card--lift"[^>]*>)', lambda x: x.group(1) + '\n<img class="fg-prop fg-prop--float" src="assets/props/%s.webp" alt="" width="128" height="128">' % x.group(2), mega)
    mega = mega.replace(k, '<div id="fgMega" class="fg-mega" hidden>')
    h = h.replace('</header>', mega + '\n</header>')
    return linkify(h).replace('href="%s"' % out, 'href="%s" aria-current="page"' % out)

def mobile(out):
    """The phone menu, in the same language as the site: a night sky, the five worlds as doors with their props, then the
    practical links and the two ways to talk to us. (The contact row and its icons come from the canvas source.)"""
    m, _ = raw('MobileMenu')
    foot = m[m.index('<div style="margin-top: auto;'):]
    foot = foot[:foot.index('</div>') + 6].replace('<div style="margin-top: auto; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">', '<div class="fg-mob__foot">').replace(' style="background: #ffffff"', '')
    home = 'index-v2.html' if out == 'index-v2.html' else 'index.html'
    benefits = '#benefits' if out == 'index-v2.html' else 'partners.html'
    doors = ''.join('<a class="fg-mob__door" data-theme="%s" href="%s.html"><i class="fg-mob__sky fg-world--%s" aria-hidden="true"></i>'
                    '<img src="assets/props/%s.webp" alt="" width="96" height="96" loading="lazy" aria-hidden="true"><b>%s</b><small>%s</small></a>' % (w, w, w, w, n, l)
                    for w, n, l in [('laser', 'לייזר טאג', 'גילאי 7–99'), ('jimbori', "ג'ימבורי", 'גילאי 0–6'), ('jump', "טרמפולינות ונינג'ה", 'לכל הגילאים'), ('arcade', 'ארקייד', 'לכל המשפחה')])
    links = ''.join('<a href="%s">%s <span aria-hidden="true">←</span></a>' % (h, t) for t, h in
                    [('כרטיסים מראש', 'tickets.html'), ('מחירון', 'prices.html'), ('מידע שימושי', 'info.html'), ('צור קשר', 'contact.html')])
    return '''<div class="fg-mobile fg-mob fg-page fg-grain" data-theme="laser" id="fgMobile" hidden>
<div class="fg-mob__bar">
<a class="fg-mob__logo" href="%s" aria-label="Full Games, לדף הבית"><img src="assets/site/fg-mark.svg" alt="Full Games" width="60" height="26"></a>
<span class="fg-status fg-status--open"><span class="fg-status__dot"></span>פתוח עכשיו</span>
<a class="fg-mob__close" href="#" id="fgClose" aria-label="סגירת התפריט">
<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>
</a>
</div>
<a class="fg-mob__door fg-mob__door--wide" data-theme="birthday" href="birthday.html"><i class="fg-mob__sky fg-world--birthday" aria-hidden="true"></i>
<img src="assets/props/birthday.webp" alt="" width="140" height="140" aria-hidden="true">
<span class="fg-tag">הכי מבוקש</span><b>ימי הולדת</b><small>החל מ-80 ₪ לילד · בדיקת תאריך פנוי ←</small></a>
<nav class="fg-mob__doors" aria-label="המתחם">%s</nav>
<a class="fg-mob__benefit" href="%s"><span class="fg-mob__pct" aria-hidden="true">%%</span><span><b>יש לכם הטבה?</b> מועדונים, קאשבק והנחות</span><span aria-hidden="true">←</span></a>
<nav class="fg-mob__links" aria-label="מידע">%s</nav>
%s
</div>''' % (home, doors, benefits, links, foot)

POOL = '''<div class="pool-wrap" id="poolWrap">
<div class="pool-phys" id="pool" aria-label="בריכת כדורים: אפשר לתפוס כדור ולזרוק אותו"></div>
<div class="grab-hint" id="grabHint">תפסו כדור וזרקו אותו ↑</div>
</div>
'''
# The action that is always within reach, per page: (label, link, id of the section that already holds this action)
DOCK = {
    'index.html': ('לתכנון יום הולדת', 'birthday.html', ''),
    'birthday.html': ('בדיקת תאריך פנוי', '#check-date', 'check-date'),
    'jimbori.html': ('לכרטיסים מראש', 'tickets.html?type=jimbori', ''),
    'jump.html': ('לכרטיסים מראש', 'tickets.html?type=combined', ''),
    'arcade.html': ('לתכנון יום הולדת', 'birthday.html', ''),
    'laser.html': ('להזמנת משחק לייזר', 'tickets.html?type=laser20', ''),
    'prices.html': ('לכרטיסים מראש', 'tickets.html', ''),
    'info.html': ('לכרטיסים מראש', 'tickets.html', ''),
    'contact.html': ('לתכנון יום הולדת', 'birthday.html', ''),
    'partners.html': ('לפנייה עסקית', '#biz', 'biz'),
    'terms.html': ('לכרטיסים מראש', 'tickets.html', ''),
    'accessibility.html': ('לכרטיסים מראש', 'tickets.html', ''),
    '404.html': ('לתכנון יום הולדת', 'birthday.html', ''),
    'index-v2.html': ('לתכנון יום הולדת', 'birthday.html', 'boss'),
}
def dock(out):
    if out not in DOCK: return ''   # the tickets page has its own summary bar
    label, href, hide = DOCK[out]
    return '''
<div class="fg-dock" id="fgDock" data-hide="%s" data-theme="home">
<a class="fg-btn fg-dock__main" href="%s" data-cta="dock_main">%s</a>%s
<a class="fg-dock__ico fg-dock__wa" href="#" aria-label="וואטסאפ" data-cta="dock_whatsapp">%s<span>וואטסאפ</span></a>
<a class="fg-dock__ico fg-dock__tel" href="#" aria-label="חייגו" data-cta="dock_call">%s<span>חייגו</span></a>
</div>''' % (hide, href, label, '\n<a class="fg-dock__link" href="#benefits" data-cta="dock_benefits">יש לי הטבה</a>' if out == 'index-v2.html' else '', pages.WA_ICO, pages.TEL_ICO)

def page(name, out, title, desc, pool=False):
    emit(raw(name)[0], out, title, desc, pool)

def emit(b, out, title, desc, pool=False, head='', v2=False):
    b = b.replace('<dc-import name="Header" hint-size="100%,120px"></dc-import>', header(out))
    b = b.replace('<dc-import name="Clubs" hint-size="100%,600px"></dc-import>', clubs())
    b = b.replace('<dc-import name="Footer" hint-size="100%,470px"></dc-import>', raw('Footer')[0])
    assert 'dc-import' not in b
    scripts = '<script src="js/site.js"></script>'
    if pool:
        a = b.index('<section id="jimbori"'); e = b.index('</section>', a)
        s = b[a:e]
        old = '<img class="fg-ball" src="/_blob/a560b6e644865ddbb1059b4a22d2dc4f" alt="" style="width: 30%; top: -4%; left: -6%">'
        assert old in s
        s = s.replace(old, '<img class="drop-ball" id="dropBall" src="assets/elements/ball-hero.webp" alt="" draggable="false">')
        s = s.replace('min-height: 760px', 'min-height: 760px; padding-bottom: calc(104px + 24vh + clamp(44px,7vh,80px))')
        b = b[:a] + s + POOL + b[e:]
        scripts = ('<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>\n'
                   '<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>\n'
                   '<script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.19.0/matter.min.js"></script>\n'
                   '<script src="js/pool.js"></script>\n' + scripts)
    if 'id="tk"' in b: scripts = '<script src="js/tickets.js"></script>\n' + scripts
    if 'id="bd-name"' in b: scripts += '\n<script src="js/prefill.js"></script>'
    if v2:
        scripts = ('<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>\n'
                   '<script src="js/v2/pool.js"></script>\n<script src="js/v2/tramp.js"></script>\n<script src="js/v2/journey.js"></script>\n<script src="js/v2/ui.js"></script>\n' + scripts)
    b += '\n' + mobile(out)
    b = re.sub(r'<span class="fg-chip fg-world--(\w+)" style="[^"]*"></span>', lambda x: '<img class="fg-prop fg-prop--sm" src="assets/props/%s.webp" alt="" width="52" height="52">' % x.group(1), b)
    b = re.sub(r'<span class="fg-chip fg-world--(\w+)"></span>', lambda x: '<img class="fg-prop" src="assets/props/%s.webp" alt="" width="72" height="72">' % x.group(1), b)
    b = b.replace('<a class="fg-world fg-world--birthday" data-theme="birthday" href="Birthday.dc.html" style="display: flex;', '<a class="fg-world fg-world--birthday" data-theme="birthday" href="Birthday.dc.html" style="position: relative; display: flex;')
    b = b.replace('<span class="fg-tag" style="align-self: flex-start; margin-bottom: 8px">הכי מבוקש</span>', '<img class="fg-prop fg-prop--float" src="assets/props/birthday.webp" alt="" width="64" height="64" style="width: 64px; height: 64px; top: 6px"><span class="fg-tag" style="align-self: flex-start; margin-bottom: 8px">הכי מבוקש</span>')
    b = b.replace('Main.dc.html', 'index.html').replace('Birthday.dc.html', 'birthday.html')
    # the birthday date-check form becomes a working (demo) form
    if 'id="bd-name"' in b:
        b = b.replace('<form class="fg-card" style', '<form class="fg-card" data-fg-form novalidate data-thanks="בודקים את התאריך וחוזרים אליכם בהקדם, בימים א\'–ה\'." style', 1)
        b = b.replace(' value="דנה לוי"', ' required autocomplete="name"').replace('dir="ltr" value="053-387-3891"', 'dir="ltr" required autocomplete="tel"').replace('id="bd-date" type="date"', 'id="bd-date" type="date" required')
        b = b.replace('<button class="fg-btn fg-btn--lg fg-btn--block" type="button">בדיקת תאריך פנוי</button>', '<button class="fg-btn fg-btn--lg fg-btn--block" type="submit">בדיקת תאריך פנוי</button>')
        assert 'data-fg-form' in b and 'type="submit"' in b
    b = b.replace('href="#">לכרטיסים מראש</a>\n<a class="fg-btn fg-btn--secondary" href="#">לג\'ימבורי', 'href="tickets.html?type=jimbori">לכרטיסים מראש</a>\n<a class="fg-btn fg-btn--secondary" href="#">לג\'ימבורי')
    b = b.replace('<div style="position: absolute; inset: 0 0 auto 0; z-index: 20">', '<div class="fg-hdr">')
    assert 'class="fg-hdr"' in b
    b += dock(out)
    if v2: b = b.replace('href="index.html"', 'href="index-v2.html"')
    if v2: b = '<a class="v2-skip" href="#pick">דלגו לתוכן</a>\n' + b
    if v2: b = b.replace('<div class="fg-page" style="position: relative; overflow: hidden', '<div class="fg-page v2" style="position: relative; overflow: hidden', 1)
    b = linkify(b)
    b = re.sub(r'/_blob/([0-9a-f]{32})', lambda m: FILES[m.group(1)], b)
    html = '''<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%s</title>
<meta name="description" content="%s">
<link rel="stylesheet" href="css/bundle.css">
<link rel="stylesheet" href="css/site.css">
%s</head>
<body>
%s
%s
</body>
</html>
''' % (title, desc, head, b, scripts)
    import hashlib
    def ver(m):
        f = m.group(2)
        return '%s="%s?v=%s"' % (m.group(1), f, hashlib.md5(open(f, 'rb').read()).hexdigest()[:8])
    html = re.sub(r'(href|src)="((?:css|js)/[\w./]+)"', ver, html)
    open(out, 'w', encoding='utf-8', newline='\n').write(html)
    print(out, len(html), 'dead links:', len(re.findall(r'href="#"', b)), sorted(set(re.findall(r'\[[^\]\n]{3,90}\]', b))))

shutil.copy('design-system/components/bundle.css', 'css/bundle.css')
extra = '''
/* ---- live site additions (not part of the canvas) ---- */
@font-face { font-family:Fredoka; src:url(../fonts/Fredoka-Variable.ttf) format("truetype"); font-weight:300 700; font-display:swap; }
html { scroll-behavior:smooth; }
body { margin:0; background:#1b1f4b; }
a { color:#1b1f4b; }
[hidden] { display:none !important; }
.fg-mega { max-width:1320px; margin:10px auto 0; }
.fg-mobile { position:fixed; inset:0; z-index:9000; overflow:auto; display:flex; flex-direction:column; gap:14px; padding:16px; }
/* the phone menu: night sky, the worlds as doors, practical links, contact */
.fg-mob { gap:12px; padding:14px 16px 18px; color:#fff8e8; background:radial-gradient(60% 34% at 88% 4%,rgba(92,200,245,.5) 0%,rgba(92,200,245,0) 70%),radial-gradient(70% 36% at 6% 30%,rgba(138,77,255,.55) 0%,rgba(138,77,255,0) 70%),radial-gradient(90% 34% at 50% 108%,rgba(255,79,94,.6) 0%,rgba(255,79,94,0) 70%),linear-gradient(170deg,#141846 0%,#2a2176 60%,#4a2787 100%); overscroll-behavior:contain; }
.fg-mob a { text-decoration:none; -webkit-tap-highlight-color:transparent; }
.fg-mob__bar { display:flex; align-items:center; justify-content:space-between; gap:10px; }
.fg-mob__logo { display:flex; align-items:center; height:48px; padding:0 14px; background:#fff; border:2px solid #1b1f4b; border-radius:18px; box-shadow:0 4px 0 rgba(0,0,0,.28); }
.fg-mob__logo img { display:block; height:26px; width:auto; }
.fg-mob .fg-status { flex:1 1 auto; min-width:0; justify-content:center; font-size:13.5px; color:#fff8e8; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.fg-mob .fg-status__sub { opacity:.75; }
.fg-mob__close { display:grid; place-items:center; flex:none; width:48px; height:48px; color:#1b1f4b; background:#e6f866; border:2px solid #1b1f4b; border-radius:18px; box-shadow:0 4px 0 rgba(0,0,0,.28); }
.fg-mob__door { --tilt:0deg; position:relative; isolation:isolate; display:flex; flex-direction:column; justify-content:flex-end; gap:1px; min-height:92px; padding:12px 14px; color:var(--ink); border:2px solid #1b1f4b; border-radius:22px; box-shadow:0 6px 0 rgba(0,0,0,.32); transform:rotate(var(--tilt)); transition:transform 140ms ease, box-shadow 140ms ease; }
.fg-mob__door:active { transform:translateY(4px) rotate(0deg); box-shadow:0 2px 0 rgba(0,0,0,.32); }
.fg-mob__sky { position:absolute; inset:0; z-index:-1; border-radius:20px; }
.fg-mob__door[data-theme="laser"] .fg-mob__sky, .fg-mob__door[data-theme="arcade"] .fg-mob__sky { box-shadow:inset 0 0 0 2px rgba(255,255,255,.2); }
.fg-mob__door img { position:absolute; top:-12px; inset-inline-end:6px; width:66px; height:66px; object-fit:contain; filter:drop-shadow(0 8px 7px rgba(27,31,75,.3)); pointer-events:none; }
.fg-mob__door b { font-size:19px; font-weight:700; line-height:1.05; max-width:8.5ch; }
.fg-mob__door small { font-size:12.5px; font-weight:600; opacity:.85; }
.fg-mob__door--wide { min-height:112px; padding:14px 16px; margin-top:8px; --tilt:-1deg; }
.fg-mob__door--wide img { top:-18px; inset-inline-end:8px; width:112px; height:112px; }
.fg-mob__door--wide b { font-size:32px; max-width:none; }
.fg-mob__door--wide small { font-size:14.5px; }
.fg-mob__door--wide .fg-tag { align-self:flex-start; margin-bottom:6px; }
.fg-mob__doors { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px 12px; padding-top:10px; }
.fg-mob__doors .fg-mob__door:nth-child(1) { --tilt:1.2deg; } .fg-mob__doors .fg-mob__door:nth-child(2) { --tilt:-1deg; } .fg-mob__doors .fg-mob__door:nth-child(3) { --tilt:-.8deg; } .fg-mob__doors .fg-mob__door:nth-child(4) { --tilt:1deg; }
.fg-mob__benefit { display:flex; align-items:center; gap:10px; min-height:52px; padding:8px 16px 8px 10px; color:#1b1f4b !important; background:#e6f866; border:2px solid #1b1f4b; border-radius:999px; box-shadow:0 5px 0 rgba(0,0,0,.32); font-size:15.5px; line-height:1.2; }
.fg-mob__benefit > span:nth-child(2) { flex:1 1 auto; }
.fg-mob__benefit b { font-weight:700; }
.fg-mob__pct { display:grid; place-items:center; flex:none; width:34px; height:34px; border-radius:50%; background:#1b1f4b; color:#e6f866; font-weight:700; }
.fg-mob__links { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:0 18px; }
.fg-mob__links a { display:flex; align-items:center; justify-content:space-between; min-height:50px; color:#fff8e8; font-size:18px; font-weight:600; border-bottom:2px solid rgba(255,248,232,.2); }
.fg-mob__links a span { color:#e6f866; }
.fg-mob__foot { margin-top:auto; padding-top:6px; display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
.fg-mob__foot .fg-btn--outline { color:#fff8e8; border-color:rgba(255,248,232,.7); background:rgba(255,255,255,.08); }
.fg-mob:not([hidden]) > * { animation:fg-mob-in 380ms cubic-bezier(.2,1.2,.4,1) both; }
.fg-mob:not([hidden]) > :nth-child(2) { animation-delay:40ms; } .fg-mob:not([hidden]) > :nth-child(3) { animation-delay:90ms; } .fg-mob:not([hidden]) > :nth-child(4) { animation-delay:140ms; } .fg-mob:not([hidden]) > :nth-child(5) { animation-delay:180ms; } .fg-mob:not([hidden]) > :nth-child(6) { animation-delay:220ms; }
.fg-mob__doors .fg-mob__door { padding-inline-end:66px; }
.fg-mob__doors .fg-mob__door b { font-size:18px; max-width:none; }
.fg-mob__doors .fg-mob__door[data-theme="jump"] b { font-size:16px; letter-spacing:-.01em; }
@media (max-width:409px) { .fg-mob .fg-status__sub { display:none; } }
@media (max-width:379px) { .fg-mob__doors .fg-mob__door { padding-inline-end:58px; } .fg-mob__doors .fg-mob__door img { width:58px; height:58px; } .fg-mob__doors .fg-mob__door b { font-size:16.5px; } .fg-mob__benefit { font-size:14.5px; } }
@media (min-height:800px) { .fg-mob { gap:16px; } .fg-mob__door { min-height:116px; } .fg-mob__door--wide { min-height:150px; } .fg-mob__door--wide b { font-size:38px; } .fg-mob__door--wide img { width:136px; height:136px; } .fg-mob__doors { gap:22px 12px; } .fg-mob__doors .fg-mob__door img { width:78px; height:78px; top:-16px; } .fg-mob__doors .fg-mob__door b { font-size:21px; } .fg-mob__doors .fg-mob__door[data-theme="jump"] b { font-size:18px; } .fg-mob__links a { min-height:60px; font-size:20px; } }
@keyframes fg-mob-in { 0% { opacity:0; translate:0 18px; } 100% { opacity:1; translate:0 0; } }
@media (prefers-reduced-motion:reduce) { .fg-mob:not([hidden]) > * { animation:none; } .fg-mob__door { transition:none; } }
#fgMegaBtn[aria-expanded="true"] { background:var(--lime); }
#fgMegaBtn[aria-expanded="true"] svg { transform:rotate(180deg); }
/* One continuous sky: fixed layers behind the page cross-fade as you scroll, so no section has a visible colour seam */
.fg-sky { position:fixed; inset:0; z-index:0; pointer-events:none; }
.fg-sky i { position:absolute; inset:0; opacity:0; will-change:opacity; }
.fg-sky i:first-child { opacity:1; }
.has-sky body > .fg-page:not(.fg-mobile) { position:relative; z-index:1; background:transparent !important; }
.has-sky .fg-skyed { background:transparent !important; }
.has-sky .fgs::before { display:none; }
/* the footer stays solid; the sky sinks into it through a soft fade */
.has-sky footer.fg-page { position:relative; }
.has-sky footer.fg-page::before { content:""; position:absolute; inset:auto 0 100% 0; height:120px; background:linear-gradient(to bottom,rgba(27,31,75,0),#1b1f4b); pointer-events:none; }
/* Gaimi's props: one toy per activity, used in the hero list and in the menus */
.fg-prop { flex:none; width:72px; height:72px; margin:-10px 0 -10px -4px; object-fit:contain; filter:drop-shadow(0 6px 6px rgba(27,31,75,.22)); transition:transform 220ms cubic-bezier(.3,1.6,.5,1); }
.fg-prop--sm { width:52px; height:52px; margin:-6px 0; }
.fg-prop--float { position:absolute; top:10px; left:10px; width:128px; height:128px; margin:0; filter:drop-shadow(0 10px 10px rgba(27,31,75,.3)); }
[data-theme="laser"] > .fg-prop--float { top:52px; }
a:hover > .fg-prop { transform:translateY(-4px) rotate(-6deg) scale(1.08); }
@media (prefers-reduced-motion:reduce) { .fg-prop { transition:none; } }
/* Header on mid-width screens: nothing wraps; the long status text and then the menu give way */
.fg-nav a, header .fg-status, header .fg-btn { white-space:nowrap; }
/* laser tag in the main menu: its prop beside the name, and a small answer on hover */
.fg-nav__laser { display:flex !important; align-items:center; gap:4px; }
.fg-nav__laser img { flex:none; object-fit:contain; transform:rotate(-10deg); filter:drop-shadow(0 3px 3px rgba(27,31,75,.25)); transition:transform 220ms cubic-bezier(.3,1.5,.5,1), filter 220ms; }
.fg-nav__laser:hover img { transform:rotate(-18deg) scale(1.14); filter:drop-shadow(0 0 8px #e6f866); }
@media (prefers-reduced-motion:reduce) { .fg-nav__laser img { transition:none; } }
@media (max-width:1380px) { header .fg-status__sub { display:none; } }
@media (max-width:1250px) {
  .fg-nav, .fg-hide-m { display:none !important; }
  .fg-burger { display:inline-flex !important; }
  header .fg-btn:not(.fg-burger) { margin-inline-start:auto; }
}
/* Always a call to action: the header stays with the visitor, and an action dock follows the scroll */
.fg-hdr { position:fixed; inset:0 0 auto 0; z-index:300; transition:transform 260ms ease; }
.fg-hdr header { transition:padding 200ms ease; }
section[id], div[id="biz"], div[id="redeem"], #worlds { scroll-margin-top:104px; }
.is-scrolled .fg-hdr header { padding-top:10px !important; padding-bottom:10px !important; }
.is-scrolled .fg-hdr header > div:first-child { background:#ffffff !important; }
.fg-dock { position:fixed; z-index:400; inset:auto auto 20px 20px; display:flex; align-items:center; gap:10px; padding:8px; border-radius:999px;
  background:rgba(255,255,255,.92); border:2px solid var(--night); box-shadow:0 6px 0 var(--night), 0 18px 40px rgba(27,31,75,.28);
  transform:translateY(140%); opacity:0; pointer-events:none; transition:transform 320ms cubic-bezier(.3,1.4,.5,1), opacity 200ms ease; }
.fg-dock.on { transform:none; opacity:1; pointer-events:auto; }
.fg-dock__main { border-radius:999px; white-space:nowrap; }
.fg-dock__ico { display:grid; place-items:center; width:52px; height:52px; flex:none; border-radius:50%; border:2px solid var(--night); background:var(--lime); color:var(--night); box-shadow:0 4px 0 var(--night); transition:transform 150ms ease-out, box-shadow 150ms ease-out; }
.fg-dock__ico:hover { transform:translateY(-2px); box-shadow:0 6px 0 var(--night); }
.fg-dock__ico .fg-ico { width:24px; height:24px; }
.fg-dock__ico span { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); }
.fg-dock__tel { background:#fff; display:none; }
.fg-dock.pulse .fg-dock__main { animation:fg-nudge 900ms ease-in-out 2; }
@keyframes fg-nudge { 30% { transform:translateY(-5px) rotate(-1.5deg); } 60% { transform:translateY(0) rotate(1deg); } }
@media (max-width:900px) {
  .fg-dock { inset:auto 10px 10px 10px; border-radius:26px; gap:8px; }
  .fg-dock__main { flex:1; min-width:0; justify-content:center; }
  .fg-dock__tel { display:grid; }
  .has-dock footer.fg-page { padding-bottom:104px !important; }
}
@media (prefers-reduced-motion:reduce) { .fg-dock { transition:opacity 200ms ease; transform:none; } .fg-dock.pulse .fg-dock__main { animation:none; } }
/* Inner pages */
.fgs h1.fg-h1-sub { font-size:clamp(40px,5.4vw,76px); }
.fgs h3 { letter-spacing:-.005em; }
.fg-plist { display:flex; flex-direction:column; }
.fg-prow { display:flex; align-items:baseline; justify-content:space-between; gap:16px; padding:14px 0; border-bottom:2px solid var(--line-soft); font-size:18px; line-height:1.3; }
.fg-prow:last-child { border-bottom:0; }
.fg-prow b { font-weight:600; }
.fg-prow small { display:block; font-size:15px; color:var(--ink-muted); }
.fg-prow__p { flex:none; font-size:22px; font-weight:700; font-variant-numeric:tabular-nums; white-space:nowrap; }
.fg-faq { display:flex; flex-direction:column; gap:12px; }
.fg-faq details { background:var(--surface-raised); border:2px solid var(--line); border-radius:var(--radius-md); padding:0 20px; }
.fg-faq summary { cursor:pointer; list-style:none; padding:16px 0; font-size:20px; font-weight:600; display:flex; justify-content:space-between; gap:16px; }
.fg-faq summary::-webkit-details-marker { display:none; }
.fg-faq summary::after { content:"+"; font-size:26px; line-height:1; font-weight:500; }
.fg-faq details[open] summary::after { content:"−"; }
.fg-faq details > div { padding:0 0 18px; font-size:17px; max-width:70ch; }
.fg-status--closed .fg-status__dot { background:var(--status-closed); }
.fg-field__error[hidden] { display:none; }
.fg-thanks { display:flex; flex-direction:column; gap:12px; align-items:flex-start; }
/* Tickets form */
.fg-tk { display:flex; flex-direction:column; gap:24px; max-width:860px; width:100%; margin:0 auto; scroll-margin-top:110px; }
.fg-tk__head { display:flex; flex-wrap:wrap; align-items:center; gap:12px 20px; }
.fg-tk__step { display:flex; flex-direction:column; gap:16px; }
.fg-tk__step[hidden] { display:none !important; }
.fg-tk__list { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; }
.fg-tk__list .fg-ticket { max-width:none; }
.fg-tk__bar { position:fixed; inset:auto 16px 16px 16px; z-index:500; max-width:860px; margin:0 auto; box-shadow:0 8px 0 var(--night), 0 18px 40px rgba(27,31,75,.3); }
.fg-tk__bar[hidden] { display:none; }
.fg-bump { animation:fg-bump 260ms ease-out; }
@keyframes fg-bump { 40% { transform:scale(1.12); } }
@media (max-width:900px) { .fg-tk__list { grid-template-columns:minmax(0,1fr); } .fg-prow { font-size:17px; } .fg-prow__p { font-size:19px; } }
/* Jimbori: the big ball drops into a physics ball pool and scatters it */
.drop-ball { position:absolute; top:-6%; left:-8%; width:34%; height:auto; z-index:31; filter:drop-shadow(0 22px 26px rgba(27,31,75,.28)); will-change:transform; }
.pool-wrap { position:absolute; z-index:30; inset:auto 0 clamp(44px,7vh,80px); height:55vh; pointer-events:none; }
.pool-phys { position:absolute; inset:0; overflow:visible; pointer-events:none; opacity:0; transition:opacity .2s; }
.pool-phys.is-ready { opacity:1; }
.pool-ball { position:absolute; top:0; left:0; border-radius:50%; will-change:transform; cursor:grab; pointer-events:auto; touch-action:none; user-select:none; }
.pool-ball:active { cursor:grabbing; }
.pool-ball img { width:100%; height:100%; display:block; pointer-events:none; -webkit-user-drag:none; }
.pool-ball.depth-1 { filter:brightness(.97); } .pool-ball.depth-2 { filter:saturate(.9) brightness(.9); } .pool-ball.depth-3 { filter:saturate(.8) brightness(.83) blur(.3px); }
.grab-hint { position:absolute; left:50%; bottom:24vh; z-index:8000; transform:translateX(-50%); padding:8px 16px; border-radius:14px; background:#fff; color:var(--night); border:2px solid var(--night); font-size:14px; font-weight:600; white-space:nowrap; pointer-events:none; opacity:0; transition:opacity .3s; }
.grab-hint.on { opacity:1; }
@media (max-width:900px) {
  .fg-nav, .fg-hide-m { display:none !important; }
  .fg-burger { display:inline-flex !important; }
  header .fg-btn:not(.fg-burger) { margin-inline-start:auto; }
  .drop-ball { width:38%; }
}
'''
open('css/site.css', 'w', encoding='utf-8', newline='\n').write(open(C + 'site.css', encoding='utf-8').read() + extra)
p = open('src/pool.js', encoding='utf-8').read()
for k, f in (('__B1__', 'ball-orange'), ('__B2__', 'ball-turquoise'), ('__B3__', 'ball-yellow'), ('__B4__', 'ball-indigo')):
    p = p.replace(k, 'assets/elements/%s.webp' % f)
open('js/pool.js', 'w', encoding='utf-8', newline='\n').write(p)
page('Main', 'index.html', 'Full Games · יום מלא בכיף בחולון', "ג'ימבורי, טרמפולינות, לייזר טאג, ארקייד וחדרי יום הולדת במרכז הסיירים בחולון.", pool=True)
page('Birthday', 'birthday.html', 'ימי הולדת בחולון · Full Games', 'חדר פרטי, הפעלה, כל מתחמי המשחק ופיצות. בדיקת תאריך פנוי ליום הולדת בפול גיימס חולון.')
for out, title, desc, fn in pages.PAGES:
    emit(pages.WRAP % fn(), out, title, desc)

# Homepage V2: lives next to index.html and never replaces it
import home_v2
emit(pages.WRAP % home_v2.body(), 'index-v2.html', 'Full Games חולון | ג\'ימבורי, טרמפולינות, לייזר טאג וימי הולדת',
     "מתחם משחקים ענק במרכז הסיירים בחולון: ג'ימבורי ובריכת כדורים, טרמפולינות, לייזר טאג, ארקייד וחדרי יום הולדת. הטבות לחברי מועדונים.",
     head='<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script>\n<link rel="stylesheet" href="css/v2.css">\n<link rel="preload" as="image" href="assets/v2/gaimi-kick.webp" fetchpriority="high">\n'
          '<link rel="preload" as="image" href="assets/elements/ball-hero.webp">\n', v2=True)

# Homepage V3 ("one world"): another separate page; index.html and index-v2.html are not touched
import home_v3
home_v3.build(mobile('index-v3.html').replace('href="index.html"', 'href="index-v3.html"').replace('class="fg-mob__benefit" href="partners.html"', 'class="fg-mob__benefit" href="#benefits"'),
              lambda name, html: open(name, 'w', encoding='utf-8', newline='\n').write(html))

# Only V3 is on the site. The old pages (V1, V2 and the V1 inner pages) are kept in the branch archive-old-versions.
import os
OLD = ['index-v2.html', 'birthday.html', 'jimbori.html', 'jump.html', 'arcade.html', 'laser.html', 'prices.html', 'info.html', 'contact.html',
       'partners.html', 'terms.html', 'accessibility.html', 'tickets.html', 'worlds.html']
for f in OLD:
    if os.path.exists(f): os.remove(f)
open('404.html', 'w', encoding='utf-8', newline='\n').write(home_v3.STUB)   # any old or wrong address lands on the site itself
