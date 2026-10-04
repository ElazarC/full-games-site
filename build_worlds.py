import re, base64
def rep(t, a, b):
    assert a in t, a[:70]
    return t.replace(a, b, 1)
t = open('src/template.html', encoding='utf-8').read()
b64 = lambda f: 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode()

# ---- order: birthday right after home ----
a = t.index('  <section class="scene flip" id="bday">'); e = t.index('</main>')
bd = t[a:e]; t = t[:a] + t[e:]
j = t.index('  <section class="scene flip" id="jimbori">'); t = t[:j] + bd + '\n' + t[j:]
t = rep(t, '<i class="w-home"></i><i class="w-jimbori"></i><i class="w-jump"></i><i class="w-arcade"></i><i class="w-laser"></i><i class="w-bday"></i>',
        '<i class="w-home"></i><i class="w-bday"></i><i class="w-jimbori"></i><i class="w-jump"></i><i class="w-arcade"></i><i class="w-laser"></i>')
t = rep(t, '<a href="#home"><span>בית</span></a><a href="#jimbori">', '<a href="#home"><span>בית</span></a><a href="#bday"><span>ימי הולדת</span></a><a href="#jimbori">')
t = rep(t, '<a href="#laser"><span>לייזר טאג</span></a><a href="#bday"><span>ימי הולדת</span></a>', '<a href="#laser"><span>לייזר טאג</span></a>')
t = t.replace('<section class="scene flip" id="jimbori">', '<section class="scene" id="jimbori">').replace('<section class="scene" id="jump">', '<section class="scene flip" id="jump">').replace('<section class="scene dark flip" id="arcade">', '<section class="scene dark" id="arcade">').replace('<section class="scene dark" id="laser">', '<section class="scene dark flip" id="laser">')

# ---- real ball renders everywhere ----
n = [0]
def rb(m):
    n[0] += 1; return 'class="ball b%d" style="' % ((n[0] - 1) % 4 + 1)
t = re.sub(r'class="ball" style="--c:#[0-9a-f]{6};', rb, t)
old = t[t.index('.ball{position:absolute'):t.index('@keyframes float')]
t = t.replace(old, '.ball{position:absolute;background:center/contain no-repeat;filter:drop-shadow(0 14px 14px rgba(27,31,75,.2));animation:float 7s ease-in-out infinite}\n.b1{background-image:url(__B1__)}.b2{background-image:url(__B2__)}.b3{background-image:url(__B3__)}.b4{background-image:url(__B4__)}\n')

# ---- real arcade machine ----
ca = t.index('<div class="cab">'); ce = t.index('</span></div></div>', ca) + len('</span></div></div>')
t = t[:ca] + '<img class="cabimg" src="__ARCADE__" alt="">' + t[ce:]
t = rep(t, '.floor{position:absolute', '.cabimg{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 0 46px rgba(255,79,94,.6))}\n.floor{position:absolute')
t = rep(t, '.stage{max-width:300px} .rail a span{display:none}', '.stage{max-width:300px} .rail{display:none}')

# ---- Gaimi per world: birthday and laser ----
ca = t.index('<div class="cake">'); ce = t.index('</div></div>', ca) + len('</div></div>')
t = t[:ca] + '<img class="gaimi" src="__GBD__" alt="גיימי חוגג יום הולדת עם עוגה ובלונים" style="inset:0;width:100%;height:100%">' + t[ce:]
t = rep(t, '<div class="stage" aria-hidden="true"><img class="gaimi" src="__GBD__"', '<div class="stage"><img class="gaimi" src="__GBD__"')
t = rep(t, '<div class="stage" aria-hidden="true"><div class="target"></div></div>', '<div class="stage"><div class="target" aria-hidden="true"></div><img class="gaimi" src="__GLZ__" alt="גיימי עם רובה לייזר ואפוד, מוכן למשחק" style="inset:4%;width:92%;height:92%;filter:drop-shadow(0 0 34px rgba(230,248,102,.45))"></div>')

