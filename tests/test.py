import pathlib
from playwright.sync_api import sync_playwright
url=(pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();err=[];g.on('pageerror',lambda e:err.append(str(e)))
    g.route('https://**',lambda r:r.abort());g.goto(url)
    def check(n,ok): print('PASS' if ok else 'FAIL',n)
    check('5 sorts, both orders, edge cases',g.evaluate("""[[],[1],[3,1,3,2],[1,2,3],[5,4,3]].every(d=>Object.keys(Sorting.names).every(a=>[false,true].every(r=>String(Sorting.run(a,d,x=>x,r).sorted)===String([...d].sort((x,y)=>r?y-x:x-y)))))"""))
    check('offline chart fallback',g.locator('.fb').count()>0)
    nav=lambda v:g.click(f'#nav [data-go={v}]')
    nav('add');g.fill('#fId','R-1');g.fill('#fName','<img src=x onerror=alert(1)>')
    for i in g.locator('.fm').all(): i.fill('80')
    g.click('#save');check('add + escaped name',g.locator('#tStudents tr').count()==22 and g.locator('#tStudents img').count()==0)
    nav('dashboard');g.click('#reset');g.click('#dOk');check('reset keeps real record',g.evaluate("localStorage['spas.students.v2'].includes('R-1')"))
    nav('search');g.select_option('#sAlg','binary');g.select_option('#sField','department');g.fill('#sQ','data science');g.click('#sGo');check('binary duplicates','5 matching' in g.inner_text('#sOut'))
    nav('bench');g.click('#bGo');g.wait_for_selector('#bProg:text("Done.")');check('worker benchmark',g.locator('#tBench tr').count()==16)
    nav('students');g.click('[data-a=del] >> nth=0');g.click('#dOk');n=g.locator('#tStudents tr').count();nav('dashboard');g.click('#undo');nav('students');check('delete + undo',g.locator('#tStudents tr').count()==n+1)
    g.set_viewport_size({'width':375,'height':740});nav_ok=[]
    for v in ['dashboard','students','analytics','bench']:
        g.click('#menuBtn');nav(v);nav_ok.append(g.evaluate('document.documentElement.scrollWidth<=376'))
    check('mobile no sideways scroll',all(nav_ok));check('no JS errors',not err);b.close()
