"""vrm.js: Bilder der 3D-Figuren nach jedem Kampf wirklich freigeben (Update 181). Mehrfach ausführbar.
   Vorher blieben pro Kampf ~48 MB Bilddaten (ImageBitmap) offen und umgefärbte Texturen für immer im Zwischenspeicher – das iPhone hat das Spiel dann geschlossen."""
import os
P = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'vrm.js'); s = open(P, encoding='utf-8').read()
FREE = '''VH=[],vfree=()=>{let G=window.GF_3D,n=0,keep=[];for(let q of VH){if(q.G===G&&G){keep.push(q);continue}try{let seen=new Set,T=v=>{if(!v||!v.isTexture||seen.has(v))return;seen.add(v);try{v.dispose()}catch{}let m=v.image;if(m&&typeof m.close==="function"){try{m.close();n++}catch{}}};q.s.scene.traverse(o=>{(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m)return;for(let k in m)T(m[k]);if(m.uniforms)for(let k in m.uniforms)T(m.uniforms[k]&&m.uniforms[k].value)});try{o.skeleton&&o.skeleton.dispose()}catch{}try{o.geometry&&o.geometry.dispose()}catch{}});q.x.forEach(T)}catch(e){console.warn("vfree",e)}}
VH.length=0;VH.push(...keep);if(!G&&sm.size){sm.forEach(y=>{try{y.dispose();y.image&&(y.image.width=y.image.height=0)}catch{}});sm.clear()}return n},'''.replace('\n', '')
if 'vfree=' not in s:
    def sub(a, b):
        global s
        assert s.count(a) == 1, (a[:60], s.count(a)); s = s.replace(a, b)
    sub('sm=new Map;function db(', FREE.replace('VH=[]', 'sm=new Map,VH=[]', 1).rstrip(',') + ';function db(')
    # Originalbilder merken, bevor umgefärbt wird (sonst wären sie nicht mehr erreichbar)
    sub('gv(r).then(s=>{if(window.GF_3D!==i)return;', 'gv(r).then(s=>{let X=[];s.scene.traverse(o=>{(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m){for(let k in m){let v=m[k];v&&v.isTexture&&X.push(v)}if(m.uniforms)for(let k in m.uniforms){let v=m.uniforms[k]&&m.uniforms[k].value;v&&v.isTexture&&X.push(v)}}})});VH.push({G:i,s,x:X});if(window.GF_3D!==i){vfree();return}')
    sub('window.GFVRM={add:', 'window.GFVRM={free:vfree,add:')
    open(P, 'w', encoding='utf-8').write(s); print('vrm.js: Freigeben eingebaut')
else: print('vrm.js: schon eingebaut')
