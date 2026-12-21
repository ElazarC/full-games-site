# -*- coding: utf-8 -*-
"""Homepage V3: "one world". A separate page (index-v3.html) with a new face: new palette, new type, and one continuous
3D scene behind the text (js/v3/world.js). Only the logo and Gaimi are kept from the brand as it was.

Contest edition (branch contest-v3, December 2026): the page stands on its own as a concept for Full Games. It links to no
other page of the site: every action is a jump to a station on this page. Phone 052-7386018, address יוחנן הסנדלר 10,
בני ברק (a demo address and number, decided by Elazar). The birthday station carries the booking chooser (three choices,
then a summary card of the message the venue would get; nothing is sent), and the next station (data-k 10) carries what
the party includes, the three steps, the rooms and the questions. No tickets, no club search, no reviews.
The sections and their data-k stay as they were, so the camera's journey in world.js is unchanged."""
import hashlib
from home_v2 import WORLDS

PHONE = '052-7386018'
WA = 'https://wa.me/972527386018'
TEL = 'tel:+972527386018'
ADDRESS = 'יוחנן הסנדלר 10, בני ברק'
WAZE = 'https://waze.com/ul?q=%D7%99%D7%95%D7%97%D7%A0%D7%9F%20%D7%94%D7%A1%D7%A0%D7%93%D7%9C%D7%A8%2010%20%D7%91%D7%A0%D7%99%20%D7%91%D7%A8%D7%A7&navigate=yes'
PRICE = 79          # per child, "החל מ" (decided 2026-12-21)
SITE = 'https://elazarc.github.io/full-games-site/'
CONCEPT = 'קונספט לאתר של פול גיימס. עיצוב ופיתוח: אלעזר כהן, CONNECTS'   # placeholder: the wording is decided just before submission

ICO_WA = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3z" fill="currentColor"/></svg>'
ICO_TEL = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3h3l1.5 4.5-2 1.5a12 12 0 0 0 6 6l1.5-2 4.5 1.5v3A2.5 2.5 0 0 1 18.5 20 15.5 15.5 0 0 1 4 5.5 2.5 2.5 0 0 1 6.5 3z"/></svg>'
ARROW = '<span class="v3-arr" aria-hidden="true">←</span>'

# where each world's door in the selector leads: its own station on this page
GO = {'birthday': ('לבדיקת תאריך', '#boss'), 'jimbori': ('לבריכת הכדורים', '#jimbori'), 'jump': ('לטרמפולינות', '#jump'),
      'arcade': ('לארקייד', '#arcade'), 'laser': ('לזירת הלייזר', '#laser')}
NAV = [('ימי הולדת', '#boss'), ("ג'ימבורי", '#jimbori'), ('טרמפולינות', '#jump'), ('ארקייד', '#arcade'), ('לייזר טאג', '#laser')]


def btn(text, href, kind='', cta='v3'):
    return '<a class="v3-btn%s" href="%s" data-cta="%s">%s</a>' % ((' v3-btn--' + kind) if kind else '', href, cta, text)


def still(src, alt=''):
    """The picture a section shows when the 3D world cannot run (no WebGL, or reduced motion)."""
    return '<img class="v3-still" src="%s" alt="%s" loading="lazy" decoding="async">' % (src, alt)


def header():
    return '''<header class="v3-hdr" id="v3Hdr">
<a class="v3-hdr__logo" href="#hero" aria-label="Full Games, לראש העמוד"><img src="assets/site/fg-mark.svg" alt="Full Games" width="64" height="28"></a>
<nav class="v3-hdr__nav" aria-label="תפריט ראשי">%s</nav>
<span class="fg-status fg-status--open v3-hdr__status"><span class="fg-status__dot"></span>פתוח עכשיו</span>
<a class="v3-btn v3-btn--sm" href="#boss" data-cta="header">לבדיקת תאריך</a>
<a class="v3-hdr__burger" href="#" id="fgBurger" aria-label="פתיחת התפריט"><i></i><i></i><i></i></a>
</header>''' % ''.join('<a href="%s">%s</a>' % (h, t) for t, h in NAV)


