# -*- coding: utf-8 -*-
"""Homepage V3: "one world". A separate page (index-v3.html) with a new face: new palette, new type, and one continuous
3D scene behind the text (js/v3/world.js). Only the logo and Gaimi are kept from the brand as it was; the copy, the facts,
the ball's journey and the four elements (pool, trampoline, arcade machine, laser) come from V2 and from the spec
(docs/Full_Games_Motion_UX_Spec_V1.9.md). Neither index.html nor index-v2.html is touched."""
import hashlib, re
from home_v2 import WORLDS, CLUBS

WA = 'https://wa.me/972533873891'
TEL = 'tel:+972533873891'
ICO_WA = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3z" fill="currentColor"/></svg>'
ICO_TEL = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3h3l1.5 4.5-2 1.5a12 12 0 0 0 6 6l1.5-2 4.5 1.5v3A2.5 2.5 0 0 1 18.5 20 15.5 15.5 0 0 1 4 5.5 2.5 2.5 0 0 1 6.5 3z"/></svg>'
ARROW = '<span class="v3-arr" aria-hidden="true">←</span>'


def btn(text, href, kind='', cta='v3'):
    return '<a class="v3-btn%s" href="%s" data-cta="%s">%s</a>' % ((' v3-btn--' + kind) if kind else '', href, cta, text)


def still(src, alt=''):
    """The picture a section shows when the 3D world cannot run (no WebGL, or reduced motion)."""
    return '<img class="v3-still" src="%s" alt="%s" loading="lazy" decoding="async">' % (src, alt)


def header():
    return '''<header class="v3-hdr" id="v3Hdr">
<a class="v3-hdr__logo" href="index-v3.html" aria-label="Full Games, לדף הבית"><img src="assets/site/fg-mark.svg" alt="Full Games" width="64" height="28"></a>
<nav class="v3-hdr__nav" aria-label="תפריט ראשי">
<a href="birthday.html">ימי הולדת</a><a href="laser.html">לייזר טאג</a><a href="#pick">המתחם</a><a href="#benefits">הטבות</a><a href="prices.html">מחירון</a>
</nav>
<span class="fg-status fg-status--open v3-hdr__status"><span class="fg-status__dot"></span>פתוח עכשיו</span>
<a class="v3-btn v3-btn--sm" href="tickets.html" data-cta="header">להזמנה</a>
<a class="v3-hdr__burger" href="#" id="fgBurger" aria-label="פתיחת התפריט"><i></i><i></i><i></i></a>
</header>'''


def hero():
    return '''
<section id="hero" class="v3-sec v3-hero" data-k="0" data-tone="day">
<div class="v3-copy">
<span class="v3-eyebrow">מרכז הסיירים, חולון</span>
<h1 class="v3-h1"><span>יום מלא</span> <span class="v3-h1__fun">בכיף.</span></h1>
<p class="v3-lead">חמישה עולמות תחת קורת גג אחת. גוללים, והיום מתחיל.</p>
<div class="v3-row">%s%s</div>
<a class="v3-perk" href="#benefits" data-cta="hero_benefits"><b>%%</b><span><strong>יש לכם הטבה?</strong> מועדוני צרכנות, קאשבק והנחות</span>%s</a>
</div>
%s
<div class="v3-cue" aria-hidden="true"><i></i>גוללים</div>
</section>''' % (btn('לתכנון יום הולדת', 'birthday.html', cta='hero'), btn('גלו את המתחם', '#pick', 'ghost', 'hero'), ARROW, still('assets/v2/gaimi-kick.webp', 'גיימי, הקמע של פול גיימס, בועט בכדור'))


