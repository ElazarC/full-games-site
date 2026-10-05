"""The pages that were written directly for the live site (not drawn on the design canvas).
Copy comes from the Motion/UX spec (chapter B) and from the price list on the current site.
Text in [square brackets] is a slot that still waits for content from the client."""

WRAP = '''<div class="fg-page" style="position: relative; overflow: hidden; background: var(--night)">

<div style="position: absolute; inset: 0 0 auto 0; z-index: 20">
<dc-import name="Header" hint-size="100%%,120px"></dc-import>
</div>
%s
<dc-import name="Footer" hint-size="100%%,470px"></dc-import>
</div>'''
CLUBS = '<dc-import name="Clubs" hint-size="100%,600px"></dc-import>'
WA_ICO = '<svg class="fg-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.700-1.200A9 9 0 1 0 12 3z" fill="currentColor"></path></svg>'
TEL_ICO = '<svg class="fg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3h3l1.5 4.500-2 1.500a12 12 0 0 0 6 6l1.500-2 4.500 1.500v3A2.500 2.500 0 0 1 18.500 20 15.500 15.500 0 0 1 4 5.500 2.500 2.500 0 0 1 6.500 3z"></path></svg>'
HEART = '<svg class="fg-heart" viewBox="0 0 7 6" aria-hidden="true"><path d="M1 0h2v1h1v-1h2v1h1v2h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-2h1z"></path></svg>'
STATUS = '<span class="fg-status"><span class="fg-status__dot"></span>שעות פעילות</span>'


def gaimi(name, alt):
    return ('<img class="fg-bob" src="assets/site/gaimi-%s.webp" alt="%s" style="position: absolute; inset: 0; width: 100%%; height: 100%%; '
            'object-fit: contain; filter: drop-shadow(0 28px 24px rgba(27,31,75,.28))">' % (name, alt))


def ball(color, style):
    return '<img class="fg-ball" src="assets/site/ball-%s.webp" alt="" style="%s">' % (color, style)


def btn(text, href='#', kind='', ico=''):
    return '<a class="fg-btn fg-btn--lg%s" href="%s">%s%s</a>' % ((' fg-btn--' + kind) if kind else '', href, ico, text)


def hero(theme, giant, tag, h1, sub, buttons, stage, extra='', outline=False, lead=''):
    return '''
<section class="fg-world fg-world--%s fg-grain fgs" data-theme="%s" style="padding-top: 176px; min-height: 700px">
<p class="fg-giant%s" aria-hidden="true">%s</p>
<div class="fgs-in">
<div class="fgs-copy">
<span class="fg-tag fg-tag--plain">%s</span>
<h1 class="fg-h1-sub">%s</h1>
<p style="font-weight: 500">%s</p>
%s
<div class="fg-row">%s</div>
%s
</div>
<div class="fg-stage">%s</div>
</div>
</section>''' % (theme, theme, '' if outline else ' fg-giant--fill', giant, tag, h1, sub, lead, ''.join(buttons), extra, stage)


def sec(theme, inner, sid='', giant='', pad='96px', bottom='104px'):
    return '''
<section%s class="fg-world fg-world--%s fg-grain fgs" data-theme="%s" style="padding-top: %s; padding-bottom: %s">
%s<div style="position: relative; max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 28px">
%s
</div>
</section>''' % ((' id="%s"' % sid) if sid else '', theme, theme, pad, bottom,
                 ('<p class="fg-giant fg-giant--fill" aria-hidden="true">%s</p>\n' % giant) if giant else '', inner)


def h2(text):
    return '<h2 style="margin: 0">%s</h2>' % text


def card(title, text, ico=''):
    return ('<div class="fg-card" style="display: flex; flex-direction: column; gap: 10px">%s'
            '<div style="font-size: 22px; font-weight: 600; line-height: 1.2">%s</div><div style="font-size: 16px">%s</div></div>') % (ico, title, text)


def ico_ball(color):
    return '<img src="assets/site/ball-%s.webp" alt="" style="width: 44px; height: 44px">' % color


def ico_prop(name):
    return '<img src="assets/props/%s.webp" alt="" width="64" height="64" style="width: 64px; height: 64px; margin: -6px 0 -2px">' % name


def grid(n, items):
    return '<div class="fg-grid-%d">%s</div>' % (n, ''.join(items))


def ph(text, h='120px'):
    return '<div class="fg-ph" style="min-height: %s">[%s]</div>' % (h, text)


def plist(rows):
    out = ''
    for name, note, price in rows:
        out += ('<div class="fg-prow"><span><b>%s</b>%s</span><span class="fg-prow__p" dir="ltr">%s</span></div>'
                % (name, ('<small>%s</small>' % note) if note else '', price))
    return '<div class="fg-plist">%s</div>' % out


def pcard(title, rows, foot='', ico=''):
    return ('<div class="fg-card" style="display: flex; flex-direction: column; gap: 6px; padding: 28px">'
            '<div style="display: flex; align-items: center; gap: 12px">%s<h3 style="margin: 0; font-size: 26px; font-weight: 700; line-height: 1.1">%s</h3></div>%s%s</div>'
            % (ico, title, plist(rows), ('<div class="fg-row" style="margin-top: 14px">%s</div>' % foot) if foot else ''))


def sbtn(text, href='#', kind=''):
    return '<a class="fg-btn%s" href="%s">%s</a>' % ((' fg-btn--' + kind) if kind else '', href, text)


def photo(src, alt, rot):
    return '<div class="fg-photo" style="transform: rotate(%sdeg)"><img src="assets/site/%s" alt="%s" loading="lazy"></div>' % (rot, src, alt)


