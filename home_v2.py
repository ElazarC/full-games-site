"""Homepage V2: one continuous journey. THE BALL TRAVELS. THE WORLDS REACT. GAIMI GIVES IT SOUL.
Markup only. Motion lives in js/v2/, styling in css/v2.css. Lives next to index.html and never replaces it."""
from pages import WA_ICO, TEL_ICO, STATUS

V = 'assets/v2/'


def anchor(name, style):
    """An invisible point the travelling ball aims for."""
    return '<i class="v2-anchor" data-ball="%s" style="%s" aria-hidden="true"></i>' % (name, style)


def img(src, alt, cls='', style='', lazy=True, w=760, h=760):
    return '<img%s src="%s" alt="%s" width="%d" height="%d"%s%s%s>' % (
        (' class="%s"' % cls) if cls else '', src, alt, w, h, ' loading="lazy" decoding="async"' if lazy else ' fetchpriority="high"',
        (' style="%s"' % style) if style else '', '' if alt else ' aria-hidden="true"')


# ------------------------------------------------------------------ 01 hero
def hero():
    """One idea, seen at once: Gaimi, the ball, and the five worlds around him. One headline, one action."""
    props = ''.join('<img class="v2-orbit v2-orbit--%s" src="assets/props/%s.webp" alt="" width="200" height="200" style="--i:%d" aria-hidden="true">' % (w, w, i)
                    for i, w in enumerate(['birthday', 'laser', 'arcade', 'jimbori', 'jump']))
    return '''
<section id="hero" class="fg-world fg-world--home fg-grain v2-hero" data-theme="home">
<div class="v2-hero__in">
<h1 class="v2-hero__title"><span class="v2-hero__w1">יום מלא</span> <span class="v2-hero__w2">בכיף.</span></h1>
<div class="fg-stage v2-hero__stage">
<i class="v2-hero__halo" aria-hidden="true"></i>
<i class="v2-hero__rays" aria-hidden="true"></i>
%s
%s
%s
</div>
<div class="v2-hero__copy">
<p class="v2-hero__sub">חמישה עולמות תחת קורת גג אחת. <span>מרכז הסיירים, חולון</span></p>
<div class="v2-hero__cta">
<a class="fg-btn fg-btn--lg" href="birthday.html" data-cta="hero">לתכנון יום הולדת</a>
<a class="fg-btn fg-btn--lg fg-btn--glass" href="#pick" data-cta="hero">גלו את המתחם</a>
</div>
<a class="v2-benefit-pill" href="#benefits" data-cta="hero_benefits">
<span class="v2-benefit-pill__dot" aria-hidden="true">%%</span>
<span><b>יש לכם הטבה?</b> <span class="v2-benefit-pill__more">מועדוני צרכנות, קאשבק והנחות</span></span>
<span aria-hidden="true">←</span>
</a>
</div>
</div>
</section>''' % (props, img(V + 'gaimi-kick.webp', 'גיימי, הקמע של פול גיימס, בועט בכדור', 'v2-kicker', lazy=False).replace('<img', '<img id="v2Kicker"'),
                 anchor('foot', 'left: 13%; top: 79%'))