def pick():
    doors = panels = ''
    for i, (wid, name, eyebrow, line, head, text, facts, links) in enumerate(WORLDS):
        on = i == 0
        doors += ('<button class="v3-door" data-world="%s" role="tab" id="v3tab-%s" aria-controls="v3panel-%s" aria-selected="%s" tabindex="%s" type="button">'
                  '<img src="assets/props/%s.webp" alt="" width="120" height="120" aria-hidden="true"><b>%s</b><small>%s</small></button>'
                  % (wid, wid, wid, 'true' if on else 'false', '0' if on else '-1', wid, name, line))
        bs = ''.join(btn(t + (' ' + ARROW if not k else ''), h, 'ghost' if k else '', 'selector') for t, h, k in links)
        panels += '''
<div class="v3-panel%s" role="tabpanel" id="v3panel-%s" aria-labelledby="v3tab-%s"%s>
<img class="v3-panel__prop" src="assets/props/%s.webp" alt="" width="360" height="360" loading="lazy" aria-hidden="true">
<div class="v3-panel__body">
<span class="v3-eyebrow" lang="en" dir="ltr">%s</span>
<h3>%s</h3>
<p>%s</p>
<ul class="v3-facts">%s</ul>
<div class="v3-row">%s</div>
</div>
</div>''' % (' is-on' if on else '', wid, wid, '' if on else ' aria-hidden="true" inert', wid, eyebrow, head, text, ''.join('<li>%s</li>' % f for f in facts), bs)
    return '''
<section id="pick" class="v3-sec v3-pick" data-k="1" data-tone="day">
<div class="v3-wrap">
<h2 class="v3-h2">מה בא לכם לשחק?</h2>
<div class="v3-doors" id="v3Doors" role="tablist" aria-label="בחירת עולם">%s</div>
<div class="v3-show v3-glass" id="v3Show">%s</div>
</div>
</section>''' % (doors, panels)


def benefits():
    tiles = ''.join('<button class="v3-club" type="button" data-name="%s" data-search="%s %s" data-kind="%s" aria-pressed="false">'
                    '<span class="v3-club__logo"><img src="assets/clubs/%s.png" alt="" loading="lazy" aria-hidden="true"></span><span class="v3-club__name">%s</span></button>'
                    % (name, name.lower(), alias, kind, logo, name) for logo, name, alias, kind in CLUBS)
    return '''
<section id="benefits" class="v3-sec v3-benefits" data-k="2" data-tone="day">
<div class="v3-wrap v3-glass v3-benefits__box">
<div class="v3-benefits__head">
<span class="v3-eyebrow">הטבות, קאשבק וקופונים</span>
<h2 class="v3-h2">יש לכם מועדון? כנראה שמגיע לכם לשלם פחות.</h2>
<p class="v3-lead">עובדים עם מגוון מועדוני צרכנות וכרטיסי אשראי. מצאו את שלכם כאן, ואת ההטבה עצמה תמצאו אצל המועדון.</p>
</div>
<div class="v3-find">
<label class="v3-find__label" for="v3ClubSearch">חפשו את המועדון שלכם</label>
<input class="v3-input" id="v3ClubSearch" type="search" placeholder="למשל: ישראכרט, מכבי, MAX" autocomplete="off" aria-controls="v3Clubs">
<div class="v3-chips" role="group" aria-label="סינון לפי סוג הטבה">
<button class="v3-chip" type="button" data-filter="all" aria-pressed="true">הכל</button>
<button class="v3-chip" type="button" data-filter="deal" aria-pressed="false">הטבות</button>
<button class="v3-chip" type="button" data-filter="cash" aria-pressed="false">קאשבק</button>
</div>
</div>
<div class="v3-clubs" id="v3Clubs">%s</div>
<p class="v3-clubs__none" id="v3ClubsNone" hidden>לא מצאנו מועדון בשם הזה. <a href="%s" target="_blank" rel="noopener" data-cta="benefits">שאלו אותנו בוואטסאפ</a>, ונבדוק לכם.</p>
<div class="v3-benefit" id="v3Benefit" aria-live="polite" hidden>
<h3 id="v3BenefitTitle"></h3>
<p>ההטבה נמצאת אצל המועדון, והוא שקובע את גובהה ואת המלאי.</p>
<ol>
<li>נכנסים לאתר או לאפליקציה של המועדון.</li>
<li>מחפשים שם "פול גיימס".</li>
<li>מממשים את ההטבה אצל המועדון, כל עוד נותרה במלאי.</li>
</ol>
<div class="v3-row">%s%s</div>
</div>
</div>
</section>''' % (tiles, WA, btn('לכרטיסים מראש', 'tickets.html', cta='benefits'), btn('לכל השותפים', 'partners.html', 'ghost', 'benefits'))