# ---- jimbori: the falling ball and the physics ball pool ----
js = t.index('<section class="scene" id="jimbori">'); je = t.index('</section>', js)
sec = t[js:je]
sa = sec.index('<div class="stage" aria-hidden="true">'); sb = sec.index('</div>\n    </div>', sa)
sec = sec[:sa] + '''<div class="stage" aria-hidden="true">
        <img class="drop-ball" id="dropBall" src="__HB__" alt="" draggable="false">
        <span class="ball b2" style="width:30%;height:30%;top:44%;right:4%;animation-delay:-3s"></span>
        <span class="ball b3" style="width:20%;height:20%;top:6%;right:16%;animation-delay:-5s"></span>
        <span class="ball b4" style="width:13%;height:13%;top:56%;left:18%;animation-delay:-1s"></span>
      ''' + sec[sb:]
sec = sec.replace('    <div class="pool" aria-hidden="true"></div>\n', '''    <div class="pool-wrap" id="poolWrap">
      <div class="pool-phys" id="pool" aria-label="בריכת כדורים: אפשר לתפוס כדור ולזרוק אותו"></div>
      <div class="grab-hint" id="grabHint">תפסו כדור וזרקו אותו ↑</div>
    </div>
''')
assert 'poolWrap' in sec
t = t[:js] + sec + t[je:]
s0 = t.index("  var pool = document.querySelector('.pool')"); s1 = t.index("  var bday = document.getElementById('bday');")
t = t[:s0] + "  var cols = ['#ff4f5e','#e6f866','#5cc8f5','#ffd23f','#b79df7','#ffffff'];\n" + t[s1:]
t = rep(t, "c.style.cssText = '--c:'", "c.style.cssText = 'background:'")
t = rep(t, '</style>', '''
/* Jimbori: the big ball drops into a physics ball pool and scatters it (GSAP ScrollTrigger + Matter.js) */
#jimbori{align-items:start;padding-top:clamp(92px,14vh,160px);padding-bottom:26vh}
#jimbori .stage{max-width:min(400px,44vh)}
.drop-ball{position:absolute;top:2%;left:6%;width:46%;height:auto;z-index:31;filter:drop-shadow(0 22px 26px rgba(27,31,75,.28));will-change:transform}
.pool-wrap{position:absolute;z-index:30;inset:auto 0 0;height:55vh;pointer-events:none}
.pool-phys{position:absolute;inset:0;overflow:visible;pointer-events:none;opacity:0;transition:opacity .2s}
.pool-phys.is-ready{opacity:1}
.pool-ball{position:absolute;top:0;left:0;border-radius:50%;will-change:transform;cursor:grab;pointer-events:auto;touch-action:none;user-select:none}
.pool-ball:active{cursor:grabbing}
.pool-ball img{width:100%;height:100%;display:block;pointer-events:none;-webkit-user-drag:none}
.pool-ball.depth-1{filter:brightness(.97)}.pool-ball.depth-2{filter:saturate(.9) brightness(.9)}.pool-ball.depth-3{filter:saturate(.8) brightness(.83) blur(.3px)}
.grab-hint{position:absolute;left:50%;bottom:24vh;z-index:8000;transform:translateX(-50%);padding:8px 16px;border-radius:14px;background:#fff;color:var(--night);border:2px solid var(--night);font-size:14px;font-weight:600;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .3s}
.grab-hint.on{opacity:1}
@media (max-width:760px){#jimbori{padding-top:76px}#jimbori .in{gap:10px}#jimbori .stage{max-width:24vh}#jimbori .copy p{margin-bottom:16px}}
</style>''')
t = rep(t, '<script>\n(function(){', '''<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.19.0/matter.min.js"></script>
<script>
(function(){''')
t = rep(t, '})();\n</script>', '})();\n</script>\n<script>\n' + open('src/pool.js', encoding='utf-8').read() + '\n</script>')
for k, f in [('__B1__', 'assets/elements/ball-orange.webp'), ('__B2__', 'assets/elements/ball-turquoise.webp'), ('__B3__', 'assets/elements/ball-yellow.webp'), ('__B4__', 'assets/elements/ball-indigo.webp'), ('__ARCADE__', 'assets/elements/arcade-front.webp'), ('__GAIMI__', 'assets/gaimi/gaimi.webp'), ('__HB__', 'assets/elements/ball-hero.webp'), ('__GBD__', 'assets/gaimi/gaimi-birthday.webp'), ('__GLZ__', 'assets/gaimi/gaimi-laser.webp')]:
    assert k in t, k
    t = t.replace(k, b64(f))
open('worlds.html', 'w', encoding='utf-8').write(t)
print('built worlds.html', len(t))