# ------------------------------------------------------------------ 02 quick selector
WORLDS = [  # id, name, eyebrow, short line on the card, headline, text, facts, links (first = the way into the world)
    ('birthday', 'ימי הולדת', 'BIRTHDAYS', 'הכי מבוקש', 'יום הולדת שמדברים עליו.', 'חדר פרטי, הפעלה, פיצות וכל המתחם. אתם רק מגיעים.',
     ['הכי מבוקש', 'החל מ-80 ₪ לילד'], [('לימי ההולדת', 'birthday.html', ''), ('מתי חוגגים?', '#boss', 'secondary')]),
    ('jimbori', "ג'ימבורי", 'JIMBORI', 'גילאי 0–6', 'עולם רך לקטנטנים.', 'בריכת כדורים, מתקנים רכים ומתחם תינוקות. עולם שלם לקטנטנים.',
     ['גילאי 0–6', 'כניסה 49 ₪'], [("לעולם הג'ימבורי", 'jimbori.html', ''), ('לכרטיסים מראש', 'tickets.html?type=jimbori', 'secondary')]),
    ('jump', "טרמפולינות ונינג'ה", 'JUMP', 'לכל הגילאים', 'קופצים. נוחתים. שוב.', 'קופצים גבוה, נוחתים בבור הספוגים ועוברים כל מכשול.',
     ['לכל הגילאים', 'כניסה משולבת 59 ₪'], [("לטרמפולינות ולנינג'ה", 'jump.html', ''), ('לכרטיסים מראש', 'tickets.html?type=combined', 'secondary')]),
    ('arcade', 'ארקייד', 'ARCADE', 'לכל המשפחה', 'לוחצים START.', 'משחקי ארקייד שכולם אוהבים, מהקלאסיקות ועד הלהיטים.',
     ['לכל הגילאים', 'לכל המשפחה'], [('לעולם הארקייד', 'arcade.html', '')]),
    ('laser', 'לייזר טאג', 'LASER TAG', 'גילאי 7–99', 'כל אחד יוצא גיבור.', 'זירה, צוותים ואסטרטגיה. וכל אחד יוצא גיבור.',
     ['גילאי 7–99 · בתיאום מראש', '20 דקות · 60 ₪'], [('לעולם הלייזר', 'laser.html', ''), ('להזמנת משחק לייזר', 'tickets.html?type=laser20', 'secondary')]),
]


def pick():
    """Five doors into the worlds (tabs, semantically) and one showcase under them whose content changes."""
    tabs = panels = skies = ''
    for i, (wid, name, eyebrow, line, head, text, facts, links) in enumerate(WORLDS):
        on = i == 0
        tabs += ('<button class="v2-door v2-door--%s" data-theme="%s" data-world="%s" role="tab" id="v2tab-%s" aria-controls="v2panel-%s" aria-selected="%s" tabindex="%s" type="button">'
                 '<i class="v2-door__sky fg-world--%s" aria-hidden="true"></i>'
                 '<img class="v2-door__prop" src="assets/props/%s.webp" alt="" width="160" height="160" aria-hidden="true">'
                 '<span class="v2-door__name">%s</span><span class="v2-door__line">%s</span></button>'
                 % (wid, wid, wid, wid, wid, 'true' if on else 'false', '0' if on else '-1', wid, wid, name, line))
        skies += '<i class="v2-show__sky fg-world--%s%s" data-world="%s"></i>' % (wid, ' is-on' if on else '', wid)
        btns = ''.join('<a class="fg-btn%s" href="%s" data-cta="selector">%s%s</a>' % ((' fg-btn--' + k) if k else '', h, t, '' if k else ' <span aria-hidden="true">←</span>') for t, h, k in links)
        panels += '''
<div class="v2-panel%s" data-theme="%s" role="tabpanel" id="v2panel-%s" aria-labelledby="v2tab-%s"%s>
<div class="v2-panel__visual"><img class="v2-panel__prop" src="assets/props/%s.webp" alt="" width="360" height="360" loading="lazy" aria-hidden="true"></div>
<div class="v2-panel__body">
<span class="v2-panel__eyebrow" lang="en" dir="ltr">%s</span>
<h3>%s</h3>
<p>%s</p>
<ul class="v2-panel__facts">%s</ul>
<div class="fg-row">%s</div>
</div>
</div>''' % (' is-on' if on else '', wid, wid, wid, '' if on else ' aria-hidden="true" inert', wid, eyebrow, head, text,
               ''.join('<li>%s</li>' % f for f in facts), btns)
    return '''
<section id="pick" class="fg-world fg-world--home fg-grain fgs v2-pick" data-theme="home">
<div class="v2-wrap">
<h2>מה בא לכם לשחק?</h2>
<div class="v2-doors" id="v2Doors" role="tablist" aria-label="בחירת עולם">%s</div>
<div class="v2-show" id="v2Show" data-world="birthday">
<div class="v2-show__skies" aria-hidden="true">%s</div>
%s
</div>
</div>
</section>''' % (tabs, skies, panels)


