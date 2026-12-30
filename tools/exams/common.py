"""Extract published timetable facts. Raw documents stay in an external cache."""
from collections import Counter, defaultdict
from datetime import date, datetime, timedelta
from pathlib import Path
import hashlib, json, os, re, subprocess, sys, unicodedata
from urllib.parse import urlsplit
import openpyxl
from pypdf import PdfReader
from functools import lru_cache
from lxml import html

HERE=Path(__file__).resolve().parent
ROOT=HERE.parent.parent
CACHE=Path(os.environ.get('EXAM_SOURCES',str(Path.home()/'.cache'/'utopia-exams-2027'))).resolve()
CAT=json.loads((HERE/'sources.json').read_text('utf8'))
sources={}
rows=[]
used=set()

def path(name):
    used.add(name)
    p=CACHE/name
    if name.endswith('.html'):
        return p
    digest=hashlib.sha256(p.read_bytes()).hexdigest()
    if digest!=CAT['hashes'][name]:
        raise ValueError(f'{name} has changed. Review the new version and update sources.json before rebuilding')
    return p

@lru_cache(maxsize=None)
def pdf(name):
    return [page.extract_text() for page in PdfReader(path(name+'.pdf')).pages]

def sheet(name,tab=None):
    file=path(name+'.xlsx')
    wb=openpyxl.load_workbook(file,read_only=True,data_only=True)
    try:
        ws=wb[tab] if tab else wb.worksheets[0]
        return [[clean(str(v)) if v is not None else '' for v in r] for r in ws.iter_rows(values_only=True,max_col=17) if any(str(v).strip() for v in r[:17] if v is not None)]
    finally:
        wb.close()

def web(name):
    return html.fromstring(path(name+'.html').read_bytes(),parser=html.HTMLParser(encoding='utf8'))

def clean(s):
    return ' '.join(unicodedata.normalize('NFC',s).replace('\u00ad','').replace('\u200b','').split())

def check(truth,detail):
    if not truth:raise ValueError(detail)

def fmt(s,form='%d %B %Y'):
    d=datetime.strptime(s,form).date()
    if '%A' in form:check(d.strftime('%A')==s.split()[0].strip(','),s)
    return d.isoformat()

def duration(s):
    if not s:return 0
    a=clean(s).lower()
    a=re.sub(r'hours?|hrs?', 'h',a)
    a=re.sub(r'min(?:ute)?s?', 'm',a)
    a=a.replace(' ','')
    t=re.fullmatch(r'(?:(\d+)h)?(?:(\d+)m)?',a)
    check(t,('duration',s))
    return int(t[1] or 0)*60+int(t[2] or 0)

def source(sid,file,board,series,region,version,**kw):
    check(sid not in sources,sid)
    url=CAT['urls'][file]
    sources[sid]=dict(board=board,series=series,region=region,version=version,url=url,**kw)
    return sid

def add(sid,course,subject,code,paper,start,slot,mins=0,end='',page=0,key=''):
    code=clean(code)
    check(sid in sources and all((course,subject.strip(),code,paper.strip())),(sid,course,subject,code,paper))
    check(slot in ['AM','PM','EV','S1','S2','DAY','WINDOW','LOCAL'],(sid,code,slot))
    check(bool(end)==(slot=='WINDOW'),(sid,code,start,end,slot))
    check('2026-08-01'<=start<='2027-12-31' and (end or start)>='2027-01-01',(sid,code,start,end))
    check(date.fromisoformat(start)<=date.fromisoformat(end or start),(sid,code,start,end))
    check(isinstance(mins,int) and abs(mins)<=60*240,(sid,code,mins))
    rows.append([sid,clean(course),clean(subject),code,clean(paper),start,end,slot,mins,page,key])

def distinct():
    ids=Counter((r[0],r[10] or r[3]) for r in rows)
    return {id:n for id,n in ids.items() if n>1}
