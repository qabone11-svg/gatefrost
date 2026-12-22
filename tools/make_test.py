#!/usr/bin/env python3
"""Baut die Testversion in den Ordner test/: das NEUE Spiel aus neu/src plus alle 3D-Dateien.

Die Testversion
  * hat einen eigenen Speicher im Browser (stört den echten Spielstand nicht),
  * speichert online nur Konten, deren Name mit "Test" beginnt,
  * kann keine Owner-Post/Events an echte Spieler schicken,
  * zeigt oben ein deutliches TESTVERSION-Band.

Aufruf (im Repo-Ordner):  python3 tools/make_test.py
"""
import os, re, shutil, json

# Eigener Test-Server (zweites Supabase-Projekt "gatefrost-test"). Leer lassen = echter Server mit Namens-Schutz.
TEST_SB_URL = 'https://ejvviqgappxjlaxtzxvy.supabase.co'
TEST_SB_KEY = 'sb_publishable_K_ys4KRGqUtQ9H0cfSVTtw_wjSFiw_d'

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DST = os.path.join(ROOT, 'test-neu')
FILES = ['Gatefrost7.html', 'frost.js', 'vrm.js', 'ayo.vrm', 'frau.vrm', 'sw.js',
         'manifest.json', 'version.json', 'Three-LICENSE.txt']

# Kleine Eingriffe in die Kopie von frost.js (nur Testversion, das echte Spiel bleibt unverändert):
# eigene Umgebung pro Gebiet, Randlicht-Farbe pro Gebiet, Monsterfarben pro Gebiet.
FROST_PATCH = [
    ('Ma.onBeforeCompile=i=>{i.fragmentShader=i.fragmentShader.replace("#include <opaque_fragment>",`outgoingLight+=vec3(.18,.47,.78)*',
     'Ma.onBeforeCompile=i=>{i.uniforms.gfRim={value:window.GF_RIMV||(window.GF_RIMV=[.18,.47,.78])};i.fragmentShader="uniform vec3 gfRim;\\n"+i.fragmentShader.replace("#include <opaque_fragment>",`outgoingLight+=gfRim*'),
    ('function mm(i){i.fog=new as(5404330,.046),',
     'function mm(i){if(window.GF_ENV){let U=null;try{U=window.GF_ENV(i)}catch(x){console.warn(x)}if(U)return U}i.fog=new as(5404330,.046),'),
    ('e&&(l=r?16733439:16732216,h=a?3424868:r?5515384:5845057,u=s?8365915:n?11363672:a?te:12627950);',
     'e&&(l=r?16733439:16732216,h=a?3424868:r?5515384:5845057,u=s?8365915:n?11363672:a?te:12627950);let MC=e&&window.GF_MONC;MC&&(MC.l!=null&&(l=MC.l),MC.h!=null&&(h=MC.h),MC.u!=null&&!a&&(u=MC.u));'),
    ('u=n?5056102:s?2443128:5729186,f=n?16725638:s?3801087:16729173;',
     'u=n?5056102:s?2443128:5729186,f=n?16725638:s?3801087:16729173;window.GF_MONC&&(window.GF_MONC.c!=null&&(u=window.GF_MONC.c),window.GF_MONC.a!=null&&(f=window.GF_MONC.a));'),
    # Kamera im Kampf anpassbar (Abstand, Höhe, seitliche Verschiebung), damit grosse Gegner ganz zu sehen sind
    ('let Se=Math.max(6.22,10.1/a.aspect)*(1-.067*ht),Ut=w+.047*ue(G*.59)+.08*_t*ht,Ft=A?l[0].root.position.x:_t*ht*.44,xt=A?1.56:1.13;',
     'let Se=Math.max(6.22,10.1/a.aspect)*(1-.067*ht)*(window.GF_CAMK||1),Ut=w+.047*ue(G*.59)+.08*_t*ht,Ft=(A?l[0].root.position.x:_t*ht*.44)+(window.GF_CAMX||0),xt=A?1.56:(window.GF_CAMY||1.13);'),
    # Kamera nicht mehr durch Wischen drehen, wenn GF_NOROT gesetzt ist (Wischen = Ausweichen im Querformat)
    ('c.onpointermove=F=>{I!=null&&(w-=(F.clientX-I)*.009,I=F.clientX)}',
     'c.onpointermove=F=>{if(window.GF_NOROT){w=0;I=null;return}I!=null&&(w-=(F.clientX-I)*.009,I=F.clientX)}'),
    # Speicher: beim Kampfende auch Bilder (Texturen) und Skelette freigeben – sonst wächst der Grafikspeicher mit jedem Kampf
    ('r.traverse(F=>{try{F.geometry?.dispose&&F.geometry.dispose()}catch(e){}',
     '(()=>{try{const D=v=>{v&&v.isTexture&&v.dispose();v&&v.isWebGLRenderTarget&&v.dispose()};D(r.environment);D(r.background)}catch(e){}})(),r.traverse(F=>{try{F.skeleton&&F.skeleton.dispose&&F.skeleton.dispose()}catch(e){}try{F.shadow&&F.shadow.map&&F.shadow.map.dispose()}catch(e){}try{(Array.isArray(F.material)?F.material:[F.material]).forEach(m=>{if(!m||m===Ma||m===qo)return;const T=v=>{v&&v.isTexture&&v.dispose()};for(const k in m)T(m[k]);["map","normalMap","emissiveMap","alphaMap","aoMap","envMap","lightMap","bumpMap","roughnessMap","metalnessMap","matcap","gradientMap"].forEach(k=>{try{T(m[k])}catch(e){}});if(m.uniforms)for(const k in m.uniforms){const u=m.uniforms[k];u&&T(u.value)}})}catch(e){}try{F.geometry?.dispose&&F.geometry.dispose()}catch(e){}'),
]

