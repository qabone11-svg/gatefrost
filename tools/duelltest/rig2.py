"""Test-Aufbau: echtes Spiel im Browser (1–2 Spieler) gegen den echten Server-Code in einer lokalen Datenbank."""
import json,os,re,sys,time,threading,functools,http.server,subprocess
import psycopg2
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(os.path.dirname(HERE));TMP='/tmp/gfrig';os.makedirs(TMP,exist_ok=True)
def old_page(commit,name):
    """Eine ältere Spielversion aus der Git-Historie holen (für Tests mit gemischten Versionen)"""
    p=TMP+'/'+name+'.html'
    if not os.path.exists(p):open(p,'w',encoding='utf-8').write(subprocess.run(['git','-C',ROOT,'show',commit+':dev/Gatefrost7.html'],capture_output=True,text=True,check=True).stdout)
    return p
OLD={'v162':('0ca61a6','v162'),'v163':('abff147','v163')}
SQL_ALL='arena.sql arena2.sql arena3.sql arena4.sql arena5.sql arena6.sql arena7.sql gilde.sql gilde2.sql gvg.sql gvg2.sql skills2.sql demon.sql fusion.sql schwert.sql as87.sql sp90.sql psk91.sql as99.sql as100.sql as101.sql /tmp/gfrig/arena_fix_orig.sql skills146.sql owner147.sql gift154.sql'
def sofort():
    c=psycopg2.connect(host='/tmp/pg171s',port=5544,user='postgres',dbname='postgres');c.autocommit=True;q=c.cursor();q.execute("select to_regproc('public.gf_duel_lade') is not null")
    if q.fetchone()[0]:q.execute("create or replace function public.gf_duel_lade(r public.gf_duels, ia boolean, p_sk text) returns boolean language sql as 'select false'")
    c.close()
def mkdb(files=SQL_ALL+' arena170.sql',laden=False):
    """laden=False: Skills treffen ohne das Aufladen (v190) sofort – für die älteren Tests"""
    out=subprocess.run([HERE+'/mkdb.sh']+files.split(),capture_output=True,text=True).stdout.strip()
    if out!='built':print('DB:',out)
    if not laden:sofort()
