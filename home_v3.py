# -*- coding: utf-8 -*-
"""Homepage V3: "one world". A separate page (index-v3.html) with a new face: new palette, new type, and one continuous
3D scene behind the text (js/v3/world.js).

Contest edition (branch contest-v3, December 2026): the page stands on its own and works like a real site. It links to no
other page of the site: every action is a jump to a station on this page, a call or a WhatsApp message. Phone 052-7386018,
address יוחנן הסנדלר 10, בני ברק (decided by Elazar; the city is named in the footer only). The header shows whether the
venue is open now, and the call / WhatsApp buttons swap which one leads by the hours (js/v3/ui.js, the same rule as the
live birthday page). The birthday chooser fills three hearts and sends the message itself on WhatsApp.
The sections and their data-k stay as they were, so the camera's journey in world.js is unchanged."""
import hashlib
from home_v2 import WORLDS, CLUBS

PHONE = '052-7386018'
WA = 'https://wa.me/972527386018'
TEL = 'tel:+972527386018'
ADDRESS = 'יוחנן הסנדלר 10, בני ברק'
WAZE = 'https://waze.com/ul?q=%D7%99%D7%95%D7%97%D7%A0%D7%9F%20%D7%94%D7%A1%D7%A0%D7%93%D7%9C%D7%A8%2010%20%D7%91%D7%A0%D7%99%20%D7%91%D7%A8%D7%A7&navigate=yes'
PRICE = 79          # per child, "החל מ" (decided 2026-12-21)
SITE = 'https://fun-games.connects.co.il/'
STUB = '''<!doctype html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><title>פאן גיימס</title>
<meta name="robots" content="noindex"><link rel="canonical" href="./">
<meta http-equiv="refresh" content="0; url=./">
<script>location.replace('./' + location.search + location.hash);</script>
</head><body><a href="./">פאן גיימס</a></body></html>
'''
BRAND_HE = 'פאן גיימס'   # the name a club member searches for
CREDIT = 'עיצוב ופיתוח: אלעזר כהן, CONNECTS'
from urllib.parse import quote as _q
CREDIT_WA = 'https://wa.me/972527386018?text=' + _q('היי אלעזר, נכנסתי לאתר של פאן גיימס. עבודה מדהימה, כל הכבוד! 👏')
CREDIT_HTML = None   # built below, after the icons
WA_NUM = '972527386018'

ICO_WA = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3z" fill="currentColor"/></svg>'
ICO_TEL = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3h3l1.5 4.5-2 1.5a12 12 0 0 0 6 6l1.5-2 4.5 1.5v3A2.5 2.5 0 0 1 18.5 20 15.5 15.5 0 0 1 4 5.5 2.5 2.5 0 0 1 6.5 3z"/></svg>'
ARROW = '<span class="v3-arr" aria-hidden="true">←</span>'
CREDIT_HTML = ('<span class="v3-credit"><a class="v3-credit__txt" href="%s" target="_blank" rel="noopener" data-cta="credit_whatsapp">%s</a>'
               '<a class="v3-credit__ic" href="%s" target="_blank" rel="noopener" data-cta="credit_whatsapp_ic" aria-label="וואטסאפ לאלעזר כהן">%s</a>'
               '<a class="v3-credit__ic" href="tel:+972527386018" data-cta="credit_call" aria-label="חייגו לאלעזר כהן">%s</a></span>') % (
    CREDIT_WA, CREDIT, CREDIT_WA, ICO_WA.replace('width="22" height="22"', 'width="14" height="14"'), ICO_TEL.replace('width="22" height="22"', 'width="14" height="14"'))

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
    """No menu: one page, and every station is a scroll away. The status says whether we are open (js/v3/ui.js)."""
    return '''<header class="v3-hdr" id="v3Hdr">
<a class="v3-hdr__logo" href="#hero" aria-label="Fun Games, לראש העמוד"><img src="assets/site/fun-games-mark.webp" alt="Fun Games" width="58" height="40"></a>
<span class="v3-hdr__status" id="v3Stat"><span class="v3-dot" aria-hidden="true"></span><span data-status-short>פתוח עכשיו</span><span class="v3-hdr__more" data-status-more></span></span>
<button class="v3-perkbtn" type="button" data-club-open aria-haspopup="dialog" aria-controls="v3Club"><img src="assets/site/gift.webp" alt="" width="34" height="50" aria-hidden="true"><span>יש לכם הטבה?</span></button>
<a class="v3-btn v3-btn--sm" href="#boss" data-cta="header">תפסו תאריך</a>
</header>'''


