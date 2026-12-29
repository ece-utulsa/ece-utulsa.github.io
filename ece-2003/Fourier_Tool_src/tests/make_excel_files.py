"""Makes the Excel files for excel_test.mjs in the current folder. Needs openpyxl, and LibreOffice for lo.xlsx."""
import openpyxl,math,zipfile,subprocess
W=openpyxl.Workbook
def save(rows,n,extra=0,fmt=None):
    w=W();s=w.active;s.title='Run 1'
    for r in rows:s.append(r)
    if fmt:
        for c in s['A'][1:]:c.number_format=fmt
    for i in range(extra):w.create_sheet('x%d'%i).append([9,9])
    w.save(n)
sig=[[i*.001,1+math.sin(2*math.pi*60*i*.001)] for i in range(1000)]
save([['time (s)','volts, "ch1"']]+sig,'plain.xlsx'); save([['Lab 3 data'],['t','v']]+sig,'title.xlsx',2)
save([['t','note','v']]+[[a,None if i%2 else 'x & y <b>',b] for i,(a,b) in enumerate(sig)],'gap.xlsx')
save([['t','v']]+[[a/86400,b] for a,b in sig],'clock.xlsx',fmt='mm:ss.000'); save([['t']]+[[a] for a,b in sig],'one.xlsx')
w=W(write_only=True);s=w.create_sheet('S')
for r in sig:s.append(r)
w.save('nohead.xlsx')
open('fake.xlsx','wb').write(b'hello world'*50);open('old.xls','wb').write(b'\xd0\xcf\x11\xe0')
b=open('plain.xlsx','rb').read();open('cut.xlsx','wb').write(b[:3000]+b'\0'*500+b[3500:])
with zipfile.ZipFile('plain.xlsx') as z, zipfile.ZipFile('bomb.xlsx','w',zipfile.ZIP_DEFLATED) as o:
    for n in z.namelist():o.writestr(n,z.read(n) if 'sheet1' not in n else b'<worksheet>'+b' '*60_000_000+b'</worksheet>')
with zipfile.ZipFile('plain.xlsx') as z, zipfile.ZipFile('stored.xlsx','w',zipfile.ZIP_STORED) as o:
    for n in z.namelist():o.writestr(n,z.read(n))
open('lo.csv','w').write('t,v\n'+'\n'.join(f'{a:.3f},{b:.9f}' for a,b in sig)); subprocess.run(['soffice','--headless','--convert-to','xlsx','lo.csv'],stdout=subprocess.DEVNULL)