def station(sid, k, tone, side, eyebrow, h2, text, buttons, extra='', pic=''):
    return '''
<section id="%s" class="v3-sec v3-station v3-station--%s" data-k="%s" data-tone="%s">
<div class="v3-copy">
<span class="v3-eyebrow">%s</span>
<h2 class="v3-h2">%s</h2>
<p class="v3-lead">%s</p>
<div class="v3-row">%s</div>
%s
</div>
%s
</section>''' % (sid, side, k, tone, eyebrow, h2, text, buttons, extra, pic)


def arcade():
    return '''
<section id="arcade" class="v3-sec v3-arcade" data-k="5" data-k-end="7" data-tone="night">
<div class="v3-pin">
<div class="v3-copy" id="v3ArcCopy">
<span class="v3-eyebrow">לכל הגילאים</span>
<h2 class="v3-h2">לוחצים START. מתחילים.</h2>
<p class="v3-lead">מכונות שנדלקות, ניקוד שעולה ותחרות ידידותית בין אחים, חברים וגם ההורים.</p>
<div class="v3-row">%s</div>
</div>
%s
</div>
</section>''' % (btn('לכל המשחקים', 'arcade.html', 'ghost', 'journey'), still('assets/site/arcade-front.webp', 'מכונת ארקייד'))


def birthday():
    return '''
<section id="boss" class="v3-sec v3-station v3-station--end v3-party" data-k="9" data-tone="night">
<div class="v3-copy">
<span class="v3-eyebrow v3-eyebrow--hot">המוצר הדגל שלנו</span>
<h2 class="v3-h2">יום ההולדת שהם לא יפסיקו לדבר עליו.</h2>
<p class="v3-lead">חדר פרטי, הפעלה, כל מתחמי המשחק, פיצות, חטיפים ושתייה. אתם רק מגיעים.</p>
<ul class="v3-facts"><li>החל מ-80 ₪ לילד</li><li>100 ₪ כולל לייזר טאג</li></ul>
<form class="v3-when v3-glass" id="v3When" novalidate>
<strong>מתי חוגגים?</strong>
<label>תאריך<input class="v3-input" type="date" name="date" required></label>
<label>כמה ילדים<input class="v3-input" type="number" name="kids" min="5" max="60" inputmode="numeric" placeholder="20"></label>
<p class="v3-when__err" id="v3WhenErr" role="alert" hidden></p>
<button class="v3-btn" type="submit" data-cta="boss">בדיקת תאריך פנוי</button>
</form>
<a class="v3-link" href="birthday.html" data-cta="boss">מה כלול בחבילה %s</a>
</div>
%s
</section>''' % (ARROW, still('assets/v2/gaimi-celebrate.webp', 'גיימי חוגג'))


def real():
    cards = ''.join('<figure class="v3-shot"><img src="assets/site/%s" alt="%s" loading="lazy" decoding="async"><figcaption>%s</figcaption></figure>' % p for p in
                    [('photo-jimbori.jpg', "ילדים משחקים בג'ימבורי", "ג'ימבורי"), ('photo-ninja.jpg', "מסלול הנינג'ה", "נינג'ה וטרמפולינות"), ('photo-laser.jpg', 'קבוצת ילדים בזירת הלייזר', 'לייזר טאג')])
    return '''
<section id="real" class="v3-sec v3-real" data-k="10" data-tone="night">
<div class="v3-wrap">
<h2 class="v3-h2">ככה זה נראה באמת.</h2>
<div class="v3-shots">%s</div>
<div class="v3-proof v3-glass">
<strong>משפחות כבר יודעות.</strong>
<p>כאן יופיעו הדירוג והביקורות החיות מגוגל, ברגע שהחיבור יוגדר. בינתיים אפשר לקרוא אותן ישירות בגוגל.</p>
<div class="v3-row">%s%s</div>
</div>
</div>
</section>''' % (cards, btn('לכל הביקורות בגוגל', 'https://www.google.com/search?q=Full+Games+%D7%97%D7%95%D7%9C%D7%95%D7%9F', 'ghost', 'reviews'), btn('מידע שימושי', 'info.html', 'ghost', 'reviews'))


