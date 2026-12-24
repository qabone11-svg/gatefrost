"""Block-Regel (block197.sql): ab 1,5-facher Kampfkraft bricht der Block nie; vorher/nachher"""
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from rig2 import *
SV=lambda n:json.dumps({'intro':True,'name':n,'lvl':10,'sk':{'ms_licht_urteil':1},'pad':'x'*250})
def lauf(alt,neu):
    mkdb(SQL_ALL+' arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/halbgott193.sql'+(' '+ROOT+'/gross190.sql' if alt else '')+(' '+ROOT+'/aura196.sql' if alt else ''));db=DB()
    if neu:
        for _ in range(2):print('  SQL:',db.file(ROOT+'/block197.sql')[-130:].strip().replace('\n',' / '))
        if neu==2:print('  gross190 danach:',db.file(ROOT+'/gross190.sql')[-60:].strip().replace('\n',' '),db.file(ROOT+'/block197.sql')[-90:].strip().replace('\n',' '))
    for n,kk in(('Ayo',100000),('Ahmet',200000)):db.q("insert into gf_players(name_key,name,pin,kk,data) values(%s,%s,'1234',%s,%s)",(n.lower(),n,kk,SV(n)))
    out=[]
    for akk,bkk in((5e6,2e5),(4e5,2e5),(3e5,2e5),(2.4e5,2e5),(2e5,2e5),(2e5,4e5),(2e5,5e6)):
        db.q("update gf_players set kk=%s where name_key='ahmet'",(bkk,))
        db.q("delete from gf_duels");i=db.q("insert into gf_duels(a,b,a_kk,b_kk,status) values('Ayo','Ahmet',%s,%s,'active') returning id",(akk,bkk))[0][0];real=db.q("select a_kk from gf_duels where id=%s",(i,))[0][0]
        S=db.q("select gf_duel_skills()")[0][0];sk='ms_licht_urteil' if 'ms_licht_urteil' in S else None;n=br=0
        for _ in range(150):
            db.q("update gf_duels set a_hp=1000,b_mp=100,b_cd='{}',b_at=null,a_blk=now()+interval '1 minute',a_stu=null,b_stu=null,a_dodge=false,log='[]',status='active',created_at=now()-interval '1 minute' where id=%s",(i,))
            c,x=db.rpc('gf_duel_act',dict(p_name='Ahmet',p_pin='1234',p_id=i,p_act='sk:'+sk));assert c==200,x
            e=db.q("select log->-1 from gf_duels where id=%s",(i,))[0][0];n+=1;br+=bool(e['brk'])
        out.append(f"Block-Träger {akk/bkk:.2g}x so stark (zählt als {real:.0f}): bricht {100*br/n:.0f}%")
    print('\n'.join('  '+o for o in out))
print('VORHER mit gross190');lauf(1,0);print('VORHER ohne gross190');lauf(0,0);print('NACHHER');lauf(1,1);print('NACHHER, gross190 erst später ausgeführt');lauf(0,2)