def cta(theme='birthday'):
    inner = '''<div class="fgs-in" style="max-width: none">
<div class="fgs-copy">
<span class="fg-tag">הכי מבוקש אצלנו</span>
<h2>חוגגים יום הולדת?</h2>
<p>חדר פרטי, הפעלה, כל מתחמי המשחק, פיצות, חטיפים ושתייה. אתם רק מגיעים.</p>
<div class="fg-row">%s%s</div>
</div>
<div class="fg-stage" style="max-width: 380px">%s</div>
</div>''' % (btn('בדיקת תאריך פנוי', 'birthday.html#check-date'), btn('מה כלול בחבילה', 'birthday.html', 'secondary'),
             gaimi('birthday', 'גיימי חוגג יום הולדת עם עוגה ובלונים'))
    return sec(theme, inner, giant='מזל טוב')


def visit():
    cards = grid(3, [
        '<div class="fg-card" style="display: flex; flex-direction: column; gap: 8px">%s<div style="font-size: 22px; font-weight: 600" data-fg-hours>א\'–ה\' <span dir="ltr">10:00–19:30</span></div><div style="font-size: 16px">שישי: עד שעתיים לפני השבת · שבת: סגור</div></div>' % STATUS,
        '<div class="fg-card" style="display: flex; flex-direction: column; gap: 8px"><div style="font-size: 16px; font-weight: 500">איפה אנחנו</div><div style="font-size: 22px; font-weight: 600">המרכבה 40, חולון</div><div style="font-size: 16px">מרכז הסיירים, קומה א\'</div></div>',
        '<div class="fg-card" style="display: flex; flex-direction: column; gap: 8px"><div style="font-size: 16px; font-weight: 500">טלפון ווואטסאפ</div><a href="#" dir="ltr" style="align-self: flex-start; font-size: 22px; font-weight: 600; text-decoration: none">053-387-3891</a><div style="font-size: 16px">תשובה מהירה בוואטסאפ, בימים א\'–ה\'</div></div>'])
    return sec('home', h2('נתראה בפול גיימס?') + cards + '<div class="fg-row">%s%s%s</div>' % (
        btn('לכרטיסים מראש', 'tickets.html'), btn('ניווט ב-Waze', '#', 'outline'), btn('למידע שימושי', 'info.html', 'outline')))


# ---------------------------------------------------------------- world pages
def jimbori():
    b = hero('jimbori', "ג'ימבורי", 'גילאי 0–6', "ג'ימבורי בחולון", 'עולם רך, צבעוני ובטוח לגילאי 0–6.',
             [btn('לכרטיסים מראש', 'tickets.html?type=jimbori'), btn('למחירון', 'prices.html', 'secondary')],
             gaimi('jimbori', 'גיימי יושב בבריכת הכדורים וזורק כדורים באוויר') + ball('orange', 'width: 16%; top: 0; left: 2%') + ball('turquoise', 'width: 11%; top: 14%; right: 2%; animation-delay: -3s'),
             outline=True)
    b += sec('jimbori', '''<div class="fgs-in" style="max-width: none">
<div class="fg-stage">%s%s%s</div>
<div class="fgs-copy">
<h2>גדול לקטנים. רך לכולם.</h2>
<p style="max-width: 40ch">מתקנים רכים וצבעוניים שמותאמים לכל שלב, כדי שהקטנים יחקרו, יטפסו ויתנסו בביטחון, ואתם תיהנו לראות אותם גדלים מול העיניים.</p>
</div>
</div>''' % (photo('photo-jimbori.jpg', "מתחם הג'ימבורי: מתקני ספוג רכים וצבעוניים", -3), ball('yellow', 'width: 18%; top: -2%; right: 4%; animation-delay: -2s'), ball('indigo', 'width: 14%; bottom: 2%; left: 6%; animation-delay: -4s'))
             + grid(3, [
                 card('בריכת הכדורים', 'הרגע שכל קטן מחכה לו: קופצים פנימה, טובעים בים של צבעים ויוצאים עם חיוך ענק.', ico_prop('jimbori')),
                 card('מה עוד מחכה שם', 'מתקני טיפוס, מגלשות ומנהרות רכות, קוביות ספוג ומתחם תינוקות נפרד. הכל בגובה העיניים שלהם. מקום שבו מותר ליפול, לקום ולנסות שוב.', ico_ball('turquoise')),
                 card('ולכם, ההורים', 'פינת ישיבה נוחה, קפיטריה ואווירה רגועה.', ico_ball('yellow'))]), pad='48px')
    b += sec('home', h2('כמה זה עולה?') + grid(2, [
        pcard('כרטיסי כניסה', [("כניסה לג'ימבורי", 'גילאי 0–6', '49 ₪'), ('כניסה משולבת', "כולל ג'ימבורי", '59 ₪')], sbtn('לכרטיסים מראש', 'tickets.html?type=jimbori')),
        pcard('דילים', [('דיל זוגי', '2 כניסות משולבות + 2 ברד + חטיף', '119 ₪'), ('דיל משפחתי', '3 כניסות משולבות + 3 ברד + 2 חטיפים', '189 ₪')], sbtn('לדיל המשפחתי', 'tickets.html?type=family', 'secondary'))])
        + h2('כדאי לדעת') + ph('להשלים: גרביים, ליווי מבוגר, הגבלות גיל וכללי התנהגות'))
    return b + cta()