def mobile_menu():
    """The phone menu: a night sky, the birthday door first, the four worlds, then the two ways to talk to us.
    Every door is a jump to its station; the menu closes itself on any link (js/site.js)."""
    doors = ''.join('<a class="fg-mob__door" data-theme="%s" href="#%s"><i class="fg-mob__sky fg-world--%s" aria-hidden="true"></i>'
                    '<img src="assets/props/%s.webp" alt="" width="96" height="96" loading="lazy" aria-hidden="true"><b>%s</b><small>%s</small></a>' % (w, w, w, w, n, l)
                    for w, n, l in [('laser', 'לייזר טאג', 'מגיל 7'), ('jimbori', "ג'ימבורי", 'גילאי 0-6'), ('jump', "טרמפולינות ונינג'ה", 'לכל הגילאים'), ('arcade', 'ארקייד', 'לכל המשפחה')])
    return '''<div class="fg-mobile fg-mob fg-page fg-grain" data-theme="laser" id="fgMobile" hidden>
<div class="fg-mob__bar">
<a class="fg-mob__logo" href="#hero" aria-label="Full Games, לראש העמוד"><img src="assets/site/fg-mark.svg" alt="Full Games" width="60" height="26"></a>
<span class="fg-status fg-status--open"><span class="fg-status__dot"></span>פתוח עכשיו</span>
<a class="fg-mob__close" href="#" id="fgClose" aria-label="סגירת התפריט">
<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>
</a>
</div>
<a class="fg-mob__door fg-mob__door--wide" data-theme="birthday" href="#boss"><i class="fg-mob__sky fg-world--birthday" aria-hidden="true"></i>
<img src="assets/props/birthday.webp" alt="" width="140" height="140" aria-hidden="true">
<span class="fg-tag">הכי מבוקש</span><b>ימי הולדת</b><small>החל מ-%d ₪ לילד · בדיקת תאריך ←</small></a>
<nav class="fg-mob__doors" aria-label="המתחם">%s</nav>
<div class="fg-mob__foot">
<a class="fg-btn fg-btn--secondary" href="%s" target="_blank" rel="noopener">%s וואטסאפ</a>
<a class="fg-btn fg-btn--outline" href="%s">%s חייגו</a>
</div>
</div>''' % (PRICE, doors, WA, ICO_WA, TEL, ICO_TEL)


def hero():
    return '''
<section id="hero" class="v3-sec v3-hero" data-k="0" data-tone="day">
<div class="v3-copy">
<span class="v3-eyebrow">מתחם משחקים לילדים · בני ברק</span>
<h1 class="v3-h1"><span>יום מלא</span> <span class="v3-h1__fun">בכיף.</span></h1>
<p class="v3-lead">ג'ימבורי, טרמפולינות, ארקייד ולייזר טאג תחת גג אחד. וימי הולדת שזוכרים.</p>
<div class="v3-row">%s%s</div>
<a class="v3-perk" href="#boss" data-cta="hero_price"><b>₪</b><span><strong>יום הולדת</strong> החל מ-%d ₪ לילד</span>%s</a>
</div>
%s
<div class="v3-cue" aria-hidden="true"><i></i>גוללים</div>
</section>''' % (btn('לתכנון יום הולדת', '#boss', cta='hero'), btn('גלו את המתחם', '#pick', 'ghost', 'hero'), PRICE, ARROW,
                 still('assets/v2/gaimi-kick.webp', 'גיימי, הקמע של פול גיימס, בועט בכדור'))


def pick():
    doors = panels = ''
    for i, (wid, name, eyebrow, line, head, text, facts, links) in enumerate(WORLDS):
        on = i == 0
        if wid == 'birthday': facts = ['הכי מבוקש', 'החל מ-%d ₪ לילד' % PRICE]
        doors += ('<button class="v3-door" data-world="%s" role="tab" id="v3tab-%s" aria-controls="v3panel-%s" aria-selected="%s" tabindex="%s" type="button">'
                  '<img src="assets/props/%s.webp" alt="" width="120" height="120" aria-hidden="true"><b>%s</b><small>%s</small></button>'
                  % (wid, wid, wid, 'true' if on else 'false', '0' if on else '-1', wid, name, line))
        go = GO[wid]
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
</div>''' % (' is-on' if on else '', wid, wid, '' if on else ' aria-hidden="true" inert', wid, eyebrow, head, text,
             ''.join('<li>%s</li>' % f for f in facts), btn(go[0] + ' ' + ARROW, go[1], '' if wid == 'birthday' else 'ghost', 'selector'))
    return '''