class DB:
    def __init__(s):
        s.c=psycopg2.connect(host='/tmp/pg171s',port=5544,user='postgres',dbname='postgres');s.c.autocommit=True;s.calls=[];s.errs=[];s.fail=None
    def q(s,sql,a=None):
        cur=s.c.cursor();cur.execute(sql,a);return cur.fetchall() if cur.description else None
    def file(s,path):
        r=subprocess.run(['psql','-h','/tmp/pg171s','-p','5544','-U','postgres','-q','-v','ON_ERROR_STOP=1','-f',path],capture_output=True,text=True);return (r.stdout+r.stderr).strip()
    def rpc(s,fn,body):
        s.calls.append((time.time(),fn,body))
        if s.fail:
            f=s.fail(fn,body)
            if f:return f
        cur=s.c.cursor()
        cur.execute("""select p.proargnames,(select array_agg(format_type(u.t,null) order by u.i) from unnest(p.proargtypes) with ordinality u(t,i)),p.proretset,t.typtype,p.prorettype::regtype::text,p.pronargdefaults,p.pronargs
          from pg_proc p join pg_type t on t.oid=p.prorettype where p.pronamespace='public'::regnamespace and p.proname=%s""",(fn,))
        keys=set(body.keys());pick=None
        for r in cur.fetchall():
            names=(r[0] or [])[:r[6]]
            if set(names)==keys or (set(names)>=keys and len(names)-len(keys)<=r[5]):pick=r;break
        if not pick:
            e={'code':'PGRST202','details':'Searched for the function public.%s with parameters %s'%(fn,', '.join(sorted(keys))),'hint':None,'message':'Could not find the function public.%s(%s) in the schema cache'%(fn,', '.join(sorted(keys)))}
            s.errs.append((fn,e['message']));return 404,e
        names,types,retset,typ,rett=pick[0] or [],pick[1] or [],pick[2],pick[3],pick[4]
        parts=[];vals=[]
        for n,t in zip(names,types):
            if n not in body:continue
            v=body[n]
            if v is None:parts.append('%s := null::%s'%(n,t));continue
            if t in('jsonb','json'):vals.append(json.dumps(v))
            elif isinstance(v,bool):vals.append('true' if v else 'false')
            elif isinstance(v,(dict,list)):vals.append(json.dumps(v))
            else:vals.append(str(v))
            parts.append('%s := %%s::%s'%(n,t))
        call='public.%s(%s)'%(fn,', '.join(parts))
        try:
            cur.execute('begin');cur.execute('set local role anon')
            if retset or typ=='c':
                cur.execute("select coalesce(jsonb_agg(to_jsonb(zz_r)),'[]'::jsonb) from "+call+" zz_r",vals);val=cur.fetchone()[0]
                if not retset:val=val[0] if val else None
            elif rett=='void':cur.execute('select '+call,vals);val=''
            else:cur.execute('select to_jsonb('+call+')',vals);val=cur.fetchone()[0]
            cur.execute('commit');return 200,val
        except psycopg2.Error as e:
            try:cur.execute('rollback')
            except Exception:pass
            code=e.pgcode or 'XX000';msg=e.diag.message_primary if e.diag else str(e)
            st=400 if code.startswith('P0') or code.startswith('22') or code.startswith('23') else 401 if code=='42501' else 500
            s.errs.append((fn,code+' '+str(msg)));return st,{'code':code,'details':e.diag.message_detail,'hint':e.diag.message_hint,'message':msg}
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT));PORT=srv.server_port
threading.Thread(target=srv.serve_forever,daemon=True).start()
PAGE='dev/Gatefrost7.html';LAT=70
class Game:
    """Ein Spieler in einem eigenen Browser-Fenster"""
    def __init__(g,br,db,name,pin='1234',owner=False,w=393,h=852,stats=300,lvl=52,guild=None,page=None,flat=False,vrmoff=False):
        g.db=db;g.name=name;g.errs=[];g.toasts=[];g.page=page
        cx=br.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=True,is_mobile=True,service_workers='block');cx.route('**/*',g.route)
        cx.add_init_script("(()=>{const of=window.fetch;window.fetch=function(u,o){const s=String(u&&u.url||u);if(!/supabase\\.co/.test(s))return of.apply(this,arguments);const a=arguments,t=this;return new Promise(r=>setTimeout(r,%d)).then(()=>of.apply(t,a)).then(x=>new Promise(r=>setTimeout(()=>r(x),%d)))}})()"%(LAT,LAT))
        pg=g.pg=cx.new_page();pg.on('pageerror',lambda e:g.errs.append(str(e)));pg.on('dialog',lambda d:d.accept());pg.on('console',lambda m:g.errs.append('console:'+m.text) if m.type=='error' and 'Failed to load resource' not in m.text else None)
        pg.goto('http://127.0.0.1:%d/Gatefrost7.html'%PORT);pg.wait_for_function('window.__GF');pg.wait_for_timeout(1200)
        pg.evaluate("localStorage.setItem('gfLang51','de');localStorage.setItem('gfLang','de');localStorage.setItem('gfAnn','sss-info-1');localStorage.setItem('gfTut','1')"+(";localStorage.setItem('gatefrost_owner','x')" if owner else "")+(";localStorage.setItem('gfFlat','1')" if flat else "")+(";localStorage.setItem('gfVrm','0')" if vrmoff else ""))
        g.ev(f"(()=>{{const d=def();d.intro=true;d.name='{name}';d.pin='{pin}';d.sbOk=false;d.lvl={lvl};d.tut89=99;d.set={{...d.set,music:false,fx:false}};d.msg146=2;d.ann91=1;d.lastSeen=Date.now();for(const k in d.st)d.st[k]={stats};S=d;S.hp=maxHp();S.mp=maxMp();save();1}})()")
        pg.reload();pg.wait_for_function('window.__GF');pg.wait_for_timeout(1500);g.clean()
        g.ev("window.__T=[];{const o=toast;toast=function(m){try{window.__T.push(String(m))}catch(e){}return o.apply(this,arguments)}};1")
        if guild:db.q("insert into gf_guilds(key,name,tag,leader) values(%s,%s,'777','ayo') on conflict do nothing",(guild,guild))
        g.ev("sbSync(true)");pg.wait_for_timeout(700)
        if guild:
            db.q("update gf_players set guild=%s where name_key=%s",(guild,name.lower()));g.ev(f"S.gld={{key:'{guild}',name:'Kagame',tag:'777',n:3}};save();1")
        g.ev("GF_LOAD3D&&GF_LOAD3D()")
    def route(g,rt):
        u=rt.request.url
        if '127.0.0.1' in u:
            if 'version.json' in u and getattr(g,'newv',0):return rt.fulfill(body=json.dumps({'v':g.newv}),content_type='application/json')
            if 'Gatefrost7.html' in u:
                s=open(g.page or (ROOT+'/'+PAGE),encoding='utf-8').read();hk='window.claude?.hot?.ready?window.claude.hot.ready(start)';assert s.count(hk)==1
                if getattr(g,'newv',0) and '?v=' in u:
                    s=open(ROOT+'/'+PAGE,encoding='utf-8').read();s=re.sub(r'const GF_VER=\d+;','const GF_VER=%d;'%g.newv,s);g.reloads=getattr(g,'reloads',0)+1
                return rt.fulfill(body=s.replace(hk,"window.__GF={ev:c=>eval(c)};\n"+hk),content_type='text/html; charset=utf-8')
            return rt.continue_()
        m=re.search(r'/rpc/([a-z0-9_]+)',u)
        if m:
            try:b=json.loads(rt.request.post_data or '{}')
            except Exception:b={}
            c,o=g.db.rpc(m[1],b);return rt.fulfill(status=c,body='' if o=='' else json.dumps(o),content_type='application/json',headers={'access-control-allow-origin':'*'})
        if rt.request.resource_type in('fetch','xhr'):return rt.fulfill(body='[]',content_type='application/json',headers={'access-control-allow-origin':'*'})
        rt.abort()
    def ev(g,c):return g.pg.evaluate('c=>window.__GF.ev(c)',c)
    def clean(g):
        g.pg.evaluate("()=>{for(const e of [...document.body.children]){const c=getComputedStyle(e);if(c.position==='fixed'&&!['bt','ov','toast'].includes(e.id)&&!e.querySelector('[data-a^=\\\"tab:\\\"]')&&+c.zIndex>50)e.remove()}}");g.ev("$('ov').hidden=true;open=false;MQ=[];1")
    def sync(g):g.ev("sbAt=0;sbSync(true)");g.pg.wait_for_timeout(500)
    def btn(g,a):
        return g.pg.evaluate("a=>{const b=document.querySelector(`#acts [data-a^=\"${a}\"]`);if(!b)return null;const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,b.disabled,b.dataset.a]}",a)
    def tap(g,a):
        p=g.btn(a)
        if not p:return 'fehlt'
        g.pg.touchscreen.tap(p[0],p[1]);return 'aus' if p[2] else 'ok'
    def shot(g,path,rot=True):
        g.pg.screenshot(path=path)
        if rot:
            from PIL import Image
            Image.open(path).rotate(90,expand=True).save(path)
    def take_toasts(g):
        t=g.ev("(()=>{const t=window.__T;window.__T=[];return t})()");g.toasts+=t;return t