def jump():
    b = hero('jump', 'לקפוץ', 'לכל הגילאים', "טרמפולינות ומסלול נינג'ה בחולון", 'קופצים גבוה. נוחתים רך. מתגברים על כל מכשול.',
             [btn('לכרטיסים מראש', 'tickets.html?type=combined'), btn('למחירון', 'prices.html', 'secondary')],
             gaimi('jump', 'גיימי קופץ באוויר וקורץ') + ball('orange', 'width: 18%; top: 2%; right: 4%; animation-duration: 1.8s'))
    b += sec('jump', '''<div class="fgs-in fgs-flip" style="max-width: none">
<div class="fgs-copy">
<h2>קפיצה אחת ואתם בפנים.</h2>
<p style="max-width: 40ch">קופצים, מסתובבים באוויר, צוללים לתוך הספוגים, ויוצאים לעוד סיבוב.</p>
</div>
<div class="fg-stage">%s%s</div>
</div>''' % (photo('photo-ninja.jpg', "המגלשה האדומה ומסלול הנינג'ה", 3), ball('yellow', 'width: 18%; bottom: 0; left: 4%; animation-delay: -2s'))
             + grid(3, [
                 card('טרמפולינות', 'משטחי קפיצה לכל הגילאים: לקטנים שעושים את הקפיצות הראשונות ולגדולים שמחפשים את הסלטה הבאה.', ico_prop('jump')),
                 card('בור הספוגים', 'קופצים מהטרמפולינה וצוללים לתוך ים של ספוגים רכים. הנחיתה הכי כיפית שיש, ואפשר לנסות שוב ושוב.', ico_ball('turquoise')),
                 card("מסלול נינג'ה", 'מסלול שבודק כוח, איזון ואומץ. עוברים פעם אחת, ואז מנסים לשבור את הזמן.', ico_ball('orange'))]), pad='48px')
    b += sec('home', h2('כמה זה עולה?') + grid(2, [
        pcard('כרטיסי כניסה', [('כניסה משולבת', "כולל ג'ימבורי", '59 ₪')], sbtn('לכרטיסים מראש', 'tickets.html?type=combined')),
        pcard('דילים', [('דיל זוגי', '2 כניסות משולבות + 2 ברד + חטיף', '119 ₪'), ('דיל משפחתי', '3 כניסות משולבות + 3 ברד + 2 חטיפים', '189 ₪')], sbtn('לדיל המשפחתי', 'tickets.html?type=family', 'secondary'))])
        + h2('בטיחות') + ph("להשלים: לבוש, גרבי אחיזה, גיל וגובה, ורשימת המכשולים במסלול הנינג'ה"))
    return b + cta()


def arcade():
    b = hero('arcade', 'ARCADE', 'לכל הגילאים', 'ארקייד בחולון', 'לוחצים START, ושוכחים מהשעון.',
             [btn('למחירון', 'prices.html', 'secondary'), btn('לתכנון יום הולדת', 'birthday.html', 'outline')],
             gaimi('arcade', "גיימי משחק בג'ויסטיק ארקייד"), outline=True)
    b += sec('arcade', '''<div class="fgs-in" style="max-width: none">
<div class="fg-stage" style="max-width: 380px"><img src="assets/site/arcade-front.webp" alt="מכונת ארקייד" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; filter: drop-shadow(0 0 46px rgba(255,79,94,.6))"></div>
<div class="fgs-copy">
<h2>פינת ארקייד עם משחקים לכל הגילאים.</h2>
<p style="max-width: 40ch">מכונות שנדלקות, ניקוד שעולה ותחרות ידידותית בין אחים, חברים וגם ההורים.</p>
</div>
</div>''' + h2('המשחקים') + ph('להשלים: רשימת משחקי הארקייד ושיטת התשלום בהם', '160px'), pad='48px')
    return b + cta()


def laser():
    b = hero('laser', 'LASER', 'גילאי 7–99 · בתיאום מראש', 'לייזר טאג בחולון', 'נכנסים לזירה. יוצאים אגדה.',
             [btn('להזמנת משחק לייזר', 'tickets.html?type=laser20'), btn('תיאום בוואטסאפ', '#', 'secondary', WA_ICO)],
             '<div class="fg-photo" style="inset: 0 0 18% 14%; transform: rotate(3deg); border-color: var(--lime); box-shadow: 0 0 40px rgba(230,248,102,.35)"><img src="assets/site/photo-laser.jpg" alt="קבוצת ילדים עם אפודים ורובי לייזר בזירה"></div>'
             '<img class="fg-bob" src="assets/site/gaimi-laser.webp" alt="גיימי עם רובה לייזר ואפוד" style="position: absolute; left: -6%; bottom: -4%; width: 62%; filter: drop-shadow(0 0 34px rgba(230,248,102,.45))">',
             outline=True)
    steps = grid(3, [
        card('1 · תדריך', 'מקבלים ציוד, לומדים את החוקים ומתחלקים לצוותים.', ico_prop('laser')),
        card('2 · משחק', '20 או 40 דקות של ריצה, הסתתרות וכיוון מדויק.', ico_ball('turquoise')),
        card('3 · תוצאות', 'בודקים מי ניצח, ומתכננים את סיבוב הנקמה.', ico_ball('yellow'))])
    who = ('<div class="fg-card" style="font-size: 18px"><b style="font-weight: 600">למי זה מתאים?</b> ימי הולדת, חברים, משפחות וקבוצות. '
           'מגיל 7 ועד 99, וכן: ההורים מוזמנים לשחק.</div>')
    b += sec('laser', h2('איך זה עובד?') + steps + who, pad='48px')
    b += sec('arcade', h2('מחירים') + grid(2, [
        pcard('כרטיס למשחק', [('20 דקות', 'משחק צוותים לגילאי 7–99', '60 ₪'), ('40 דקות', 'כפול זמן, כפול אדרנלין', '80 ₪')], sbtn('להזמנת משחק לייזר', 'tickets.html?type=laser20')),
        pcard('דילים קבוצתיים', [('10 משתתפים · 20 דקות', '10 כוסות ברד + 5 חטיפים', '599 ₪'), ('20 משתתפים · 20 דקות', '20 כוסות ברד + 10 חטיפים', '1,199 ₪'),
                                 ('10 משתתפים · 40 דקות', '10 כוסות ברד + 5 חטיפים', '799 ₪'), ('20 משתתפים · 40 דקות', '20 כוסות ברד + 10 חטיפים', '1,599 ₪')],
              sbtn('תיאום בוואטסאפ', '#', 'secondary'))])
        + '''<div class="fg-card" style="display: flex; flex-direction: column; gap: 10px; padding: 28px">
<h3 style="margin: 0; font-size: 26px; font-weight: 700; line-height: 1.1">פתוח מתי שנוח לכם, בתיאום מראש</h3>
<div style="font-size: 18px; max-width: 70ch">המתחם נפתח במיוחד בשבילכם בכל שעה. מתאמים מועד בוואטסאפ, או קונים כרטיס באתר ובוחרים יום ושעה מבוקשים, ואנחנו מאשרים. בחופשות ובחגים מומלץ לשריין מוקדם.</div>
</div>''')
    return b + cta()