def club():
    """The benefits club, out of the way: a small chip in the header opens it. Search, a filter, the clubs, then what to do."""
    tiles = ''.join('<button class="v3-club" type="button" data-name="%s" data-search="%s %s" data-kind="%s" aria-pressed="false">'
                    '<span class="v3-club__logo"><img src="assets/clubs/%s.png" alt="" loading="lazy" aria-hidden="true"></span><span class="v3-club__name">%s</span></button>'
                    % (name, name.lower(), alias, kind, logo, name) for logo, name, alias, kind in CLUBS)
    return '''<dialog class="v3-clubdlg" id="v3Club" aria-labelledby="v3ClubTitle">
<div class="v3-clubdlg__in">
<button class="v3-clubdlg__x" type="button" data-club-close aria-label="סגירה"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button>
<img class="v3-clubdlg__gift" src="assets/site/gift.webp" alt="" width="96" height="141" aria-hidden="true">
<span class="v3-eyebrow">הטבות, קאשבק וקופונים</span>
<h2 class="v3-clubdlg__title" id="v3ClubTitle">יש לכם מועדון? כנראה שמגיע לכם לשלם פחות.</h2>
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
<p class="v3-clubs__none" id="v3ClubsNone" hidden>לא מצאנו מועדון בשם הזה. <a href="%s" target="_blank" rel="noopener" data-cta="club_ask">שאלו אותנו בוואטסאפ</a>, ונבדוק לכם.</p>
<div class="v3-benefit" id="v3Benefit" aria-live="polite" hidden>
<h3 id="v3BenefitTitle"></h3>
<p>ההטבה נמצאת אצל המועדון, והוא שקובע את גובהה ואת המלאי.</p>
<ol><li>נכנסים לאתר או לאפליקציה של המועדון.</li><li>מחפשים שם "%s".</li><li>מממשים את ההטבה אצל המועדון, כל עוד נותרה במלאי.</li></ol>
</div>
</div>
</dialog>''' % (tiles, WA, BRAND_HE)


def hero():
    return '''
<section id="hero" class="v3-sec v3-hero" data-k="0" data-tone="day">
<div class="v3-copy">
<span class="v3-eyebrow v3-eyebrow--hero">מתחם משחקים וימי הולדת לילדים</span>
<h1 class="v3-h1"><span>יום מלא</span> <span class="v3-h1__fun">בכיף.</span></h1>
<p class="v3-lead">ג'ימבורי, טרמפולינות, ארקייד ולייזר טאג תחת גג אחד. וימי הולדת שזוכרים.</p>
<div class="v3-row">%s%s</div>
<a class="v3-perk" href="#boss" data-cta="hero_price"><b>₪</b><span><strong>יום הולדת</strong> החל מ-%d ₪ לילד</span>%s</a>
</div>
%s
<div class="v3-cue" aria-hidden="true"><i></i>גוללים</div>
</section>''' % (btn('לתכנון יום הולדת', '#boss', cta='hero'), btn('גלו את המתחם', '#pick', 'ghost', 'hero'), PRICE, ARROW,
                 still('assets/v2/gaimi-kick.webp', 'גיימי, הקמע של פאן גיימס, בועט בכדור'))


