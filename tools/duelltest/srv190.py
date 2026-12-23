import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql');db=DB()
for _ in range(2):print('SQL:',db.file(ROOT+'/gross190.sql')[-400:])
def sv(n,**k):
    d={'intro':True,'name':n,'lvl':10,'reb':0,'last':1e12,'res':{'gold':5000},'sk':{},'pad':'x'*250};d.update(k);return json.dumps(d)
for n in ['Ahmet','Berta','Can','Dilan','Emre','Finn','Gina','Hugo','Ina']:db.q("insert into gf_players(name_key,name,pin,kk,data) values(%s,%s,'1234',9000,%s)",(n.lower(),n,sv(n)))
S=lambda n,**k:db.rpc('gf_save',dict(p_name=n,p_pin='1234',p_save=sv(n,**k),p_lvl=1,p_rank='E',p_reb=0,p_vil='x'))
print('normal',S('Ahmet',lvl=14,last=1e12+60000)[0],db.q("select count(*) from gf_verdacht")[0][0]);S('Berta',lvl=900,last=1e12+60000);S('Can',res={'gold':9e12});S('Dilan',sk={'ms_ow_g_mond':1,'ms_gp_7':1});S('Emre',lvl=60,last=1e12+3600e3);db.q("update gf_players set kk=9e9 where name_key='finn'")
print('Meldungen',db.q("select name,art,txt from gf_verdacht order by id"),'| Sicherungen',db.q("select count(*) from gf_snap")[0][0])
W=lambda a,n='',x='',s='x':db.rpc('gf_owner_wache',dict(p_secret=s,p_act=a,p_name=n,p_x=x))
print('fremd',W('liste',s='falsch')[0],'Owner',W('liste')[0],[ (v['n'],v['art']) for v in W('liste')[1]['v']]);tag=W('liste')[1]['s']['berta'][0]['d'];W('zurueck','Berta',tag);r=db.rpc('gf_mein_stand',dict(p_name='Berta',p_pin='1234',p_rid=0))[1];print('zurück:',json.loads(r['save'])['lvl'],'danach',db.rpc('gf_mein_stand',dict(p_name='Berta',p_pin='1234',p_rid=1))[1])
W('sperre','Can');print('gesperrt:',db.rpc('gf_duel_invite',dict(p_name='Can',p_pin='1234',p_to='Ahmet',p_kk=1,p_look=None))[1].get('message'));db.q("update gf_players set kk=9000 where name_key='gina'");db.rpc('gf_duel_invite',dict(p_name='Gina',p_pin='1234',p_to='Ahmet',p_kk=9e14,p_look=None));print('KK begrenzt',db.q("select a_kk from gf_duels")[0]);db.q("delete from gf_duels")
# Turnier
N=['Ahmet','Berta','Dilan','Emre','Finn','Gina','Hugo','Ina'];T=lambda f,n,**k:db.rpc('gf_turnier_'+f,dict(p_name=n,p_pin='1234',**k))
def run(names,plan):
    t0=T('get','Ahmet')[1];print('\nTurnier',t0['id'],time.strftime('%a %d.%m. %H:%M',time.localtime(t0['start'])),t0['status'])
    for n in names:T('an',n,p_on=True)
    print(' Start',db.rpc('gf_turnier_owner',dict(p_secret='x',p_act='start'))[1])
    for _ in range(12):
        t=T('get','Ahmet')[1];'status' in t or print(t)
        if t['status']!='laeuft':break
        for m in t['m']:
            if m['s']!='wartet':continue
            p=plan(m)
            for n in (m['a'],m['b']):
                if n in p:c,x=T('da',n,p_mid=m['id'],p_look=None);assert c==200,x
        for m in T('get','Ahmet')[1]['m']:
            if m['s']=='laeuft':
                db.q("update gf_duels set status='done',winner=%s,updated_at=now() where id=%s",(max(m['a'],m['b']),m['d']))
        db.q("update gf_turnier_match set frist=now()-interval '1 second' where status='wartet'")
    t=T('get','Ahmet')[1];print(' ',t['status'],'Sieger',t['sieger'],[(m['r'],m['a'],m['b'],m['w']) for m in t['m']]);db.q("update gf_turnier set ende=now()-interval '9 hours' where status='fertig'");return t
al=lambda m:[m['a'],m['b']]
run(N+['Can'],al);run(N[:5],al);run(N[:3],lambda m:[m['a']]);run(N[:4],lambda m:[]);run(N[:2],al)
db.q("delete from gf_turnier_tn");print('zu wenig',db.rpc('gf_turnier_owner',dict(p_secret='x',p_act='start'))[1]);db.q("update gf_turnier set start=now()-interval '1 min' where status='offen'");T('get','Ahmet');print('abgesagt→neu',db.q("select status,start from gf_turnier order by id desc limit 2"));t=T('get','Ina')[1];print('Siege Ina',t and t['siege'],'Champion',t and t['champ']);print([e for e in db.errs][-4:])