# ---------------------------------------------------------------- tickets
def tickets():
    b = hero('home', 'כרטיסים', 'שלוש לחיצות ואתם בפנים', 'כרטיסים מראש', 'קונים עכשיו. מגיעים ונכנסים.',
             [btn('לבחירת כרטיסים', '#tk')],
             gaimi('tickets', 'גיימי מחזיק כרטיסי כניסה וקורץ'),
             extra='<div class="fg-row" style="margin-top: 28px; gap: 10px 20px; font-size: 16px; font-weight: 500"><span>תשלום מאובטח</span><span aria-hidden="true">·</span><span>שובר מיידי לוואטסאפ</span><span aria-hidden="true">·</span><span>בלי הרשמה ובלי סיסמאות</span></div>',
             lead='<p style="margin-top: -14px; font-size: 18px; max-width: 40ch">בוחרים כרטיסים, משלמים בעמוד מאובטח, ומקבלים שובר עם QR לוואטסאפ או למייל. מציגים אותו בכניסה, וזהו.</p>')
    form = '''<div id="tk" class="fg-tk">
<div class="fg-tk__head">
<div class="fg-hearts" id="tkHearts" role="img" aria-label="שלב 1 מתוך 3">%s%s%s</div>
<ol class="fg-steps" id="tkSteps" style="font-size: 16px"><li aria-current="step">מה מזמינים?</li><li>למי לשלוח?</li><li>סיכום ותשלום</li></ol>
</div>

<div class="fg-tk__step" id="tk1">
<h2 style="margin: 0">מה מזמינים?</h2>
<p style="margin: 0; font-size: 18px">בחרו כרטיסים וכמויות. אפשר לשלב כמה סוגים.</p>
<div class="fg-tk__list" id="tkList"></div>
<div class="fg-card" id="tkLaserNote" hidden style="font-size: 16px; padding: 16px 20px">משחק הלייזר מתואם מראש. בשלב הבא תבחרו יום ושעה מבוקשים, ונאשר לכם בוואטסאפ.</div>
<div class="fg-field__error" id="tkErr1" hidden>בחרו לפחות כרטיס אחד כדי להמשיך</div>
</div>

<form class="fg-tk__step fg-card" id="tk2" hidden novalidate style="display: flex; flex-direction: column; gap: 18px; padding: 32px; box-shadow: 0 10px 0 var(--night)">
<h2 style="margin: 0">למי לשלוח את השוברים?</h2>
<p style="margin: 0; font-size: 18px">השוברים מגיעים ישר לטלפון. בלי הרשמה ובלי סיסמאות.</p>
<div class="fg-field" style="max-width: none"><label class="fg-field__label" for="tk-name">שם מלא</label><input class="fg-input" id="tk-name" type="text" autocomplete="name" required><span class="fg-field__hint">השם שיופיע על השובר</span></div>
<div class="fg-field" style="max-width: none"><label class="fg-field__label" for="tk-phone">טלפון נייד</label><input class="fg-input" id="tk-phone" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" required><span class="fg-field__hint">לכאן נשלח את השוברים בוואטסאפ</span></div>
<div class="fg-field" style="max-width: none"><label class="fg-field__label" for="tk-mail">מייל <span class="fg-field__opt">(לא חובה)</span></label><input class="fg-input" id="tk-mail" type="email" dir="ltr" autocomplete="email"><span class="fg-field__hint">לעותק של השוברים והקבלה</span></div>
<div class="fg-field" style="max-width: none"><label class="fg-field__label" for="tk-ch">איפה לשלוח את השוברים?</label><select class="fg-input" id="tk-ch"><option value="wa">וואטסאפ</option><option value="mail">מייל</option><option value="both">שניהם</option></select></div>
<div id="tkLaser" hidden style="display: flex; flex-direction: column; gap: 14px; padding: 18px; border: 2px solid var(--night); border-radius: 18px; background: var(--lime)">
<div style="font-size: 20px; font-weight: 600">מתי תרצו לשחק לייזר?</div>
<div class="fg-grid-2" style="gap: 16px">
<div class="fg-field" style="max-width: none"><label class="fg-field__label" for="tk-ld">יום מבוקש</label><input class="fg-input" id="tk-ld" type="date"></div>
<div class="fg-field" style="max-width: none"><label class="fg-field__label" for="tk-lt">שעה מבוקשת</label><input class="fg-input" id="tk-lt" type="time"></div>
</div>
<div style="font-size: 16px; font-weight: 500">שימו לב: המשחק מובטח רק אחרי שנאשר לכם את המועד בוואטסאפ. אם המועד תפוס, נציע מועד אחר.</div>
</div>
<label style="display: flex; gap: 10px; align-items: flex-start; font-size: 16px"><input type="checkbox" id="tk-terms" style="width: 22px; height: 22px; flex: none; accent-color: #ff4f5e"><span>קראתי ואני מסכים/ה <a class="fg-link" href="terms.html">לתקנון ולתנאי השוברים</a></span></label>
<label style="display: flex; gap: 10px; align-items: flex-start; font-size: 16px"><input type="checkbox" style="width: 22px; height: 22px; flex: none; accent-color: #ff4f5e"><span>אשמח לקבל מבצעים ועדכונים (אפשר להסיר בכל רגע)</span></label>
<div class="fg-field__error" id="tkErr2" hidden></div>
<div class="fg-row"><button class="fg-btn fg-btn--lg" type="submit">המשך</button><button class="fg-btn fg-btn--lg fg-btn--outline" type="button" data-tk-back="1">חזרה</button></div>
</form>

<div class="fg-tk__step fg-card" id="tk3" hidden style="display: flex; flex-direction: column; gap: 18px; padding: 32px; box-shadow: 0 10px 0 var(--night)">
<h2 style="margin: 0">הכל נראה טוב?</h2>
<div class="fg-plist" id="tkSum"></div>
<div style="display: flex; justify-content: space-between; align-items: baseline; font-size: 24px; font-weight: 700"><span>סה"כ לתשלום</span><span id="tkTotal" dir="ltr"></span></div>
<div id="tkSumLaser" hidden style="font-size: 16px; padding: 12px 16px; border-radius: 14px; background: var(--lime); border: 2px solid var(--night)"></div>
<div style="font-size: 16px">השוברים יישלחו ל: <b id="tkTo" style="font-weight: 600"></b> · <a class="fg-link" href="#tk" data-tk-back="2">שינוי</a></div>
<div class="fg-row"><button class="fg-btn fg-btn--lg" type="button" id="tkPay">לתשלום מאובטח</button><button class="fg-btn fg-btn--lg fg-btn--outline" type="button" data-tk-back="2">חזרה</button></div>
<div id="tkDemo" hidden style="font-size: 16px; padding: 16px 18px; border-radius: 14px; border: 2px dashed var(--night); background: #fff8e8"><b style="font-weight: 600">זו גרסת הדגמה.</b> באתר החי הלחיצה הזו יוצרת את ההזמנה ומעבירה ישירות לעמוד התשלום המאובטח, ומיד אחרי התשלום השוברים נשלחים לוואטסאפ.</div>
<div style="font-size: 14px">התשלום מתבצע בעמוד מאובטח. השוברים יישלחו מיד עם אישור התשלום. <a class="fg-link" href="#">צריכים עזרה? כתבו לנו בוואטסאפ</a></div>
</div>
</div>
<div class="fg-summary fg-tk__bar" id="tkBar" hidden><span class="fg-summary__text" id="tkBarText"></span><button class="fg-btn fg-btn--sm" type="button" id="tkNext">המשך</button></div>''' % (HEART, HEART, HEART)
    b += sec('home', form, pad='24px', bottom='140px')
    return b