def pick():
    doors = panels = ''
    for i, (wid, name, eyebrow, line, head, text, facts, links) in enumerate(WORLDS):
        on = i == 0
        if wid == 'birthday': facts = ['הכי מבוקש', 'החל מ-%d ₪ לילד' % PRICE]
        if wid == 'jump': name, line = 'טרמפולינות', "ונינג'ה · לכל הגילאים"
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
<div class="v3-drop__pin">
<div class="v3-copy v3-copy--center">
<figure class="v3-catch" aria-hidden="true"><img src="assets/v2/gaimi-catch.webp" alt="" width="380" height="380" decoding="async"><i class="v3-catch__ball"></i></figure>
<h2 class="v3-h2">הכדור <mark class="v3-hl">בידיים</mark> שלכם.</h2>
<p class="v3-lead">עכשיו נשאר רק לסגור את הפרטים.</p>
</div>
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


HEART = '<svg viewBox="0 0 7 6" aria-hidden="true"><path d="M1 0h2v1h1v-1h2v1h1v2h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-2h1z"/></svg>'


def birthday():
    """data-k 9. The words, then the chooser: three choices, three of Gaimi's pixel hearts that fill as they are made, and
    the button, which opens WhatsApp with the message written. The card after it says what was sent and offers a call."""
    kids = ''.join(opt('kids', n, str(n)) for n in (10, 15, 20, 25, 30))
    return '''
<section id="boss" class="v3-sec v3-station v3-station--end v3-party" data-k="9" data-tone="night">
<div class="v3-copy">
<span class="v3-eyebrow v3-eyebrow--hot">אירועי הדקה ה-90 במחיר מיוחד!</span>
<h2 class="v3-h2">יום הולדת השבוע?</h2>
<p class="v3-lead">סוגרים בהודעה אחת. חדר VIP, הפעלה ומתחמי המשחק, החל מ-%d ₪ לילד.</p>
<div class="v3-book v3-glass" id="v3Book">
<form class="v3-book__form" id="v3BookForm" novalidate aria-labelledby="v3BookTitle">
<div class="v3-book__top">
<div><span class="v3-book__kicker">חצי דקה, בלי טפסים</span>
<p class="v3-book__title" id="v3BookTitle"><b>שלוש בחירות,</b> ואתם על הקו.</p></div>
<div class="v3-hearts" id="v3Hearts" role="img" aria-label="נבחרו 0 מתוך 3">%s%s%s</div>
</div>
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
<p class="v3-book__sofar" id="v3SoFar" aria-live="polite">בחרו למעלה, או פשוט דברו איתנו.</p>
<p class="v3-book__err" id="v3BookErr" role="alert" hidden></p>
<button class="v3-btn" type="submit" data-cta="boss">%s בדיקת תאריך פנוי</button>
<p class="v3-book__fine"><span class="v3-dot" aria-hidden="true"></span><span data-status>פתוח עכשיו · עד 19:30</span></p>
</form>
<div class="v3-sum" id="v3Sum" tabindex="-1" hidden>
<span class="v3-sum__tag">ההודעה נפתחה בוואטסאפ</span>
<p class="v3-sum__msg" id="v3SumMsg"></p>
<dl class="v3-sum__list">
<div><dt>החדר</dt><dd id="v3SumRoom"></dd></div>
<div><dt>המחיר</dt><dd id="v3SumPrice"></dd></div>
</dl>
<p class="v3-sum__note">שלחו את ההודעה, ונחזור אליכם לאשר את התאריך. התאריך נשמר רק אחרי סגירה.</p>
<div class="v3-row v3-sum__row">
<a class="v3-btn v3-btn--sm" id="v3SumWa" href="%s" target="_blank" rel="noopener" data-cta="boss_wa_again">%s לפתוח שוב בוואטסאפ</a>
<a class="v3-btn v3-btn--ghost v3-btn--sm" href="%s" data-cta="boss_call">%s מעדיפים לדבר? חייגו</a>
<button class="v3-linkbtn" type="button" id="v3SumBack">לשנות בחירה</button>
</div>
</div>
</div>
</div>
%s
</section>''' % (PRICE, HEART, HEART, HEART, kids, opt('laser', 'yes', 'כן, עם לייזר טאג'), opt('laser', 'no', 'בלי'), ICO_WA, WA, ICO_WA, TEL, ICO_TEL,
                 still('assets/v2/gaimi-celebrate.webp', 'גיימי חוגג עם עוגה ובלונים'))