def finale():
    return '''
<section id="finale" class="v3-sec v3-finale" data-k="11" data-tone="day">
<div class="v3-copy">
<h2 class="v3-h1 v3-h1--end"><span>אז...</span> <span class="v3-h1__fun">משחקים?</span></h2>
<div class="v3-row">%s%s</div>
<p class="v3-lead">מרכז הסיירים, קומה א', המרכבה 40, חולון · <a href="%s" dir="ltr">053-387-3891</a></p>
</div>
%s
</section>''' % (btn('לתכנון יום הולדת', 'birthday.html', cta='finale'), btn('לכרטיסים מראש', 'tickets.html', 'ghost', 'finale'), TEL, still('assets/v2/gaimi-catch.webp', 'גיימי תופס את הכדור'))


def footer():
    """The same building blocks as V2's footer (logo and line, where, hours, talk to us, links, the small print), in V3's
    look: night blue with a soft glow, glass tiles, Karantina, lime titles. The balls along the top edge are the pool's
    colours: orange belongs to the one ball."""
    WAZE = 'https://waze.com/ul?q=%D7%94%D7%9E%D7%A8%D7%9B%D7%91%D7%94%2040%20%D7%97%D7%95%D7%9C%D7%95%D7%9F&navigate=yes'
    balls = ''.join('<img src="assets/site/ball-%s.webp" alt="">' % c for c in ('turquoise', 'yellow', 'indigo', 'turquoise', 'yellow', 'indigo', 'turquoise'))
    return '''<footer class="v3-foot">
<div class="v3-foot__balls" aria-hidden="true">%s</div>
<div class="v3-foot__in">
<div class="v3-foot__grid">
<div class="v3-foot__brand">
<a class="v3-foot__logo" href="index-v3.html" aria-label="Full Games, לדף הבית"><img src="assets/site/full-games-logo.svg" alt="Full Games" width="150" height="48" loading="lazy"></a>
<p class="v3-foot__line">יום מלא <span>בכיף.</span></p>
</div>
<div class="v3-foot__col">
<h2>איפה אנחנו</h2>
<p>מרכז הסיירים, קומה א'<br>המרכבה 40, חולון</p>
<a class="v3-link" href="%s" target="_blank" rel="noopener" data-cta="footer_waze">ניווט ב-Waze %s</a>
</div>
<div class="v3-foot__col">
<h2>שעות פעילות</h2>
<p>א'–ה' <span dir="ltr">10:00–19:30</span><br>שישי וערבי חג: עד שעתיים לפני כניסת השבת<br>שבת וחג: סגור</p>
<p class="v3-foot__muted">הלייזר טאג נפתח בכל שעה, בתיאום מראש</p>
</div>
<div class="v3-foot__col">
<h2>דברו איתנו</h2>
<a class="v3-foot__tel" href="%s" dir="ltr" data-cta="footer_call">053-387-3891</a>
<p>טלפון ווואטסאפ</p>
<a href="mailto:contact@full-games.co.il" dir="ltr">contact@full-games.co.il</a>
</div>
</div>
<nav class="v3-foot__nav" aria-label="קישורים"><a href="birthday.html">ימי הולדת</a><a href="laser.html">לייזר טאג</a><a href="tickets.html">כרטיסים מראש</a><a href="prices.html">מחירון</a><a href="info.html">מידע שימושי</a><a href="partners.html">שיתופי פעולה</a><a href="terms.html">תקנון</a><a href="accessibility.html">הצהרת נגישות</a></nav>
<div class="v3-foot__small"><span>חברי מועדוני הטבות נהנים מקאשבק</span><span>© 2026 Full Games. כל הזכויות שמורות.</span></div>
</div>
</footer>''' % (balls, WAZE, ARROW, TEL)


def dock():
    return '''<div class="v3-dock" id="v3Dock">
<a class="v3-btn v3-dock__main" href="birthday.html" data-cta="dock_main">לתכנון יום הולדת</a>
<a class="v3-dock__ico" href="%s" target="_blank" rel="noopener" aria-label="וואטסאפ" data-cta="dock_whatsapp">%s</a>
<a class="v3-dock__ico" href="%s" aria-label="חייגו" data-cta="dock_call">%s</a>
</div>''' % (WA, ICO_WA, TEL, ICO_TEL)