def patch_frost(t):
    for a, b in FROST_PATCH:
        if t.count(b) == 1:
            continue  # schon im echten frost.js enthalten
        assert t.count(a) == 1, 'frost.js Stelle nicht gefunden: ' + a[:50]
        t = t.replace(a, b)
    return t

GUARD = r"""<script>/* ===== TESTVERSION – Schutz für das echte Spiel ===== */
(function(){window.GF_TEST=true;var P='gfT_';
 /* 1) eigener Browser-Speicher (beim ersten Start einmal den echten Spielstand hineinkopieren) */
 try{var L0=window.localStorage;if(L0.getItem(P+'gatefrost_v1')===null&&L0.getItem(P+'__copied')===null){var ks=[];for(var j=0;j<L0.length;j++){var x=L0.key(j);if(x&&x.indexOf(P)!==0)ks.push(x)}ks.forEach(function(x){try{L0.setItem(P+x,L0.getItem(x))}catch(e){}});L0.setItem(P+'__copied','1')}}catch(e){}
 try{var L=window.localStorage,api={getItem:function(k){return L.getItem(P+k)},setItem:function(k,v){return L.setItem(P+k,v)},removeItem:function(k){return L.removeItem(P+k)},
  key:function(i){var ks=[];for(var j=0;j<L.length;j++){var x=L.key(j);if(x&&x.indexOf(P)===0)ks.push(x.slice(P.length))}return ks[i]||null},clear:function(){for(var j=L.length-1;j>=0;j--){var x=L.key(j);if(x&&x.indexOf(P)===0)L.removeItem(x)}}};
  var px=new Proxy(api,{get:function(t,k){if(k in t)return t[k];if(k==='length'){var n=0;for(var j=0;j<L.length;j++){var x=L.key(j);if(x&&x.indexOf(P)===0)n++}return n}var v=L.getItem(P+String(k));return v===null?undefined:v},
   set:function(t,k,v){L.setItem(P+String(k),String(v));return true},deleteProperty:function(t,k){L.removeItem(P+String(k));return true}});
  Object.defineProperty(window,'localStorage',{value:px,configurable:true})}catch(e){}
 /* 2) Server-Schutz: echte Spieler und echte Spielstände bleiben unberührt */
 var isTest=function(n){return /^test/i.test(String(n||'').trim())};
 var READ=/(_get|_list|_info|_load|_poll|_live|_check|_players|ranking|_mine|_invites|_search)$/;
 var of=window.fetch;window.fetch=function(u,o){try{var s=String(u&&u.url||u),m=/\/rest\/v1\/rpc\/([a-z0-9_]+)/i.exec(s);
  if(m){var fn=m[1],b={};try{b=JSON.parse(o&&o.body||'{}')||{}}catch(e){}var block=false;
   if(/^gf_owner_(mail|event)|^gf_push_owner/.test(fn))block=!isTest(b.p_to);
   else if(!READ.test(fn)&&b.p_name!==undefined&&!isTest(b.p_name))block=true;
   if(block){if(/^gf_(save|stats|register)$/.test(fn))return Promise.resolve(new Response('false',{status:200,headers:{'Content-Type':'application/json'}}));
    return Promise.resolve(new Response(JSON.stringify({message:'testblock: In der Testversion nur mit einem Konto, dessen Name mit "Test" beginnt'}),{status:400,headers:{'Content-Type':'application/json'}}))}}}catch(e){}
  return of.apply(this,arguments)};
 /* 3) Kennzeichnung */
 document.addEventListener('DOMContentLoaded',function(){try{document.title='TEST · '+document.title;var d=document.createElement('div');
  d.textContent='🧪 TESTVERSION · Online nur mit Namen „Test…“';d.style.cssText='position:fixed;left:0;right:0;top:0;z-index:99999;background:repeating-linear-gradient(45deg,#ff9f1c,#ff9f1c 10px,#e07b00 10px,#e07b00 20px);color:#1a0d00;font:800 11px system-ui;text-align:center;padding:2px 0;pointer-events:none;opacity:.92';document.body.appendChild(d)}catch(e){}})})();
</script>
"""