def party():
    """data-k 10, up among the balloons: what the party is, in one glass with four tabs, then the real pictures."""
    inc = [('חדר VIP', 'רק שלכם, לכל האירוע.'), ('פיצות, חטיפים ושתייה', 'בלי להביא כלום מהבית.'),
           ('מתחמי המשחק', "ג'ימבורי, טרמפולינות ונינג'ה."), ('הפעלה', 'אנחנו מפעילים, אתם מצלמים.')]
    inc_ic = ['v2/balloon-lime.webp', 'props/pizza.webp', 'props/jump.webp', 'v2/gaimi-celebrate.webp']
    steps = [('מתקשרים או שולחים וואטסאפ', 'עונים לכם מהמתחם עצמו.'), ('בוחרים תאריך וחדר', 'בודקים יחד מה פנוי בימים הקרובים, ומתאימים חדר למספר הילדים.'),
             ('משריינים', 'התאריך שלכם. ביום האירוע אתם רק מגיעים.')]
    rooms = [('18', 'מ-15 ילדים'), ('25', 'מ-20 ילדים'), ('60', 'מ-25 ילדים')]
    faq = [('אפשר לסגור יום הולדת לימים הקרובים?', 'כן. מתקשרים, בודקים יחד מה פנוי, וסוגרים באותה שיחה.'),
           ('כמה זה עולה?', 'החל מ-%d ₪ לילד. המחיר הסופי תלוי במספר הילדים ובחבילה, ותקבלו אותו בשיחה.' % PRICE),
           ('מאיזה גיל אפשר לייזר טאג?', "מגיל 7 ומעלה. לקטנים יותר יש ג'ימבורי, טרמפולינות ומסלול נינג'ה."),
           ('מתי אתם פתוחים?', "א'-ה' <span dir=\"ltr\">10:00-19:30</span>. שישי וערבי חג עד שעתיים לפני כניסת השבת. שבת וחג: סגור."),
           ('איפה אתם?', 'ברחוב יוחנן הסנדלר 10. <a href="%s" target="_blank" rel="noopener">ניווט ב-Waze ←</a>' % WAZE)]
    tabs = [('inc', 'מה כלול'), ('steps', 'איך סוגרים'), ('rooms', 'החדרים'), ('faq', 'שאלות של רגע לפני')]
    bodies = {
        'inc': '<ul class="v3-inc">%s</ul>' % ''.join('<li style="--i:%d"><img class="v3-inc__ic" src="assets/%s" alt="" width="44" height="44" loading="lazy" decoding="async"><b>%s</b><span>%s</span></li>' % (i, inc_ic[i], b, t) for i, (b, t) in enumerate(inc)),
        'steps': '<p class="v3-tabs__head">שלושה צעדים, וזה סגור.</p><ol class="v3-steps">%s</ol>' % ''.join('<li><b>%s</b><span>%s</span></li>' % x for x in steps),
        'rooms': '<p class="v3-tabs__head">חדר לכל חגיגה.</p><ul class="v3-rooms">%s</ul>' % ''.join('<li><b>%s<small>מ"ר</small></b><span>%s</span></li>' % x for x in rooms),
        'faq': '<div class="v3-faq">%s</div>' % ''.join('<details><summary>%s</summary><p>%s</p></details>' % x for x in faq),
    }
    tl = ''.join('<button class="v3-tab" type="button" role="tab" id="v3t-%s" aria-controls="v3p-%s" aria-selected="%s" tabindex="%s">%s</button>'
                 % (k, k, 'true' if i == 0 else 'false', '0' if i == 0 else '-1', t) for i, (k, t) in enumerate(tabs))
    tp = ''.join('<div class="v3-tabp" role="tabpanel" id="v3p-%s" aria-labelledby="v3t-%s"%s>%s</div>' % (k, k, '' if i == 0 else ' hidden', bodies[k]) for i, (k, _) in enumerate(tabs))
    cards = ''.join('<figure class="v3-shot"><img src="assets/site/%s" alt="%s" loading="lazy" decoding="async"><figcaption>%s</figcaption></figure>' % p for p in
                    [('photo2-jimbori.webp', "ילדים משחקים בג'ימבורי", "ג'ימבורי"), ('photo2-ninja.webp', "מסלול הנינג'ה", "נינג'ה וטרמפולינות"), ('photo2-laser.webp', 'קבוצת ילדים בזירת הלייזר', 'לייזר טאג')])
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
    """The last question turns over by itself (js/v3/ui.js); the first one is in the HTML, so it reads without script."""
    asks = ['משחקים?', 'באים לחגוג?', 'קופצים היום?', 'סוגרים תאריך?', 'לרשום אתכם?']
    return '''
<section id="finale" class="v3-sec v3-finale" data-k="11" data-tone="day">
<div class="v3-copy">
<h2 class="v3-h1 v3-h1--end" aria-label="אז... %s"><span>אז...</span> <span class="v3-h1__fun v3-turn" id="v3Turn" data-words="%s" aria-hidden="true">%s</span></h2>
<div class="v3-row v3-contact" data-contact>%s<a class="v3-btn v3-btn--ghost" href="%s" data-cta="finale_call" data-role="call">%s חייגו</a><a class="v3-btn v3-btn--ghost" href="%s" target="_blank" rel="noopener" data-cta="finale_whatsapp" data-role="wa">%s וואטסאפ</a></div>
</div>
%s
</section>''' % (asks[0], '|'.join(asks), asks[0], btn('לתכנון יום הולדת', '#boss', cta='finale'), TEL, ICO_TEL, WA, ICO_WA,
                 still('assets/v2/gaimi-catch.webp', 'גיימי תופס את הכדור'))