<section id="pick" class="v3-sec v3-pick" data-k="1" data-tone="day">
<div class="v3-wrap">
<h2 class="v3-h2">מה בא לכם לשחק?</h2>
<div class="v3-doors" id="v3Doors" role="tablist" aria-label="בחירת עולם">%s</div>
<div class="v3-show v3-glass" id="v3Show">%s</div>
</div>
</section>''' % (doors, panels)


def drop():
    """data-k 2: a rest between the island and the pool. The camera dives down; the page says one thing and lets it."""
    return '''
<section id="drop" class="v3-sec v3-drop" data-k="2" data-tone="day">
<div class="v3-copy v3-copy--center">
<h2 class="v3-h2">הכדור כבר בדרך.</h2>
<p class="v3-lead">גוללים אחריו למטה, אל העולם הראשון.</p>
</div>
</section>'''


def station(sid, k, tone, side, eyebrow, h2, text, buttons='', extra='', pic=''):
    return '''
<section id="%s" class="v3-sec v3-station v3-station--%s" data-k="%s" data-tone="%s">
<div class="v3-copy">
<span class="v3-eyebrow">%s</span>
<h2 class="v3-h2">%s</h2>
<p class="v3-lead">%s</p>
%s%s
</div>
%s
</section>''' % (sid, side, k, tone, eyebrow, h2, text, ('<div class="v3-row">%s</div>' % buttons) if buttons else '', extra, pic)


def arcade():
    return '''
<section id="arcade" class="v3-sec v3-arcade" data-k="5" data-k-end="7" data-tone="night">
<div class="v3-pin">
<div class="v3-copy" id="v3ArcCopy">
<span class="v3-eyebrow">לכל הגילאים</span>
<h2 class="v3-h2">לוחצים START. מתחילים.</h2>
<p class="v3-lead">מכונות שנדלקות, ניקוד שעולה ותחרות ידידותית בין אחים, חברים וגם ההורים.</p>
</div>
%s
</div>
</section>''' % still('assets/site/arcade-front.webp', 'מכונת ארקייד')


def opt(name, value, label):
    return '<label class="v3-opt"><input type="radio" name="%s" value="%s"><span>%s</span></label>' % (name, value, label)


def birthday():
    """data-k 9. The words, then the chooser: three choices and the button. The answer is a summary card in the same glass:
    the message as the venue would get it. Nothing is sent and nothing is dialled: this is a concept."""
    kids = ''.join(opt('kids', n, str(n)) for n in (10, 15, 20, 25, 30))
    return '''
