"""Optional local service for the archived dashboard. Run uvicorn api:app."""
import json
from pathlib import Path
from fastapi import FastAPI,Query
from fastapi.staticfiles import StaticFiles
app=FastAPI(title="Race Intelligence")
root=Path(__file__).parent/'dist'
db=[json.loads((root/f'{i}.json').read_text()) for i in range(3)]
model=json.loads((root/'model.json').read_text())
@app.get('/api/sessions')
def sessions():
 return [{'id':i,'year':2024,'name':n,'sessions':['R','Q'],'drivers':[1,4,16,44]} for i,n in enumerate(['Monza','Silverstone','Suzuka'])]
@app.get('/api/telemetry')
def telemetry(track:int=Query(ge=0,le=2),session:str=Query(pattern='^[RQ]$')):
 return db[track][session]
@app.get('/api/predict')
def predict(track:int=Query(ge=0,le=2),driver:int=Query(ge=1,le=99),lap:int=Query(ge=1,le=53),age:int=Query(ge=1,le=53),compound:int=Query(ge=0,le=2),temperature:float=Query(ge=15,le=60)):
 f=[track,age,compound,100*(1-lap/db[track]['laps']),temperature,driver]
 def evaluate(tree):
  while isinstance(tree,list):tree=tree[2 if f[tree[0]]<tree[1] else 3]
  return tree
 return {'seconds':90+sum(map(evaluate,model['trees']))}
@app.get('/api/strategy')
def strategy(track:int=Query(ge=0,le=2),driver:int=1,first:int=Query(23,ge=1,le=51),second:int=0,compounds:str=Query('12',pattern='^[012]{2,3}$'),temperature:float=42,loss:float=Query(23,ge=0,le=100)):
 from fastapi import HTTPException
 n=db[track]['laps']
 if second and not first<second<n or len(compounds)!=2+bool(second):raise HTTPException(422,'Provide one compound per stint and increasing stop laps')
 ends=[first]+([second] if second else [])+[n]
 total=loss*(len(ends)-1)
 start=0
 for c,end in zip(map(int,compounds),ends):
  for lap in range(start+1,end+1):
   age=lap-start
   total+=predict(track,driver,lap,age,c,temperature)['seconds']+.009*max(0,age-[15,24,33][c])**2
  start=end
 return {'seconds':total}
app.mount('/',StaticFiles(directory=root,html=True))