# ------------------------------------------------------------------ 03 benefits (commercial tier 1)
CLUBS = [  # (logo, name, search aliases, kind)
    ('a1', 'טוב+', 'tov tovplus טוב פלוס', 'deal'), ('a3', 'MAX', 'מקס max לאומי קארד', 'deal'), ('a5', 'מנוי פיס', 'מפעל הפיס pais', 'deal'),
    ('a6', 'שלך', 'shelach ההסתדרות', 'deal'), ('a7', 'ביחד בשבילך', 'beyahad יחד', 'deal'), ('a8', 'Cal', 'כאל cal ויזה', 'deal'),
    ('a2', 'מועדון הטבות', '', 'deal'), ('a4', 'מועדון הטבות', '', 'deal'),
    ('b1', 'American Express', 'אמריקן אקספרס amex אמקס', 'cash'), ('b2', 'Extra Members', 'אקסטרה extra', 'cash'), ('b3', 'ישראכרט', 'isracard', 'cash'),
    ('b4', 'ישראכרט TOP', 'isracard top טופ', 'cash'), ('b5', 'מועדון נכון', 'nachon', 'cash'), ('b6', 'מכבי שפע', 'maccabi מכבי', 'cash'),
    ('b7', 'LifeStyle', 'לייף סטייל lifestyle', 'cash'), ('b8', 'משקארד', 'meshekard משק', 'cash'), ('b9', 'אשמורת', 'ashmoret', 'cash'),
]


def benefits():
    tiles = ''
    for logo, name, alias, kind in CLUBS:
        tiles += ('<button class="v2-club" type="button" data-name="%s" data-search="%s %s" data-kind="%s" aria-pressed="false">'
                  '<span class="v2-club__logo"><img src="assets/clubs/%s.png" alt="" loading="lazy" aria-hidden="true"></span>'
                  '<span class="v2-club__name">%s</span><span class="v2-club__kind">%s</span></button>'
                  % (name, name.lower(), alias, kind, logo, name, 'קאשבק' if kind == 'cash' else 'הטבה'))
    return '''
<section id="benefits" class="fg-page v2-benefits" data-theme="laser">
<div class="v2-wrap">
<div class="v2-benefits__head">
<div>
<span class="fg-tag">הטבות, קאשבק וקופונים</span>
<h2>יש לכם מועדון? כנראה שמגיע לכם לשלם פחות.</h2>
<p>עובדים עם מגוון מועדוני צרכנות וכרטיסי אשראי. מצאו את שלכם כאן, ואת ההטבה עצמה תמצאו אצל המועדון.</p>
</div>
%s
</div>
<div class="v2-find">
<label class="v2-find__label" for="v2ClubSearch">חפשו את המועדון שלכם</label>
<div class="v2-find__row">
<input class="fg-input" id="v2ClubSearch" type="search" placeholder="למשל: ישראכרט, מכבי, MAX" autocomplete="off" aria-controls="v2Clubs">
<div class="v2-find__filters" role="group" aria-label="סינון לפי סוג הטבה">
<button class="v2-chip" type="button" data-filter="all" aria-pressed="true">הכל</button>
<button class="v2-chip" type="button" data-filter="deal" aria-pressed="false">הטבות</button>
<button class="v2-chip" type="button" data-filter="cash" aria-pressed="false">קאשבק</button>
</div>
</div>
</div>
<div class="v2-clubs" id="v2Clubs">%s</div>
<p class="v2-clubs__none" id="v2ClubsNone" hidden>לא מצאנו מועדון בשם הזה. <a class="fg-link" href="#" data-cta="benefits">שאלו אותנו בוואטסאפ</a>, ונבדוק לכם.</p>
<div class="v2-benefit" id="v2Benefit" aria-live="polite" hidden>
<div class="v2-benefit__text">
<h3 id="v2BenefitTitle"></h3>
<p>ההטבה נמצאת אצל המועדון, והוא שקובע את גובהה ואת המלאי.</p>
<ol class="v2-benefit__steps">
<li>נכנסים לאתר או לאפליקציה של המועדון.</li>
<li>מחפשים שם "פול גיימס".</li>
<li>מממשים את ההטבה אצל המועדון, כל עוד נותרה במלאי.</li>
</ol>
</div>
<div class="fg-row">
<a class="fg-btn" href="tickets.html" data-cta="benefits">אין לי הטבה, לכרטיסים</a>
<a class="fg-btn fg-btn--secondary" href="birthday.html" data-cta="benefits">לתכנון יום הולדת</a>
</div>
</div>
<div class="fg-row v2-benefits__foot">
<a class="fg-btn fg-btn--secondary" href="#" data-cta="benefits">איך מממשים את ההטבה</a>
<a class="fg-link" href="#" data-cta="benefits" style="color: var(--cream)">יש שאלה על הטבה? וואטסאפ ←</a>
</div>
</div>
</section>''' % (img(V + 'gaimi-point.webp', 'גיימי מצביע על חיפוש המועדונים', 'v2-benefits__gaimi'), tiles)


