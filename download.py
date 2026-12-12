import requests,time,json,os,concurrent.futures as cf
def fetch(j):
 k,a,n=j
 p=f'/tmp/{k}{a}{n}'
 if os.path.exists(p):return
 for i in range(4):
  try:
   r=requests.get(f'https://api.openf1.org/v1/{a}?session_key={k}'+(f'&driver_number={n}' if n else ''),timeout=50)
   print(j,r.status_code,len(r.content),r.text[:60] if r.status_code!=200 else '',flush=True)
   if r.ok and len(r.content)>10:
    r.json()
    open(p,'wb').write(r.content);return
  except Exception as e:print(e)
  time.sleep(5)
jobs=[]
for k in [9590,9586,9558,9554,9496,9492]:
 jobs.extend([(k,'laps',''),(k,'location',1)]+[(k,'car_data',n) for n in [1,16,4,44]]+([(k,a,'') for a in ['stints','weather','race_control']] if k%10 in [0,8,6] and k!=9586 else []))
with cf.ThreadPoolExecutor(1) as pool:list(pool.map(fetch,jobs))