# ---------------------------------------------------------------- prices
def prices():
    b = hero('home', 'מחירון', 'בלי אותיות קטנות', 'מחירון', 'כל המחירים, במקום אחד.',
             [btn('לכרטיסים מראש', 'tickets.html'), btn('לתכנון יום הולדת', 'birthday.html', 'secondary')],
             gaimi('prices', 'גיימי מניף מטבע ארקייד ענק'))
    b += sec('jump', grid(2, [
        pcard('כרטיסי כניסה', [("כניסה לג'ימבורי", 'גילאי 0–6', '49 ₪'), ('כניסה משולבת', "כולל ג'ימבורי", '59 ₪')], sbtn('לכרטיסים מראש', 'tickets.html'), ico_prop('jimbori')),
        pcard('דילים משולבים', [('דיל זוגי', '2 כניסות משולבות + 2 כוסות ברד + חטיף', '119 ₪'), ('דיל משפחתי', '3 כניסות משולבות + 3 כוסות ברד + 2 חטיפים', '189 ₪')], sbtn('לדיל המשפחתי', 'tickets.html?type=family'), ico_prop('jump')),
        pcard('לייזר טאג', [('20 דקות', 'גילאי 7–99 · בתיאום מראש', '60 ₪'), ('40 דקות', 'גילאי 7–99 · בתיאום מראש', '80 ₪')], sbtn('להזמנת משחק לייזר', 'tickets.html?type=laser20'), ico_prop('laser')),
        pcard('דילי לייזר לקבוצות', [('10 משתתפים · 20 דקות', '10 כוסות ברד + 5 חטיפים', '599 ₪'), ('20 משתתפים · 20 דקות', '20 כוסות ברד + 10 חטיפים', '1,199 ₪'),
                                    ('10 משתתפים · 40 דקות', '10 כוסות ברד + 5 חטיפים', '799 ₪'), ('20 משתתפים · 40 דקות', '20 כוסות ברד + 10 חטיפים', '1,599 ₪')],
              sbtn('תיאום בוואטסאפ', '#', 'secondary'), ico_prop('arcade')),
        pcard('ימי הולדת', [('חבילה קלאסית', 'חדר פרטי, הפעלה, כל המתחמים, פיצות, חטיפים ושתייה', '80 ₪ לילד'), ('כולל לייזר טאג', 'כל מה שבקלאסי + משחק לייזר טאג', '100 ₪ לילד'),
                            ('חדר 18 מ"ר', 'מ-15 ילדים', ''), ('חדר 25 מ"ר', 'מ-20 ילדים', ''), ('חדר 60 מ"ר', 'מ-25 ילדים', '')],
              sbtn('בדיקת תאריך פנוי', 'birthday.html#check-date'), ico_prop('birthday')),
        pcard('קייטנות וקבוצות', [('קייטנות', 'מעל 100 משתתפים', '50 ₪ למשתתף')], sbtn('לפנייה עסקית', 'partners.html#biz', 'secondary'), ico_ball('orange'))]), pad='48px')
    return b + CLUBS + visit()