# ------------------------------------------------------------------ 04 the journey
def jimbori():
    return '''
<section id="jimbori" class="fg-world fg-world--jimbori fg-grain fgs v2-jimbori" data-theme="jimbori">
<p class="fg-giant" aria-hidden="true">ג'ימבורי</p>
<div class="fgs-in fgs-flip">
<div class="fgs-copy">
<span class="fg-tag fg-tag--plain">גילאי 0–6</span>
<h2>צוללים פנימה.</h2>
<p>בריכת הכדורים של הג'ימבורי מחכה לקפיצה הראשונה. מתקנים רכים וצבעוניים ומתחם ייעודי לתינוקות.</p>
<div class="fg-row">
<a class="fg-btn" href="tickets.html?type=jimbori" data-cta="journey">לכרטיסים מראש</a>
<a class="fg-btn fg-btn--secondary" href="jimbori.html" data-cta="journey">לג'ימבורי</a>
</div>
</div>
<div class="fg-stage v2-jimbori__stage" aria-hidden="true"></div>
</div>
<div class="pool-wrap" id="poolWrap">
<div class="pool-phys" id="pool" aria-label="בריכת כדורים: אפשר לתפוס כדור ולזרוק אותו"></div>
<div class="grab-hint" id="grabHint">תפסו כדור וזרקו אותו ↑</div>
</div>
%s
</section>''' % anchor('drop', 'left: 30%; top: 40%')


def jump():
    return '''
<section id="jump" class="fg-world fg-world--jump fg-grain fgs v2-jump" data-theme="jump">
<p class="fg-giant fg-giant--fill" aria-hidden="true">לקפוץ</p>
<div class="fgs-in fgs-flip">
<div class="fgs-copy">
<span class="fg-tag fg-tag--plain">לכל הגילאים</span>
<h2>קפיצה אחת ואתם בפנים.</h2>
<p>טרמפולינות לכל הגילאים, בור ספוגים לנחיתות רכות ומסלול נינג'ה שמאתגר גם את הגדולים.</p>
<div class="fg-row">
<a class="fg-btn" href="tickets.html?type=combined" data-cta="journey">לכרטיסים מראש</a>
<a class="fg-btn fg-btn--secondary" href="jump.html" data-cta="journey">לטרמפולינות ולנינג'ה</a>
</div>
</div>
<div class="v2-tramp" id="v2Tramp" aria-hidden="true">
<i class="v2-tramp__shadow"></i>
<img class="v2-tramp__frame" src="%strampoline.webp" alt="" width="1225" height="637" loading="lazy" decoding="async">
<canvas class="v2-tramp__mesh" id="v2Mesh"></canvas>
<img class="v2-cube v2-cube--a" src="%scube-coral.webp" alt="" width="420" height="420" loading="lazy">
<img class="v2-cube v2-cube--b" src="%scube-sky.webp" alt="" width="420" height="420" loading="lazy">
</div>
</div>
</section>''' % (V, V, V)


