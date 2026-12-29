import json,re,cmath,math
SUP=str.maketrans('⁻⁰¹²³⁴⁵⁶⁷⁸⁹','-0123456789');PRE={'p':1e-12,'n':1e-9,'µ':1e-6,'m':1e-3,'':1,'k':1e3,'M':1e6,'G':1e9}
def rect(t,unit=''):
    t=t.replace('−','-').replace('\u00a0',' ').strip();k=1
    t=re.sub(r'(?<=j)([\d.]+)×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)(?=\))',lambda m:m[1]+'e'+m[2].translate(SUP),t)
    t=re.sub(r'(?<=[\d])×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)(?=[ )]..)',lambda m:'e'+m[1].translate(SUP),t) if t[0]!='(' or t.endswith(')') else re.sub(r'(?<=[\d])×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)(?= )',lambda m:'e'+m[1].translate(SUP),t)
    if not unit and t[0]!='(' and ' ' in t: t=re.sub(r'×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$',lambda m:'e'+m[1].translate(SUP),t)
    if unit:
        m=re.search(r' ([pnµmkMG]?)'+unit+'$',t);k=PRE[m[1]];t=t[:m.start()]
    m=re.search(r'×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$',t)
    if m:k=10.0**int(m[1].translate(SUP));t=t[:m.start()]
    t=t.strip('()').replace(' ','');m=re.fullmatch(r'(-?[\d.]+(?:e-?\d+)?)?(?:([+-]?)j([\d.]+(?:e-?\d+)?))?',t)
    return complex(float(m[1] or 0),(-1 if m[2]=='-' else 1)*float(m[3] or 0))*k