def build_new():
    """Neues Spiel aus neu/src zusammensetzen."""
    src = os.path.join(ROOT, 'neu', 'src')
    t = open(os.path.join(src, 'index.html'), encoding='utf-8').read()
    css = open(os.path.join(src, 'style.css'), encoding='utf-8').read()
    js = '\n'.join(open(os.path.join(src, f), encoding='utf-8').read() for f in ['core.js', 'dorf3d.js', 'umgebung.js', 'kampf.js', 'tut.js'])
    return t.replace('/*CSS*/', css).replace('/*JS*/', js)

def build_old():
    """Echtes Gatefrost aus der Entwicklungs-Kopie dev/Gatefrost7.html (mit Verbesserungen) nach test/."""
    dst = os.path.join(ROOT, 'test')
    if os.path.isdir(dst):
        shutil.rmtree(dst)
    os.makedirs(dst)
    for f in ['frost.js', 'vrm.js', 'sq.js', 'ayo.vrm', 'frau.vrm', 'sw.js', 'manifest.json', 'version.json', 'START.html', 'Three-LICENSE.txt']:
        src = os.path.join(ROOT, f)
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(dst, f))
    for f in os.listdir(os.path.join(ROOT, 'dev')):
        if f != 'Gatefrost7.html':
            shutil.copy2(os.path.join(ROOT, 'dev', f), os.path.join(dst, f))
    shutil.copytree(os.path.join(ROOT, 'img'), os.path.join(dst, 'img'))
    fj = os.path.join(dst, 'frost.js')
    ft = patch_frost(open(fj, encoding='utf-8').read())
    open(fj, 'w', encoding='utf-8').write(ft)
    s = open(os.path.join(ROOT, 'dev', 'Gatefrost7.html'), encoding='utf-8').read()
    i = s.find('<meta charset="utf-8">')
    assert i > 0
    i += len('<meta charset="utf-8">')
    g = GUARD.replace("var P='gfT_'", "var P='gfA_'")
    if TEST_SB_URL:
        g = g.replace("var isTest=function(n){return /^test/i.test(String(n||'').trim())};", "var isTest=function(n){return true};")
        g = g.replace('🧪 TESTVERSION · Online nur mit Namen „Test…“', '🧪 TESTVERSION')
        n = 0
        for a in re.finditer(r"https://udnppolhnzombmdjkayp\.supabase\.co", s):
            n += 1
        s = s.replace('https://udnppolhnzombmdjkayp.supabase.co', TEST_SB_URL)
        s = re.sub(r"sb_publishable_[A-Za-z0-9_\-]+", TEST_SB_KEY, s)
        assert n > 0, 'Server-Adresse nicht gefunden'
    hk = 'window.claude?.hot?.ready?window.claude.hot.ready(start)'
    assert s.count(hk) == 1
    s = s.replace(hk, "window.__GF={get S(){return S},get F(){return F},act:(...a)=>act(...a),render:()=>render(),ev:c=>eval(c),pose:k=>{try{CUR142={x:'t',k,t:performance.now()};window.frost.act('cast',0,250)}catch(e){return String(e)}}};\n" + hk)
    import time
    assert s.count("frost.js?v=60'") == 1
    s = s.replace("frost.js?v=60'", "frost.js?v=60t" + time.strftime('%m%d%H%M') + "'")
    s = s[:i] + '\n' + g + s[i:]
    open(os.path.join(dst, 'Gatefrost7.html'), 'w', encoding='utf-8').write(s)
    m = os.path.join(dst, 'manifest.json')
    j = json.load(open(m, encoding='utf-8'))
    j['name'] = 'Gatefrost TEST'; j['short_name'] = 'GF Test'
    json.dump(j, open(m, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    sw = os.path.join(dst, 'sw.js')
    t = open(sw, encoding='utf-8').read().replace("const CACHE = 'gatefrost-v2'", "const CACHE = 'gatefrost-test-alt-v1'")
    open(sw, 'w', encoding='utf-8').write(t)
    print('Testversion (echtes Gatefrost mit Verbesserungen) gebaut in', dst)

def main():
    if os.path.isdir(DST):
        shutil.rmtree(DST)
    os.makedirs(DST)
    for f in FILES:
        src = os.path.join(ROOT, f)
        if os.path.exists(src) and f != 'Gatefrost7.html':
            shutil.copy2(src, os.path.join(DST, f))
    shutil.copytree(os.path.join(ROOT, 'img'), os.path.join(DST, 'img'))
    fj = os.path.join(DST, 'frost.js')
    ft = patch_frost(open(fj, encoding='utf-8').read())
    open(fj, 'w', encoding='utf-8').write(ft)
    s = build_new()
    i = s.find('<meta charset="utf-8">')
    assert i > 0
    i += len('<meta charset="utf-8">')
    g = GUARD
    if TEST_SB_URL:
        g = g.replace("var isTest=function(n){return /^test/i.test(String(n||'').trim())};", "var isTest=function(n){return true};")
        g = g.replace('🧪 TESTVERSION · Online nur mit Namen „Test…“', '🧪 TESTVERSION')
        a = re.search(r"const SB_URL='[^']*',SB_KEY='[^']*'", s)
        assert a, 'SB_URL nicht gefunden'
        s = s[:a.start()] + "const SB_URL='%s',SB_KEY='%s'" % (TEST_SB_URL, TEST_SB_KEY) + s[a.end():]
    s = s[:i] + '\n' + g + s[i:]
    open(os.path.join(DST, 'Gatefrost7.html'), 'w', encoding='utf-8').write(s)
    m = os.path.join(DST, 'manifest.json')
    j = json.load(open(m, encoding='utf-8'))
    j['name'] = 'Gatefrost TEST'; j['short_name'] = 'GF Test'
    json.dump(j, open(m, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    sw = os.path.join(DST, 'sw.js')
    if os.path.exists(sw):
        t = open(sw, encoding='utf-8').read().replace("const CACHE = 'gatefrost-v2'", "const CACHE = 'gatefrost-test-v2'")
        open(sw, 'w', encoding='utf-8').write(t)
    print('Testversion (neues Spiel) gebaut in', DST)

if __name__ == '__main__':
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == 'neu':
        main()
    else:
        build_old()