def arcade():
    return '''
<section id="arcade" class="fg-world fg-world--arcade fg-grain v2-arcade" data-theme="arcade">
<div class="v2-arc" id="v2Arc">
<p class="fg-giant" aria-hidden="true">ARCADE</p>
<div class="v2-arc__view" id="v2ArcView" data-src="js/v2/arcade.js" data-model="assets/v2/full-games-arcade.glb" role="img" aria-label="מכונת ארקייד תלת-ממדית">
<div class="v2-cab" id="v2Cab">
<img src="assets/site/arcade-front.webp" alt="" width="503" height="900" loading="lazy" decoding="async">
<div class="v2-screen" id="v2Screen" aria-hidden="true"><i class="v2-screen__ball"></i><i class="v2-screen__pad"></i><b class="v2-screen__start">START</b></div>
</div>
</div>
<div class="v2-arc__copy fgs-copy" id="v2ArcCopy">
<span class="fg-tag fg-tag--plain">לכל הגילאים</span>
<h2>לוחצים START. מתחילים.</h2>
<p>מכונות שנדלקות, ניקוד שעולה ותחרות ידידותית בין אחים, חברים וגם ההורים.</p>
<div class="fg-row">
<a class="fg-btn fg-btn--secondary" href="arcade.html" data-cta="journey">לכל המשחקים</a>
</div>
</div>
%s
</div>
</section>''' % img(V + 'gaimi-reaction.webp', '', 'v2-arcade__gaimi')


def laser():
    return '''
<section id="laser" class="fg-world fg-world--laser v2-laser-host" data-theme="laser">
<div class="fg-grain fgs v2-laser" id="v2LaserPin">
<i class="v2-laser__bg fg-world--laser" aria-hidden="true"></i>
<svg class="v2-beam" id="v2Beam" aria-hidden="true">
<polyline id="v2BeamGlow" points="" fill="none" stroke="#e6f866" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
<polyline id="v2BeamCore" points="" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<circle id="v2BeamDot" r="8" fill="#ffffff"/>
</svg>
<p class="fg-giant" aria-hidden="true">LASER</p>
<div class="fgs-in fgs-flip">
<div class="fgs-copy">
<span class="fg-tag fg-tag--plain">גילאי 7–99 · בתיאום מראש</span>
<h2>הקרב הכי צבעוני בחולון.</h2>
<p>מתחלקים לצוותים, בונים אסטרטגיה ונכנסים לזירה. 20 או 40 דקות של אדרנלין, והמתחם נפתח במיוחד בשבילכם.</p>
<div class="fg-row">
<a class="fg-btn" href="tickets.html?type=laser20" data-cta="journey">להזמנת משחק לייזר</a>
<a class="fg-btn fg-btn--outline" href="laser.html" data-cta="journey">עוד על הלייזר</a>
</div>
</div>
<div class="fg-stage v2-laser__stage">
<div class="fg-photo" style="inset: 6% 0 12% 8%; transform: rotate(3deg); border-color: var(--lime); box-shadow: 0 0 40px rgba(230,248,102,.35)"><img src="assets/site/photo-laser.jpg" alt="קבוצת ילדים עם אפודים ורובי לייזר בזירה" loading="lazy" decoding="async"></div>
<div class="v2-target" id="v2Target" aria-hidden="true"><i></i><i></i><i></i></div>
</div>
</div>
</div>
</section>'''


