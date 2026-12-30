"""Published start times by series. Supervision release times are never exam starts."""
from common import *
from spreadsheets import TIMEFILE

def minutes(value):
    hour,minute=map(int,re.split(r'[:.]',value))
    check(minute<60,(hour,minute))
    return hour*60+minute

def formatted(t):
    if t is None:return ''
    check(0<=t<1440,t)
    return f'{t//60:02}:{t%60:02}'

def parse():
    clocks={}
    for f in set(TIMEFILE.values()):
        doc=pdf('tm-'+f)
        rpaper=False
        for page in doc:
            if 'Table 2 - timings for International GCSE R-papers' in clean(page):rpaper=True
            sid=next('ed-'+k for k,v in TIMEFILE.items()if v==f and ('r-paper' in k)==rpaper)
            summer=sources[sid]['series'] in ('Jun','Oct')
            zones=clocks.setdefault(sid,{})
            for s in page.splitlines():
                if len(re.findall(r'\d[.:]\d\d',s))<4:continue
                m=re.fullmatch(r'(.+) (?:Africa|Asia|Europe|Oceania|Ocenaia|Middle East) (.+)',clean(s))
                check(m,(sid,s))
                loc=m[1]
                parts=m[2].split()
                diff,uk_am,am,uk_pm=map(minutes,parts[:4])
                pm=minutes(parts[4]) if len(parts)>4 and re.fullmatch(r'[\d.:]+',parts[4]) else None
                check(loc not in zones,(sid,loc))
                if am-uk_am!=diff or (pm is not None and pm-uk_pm!=diff):
                    # Published January UTC+3 rows disagree with the UK column.
                    # Keep the location but do not infer a clock time.
                    check(sid=='ed-ial-january' and diff==180,(sid,loc,parts))
                    am=pm=None
                zones[loc]=[diff+60*summer,formatted(am),formatted(pm)]
    # For OxfordAQA, cross check the explicit local start in the official
    # timezone calculator against the series timetable (07:00 UTC).
    ox=sheet('oxtime','Data')
    for season,index in [('Jan',8),('Jun',11),('Nov',5)]:
        zones=clocks['ox-'+season]={}
        for r in ox[2:]:
            if not r[0]:continue
            loc=r[0].rstrip('*')
            m=minutes(r[index])
            check(loc not in zones and -720<=m-420<=840,(loc,r[index]))
            zones[loc]=[m-420,formatted(m),'']
    for sid,info in sources.items():
        if info['board']=='OCR' or (info['board']=='Edexcel' and sid in ('ed-gce-summer','ed-gcse-summer','ed-gcse-november')):
            file=next(f for f,url in CAT['urls'].items()if url==info['url'])[:-5]
            text=clean(' '.join(pdf(file)[:3]))
            check(re.search(r'9[.:]00 ?am or 1[.:]30 ?pm',text),(sid,'UK clock'))
            info['times']=CAT['urls'][file+'.pdf']
            info['uk']=True
        if info['board']=='AQA UK':
            file=next(f for f,url in CAT['urls'].items()if url==info['url'])[:-4]
            check(re.search(r'9[.:]00 ?am or 1[.:]30 ?pm',clean(' '.join(pdf(file)[:3]))),sid)
            info['uk']=True
    return clocks