def footer():
    """Logo and line, then three tiles (where, hours, talk to us), each with its own object, and Gaimi standing by with a
    notepad (assets/v2/gaimi-write.webp)."""
    balls = ''.join('<img src="assets/site/ball-%s.webp" alt="">' % c for c in ('turquoise', 'yellow', 'indigo', 'turquoise', 'yellow', 'indigo', 'turquoise'))
    return '''<footer class="v3-foot">
<div class="v3-foot__balls" aria-hidden="true">%s</div>
<div class="v3-foot__in">
<div class="v3-foot__grid">
<div class="v3-foot__brand">
<a class="v3-foot__logo" href="#hero" aria-label="Fun Games, לראש העמוד"><img src="assets/site/fun-games-logo.webp" alt="Fun Games" width="176" height="159" loading="lazy"></a>
<p class="v3-foot__line">יום מלא <span>בכיף.</span></p>
<figure class="v3-foot__gaimi"><img src="assets/v2/gaimi-write.webp" alt="" loading="lazy" aria-hidden="true"></figure>
</div>
<div class="v3-foot__col">
<img class="v3-foot__obj" data-slot="footer-where" src="assets/site/footer-where.webp" alt="" loading="lazy" aria-hidden="true">
<h2>איפה אנחנו</h2>
<p>%s</p>
<a class="v3-link" href="%s" target="_blank" rel="noopener" data-cta="footer_waze">ניווט ב-Waze %s</a>
</div>
<div class="v3-foot__col">
<img class="v3-foot__obj" data-slot="footer-hours" src="assets/site/footer-hours.webp" alt="" loading="lazy" aria-hidden="true">
<h2>שעות</h2>
<p>א'-ה' <span dir="ltr">10:00-19:30</span><br>שישי וערבי חג: עד שעתיים לפני כניסת השבת<br>שבת וחג: סגור</p>
<p class="v3-foot__now"><span class="v3-dot" aria-hidden="true"></span><span data-status>פתוח עכשיו · עד 19:30</span></p>
</div>
<div class="v3-foot__col">
<img class="v3-foot__obj" data-slot="footer-talk" src="assets/site/footer-talk.webp" alt="" loading="lazy" aria-hidden="true">
<h2>דברו איתנו</h2>
<a class="v3-foot__tel" href="%s" dir="ltr" data-cta="footer_call">%s</a>
<div class="v3-row v3-contact" data-contact><a class="v3-btn v3-btn--sm" href="%s" data-cta="footer_call2" data-role="call">%s חייגו</a><a class="v3-btn v3-btn--sm v3-btn--ghost" href="%s" target="_blank" rel="noopener" data-cta="footer_whatsapp" data-role="wa">%s וואטסאפ</a></div>
</div>
</div>
<div class="v3-foot__small">%s<span>© 2027 Fun Games</span></div>
</div>
</footer>''' % (balls, ADDRESS, WAZE, ARROW, TEL, PHONE, TEL, ICO_TEL, WA, ICO_WA, CREDIT_HTML)