# ------------------------------------------------------------------ 05 the quiet moment
def quiet():
    def cell(k, v, extra=''):
        return '<div class="v2-fact"><dt>%s</dt><dd>%s</dd>%s</div>' % (k, v, extra)
    return '''
<section id="quiet" class="fg-page v2-quiet" data-theme="home">
<div class="v2-wrap">
<h2>הכל במקום אחד.</h2>
<dl class="v2-facts">
%s%s%s%s%s%s
</dl>
<div class="fg-row">
<a class="fg-btn fg-btn--outline" href="info.html" data-cta="quiet">למידע שימושי</a>
<a class="fg-link" href="#" data-cta="quiet">ניווט ב-Waze ←</a>
</div>
</div>
</section>''' % (
        cell('איפה', 'המרכבה 40, חולון', '<small>מרכז הסיירים, קומה א\'</small>'),
        cell('מתי', 'א\'–ה\' <span dir="ltr">10:00–19:30</span>', '<small>שישי: עד שעתיים לפני השבת · שבת: סגור</small>%s' % STATUS),
        cell('למי', 'מגיל 0 ועד 99', '<small>ג\'ימבורי 0–6 · לייזר טאג 7–99 · השאר לכל הגילאים</small>'),
        cell('חניה והגעה', '<span class="v2-todo">[להשלים: חניה והגעה]</span>'),
        cell('בגוגל', '<span class="v2-todo">★ [דירוג חי] · [מספר] ביקורות</span>'),
        cell('הטבות', 'מועדונים וקאשבק', '<small><a class="fg-link" href="#benefits">מצאו את המועדון שלכם ←</a></small>'))


# ------------------------------------------------------------------ 06 birthday, the boss level
def boss():
    items = ''.join('<li><img src="assets/site/ball-%s.webp" alt="" width="36" height="36" loading="lazy" aria-hidden="true"><span><b>%s</b>%s</span></li>' % i for i in [
        ('orange', 'חדר פרטי', 'רק שלכם, לכל האירוע'), ('turquoise', 'משחקים', 'כל מתחמי המשחק'),
        ('yellow', 'הפעלה', 'כלולה בחבילה'), ('indigo', 'אוכל', 'פיצות, חטיפים ושתייה')])
    return '''
<section id="boss" class="fg-world fg-world--birthday fg-grain fgs v2-boss" data-theme="birthday">
<p class="fg-giant fg-giant--fill" aria-hidden="true">מזל טוב</p>
<div class="v2-confetti" id="v2Confetti" aria-hidden="true"></div>
<div class="fgs-in">
<div class="fgs-copy">
<span class="fg-tag">מוצר הדגל שלנו</span>
<h2>יום ההולדת שהם לא יפסיקו לדבר עליו.</h2>
<ul class="v2-boss__list">%s</ul>
<div class="fg-row" style="gap: 10px; margin-bottom: 28px">
<span class="fg-tag fg-tag--plain" style="height: 36px; font-size: 16px; background: #ffffff">החל מ-80 ₪ לילד</span>
<span class="fg-tag fg-tag--plain" style="height: 36px; font-size: 16px; background: #ffffff">100 ₪ כולל לייזר טאג</span>
</div>
<form class="v2-when fg-card" id="v2When" action="birthday.html" method="get" novalidate>
<h3>מתי חוגגים?</h3>
<div class="v2-when__row">
<div class="fg-field" style="max-width: none"><label class="fg-field__label" for="v2Date">תאריך מבוקש</label><input class="fg-input" id="v2Date" name="date" type="date"></div>
<div class="fg-field" style="max-width: none"><label class="fg-field__label" for="v2Kids">כמה ילדים בערך?</label><select class="fg-input" id="v2Kids" name="kids"><option value="">עוד לא יודעים</option><option>עד 15</option><option>15–20</option><option>20–25</option><option>25 ומעלה</option></select></div>
</div>
<button class="fg-btn fg-btn--lg fg-btn--block" type="submit" data-cta="boss">בדקו תאריך פנוי</button>
<div class="v2-when__note">בלי התחייבות. בשלב הבא משאירים שם וטלפון, ואנחנו חוזרים אליכם.</div>
</form>
</div>
<div class="fg-stage v2-boss__stage">
<img class="v2-balloon v2-balloon--a" src="%sballoon-lime.webp" alt="" width="420" height="420" loading="lazy" aria-hidden="true">
<img class="v2-balloon v2-balloon--b" src="%sballoon-sun.webp" alt="" width="420" height="420" loading="lazy" aria-hidden="true">
%s
<img class="v2-gift" src="assets/props/birthday.webp" alt="" width="360" height="360" loading="lazy" aria-hidden="true">
</div>
</div>
</section>''' % (items, V, V, img(V + 'gaimi-celebrate.webp', 'גיימי קופץ משמחה עם ידיים למעלה', 'v2-boss__gaimi'))