# ---------------------------------------------------------------- info
def faq(items):
    return '<div class="fg-faq">%s</div>' % ''.join('<details><summary>%s</summary><div>%s</div></details>' % i for i in items)


def info():
    b = hero('home', 'מידע', 'לפני שיוצאים מהבית', 'כל מה שצריך לדעת לפני שמגיעים', 'שעות, כתובת, כרטיסים ולייזר. הכל כאן.',
             [btn('ניווט ב-Waze', '#'), btn('לכרטיסים מראש', 'tickets.html', 'secondary')],
             gaimi('info', 'גיימי מחבק סיכת מיקום ענקית ומצביע עליה'))
    hours = '''<div class="fg-card" style="display: flex; flex-direction: column; gap: 6px; padding: 28px">
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px"><h3 style="margin: 0; font-size: 26px; font-weight: 700">שעות פעילות</h3>%s</div>
%s
<div style="font-size: 16px; margin-top: 10px">מתחם הלייזר טאג נפתח בכל שעה, בתיאום מראש.</div>
</div>''' % (STATUS, plist([("ימים א'–ה'", '', '10:00–19:30'), ('שישי וערבי חג', 'עד שעתיים לפני כניסת השבת או החג', '<span data-fg-friday>10:00–</span>'), ('שבת וחג', '', 'סגור')]))
    where = '''<div class="fg-card" style="display: flex; flex-direction: column; gap: 10px; padding: 28px">
<h3 style="margin: 0; font-size: 26px; font-weight: 700">איך מגיעים</h3>
<div style="font-size: 20px; font-weight: 600">המרכבה 40, חולון</div>
<div style="font-size: 16px">מרכז הסיירים, קומה א'</div>
<div class="fg-row" style="margin-top: 6px">%s%s</div>
%s
</div>''' % (sbtn('ניווט ב-Waze', '#'), sbtn('חייגו', '#', 'outline'), ph('להשלים: חניה ותחבורה ציבורית', '72px'))
    b += sec('jump', grid(2, [hours, where]) + grid(3, [
        card('כרטיסים מראש', 'קונים באתר, מקבלים שובר עם QR בוואטסאפ או במייל, ומציגים אותו בכניסה. <a class="fg-link" href="tickets.html">לכרטיסים מראש ←</a>', ico_ball('orange')),
        card('לייזר טאג', 'תמיד בתיאום מראש. מתאמים מועד בוואטסאפ, או בוחרים יום ושעה מבוקשים בזמן רכישת הכרטיס. <a class="fg-link" href="laser.html">עוד על הלייזר ←</a>', ico_prop('laser')),
        card('מועדוני הטבות', 'עובדים עם מגוון מועדונים, וחברי מועדונים נהנים מקאשבק. <a class="fg-link" href="partners.html">לכל המועדונים ←</a>', ico_ball('yellow'))])
        + grid(2, [ph('להשלים: נגישות במתחם'), ph('להשלים: קפיטריה, אוכל ושתייה')]), pad='48px')
    b += sec('home', h2('שאלות נפוצות') + faq([
        ("לאילו גילאים המקום מתאים?", "הג'ימבורי מיועד לגילאי 0–6. הטרמפולינות והארקייד מתאימים לכל הגילאים. לייזר טאג מגיל 7 ועד 99."),
        ('מתי אתם פתוחים?', "בימים א'–ה' בין 10:00 ל-19:30. בשישי ובערבי חג עד שעתיים לפני כניסת השבת או החג. בשבת ובחג המתחם סגור."),
        ('צריך לתאם מראש משחק לייזר טאג?', 'כן. מתחם הלייזר נפתח בכל שעה, אבל תמיד בתיאום מראש. אפשר לתאם בוואטסאפ או לבקש יום ושעה בזמן רכישת הכרטיס באתר.'),
        ('איך עובדים הכרטיסים מראש?', 'בוחרים כרטיסים באתר, משלמים בעמוד מאובטח, ומקבלים שובר עם QR לוואטסאפ או למייל. בכניסה מציגים את ה-QR, וכל שובר נסרק פעם אחת.'),
        ('מה כולל יום הולדת?', 'חדר פרטי, הפעלה, כל מתחמי המשחק, פיצות, חטיפים ושתייה. החל מ-80 ₪ לילד, או 100 ₪ לילד כולל לייזר טאג.'),
        ('יש הטבות לחברי מועדונים?', 'כן. אנחנו עובדים עם מגוון מועדוני הטבות, וחברי מועדונים נהנים מקאשבק.')])
        + ph('להשלים: שאלות נוספות מהלקוח (גרביים, ליווי מבוגר, אוכל מבחוץ, ביטולים)', '72px'))
    return b + cta()