def dock():
    """Call and WhatsApp. Open: the call leads (coral, with its word); closed: WhatsApp leads. js/v3/ui.js swaps them."""
    return '''<div class="v3-dock" id="v3Dock" data-contact>
<a class="v3-dock__btn" href="%s" aria-label="חייגו %s" data-cta="dock_call" data-role="call">%s<span>חייגו</span></a>
<a class="v3-dock__btn" href="%s" target="_blank" rel="noopener" aria-label="וואטסאפ" data-cta="dock_whatsapp" data-role="wa">%s<span>וואטסאפ</span></a>
</div>''' % (TEL, PHONE, ICO_TEL, WA, ICO_WA)


def dial():
    names = [('hero', 'בוקר טוב'), ('pick', 'המתחם'), ('jimbori', "ג'ימבורי"), ('jump', 'טרמפולינות'), ('arcade', 'ארקייד'), ('laser', 'לייזר טאג'),
             ('boss', 'ימי הולדת'), ('real', 'מה כלול'), ('finale', 'משחקים?')]
    return '<nav class="v3-dial" id="v3Dial" aria-label="מקטעי העמוד">%s</nav>' % ''.join('<a href="#%s"><span>%s</span></a>' % n for n in names)


def body():
    pool = station('jimbori', 3, 'day', 'start', 'גילאי 0-6', 'צוללים פנימה.',
                   "בריכת הכדורים של הג'ימבורי מחכה לקפיצה הראשונה. מתקנים רכים וצבעוניים ומתחם ייעודי לתינוקות.",
                   extra='<p class="v3-hint" aria-hidden="true"><span>געו בכדורים!</span><svg viewBox="0 0 96 44" width="96" height="44"><path d="M92 30 C 66 8, 34 6, 8 22" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M24 8 L8 22 L26 32" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></p>', pic=still('assets/props/jimbori.webp'))
    jump = station('jump', 4, 'day', 'end', 'לכל הגילאים', 'קפיצה אחת ואתם בפנים.',
                   "טרמפולינות לכל הגילאים, בור ספוגים לנחיתות רכות ומסלול נינג'ה שמאתגר גם את הגדולים.", pic=still('assets/v2/trampoline.webp'))
    laser = station('laser', 8, 'night', 'start', 'מגיל 7 · בתיאום מראש', 'הקרב הכי צבעוני בעיר.',
                    'מתחלקים לצוותים, בונים אסטרטגיה ונכנסים לזירה. 20 או 40 דקות של אדרנלין, והזירה נפתחת במיוחד בשבילכם.',
                    btn('להוסיף לייזר ליום ההולדת', '#boss', cta='journey'), pic=still('assets/site/photo2-laser.webp', 'קבוצת ילדים בזירת הלייזר'))
    return hero() + pick() + drop() + pool + jump + arcade() + laser + birthday() + party() + finale()