<section id="boss" class="v3-sec v3-station v3-station--end v3-party" data-k="9" data-tone="night">
<div class="v3-copy">
<span class="v3-eyebrow v3-eyebrow--hot">אירועי הדקה ה-90</span>
<h2 class="v3-h2">יום הולדת השבוע?</h2>
<p class="v3-lead">סוגרים בשיחה אחת. חדר פרטי, הפעלה ומתחמי המשחק, החל מ-%d ₪ לילד.</p>
<div class="v3-book v3-glass" id="v3Book">
<form class="v3-book__form" id="v3BookForm" novalidate aria-labelledby="v3BookTitle">
<span class="v3-book__kicker">חצי דקה, בלי טפסים</span>
<p class="v3-book__title" id="v3BookTitle"><b>שלוש בחירות,</b> ואתם על הקו.</p>
<fieldset class="v3-q">
<legend><i>1</i>מתי חוגגים?</legend>
<div class="v3-days" id="v3Days" role="radiogroup" aria-label="בחירת יום"></div>
</fieldset>
<fieldset class="v3-q">
<legend><i>2</i>כמה ילדים בערך?</legend>
<div class="v3-opts" role="radiogroup" aria-label="כמה ילדים">%s</div>
</fieldset>
<fieldset class="v3-q">
<legend><i>3</i>לייזר טאג?</legend>
<div class="v3-opts" role="radiogroup" aria-label="עם לייזר טאג">%s%s</div>
<small class="v3-q__note">לייזר טאג מתאים לגילאי 7 ומעלה.</small>
</fieldset>
<p class="v3-book__err" id="v3BookErr" role="alert" hidden></p>
<button class="v3-btn" type="submit" data-cta="boss">בדיקת תאריך פנוי %s</button>
<p class="v3-book__fine">בלי התחייבות. התאריך נשמר רק אחרי סגירה.</p>
</form>
<div class="v3-sum" id="v3Sum" tabindex="-1" hidden>
<span class="v3-sum__tag">ככה ההודעה הייתה מגיעה למתחם</span>
<p class="v3-sum__msg" id="v3SumMsg"></p>
<dl class="v3-sum__list">
<div><dt>החדר</dt><dd id="v3SumRoom"></dd></div>
<div><dt>המחיר</dt><dd id="v3SumPrice"></dd></div>
</dl>
<p class="v3-sum__demo">זה אתר קונספט, אז שום דבר לא נשלח. באתר האמיתי ההודעה יוצאת למתחם, והם חוזרים אליכם לאשר.</p>
<button class="v3-btn v3-btn--ghost v3-btn--sm" type="button" id="v3SumBack">לשנות בחירה</button>
</div>
</div>
</div>
%s
</section>''' % (PRICE, kids, opt('laser', 'yes', 'כן, עם לייזר טאג'), opt('laser', 'no', 'בלי'), ARROW,
                 still('assets/v2/gaimi-celebrate.webp', 'גיימי חוגג עם עוגה ובלונים'))


def party():
    """data-k 10, up among the balloons: what the party is, in one glass with four tabs, then the real pictures."""
    inc = [('חדר פרטי', 'רק שלכם, לכל האירוע.'), ('הפעלה', 'אנחנו מובילים את החגיגה, אתם מצלמים.'),
           ('מתחמי המשחק', "ג'ימבורי, טרמפולינות ומסלול נינג'ה."), ('פיצות, חטיפים ושתייה', 'בלי להביא כלום מהבית.')]
    steps = [('מתקשרים', 'או שולחים וואטסאפ. עונים לכם מהמתחם עצמו.'), ('בוחרים תאריך וחדר', 'בודקים יחד מה פנוי בימים הקרובים, ומתאימים חדר למספר הילדים.'),
             ('משריינים', 'התאריך שלכם. ביום האירוע אתם רק מגיעים.')]
    rooms = [('18', 'מ-15 ילדים'), ('25', 'מ-20 ילדים'), ('60', 'מ-25 ילדים')]
    faq = [('אפשר לסגור יום הולדת לימים הקרובים?', 'כן. מתקשרים, בודקים יחד מה פנוי, וסוגרים באותה שיחה.'),
           ('כמה זה עולה?', 'החל מ-%d ₪ לילד. המחיר הסופי תלוי במספר הילדים ובחבילה, ותקבלו אותו בשיחה.' % PRICE),
           ('מאיזה גיל אפשר לייזר טאג?', "מגיל 7 ומעלה. לקטנים יותר יש ג'ימבורי, טרמפולינות ומסלול נינג'ה."),
           ('מתי אתם פתוחים?', "א'-ה' <span dir=\"ltr\">10:00-19:30</span>. שישי וערבי חג עד שעתיים לפני כניסת השבת. שבת וחג: סגור."),
           ('איפה אתם?', '%s. <a href="%s" target="_blank" rel="noopener">ניווט ב-Waze ←</a>' % (ADDRESS, WAZE))]
    tabs = [('inc', 'מה כלול'), ('steps', 'איך סוגרים'), ('rooms', 'החדרים'), ('faq', 'שאלות של רגע לפני')]
    bodies = {
        'inc': '<ul class="v3-inc">%s</ul>' % ''.join('<li><b>%s</b><span>%s</span></li>' % x for x in inc),
        'steps': '<p class="v3-tabs__head">שלושה צעדים, וזה סגור.</p><ol class="v3-steps">%s</ol>' % ''.join('<li><b>%s</b><span>%s</span></li>' % x for x in steps),
        'rooms': '<p class="v3-tabs__head">חדר לכל חגיגה.</p><ul class="v3-rooms">%s</ul>' % ''.join('<li><b>%s<small>מ"ר</small></b><span>%s</span></li>' % x for x in rooms),
        'faq': '<div class="v3-faq">%s</div>' % ''.join('<details><summary>%s</summary><p>%s</p></details>' % x for x in faq),
    }
    tl = ''.join('<button class="v3-tab" type="button" role="tab" id="v3t-%s" aria-controls="v3p-%s" aria-selected="%s" tabindex="%s">%s</button>'
                 % (k, k, 'true' if i == 0 else 'false', '0' if i == 0 else '-1', t) for i, (k, t) in enumerate(tabs))
    tp = ''.join('<div class="v3-tabp" role="tabpanel" id="v3p-%s" aria-labelledby="v3t-%s"%s>%s</div>' % (k, k, '' if i == 0 else ' hidden', bodies[k]) for i, (k, _) in enumerate(tabs))
    cards = ''.join('<figure class="v3-shot"><img src="assets/site/%s" alt="%s" loading="lazy" decoding="async"><figcaption>%s</figcaption></figure>' % p for p in
                    [('photo-jimbori.jpg', "ילדים משחקים בג'ימבורי", "ג'ימבורי"), ('photo-ninja.jpg', "מסלול הנינג'ה", "נינג'ה וטרמפולינות"), ('photo-laser.jpg', 'קבוצת ילדים בזירת הלייזר', 'לייזר טאג')])
    return '''
