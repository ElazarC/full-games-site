/* Tickets form (demo): choose tickets, enter details, review. In production the last step creates the WooCommerce
   order behind the scenes and redirects straight to the payment page; prices come from the products. */
(function(){
  var root = document.getElementById('tk'); if (!root) return;
  var T = [
    { id: 'jimbori', name: "כניסה לג'ימבורי", desc: 'בריכת הכדורים, מתקנים רכים ומתחם תינוקות · גילאי\u00a0<span dir="ltr" style="white-space:nowrap">0–6</span>', price: 49 },
    { id: 'combined', name: 'כניסה משולבת', desc: "כולל ג'ימבורי", price: 59 },
    { id: 'laser20', name: 'לייזר טאג · 20 דקות', desc: 'משחק צוותים לגילאי\u00a0<span dir="ltr" style="white-space:nowrap">7–99</span>', price: 60, tag: 'בתיאום מראש', plain: 1, laser: 1 },
    { id: 'laser40', name: 'לייזר טאג · 40 דקות', desc: 'כפול זמן, כפול אדרנלין', price: 80, tag: 'בתיאום מראש', plain: 1, laser: 1 },
    { id: 'duo', name: 'דיל זוגי', desc: '2 כניסות משולבות + 2 ברד + חטיף', price: 119, tag: 'משתלם' },
    { id: 'family', name: 'דיל משפחתי', desc: '3 כניסות משולבות + 3 ברד + 2 חטיפים', price: 189, tag: 'משתלם' }
  ];
  var q = {}, step = 1, $ = function(id){ return document.getElementById(id); };
  var list = $('tkList'), bar = $('tkBar'), barText = $('tkBarText');
  T.forEach(function(t){ q[t.id] = 0; });
  var pre = (new URLSearchParams(location.search)).get('type'); if (pre && pre in q) q[pre] = 1;
  function money(n){ return n.toLocaleString('en-US') + ' ₪'; }
  function count(){ return T.reduce(function(a, t){ return a + q[t.id]; }, 0); }
  function total(){ return T.reduce(function(a, t){ return a + q[t.id] * t.price; }, 0); }
  function hasLaser(){ return T.some(function(t){ return t.laser && q[t.id] > 0; }); }
  function draw(){
    list.innerHTML = T.map(function(t){
      var n = q[t.id];
      return '<article class="fg-ticket' + (n ? ' fg-ticket--selected' : '') + '">' +
        '<div class="fg-ticket__head">' + (n ? '<span class="fg-ticket__check" aria-hidden="true">✓</span>' : '') + '<h3 class="fg-ticket__title">' + t.name + '</h3>' +
        (t.tag ? '<span class="fg-tag' + (t.plain ? ' fg-tag--plain' : '') + '">' + t.tag + '</span>' : '') + '</div>' +
        '<span class="fg-ticket__price">' + money(t.price) + '</span><p class="fg-ticket__desc">' + t.desc + '</p>' +
        '<div class="fg-stepper" role="group" aria-label="' + t.name + ', כמות ' + n + '">' +
        '<button class="fg-stepper__btn fg-stepper__btn--plus" type="button" data-id="' + t.id + '" data-d="1" aria-label="הוספה">+</button>' +
        '<span class="fg-stepper__num">' + n + '</span>' +
        '<button class="fg-stepper__btn fg-stepper__btn--minus" type="button" data-id="' + t.id + '" data-d="-1" aria-label="הפחתה"' + (n ? '' : ' disabled') + '>−</button></div></article>';
    }).join('');
    var c = count();
    bar.hidden = !(step === 1 && c > 0);
    barText.textContent = c + (c === 1 ? ' כרטיס' : ' כרטיסים') + ' · ' + money(total());
    barText.classList.remove('fg-bump'); void barText.offsetWidth; barText.classList.add('fg-bump');
    $('tkLaserNote').hidden = !hasLaser();
    if (c) $('tkErr1').hidden = true;
  }
  function go(n){
    step = n;
    [1, 2, 3].forEach(function(i){ $('tk' + i).hidden = i !== n; });
    Array.prototype.forEach.call($('tkSteps').children, function(li, i){ if (i === n - 1) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    Array.prototype.forEach.call($('tkHearts').querySelectorAll('.fg-heart'), function(h, i){ h.classList.toggle('fg-heart--on', i < n); });
    $('tkHearts').setAttribute('aria-label', 'שלב ' + n + ' מתוך 3');
    $('tkLaser').hidden = !hasLaser(); $('tkLaser').style.display = hasLaser() ? 'flex' : 'none';
    bar.hidden = !(n === 1 && count() > 0);
    $('tkDemo').hidden = true;
    root.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  list.addEventListener('click', function(e){
    var b = e.target.closest('button[data-id]'); if (!b) return;
    q[b.dataset.id] = Math.max(0, Math.min(20, q[b.dataset.id] + +b.dataset.d)); draw();
  });
  $('tkNext').addEventListener('click', function(){ if (!count()) { $('tkErr1').hidden = false; return; } go(2); });
  root.addEventListener('click', function(e){ var b = e.target.closest('[data-tk-back]'); if (b) { e.preventDefault(); go(+b.dataset.tkBack); } });
  $('tk2').addEventListener('submit', function(e){
    e.preventDefault();
    var err = $('tkErr2'), name = $('tk-name').value.trim(), phone = $('tk-phone').value.replace(/\D/g, ''), mail = $('tk-mail').value.trim(), ch = $('tk-ch').value, msg = '';
    if (!name) msg = 'רגע, חסר לנו שם מלא';
    else if (!/^0\d{8,9}$/.test(phone)) msg = 'נראה שחסרה ספרה, בדקו את מספר הטלפון';
    else if (mail && !/^\S+@\S+\.\S+$/.test(mail)) msg = 'כתובת המייל לא נראית תקינה';
    else if (ch !== 'wa' && !mail) msg = 'כדי לשלוח במייל, צריך כתובת מייל';
    else if (hasLaser() && (!$('tk-ld').value || !$('tk-lt').value)) msg = 'בחרו יום ושעה מבוקשים למשחק הלייזר';
    else if (!$('tk-terms').checked) msg = 'כדי להמשיך צריך לאשר את התקנון ותנאי השוברים';
    err.textContent = msg; err.hidden = !msg;
    if (msg) return;
    $('tkSum').innerHTML = T.filter(function(t){ return q[t.id]; }).map(function(t){
      return '<div class="fg-prow"><span><b>' + t.name + '</b><small>' + q[t.id] + ' × ' + money(t.price) + '</small></span><span class="fg-prow__p" dir="ltr">' + money(q[t.id] * t.price) + '</span></div>';
    }).join('');
    $('tkTotal').textContent = money(total());
    $('tkPay').textContent = 'לתשלום מאובטח · ' + money(total());
    var masked = phone.slice(0, 3) + '-XXX-XX' + phone.slice(-2);
    var ltr = function(s){ return '<span dir="ltr">' + s.replace(/</g, '&lt;') + '</span>'; };
    $('tkTo').innerHTML = ch === 'wa' ? 'וואטסאפ ' + ltr(masked) : ch === 'mail' ? ltr(mail) : 'וואטסאפ ' + ltr(masked) + ' וגם ' + ltr(mail);
    var sl = $('tkSumLaser'); sl.hidden = !hasLaser();
    if (hasLaser()) sl.textContent = 'לייזר טאג, מועד מבוקש: ' + $('tk-ld').value.split('-').reverse().join('.') + ', ' + $('tk-lt').value + ' · ממתין לאישור שלנו בוואטסאפ';
    go(3);
  });
  $('tkPay').addEventListener('click', function(){ $('tkDemo').hidden = false; $('tkDemo').scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  draw();
})();