def build(mobile_menu_unused, write):
    """mobile_menu_unused: the site's shared phone menu, which leads to the other pages. This page has its own."""
    def v(path):
        return path + '?v=' + hashlib.md5(open(path, 'rb').read()).hexdigest()[:8]
    title = 'Fun Games | יום מלא בכיף'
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
<meta property="og:site_name" content="Fun Games">
<link rel="icon" type="image/png" href="assets/site/fun-games-icon-64.png">
<link rel="apple-touch-icon" href="assets/site/fun-games-icon-180.png">
<meta property="og:title" content="%s">
<meta property="og:description" content="%s">
<meta property="og:url" content="%s">
<link rel="canonical" href="%s">
<meta property="og:image" content="%sassets/og/og-fun.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="גיימי, הקמע של פאן גיימס, בועט בכדור ליד הכותרת יום מלא בכיף">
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
<div class="v3-loader" id="v3Loader" aria-hidden="true"><div class="v3-loader__stage"><span class="v3-loader__hi">ברוכים הבאים!</span><div class="v3-loader__play"><img class="v3-loader__gaimi" src="assets/site/gaimi-wave.webp" alt="" width="440" height="440" fetchpriority="high"><i class="v3-loader__ball"></i><i class="v3-loader__shadow v3-loader__shadow--g"></i><i class="v3-loader__shadow v3-loader__shadow--b"></i></div><b class="v3-loader__word"><span style="--i:0">י</span><span style="--i:1">ו</span><span style="--i:2">ם</span> <span style="--i:4">ש</span><span style="--i:5">ל</span> <em><span style="--i:7">כ</span><span style="--i:8">י</span><span style="--i:9">ף</span></em></b></div></div>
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
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500&amp;family=Rubik:wght@400;500;700&amp;display=swap">
<aside class="v3-vote" id="v3-vote" hidden>
  <div class="v3-vote__card" id="v3-vote-card" role="dialog" aria-labelledby="v3-vote-t" aria-describedby="v3-vote-d">
    <button class="v3-vote__x" type="button" data-vote-close aria-label="סגירת חלון ההצבעה">×</button>
    <div class="v3-vote__brand" aria-label="CONNECTS"><svg viewBox="0 0 100 100" width="26" height="26" aria-hidden="true"><defs><linearGradient id="cxg" x1="0.05" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5B8CFF"/><stop offset="0.5" stop-color="#2B62FF"/><stop offset="1" stop-color="#22D3EE"/></linearGradient></defs><circle cx="50" cy="50" r="36" fill="none" stroke="url(#cxg)" stroke-width="13" stroke-linecap="round" stroke-dasharray="160 66.2" transform="rotate(43 50 50)" class="v3-vote__arc"/><circle cx="78" cy="50" r="8.5" fill="#22D3EE" class="v3-vote__node"/></svg><span>CONNECTS</span></div>
    <p class="v3-vote__t" id="v3-vote-t">נו, איך האתר?</p>
    <p class="v3-vote__d" id="v3-vote-d">האתר הזה משתתף בתחרות של קורס וייבליינר. אהבתם? כנסו לעמוד התחרות, חפשו את <strong>אלעזר כהן</strong> ותנו לייק ❤️</p>
    <p class="v3-vote__cd"><span data-vote-cdl>ההצבעה נסגרת בעוד</span> <b dir="ltr">--:--:--</b></p>
    <a class="v3-vote__go" href="https://ops.smartmall.co.il/l/fun-games" target="_blank" rel="noopener" data-cta="vote">כנסו להצביע</a>
  </div>
  <button class="v3-vote__tab" type="button" data-vote-open aria-controls="v3-vote-card" aria-expanded="false" aria-label="פתיחת חלון ההצבעה"><span class="v3-vote__tab-in">הצביעו ❤️<span class="v3-vote__tab-sep"> · </span><b class="v3-vote__tab-cd">-:--</b></span></button>