<section id="real" class="v3-sec v3-real" data-k="10" data-tone="night">
<div class="v3-wrap">
<h2 class="v3-h2">אתם רק מגיעים.</h2>
<div class="v3-tabs v3-glass">
<div class="v3-tabs__list" role="tablist" aria-label="על יום ההולדת">%s</div>
%s
<a class="v3-btn v3-tabs__cta" href="#boss" data-cta="party">לבדיקת תאריך %s</a>
</div>
<div class="v3-shots">%s</div>
</div>
</section>''' % (tl, tp, ARROW, cards)


def finale():
    return '''
<section id="finale" class="v3-sec v3-finale" data-k="11" data-tone="day">
<div class="v3-copy">
<h2 class="v3-h1 v3-h1--end"><span>אז...</span> <span class="v3-h1__fun">משחקים?</span></h2>
<div class="v3-row">%s%s</div>
<p class="v3-lead">%s · <a href="%s" dir="ltr">%s</a></p>
</div>
%s
</section>''' % (btn('לתכנון יום הולדת', '#boss', cta='finale'), btn('שוב מההתחלה', '#hero', 'ghost', 'finale'), ADDRESS, TEL, PHONE,
                 still('assets/v2/gaimi-catch.webp', 'גיימי תופס את הכדור'))


def footer():
    """V2's footer blocks (logo and line, where, hours, talk to us, the small print) in V3's night glass. The links are the
    stations of this page. The concept line is a placeholder until its wording is decided."""
    balls = ''.join('<img src="assets/site/ball-%s.webp" alt="">' % c for c in ('turquoise', 'yellow', 'indigo', 'turquoise', 'yellow', 'indigo', 'turquoise'))
    return '''<footer class="v3-foot">
<div class="v3-foot__balls" aria-hidden="true">%s</div>
<div class="v3-foot__in">
<div class="v3-foot__grid">
<div class="v3-foot__brand">
<a class="v3-foot__logo" href="#hero" aria-label="Full Games, לראש העמוד"><img src="assets/site/full-games-logo.svg" alt="Full Games" width="150" height="48" loading="lazy"></a>
<p class="v3-foot__line">יום מלא <span>בכיף.</span></p>
</div>
<div class="v3-foot__col">
<h2>איפה אנחנו</h2>
<p>%s</p>
<a class="v3-link" href="%s" target="_blank" rel="noopener" data-cta="footer_waze">ניווט ב-Waze %s</a>
</div>
<div class="v3-foot__col">
<h2>שעות פעילות</h2>
<p>א'-ה' <span dir="ltr">10:00-19:30</span><br>שישי וערבי חג: עד שעתיים לפני כניסת השבת<br>שבת וחג: סגור</p>
<p class="v3-foot__muted">הלייזר טאג נפתח בכל שעה, בתיאום מראש</p>
</div>
<div class="v3-foot__col">
<h2>דברו איתנו</h2>
<a class="v3-foot__tel" href="%s" dir="ltr" data-cta="footer_call">%s</a>
<p>טלפון ווואטסאפ</p>
</div>
</div>
<nav class="v3-foot__nav" aria-label="תחנות העמוד">%s</nav>
<div class="v3-foot__small"><span class="v3-concept" data-placeholder="concept-line">%s</span><span>© 2026 Full Games</span></div>
</div>
</footer>''' % (balls, ADDRESS, WAZE, ARROW, TEL, PHONE, ''.join('<a href="%s">%s</a>' % (h, t) for t, h in NAV + [('מה כלול', '#real')]), CONCEPT)


def dock():
    return '''<div class="v3-dock" id="v3Dock">
