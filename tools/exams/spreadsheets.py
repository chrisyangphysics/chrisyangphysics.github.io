"""Use only public exam schedules. Never copy other tabs or workbook metadata."""
from common import *

SESSIONS={'AM':'AM','PM':'PM','Morning':'AM','Afternoon':'PM','Window':'WINDOW'}
TIMEFILE={'ial-january':'international-a-levels-january-exams','ial-summer':'international-a-levels-may-june-exams',
          'ial-october':'international-a-levels-october-exams','int-gcse-summer':'international-gcses-may-june-exams',
          'int-gcse-r-paper-summer':'international-gcses-may-june-exams','intgcse-november':'international-gcse-november-series'}
# Primary source filenames are stable identifiers within a series, not download paths.
def series(k):
    if k.startswith('o'):
        return 'Jan' if k.startswith('o1') and k!='o11' else 'Nov' if k=='o11' else 'Jun'
    return next(s for ident,s in [('january','Jan'),('winter','Jan'),('october','Oct'),
                                    ('summer','Jun'),('november','Nov')]if ident in k)

def course_name(q):
    return {'AS Level':'AS','International Advanced Level':'IAL','International GCSE':'International GCSE',
            'CAMBRIDGE NATIONAL':'Cambridge National','GCSE (9-1)':'GCSE (9–1)','L3 CERTIFICATE':'Level 3 Certificate',
            'Level 2 Extended Mathematics Certificate':'Level 2 Extended Maths','GCE':'AS & A Level'}.get(q,q)

def short_day(s):
    a=s.split('/')
    return date(2000+int(a[2][-2:]),int(a[1]),int(a[0])).isoformat()

def parse():
    for file in CAT['urls']:
        if not file.endswith('.xlsx') or file=='oxtime.xlsx':continue
        name=file[:-5]
        ocr=name.startswith('o')
        season=series(name)
        extra={}
        if ocr:
            board='OCR'
            region='UK'
            sid='ocr-'+name
        else:
            board='Edexcel'
            slug=re.split('-?2027',name)[0]
            sid='ed-'+slug
            if name.startswith('int-gcse-r'):region='R'
            elif name.startswith('int-gcse-s'):region='Standard'
            elif name.startswith(('ial','intgcse','iplsc')):region='Intl'
            else:region='UK'
            if slug in TIMEFILE:extra['times']=CAT['urls']['tm-'+TIMEFILE[slug]+'.pdf']
        source(sid,file,board,season,region,'Final 2027',**extra)
        if name.startswith(('btec','t-levels')):
            vocational(name,sid)
            continue
        rr=sheet(name,None if ocr else 'All papers')
        check(rr[0][4].lower()=='examination code',(name,rr[0][4]))
        windows=defaultdict(list)
        for r in rr[1:]:
            ds,_,_,q,code,subject,title,period,length=r[:9]
            start=ds[:10]
            slot=SESSIONS.get(period)
            course=course_name(q)
            key=end=''
            if ocr:
                if subject.startswith('(') and subject.endswith(')'):subject=subject[1:-1]
                if q=='GCE':
                    if code.startswith('H'):course='AS' if code[1] in '01' else 'A Level'
                    elif code.startswith('Y'):
                        course='AS' if '(AS)' in title else 'A Level'
                if not slot:
                    check('-' in ds,ds)
                    start,end=map(short_day,ds.split('-'))
                    slot='WINDOW'
                if name.endswith('t'):
                    key=code+'-'+title.split()[1]
            elif slot=='WINDOW':
                windows[code].append((start,course,subject,title,length))
                continue
            if region=='R':check(code.endswith('R'),(name,code))
            add(sid,course,subject,code,title,start,slot,duration(length),end,key=key)
        for code,days in windows.items():
            days.sort()
            first,*detail=days[0]
            last=days[-1][0]
            check(all(list(d[1:])==detail for d in days) and (date.fromisoformat(last)-date.fromisoformat(first)).days+1==len(days),days)
            course,subject,title,length=detail
            add(sid,course,subject,code,title,first,'WINDOW',duration(length),last)

def vocational(name,sid):
    is_t=name.startswith('t-levels')
    rr=sheet(name,'All Papers' if is_t else 'All papers')
    for r in rr[1:]:
        if is_t:
            _,code,subject,component,part,task,title,period,length,_,start,end=r[:12]
            if not code:continue
            if start=='NA':
                check(code=='19585' and end=='NA',(code,start,end))
                continue  # Submission of evidence only. There is no exam date.
            course='T Level'
            key=code+'-'+part+'-'+(task if task!='NA' else title)
            label=part+(' · '+task if task!='NA' else '')+' · '+title
            start,end=start[:10],end[:10]
        else:
            day,series_name,_,course,_,code,subject,title,unit,part,period,length,_,start,end=r[:15]
            if 'winter' in name and series_name=='Jun-27':
                check(code=='20512E',code)
                continue  # Identical Jun-27 row already appears in summer sheet.
            key=code+'-'+unit+'-'+part
            label=clean(unit+' '+part)+' · '+title
            if 'Pre-release' in series_name:label+=' · Pre-release'
            if period=='Window' and start and end:start,end=start[:10],end[:10]
            else:start=end=day[:10]
        if 'Prep:' in length or ' and ' in length:
            label+=' · '+length
            length=''
        mins=duration(length) if length not in ('NA','N/A')else 0
        slot='WINDOW' if end!=start else SESSIONS.get(period,'DAY')
        if start==end:
            end=''
            if slot=='WINDOW':slot='DAY'
        add(sid,course,subject,code,label,start,slot,mins,end,key=key)