</aside>
<script>
(function(){
  var END=Date.parse('2026-12-22T08:00:00Z'); /* card shown until 10:00 Israel time */
  var VOTE_END=Date.parse('2026-12-22T07:00:00Z'); /* countdown to 09:00 Israel time; 09:00 to 10:00 is a last call, as voting may be extended */
  if(Date.now()>=END) return;
  var root=document.getElementById('v3-vote'); if(!root) return;
  var card=root.querySelector('.v3-vote__card'), tab=root.querySelector('.v3-vote__tab'), KEY='fg-vote-closed';
  var closed=false; try{closed=localStorage.getItem(KEY)==='1';}catch(e){}
  function open(byUser){ root.classList.add('is-open'); root.classList.remove('is-tab'); tab.setAttribute('aria-expanded','true'); if(byUser){ setTimeout(function(){ root.querySelector('.v3-vote__go').focus(); },60); } }
  function close(){ root.classList.remove('is-open'); root.classList.add('is-tab'); tab.setAttribute('aria-expanded','false'); try{localStorage.setItem(KEY,'1');}catch(e){} if(card.contains(document.activeElement)) tab.focus(); }
  var cdCard=root.querySelector('.v3-vote__cd b'), cdTab=root.querySelector('.v3-vote__tab-cd'), cdl=root.querySelector('[data-vote-cdl]'), timer=0;
  function pad(n){ return (n<10?'0':'')+n; }
  function tick(){ var ms=VOTE_END-Date.now();
    if(Date.now()>=END){ clearInterval(timer); timer=0; root.remove(); return; }
    if(ms<=0){ cdl.textContent='הזדמנות אחרונה להצביע!'; cdCard.textContent=''; cdTab.textContent=''; root.classList.add('is-last'); return; }
    var t=Math.floor(ms/1000), h=Math.floor(t/3600), m=pad(Math.floor(t%%3600/60));
    cdCard.textContent=pad(h)+':'+m+':'+pad(t%%60); cdTab.textContent=h+':'+m+':'+pad(t%%60); }
  function run(){ tick(); if(!timer && root.isConnected) timer=setInterval(tick,1000); }
  document.addEventListener('visibilitychange',function(){ if(document.hidden){ clearInterval(timer); timer=0; } else run(); });
  run();
  root.hidden=false;
  root.classList.add('is-tab');
  if(!closed){
    var armed=false;
    var go=function(){ if(armed) return; armed=true; window.removeEventListener('scroll',go); setTimeout(function(){ var c=false; try{c=localStorage.getItem(KEY)==='1';}catch(e){} if(!c && !root.classList.contains('is-open')) open(false); },7000); };
    window.addEventListener('scroll',go,{passive:true});
  }
  var lastNudge=Date.now(), RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!RM) window.addEventListener('scroll',function(){ var n=Date.now(); if(n-lastNudge<9000||!root.classList.contains('is-tab')) return; lastNudge=n; tab.classList.remove('is-nudge'); void tab.offsetWidth; tab.classList.add('is-nudge'); },{passive:true});
  tab.addEventListener('animationend',function(){ tab.classList.remove('is-nudge'); });
  root.querySelector('[data-vote-close]').addEventListener('click',close);
  tab.addEventListener('click',function(){ open(true); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && root.classList.contains('is-open')) close(); });
  setTimeout(function(){ root.remove(); }, Math.max(0, END-Date.now()));
})();
</script>
<script data-goatcounter="https://fungames-connects.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body>
</html>
''' % (title, desc, title, desc, SITE, SITE, SITE, v('css/bundle.css'), v('css/site.css'), v('css/v3.css'), header(), body(), footer(), dock(), dial(), club(),
       v('js/site.js'), v('js/v3/ui.js'), v('js/v3/world.js'))
    html = html.replace('–', '-').replace('—', '-')   # no long dashes anywhere on the page (house rule)
    write('index.html', html)   # the site is V3 alone: it opens at the root
    write('index-v3.html', STUB)   # links already shared to index-v3.html keep working
    return html