<a class="v3-btn v3-dock__main" href="#boss" data-cta="dock_main">לבדיקת תאריך</a>
<a class="v3-dock__ico" href="%s" target="_blank" rel="noopener" aria-label="וואטסאפ" data-cta="dock_whatsapp">%s</a>
<a class="v3-dock__ico" href="%s" aria-label="חייגו" data-cta="dock_call">%s</a>
</div>''' % (WA, ICO_WA, TEL, ICO_TEL)


def dial():
    names = [('hero', 'בוקר טוב'), ('pick', 'המתחם'), ('jimbori', "ג'ימבורי"), ('jump', 'טרמפולינות'), ('arcade', 'ארקייד'), ('laser', 'לייזר טאג'),
             ('boss', 'ימי הולדת'), ('real', 'מה כלול'), ('finale', 'משחקים?')]
    return '<nav class="v3-dial" id="v3Dial" aria-label="מקטעי העמוד">%s</nav>' % ''.join('<a href="#%s"><span>%s</span></a>' % n for n in names)


def body():
    pool = station('jimbori', 3, 'day', 'start', 'גילאי 0-6', 'צוללים פנימה.',
                   "בריכת הכדורים של הג'ימבורי מחכה לקפיצה הראשונה. מתקנים רכים וצבעוניים ומתחם ייעודי לתינוקות.",
                   extra='<p class="v3-hint">געו בכדורים ↓</p>', pic=still('assets/props/jimbori.webp'))
    jump = station('jump', 4, 'day', 'end', 'לכל הגילאים', 'קפיצה אחת ואתם בפנים.',
                   "טרמפולינות לכל הגילאים, בור ספוגים לנחיתות רכות ומסלול נינג'ה שמאתגר גם את הגדולים.", pic=still('assets/v2/trampoline.webp'))
    laser = station('laser', 8, 'night', 'start', 'מגיל 7 · בתיאום מראש', 'הקרב הכי צבעוני בעיר.',
                    'מתחלקים לצוותים, בונים אסטרטגיה ונכנסים לזירה. 20 או 40 דקות של אדרנלין, והזירה נפתחת במיוחד בשבילכם.',
                    btn('להוסיף לייזר ליום ההולדת', '#boss', cta='journey'), pic=still('assets/site/photo-laser.jpg', 'קבוצת ילדים בזירת הלייזר'))
    return hero() + pick() + drop() + pool + jump + arcade() + laser + birthday() + party() + finale()


def build(mobile_menu_unused, write):
    """mobile_menu_unused: the site's shared phone menu, which leads to the other pages. This page has its own."""
    def v(path):
        return path + '?v=' + hashlib.md5(open(path, 'rb').read()).hexdigest()[:8]
    title = 'Full Games | יום מלא בכיף'
    desc = "מתחם משחקים לילדים: ג'ימבורי ובריכת כדורים, טרמפולינות ונינג'ה, ארקייד, לייזר טאג וימי הולדת החל מ-%d ₪ לילד. גוללים, והיום מתחיל." % PRICE
    html = '''<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>%s</title>
<meta name="description" content="%s">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#1b1f4b">
<meta property="og:type" content="website">
<meta property="og:locale" content="he_IL">
<meta property="og:site_name" content="Full Games">
<meta property="og:title" content="%s">
<meta property="og:description" content="%s">
<meta property="og:url" content="%sindex-v3.html">
<meta property="og:image" content="%sassets/og/og-v3.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="גיימי, הקמע של פול גיימס, בועט בכדור ליד הכותרת יום מלא בכיף">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" as="font" type="font/woff2" href="fonts/karantina-hebrew-700-normal.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="fonts/heebo-hebrew-wght-normal.woff2" crossorigin>
<link rel="stylesheet" href="%s">
<link rel="stylesheet" href="%s">
<link rel="stylesheet" href="%s">
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script>
<script>(function(d){ if (matchMedia('(prefers-reduced-motion: reduce)').matches) { d.classList.add('v3-static'); return; } d.classList.add('v3-loading'); })(document.documentElement);</script>
</head>
<body class="v3">
<div class="v3-loader" id="v3Loader" aria-hidden="true"><div class="v3-loader__stage"><i class="v3-loader__ball"></i><i class="v3-loader__shadow"></i><b class="v3-loader__word">יום מלא בכיף</b><span class="v3-loader__floor"></span></div></div>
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
''' % (title, desc, title, desc, SITE, SITE, v('css/bundle.css'), v('css/site.css'), v('css/v3.css'), header(), body(), footer(), dock(), dial(), mobile_menu(),
       v('js/site.js'), v('js/v3/ui.js'), v('js/v3/world.js'))
    html = html.replace('–', '-').replace('—', '-')   # no long dashes anywhere on the page (house rule)
    write('index-v3.html', html)
    return html
