import numpy as np,pandas as pd,json,sys,os
from datetime import datetime
from xgboost import XGBRegressor
from sklearn.metrics import r2_score
def read(k,a): return json.load(open('/tmp/'+str(k)+a))
def sec(d):return datetime.fromisoformat(d).timestamp()
def series(k,a):
 df=pd.DataFrame(read(k,a));df['t']=df.date.map(sec);return df.sort_values('t')
drivers=[1,16,4,44]
modeldata=[]
for idx,(key,length,laps) in enumerate([(9590,5793,53),(9558,5891,52),(9496,5807,53)]):
 if not os.path.exists('/tmp/'+str(key)+'weather'):continue
 race=read(key,'laps'); weather=series(key,'weather')
 bad=set()
 for a in read(key,'race_control'):
  if a['flag'] in ['YELLOW','DOUBLE YELLOW','RED'] or a['category']=='SafetyCar':
   n=a['lap_number'] or 0;bad.update([n-1,n,n+1])
 st=read(key,'stints')
 data={'laps':laps,'length':length,'times':{},'tyres':[],'temp':round(weather.track_temperature.median())}
 start=min(sec(x['date_start']) for x in race if x['date_start'])
 for n in set(x['driver_number'] for x in race):
  ts={}
  for a in race:
   if a['driver_number']!=n or not a['lap_duration'] or not a['date_start']:continue
   l=a['lap_number'];t=sec(a['date_start']);dur=a['lap_duration'];ts[l]=round(t-start+dur,3)
   stint=next((b for b in st if b['driver_number']==n and b['lap_start']<=l<=(b['lap_end'] or laps)),None)
   if l in bad or not stint or l in [1,stint['lap_start'],stint['lap_end']] or a['is_pit_out_lap'] or stint['compound'] not in ['SOFT','MEDIUM','HARD']:continue
   age=l-stint['lap_start']+1+(stint['tyre_age_at_start'] or 0)
   temp=float(np.interp(t,weather.t,weather.track_temperature))
   if dur>min(b['lap_duration'] or 500 for b in race)*1.08:continue
   c=['SOFT','MEDIUM','HARD'].index(stint['compound'])
   data['tyres'].append([n,c,age,dur,l,stint['stint_number']])
   modeldata.append([idx,age,c,round(100*(1-l/laps),3),temp,n,dur,l/laps])
  if ts:data['times'][n]=ts
 for k in [key,key-4]:
  out={}
  for n in drivers:
   car=series(k,'car_data'+str(n))
   lap=min([a for a in read(k,'laps') if a['driver_number']==n and a['lap_duration'] and a['date_start'] and all(a['duration_sector_'+str(i)] for i in range(1,4))],key=lambda a:a['lap_duration'])
   t=sec(lap['date_start']);dur=lap['lap_duration']
   u=np.linspace(0,dur,2001)
   v=np.interp(t+u,car.t,car.speed);d=np.cumsum(v);d=(d-d[0])/(d[-1]-d[0])
   x=np.linspace(0,1,601);s=np.interp(x,d,u)
   print(k,n,dur,round(v.mean()*dur/3.6),v.min(),v.max())
   row=[lap['lap_number'],dur,[lap['duration_sector_'+str(i)] for i in range(1,4)],s.round(4).tolist()]
   for name in ['speed','throttle','brake','n_gear']:
    z=np.interp(t+s,car.t,car[name]);row.append(np.rint(z if name!='brake' else (z>25)*100).clip(0,100 if name=='throttle' else 400).astype(int).tolist())
   out[n]=row
   if n==1:
    loc=series(k,'location1');p=np.array([np.interp(t+s,loc.t,loc.x),-np.interp(t+s,loc.t,loc.y)])
    p=p-p.mean(axis=1,keepdims=True)
    a=np.linalg.svd(p,full_matrices=False)[0];p=a.T@p
    if np.linalg.det(a)<0:p[1]*=-1
    if p[0,0]>0:p=-p
    ang=[-.39,.12,-.25][idx];p=np.array([[np.cos(ang),-np.sin(ang)],[np.sin(ang),np.cos(ang)]])@p
    p=(p-(p.max(1)+p.min(1))[:,None]/2)*min(412/np.ptp(p[0]),240/np.ptp(p[1]))
    out['map']=(p.T+[240,145]).round(2).tolist()
  data['R' if k==key else 'Q']=out
 json.dump(data,open(f'dist/{idx}.json','w'),separators=(',',':'))
if len(modeldata):
 arr=np.array(modeldata);X=arr[:,:6];y=arr[:,6];train=arr[:,7]<.8
 model=XGBRegressor(max_depth=4,n_estimators=90,learning_rate=.09,base_score=90,n_jobs=2)
 model.fit(X[train],y[train]);pred=model.predict(X[~train]);err=y[~train]-pred
 def tree(t):
  if 'leaf' in t:return round(t['leaf'],7)
  return [int(t['split'][1:]),t['split_condition'],*map(tree,t['children'])]
 res=dict(mae=np.abs(err).mean(),rmse=np.sqrt(np.mean(err**2)),r2=r2_score(y[~train],pred),count=int(train.sum()),test=int((~train).sum()),importance=model.feature_importances_.tolist(),trees=[tree(json.loads(x)) for x in model.get_booster().get_dump(dump_format='json')])
 print(res['mae'],res['r2'],res['count']);json.dump(res,open('dist/model.json','w'))