# ---------------------------------------------------------------- contact / partners / legal
def lead_form(fid, title, sub, fields, button, thanks):
    return '''<form class="fg-card" data-fg-form data-thanks="%s" novalidate style="display: flex; flex-direction: column; gap: 18px; padding: 32px; box-shadow: 0 10px 0 var(--night)">
<h2 style="margin: 0; font-size: clamp(30px, 3.4vw, 44px)">%s</h2>
<p style="margin: 0; font-size: 18px">%s</p>
%s
<button class="fg-btn fg-btn--lg fg-btn--block" type="submit">%s</button>
</form>''' % (thanks, title, sub, ''.join(fields).replace('ID', fid), button)


def field(key, label, typ='text', req=True, extra=''):
    opt = '' if req else ' <span class="fg-field__opt">(לא חובה)</span>'
    if typ == 'area':
        inp = '<textarea class="fg-input" id="ID-%s" rows="4" style="height: auto; padding-block: 12px"%s></textarea>' % (key, ' required' if req else '')
    elif typ == 'select':
        inp = '<select class="fg-input" id="ID-%s">%s</select>' % (key, ''.join('<option>%s</option>' % o for o in extra))
    else:
        inp = '<input class="fg-input" id="ID-%s" type="%s"%s%s>' % (key, typ, ' dir="ltr" inputmode="tel"' if typ == 'tel' else '', ' required' if req else '')
    return '<div class="fg-field" style="max-width: none"><label class="fg-field__label" for="ID-%s">%s%s</label>%s</div>' % (key, label, opt, inp)


def contact():
    b = hero('home', 'דברו', 'אנחנו כאן', 'דברו איתנו', 'שאלה, תאריך או סתם רעיון ליום הולדת? אנחנו כאן.',
             [btn('וואטסאפ', '#', '', WA_ICO), btn('חייגו', '#', 'outline', TEL_ICO)],
             gaimi('contact', 'גיימי מנופף לשלום ומחזיק טלפון'),
             extra='<div style="margin-top: 20px; font-size: 16px">וואטסאפ הוא הדרך המהירה ביותר. תשובה מהירה בימים א\'–ה\'.</div>')
    side = '''<div style="display: flex; flex-direction: column; gap: 16px">
<div class="fg-card" style="display: flex; flex-direction: column; gap: 8px"><div style="font-size: 16px; font-weight: 500">טלפון ווואטסאפ</div><a href="#" dir="ltr" style="align-self: flex-start; font-size: 28px; font-weight: 700; text-decoration: none">053-387-3891</a></div>
<div class="fg-card" style="display: flex; flex-direction: column; gap: 8px"><div style="font-size: 16px; font-weight: 500">מייל</div><a href="#" dir="ltr" style="align-self: flex-start; font-size: 20px; font-weight: 600">contact@full-games.co.il</a></div>
<div class="fg-card" style="display: flex; flex-direction: column; gap: 8px"><div style="font-size: 16px; font-weight: 500">איפה אנחנו</div><div style="font-size: 22px; font-weight: 600">המרכבה 40, חולון</div><div style="font-size: 16px">מרכז הסיירים, קומה א'</div><a class="fg-link" href="#" style="align-self: flex-start">ניווט ב-Waze ←</a></div>
<div class="fg-card" style="display: flex; flex-direction: column; gap: 8px">%s<div style="font-size: 16px">א'–ה' <span dir="ltr">10:00–19:30</span> · שישי: עד שעתיים לפני השבת · שבת: סגור</div></div>
</div>''' % STATUS
    form = lead_form('ct', 'השאירו פרטים', 'נחזור אליכם בהקדם, בימים א\'–ה\'.',
                     [field('name', 'שם מלא'), field('phone', 'טלפון נייד', 'tel'),
                      field('topic', 'במה אפשר לעזור?', 'select', False, ['יום הולדת', 'כרטיסים', 'לייזר טאג', 'קבוצה או קייטנה', 'משהו אחר']),
                      field('msg', 'הודעה', 'area', False)], 'שליחה', 'נחזור אליכם בהקדם, בימים א\'–ה\'. רוצים תשובה עוד יותר מהירה? כתבו לנו בוואטסאפ.')
    b += sec('jump', '<div class="fg-grid-2" style="align-items: start; gap: 32px">%s%s</div>' % (form, side), pad='48px')
    return b + cta()


