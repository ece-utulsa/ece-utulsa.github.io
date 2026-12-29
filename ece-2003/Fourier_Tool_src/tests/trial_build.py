"""Trial page for the tests: the approved source with the Excel reader in place and a hashed Content-Security-Policy.
Not the shipped build. Run: python3 trial_build.py OUT.html [nocsp]"""
import sys,re,hashlib,base64,pathlib
R=pathlib.Path(__file__).parent.parent; M=next(p for p in (R/'approved',R/'mockup') if p.exists())
page=(M/'index.html').read_text(encoding='utf8'); add=(R/'additions/openFiles.js').read_text(encoding='utf8').split('\n',1)[1]
new,n=re.subn(r"  function openFiles\(list\) \{.*?\n  \}\n",lambda m:add,page,count=1,flags=re.S); assert n==1
fix="'stroke-linejoin', 'stroke-linecap']"; assert new.count(fix)==1
new=new.replace(fix,fix[:-1]+", 'paint-order']")   # briefing, section 2, item 5
new=new.replace('<script>\n','<script>\n'+(R/'additions/excel.js').read_text(encoding='utf8')+'\n',1)
if len(sys.argv)<3:
    h=lambda t:"'sha256-"+base64.b64encode(hashlib.sha256(t.encode()).digest()).decode()+"'"
    js=re.search(r'<script>(.*?)</script>',new,re.S).group(1); css=re.search(r'<style>(.*?)</style>',new,re.S).group(1)
    new=new.replace('<meta charset="utf-8">',f'<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src {h(js)}; style-src {h(css)}; img-src data:; base-uri \'none\'; form-action \'none\'">',1)
pathlib.Path(sys.argv[1]).write_text(new,encoding='utf8'); print(len(new.encode()))