def duel(A,B):
    """A fordert B heraus, B nimmt an – über die echten Spiel-Funktionen"""
    A.ev(f"dzDo('dzinv',encodeURIComponent('{B.name}'))");A.pg.wait_for_timeout(600)
    B.ev("dzPoll()");B.pg.wait_for_timeout(600)
    i=B.ev("(DZROWS.find(r=>r.status==='invited')||{}).id")
    assert i,'keine Einladung: '+str(A.db.errs[-3:])
    B.ev(f"dzDo('dzacc',{i})");B.pg.wait_for_function("window.__GF.ev('!!DZ')",timeout=20000)
    A.ev("dzPoll()");A.pg.wait_for_function("window.__GF.ev('!!DZ')",timeout=20000)
    for g in(A,B):g.pg.wait_for_timeout(100)
    A.pg.wait_for_timeout(5500);A.clean();B.clean();return i
class Bot:
    """Gegner ohne Browser: spricht direkt mit dem Server (wie ein zweites Handy)"""
    def __init__(s,db,name,pin='1234',sk=('ms_feuer_ball','ms_eis_kerker','ms_klinge_konter','ms_licht_puls','ms_feuer_meteor'),lv=5,kk=800,look=None):
        s.db=db;s.name=name;s.pin=pin;s.kk=kk;s.look=look
        data=json.dumps({'intro':True,'name':name,'sk':{k:1 for k in sk},'ms146':{'lv':{k:lv for k in sk}}})
        db.q("insert into gf_players(name_key,name,pin,data) values(%s,%s,%s,%s) on conflict(name_key) do update set data=excluded.data",(name.lower(),name,pin,data))
    def rpc(s,fn,**a):return s.db.rpc(fn,dict(p_name=s.name,p_pin=s.pin,**a))
    def act(s,did,a):
        c,o=s.rpc('gf_duel_act',p_id=did,p_act=a);return (o or {}).get('message') if c!=200 else 'ok'
def duel_bot(A,bot):
    A.ev(f"dzDo('dzinv',encodeURIComponent('{bot.name}'))");A.pg.wait_for_timeout(700)
    did=A.db.q("select id from gf_duels where status='invited' order by id desc limit 1")[0][0]
    c,o=bot.rpc('gf_duel_accept',p_id=did,p_kk=bot.kk,p_look=bot.look);assert c==200,o
    A.ev("dzPoll()");A.pg.wait_for_function("window.__GF.ev('!!DZ')",timeout=20000);A.pg.wait_for_timeout(5000);A.clean();return did
def launch(p):return p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