def partners():
    b = hero('home', 'ביחד', 'מועדונים · קייטנות · בתי ספר · חברות', 'בואו נעבוד יחד', 'מועדוני הטבות, קייטנות, בתי ספר וחברות: יש לנו חבילה בשבילכם.',
             [btn('לפנייה עסקית', '#biz'), btn('למחירון', 'prices.html', 'secondary')],
             gaimi('tickets', 'גיימי מחזיק כרטיסי כניסה וקורץ'))
    b += CLUBS
    redeem = '<div id="redeem" style="display: flex; flex-direction: column; gap: 16px">%s%s</div>' % (
        h2('איך מממשים את ההטבה?'),
        '<div class="fg-card" style="font-size: 18px; max-width: 80ch; padding: 28px">ההטבה נמצאת אצל המועדון, והוא שקובע את גובהה ואת המלאי.'
        '<ol style="margin: 12px 0 0; padding: 0 22px 0 0; display: flex; flex-direction: column; gap: 6px">'
        '<li>נכנסים לאתר או לאפליקציה של המועדון.</li><li>מחפשים שם "פול גיימס".</li><li>מממשים את ההטבה אצל המועדון, כל עוד נותרה במלאי.</li></ol></div>')
    form = lead_form('bz', 'פנייה עסקית', 'קייטנות מעל 100 משתתפים: 50 ₪ למשתתף. לקבוצות אחרות נבנה הצעה.',
                     [field('name', 'שם מלא'), field('org', 'ארגון', 'text', False), field('phone', 'טלפון נייד', 'tel'),
                      field('kind', 'סוג הפנייה', 'select', False, ['מועדון הטבות', 'קייטנה', 'בית ספר או גן', 'חברה', 'אחר']),
                      field('msg', 'כמה משתתפים ומתי?', 'area', False)], 'שליחת פנייה', 'קיבלנו את הפנייה. נחזור אליכם בהקדם, בימים א\'–ה\'.')
    b += sec('jump', redeem + '<div id="biz" class="fg-grid-2" style="align-items: start; gap: 32px">%s<div style="display: flex; flex-direction: column; gap: 16px">%s%s%s</div></div>' % (
        form,
        card('מועדוני הטבות', 'מביאים לחברים שלכם יום מלא בכיף, עם הטבות ומבצעים על כרטיסי כניסה.', ico_ball('yellow')),
        card('קייטנות ובתי ספר', 'יום כיף לקבוצות גדולות: כל מתחמי המשחק תחת קורת גג אחת. מעל 100 משתתפים: 50 ₪ למשתתף.', ico_ball('orange')),
        card('חברות וארגונים', 'ימי משפחות, אירועי חברה ולייזר טאג לצוותים, בתיאום מראש.', ico_prop('laser'))), pad='72px')
    return b + visit()


def legal(title, giant, sub, note):
    b = hero('home', giant, 'מסמך', title, sub, [btn('חזרה לדף הבית', 'index.html', 'outline')], gaimi('info', 'גיימי מחבק סיכת מיקום ענקית'))
    b += sec('jump', '<div class="fg-card" style="padding: 32px; font-size: 18px; max-width: 80ch">%s</div>%s' % (note, ph('להשלים: הנוסח המלא', '260px')), pad='48px')
    return b


def notfound():
    return hero('jimbori', '404', 'אופס', 'העמוד הזה ברח לבריכת הכדורים.', 'חיפשנו בכל הפינות ולא מצאנו אותו. אולי תרצו לחזור לדף הבית, או לקפוץ ישר לכיף?',
                [btn('חזרה לדף הבית', 'index.html'), btn('לתכנון יום הולדת', 'birthday.html', 'secondary')],
                gaimi('jimbori', 'גיימי יושב בבריכת הכדורים'), outline=True) .replace('min-height: 700px', 'min-height: 100vh')


PAGES = [
    ('jimbori.html', "ג'ימבורי בחולון לגילאי 0–6 | בריכת כדורים ומתחם תינוקות | Full Games", "ג'ימבורי בחולון לגילאי 0–6: בריכת כדורים, מתקנים רכים ומתחם תינוקות נפרד.", jimbori),
    ('jump.html', "טרמפולינות, בור ספוגים ומסלול נינג'ה בחולון | Full Games", "טרמפולינות לכל הגילאים, בור ספוגים ומסלול נינג'ה בפול גיימס חולון.", jump),
    ('arcade.html', 'ארקייד בחולון | Full Games', 'פינת ארקייד עם משחקים לכל הגילאים בפול גיימס חולון.', arcade),
    ('laser.html', 'לייזר טאג בחולון | משחק לגילאי 7–99 | Full Games', 'לייזר טאג בחולון לגילאי 7–99: 20 או 40 דקות, בתיאום מראש.', laser),
    ('tickets.html', "כרטיסים מראש | ג'ימבורי, טרמפולינות ולייזר טאג בחולון | Full Games", 'קונים כרטיסים מראש לפול גיימס חולון בכמה לחיצות, מקבלים שובר עם QR בוואטסאפ ונכנסים מהר.', tickets),
    ('prices.html', 'מחירון | Full Games חולון', 'כל המחירים של פול גיימס חולון במקום אחד: כרטיסי כניסה, דילים, לייזר טאג וימי הולדת.', prices),
    ('info.html', 'מידע שימושי | Full Games חולון', 'שעות פעילות, כתובת, כרטיסים מראש, לייזר טאג ושאלות נפוצות.', info),
    ('contact.html', 'צור קשר | Full Games חולון', 'דברו איתנו: וואטסאפ, טלפון ומייל.', contact),
    ('partners.html', 'שיתופי פעולה ומועדוני הטבות | Full Games חולון', 'מועדוני הטבות, קייטנות, בתי ספר וחברות.', partners),
    ('terms.html', 'תקנון | Full Games', 'תקנון האתר ותנאי השוברים.', lambda: legal('תקנון', 'תקנון', 'תנאי השימוש באתר, הכרטיסים והשוברים.', 'התקנון המלא יועבר מהאתר הקיים ויעודכן בסעיפי הכרטיסים, השוברים והלייזר טאג, לפי ההחלטות הפתוחות במפרט.')),
    ('accessibility.html', 'הצהרת נגישות | Full Games', 'הצהרת הנגישות של האתר ושל המתחם.', lambda: legal('הצהרת נגישות', 'נגישות', 'נגישות האתר והמתחם.', 'הצהרת הנגישות תנוסח לאחר בדיקת נגישות לאתר החדש, ותכלול את הסדרי הנגישות במתחם ופרטי רכז הנגישות.')),
    ('404.html', 'העמוד לא נמצא | Full Games', 'העמוד לא נמצא.', notfound),
]