def dial():
    names = [('hero', 'בוקר טוב'), ('pick', 'המתחם'), ('benefits', 'הטבות'), ('jimbori', "ג'ימבורי"), ('jump', 'טרמפולינות'), ('arcade', 'ארקייד'), ('laser', 'לייזר טאג'), ('boss', 'ימי הולדת'), ('finale', 'משחקים?')]
    return '<nav class="v3-dial" id="v3Dial" aria-label="מקטעי העמוד">%s</nav>' % ''.join('<a href="#%s"><span>%s</span></a>' % n for n in names)


def body():
    pool = station('jimbori', 3, 'day', 'start', 'גילאי 0–6', 'צוללים פנימה.',
                   "בריכת הכדורים של הג'ימבורי מחכה לקפיצה הראשונה. מתקנים רכים וצבעוניים ומתחם ייעודי לתינוקות.",
                   btn('לכרטיסים מראש', 'tickets.html?type=jimbori', cta='journey') + btn("לג'ימבורי", 'jimbori.html', 'ghost', 'journey'),
                   '<p class="v3-hint">געו בכדורים ↓</p>', still('assets/props/jimbori.webp'))
    jump = station('jump', 4, 'day', 'end', 'לכל הגילאים', 'קפיצה אחת ואתם בפנים.',
                   "טרמפולינות לכל הגילאים, בור ספוגים לנחיתות רכות ומסלול נינג'ה שמאתגר גם את הגדולים.",
                   btn('לכרטיסים מראש', 'tickets.html?type=combined', cta='journey') + btn("לטרמפולינות ולנינג'ה", 'jump.html', 'ghost', 'journey'), '', still('assets/v2/trampoline.webp'))
    laser = station('laser', 8, 'night', 'start', 'גילאי 7–99 · בתיאום מראש', 'הקרב הכי צבעוני בחולון.',
                    'מתחלקים לצוותים, בונים אסטרטגיה ונכנסים לזירה. 20 או 40 דקות של אדרנלין, והמתחם נפתח במיוחד בשבילכם.',
                    btn('להזמנת משחק לייזר', 'tickets.html?type=laser20', cta='journey') + btn('עוד על הלייזר', 'laser.html', 'ghost', 'journey'), '', still('assets/site/photo-laser.jpg', 'קבוצת ילדים בזירת הלייזר'))
    return hero() + pick() + benefits() + pool + jump + arcade() + laser + birthday() + real() + finale()


def build(mobile_menu, write):
    def v(path):
        return path + '?v=' + hashlib.md5(open(path, 'rb').read()).hexdigest()[:8]
    html = '''<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Full Games חולון | יום מלא בכיף</title>
<meta name="description" content="מתחם משחקים ענק במרכז הסיירים בחולון: ג'ימבורי ובריכת כדורים, טרמפולינות, לייזר טאג, ארקייד וחדרי יום הולדת. הטבות לחברי מועדונים.">
<meta name="robots" content="noindex">
<link rel="preload" as="font" type="font/woff2" href="fonts/karantina-hebrew-700-normal.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="fonts/heebo-hebrew-wght-normal.woff2" crossorigin>
<link rel="stylesheet" href="%s">
<link rel="stylesheet" href="%s">
<link rel="stylesheet" href="%s">
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script>
<script>if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('v3-static');</script>
</head>
<body class="v3">
<a class="v3-skip" href="#pick">דלגו לתוכן</a>
<div class="v3-sky" id="v3Sky" aria-hidden="true"></div>
<div class="v3-edge" aria-hidden="true"></div>
<canvas class="v3-world" id="v3World" data-model="assets/v2/full-games-arcade.glb" aria-hidden="true"></canvas>
%s
<main class="v3-main">%s
</main>
%s
%s
%s
%s
<script src="%s"></script>
<script src="%s"></script>
<script>if (!document.documentElement.classList.contains('v3-static')) { var s = document.createElement('script'); s.type = 'module'; s.src = '%s'; document.body.appendChild(s); }</script>
</body>
</html>
''' % (v('css/bundle.css'), v('css/site.css'), v('css/v3.css'), header(), body(), footer(), dock(), dial(), mobile_menu,
       v('js/site.js'), v('js/v3/ui.js'), v('js/v3/world.js'))
    html = html.replace('%%', '%')
    write('index-v3.html', html)
    return html