# ------------------------------------------------------------------ 07 the real world
def real():
    return '''
<section id="real" class="fg-world fg-world--home fg-grain fgs v2-real" data-theme="home">
<div class="v2-wrap">
<h2>ככה זה נראה באמת.</h2>
<div class="v2-mosaic">
<figure class="v2-shot v2-shot--a"><img src="assets/site/photo-jimbori.jpg" alt="מתחם הג'ימבורי: מתקני ספוג רכים וצבעוניים" loading="lazy" decoding="async"><figcaption>הג'ימבורי</figcaption></figure>
<figure class="v2-shot v2-shot--b"><img src="assets/site/photo-ninja.jpg" alt="המגלשה האדומה ומסלול הנינג'ה" loading="lazy" decoding="async"><figcaption>המגלשה ומסלול הנינג'ה</figcaption></figure>
<figure class="v2-shot v2-shot--c"><img src="assets/site/photo-laser.jpg" alt="קבוצת ילדים עם אפודים ורובי לייזר בזירה" loading="lazy" decoding="async"><figcaption>זירת הלייזר</figcaption></figure>
<div class="v2-shot v2-shot--d fg-ph">[סרטון קצר מהמתחם]</div>
<div class="v2-shot v2-shot--e fg-ph">[צילום מיום הולדת]</div>
</div>
<div class="v2-reviews">
<div class="v2-reviews__head"><h3>משפחות כבר יודעות.</h3><span>★ [דירוג] · [מספר] ביקורות בגוגל</span></div>
<div class="fg-grid-3">
<div class="fg-ph" style="min-height: 150px">[ביקורת חיה מגוגל]</div>
<div class="fg-ph" style="min-height: 150px">[ביקורת חיה מגוגל]</div>
<div class="fg-ph" style="min-height: 150px">[ביקורת חיה מגוגל]</div>
</div>
<div class="fg-row"><a class="fg-btn fg-btn--outline" href="#" data-cta="real">כתבו לנו ביקורת</a><a class="fg-link" href="#" data-cta="real">לכל הביקורות בגוגל ←</a></div>
</div>
</div>
</section>'''


# ------------------------------------------------------------------ 08 finale
def finale():
    return '''
<section id="finale" class="fg-world fg-world--jimbori fg-grain fgs v2-finale" data-theme="jimbori">
<p class="fg-giant fg-giant--fill" aria-hidden="true">משחקים</p>
<div class="fgs-in fgs-flip">
<div class="fgs-copy">
<h2>אז... משחקים?</h2>
<div class="fg-row">
<a class="fg-btn fg-btn--lg" href="tickets.html" data-cta="finale">בואו לשחק</a>
<a class="fg-btn fg-btn--lg fg-btn--secondary" href="birthday.html" data-cta="finale">תכננו יום הולדת</a>
</div>
<div class="v2-finale__quick">
<a class="v2-quick" href="#" data-cta="finale">ניווט ב-Waze</a>
<a class="v2-quick" href="#" data-cta="finale">%sוואטסאפ</a>
<a class="v2-quick" href="#" data-cta="finale" dir="ltr">053-387-3891</a>
</div>
<div class="v2-finale__meta">%s<span>המרכבה 40, חולון · מרכז הסיירים, קומה א'</span></div>
</div>
<div class="fg-stage v2-finale__stage">
%s
%s
</div>
</div>
</section>''' % (WA_ICO, STATUS, img(V + 'gaimi-catch.webp', 'גיימי מושיט ידיים ותופס את הכדור', 'v2-catcher').replace('<img', '<img id="v2Catcher"'),
                 anchor('hands', 'left: 73%; top: 53%'))


def body():
    return ('<div class="v2-ball" id="v2Ball" aria-hidden="true"><img src="assets/elements/ball-hero.webp" alt="" width="160" height="160"></div>\n'
            + hero() + pick() + benefits() + jimbori() + jump() + arcade() + laser() + boss() + real() + finale())
