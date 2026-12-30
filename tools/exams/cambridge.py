"""Cambridge annual and Checkpoint timetables, by administrative zone."""
from common import *
COURSES={'IGCSE':'IGCSE','IGCSE (9–1)':'IGCSE (9–1)','O Level':'O Level',
         'International AS Level':'AS','International A Level':'A Level',
         'Primary Checkpoint':'Primary Checkpoint','Lower Secondary Checkpoint':'Lower Secondary Checkpoint'}
ZONES={'z5':'Zone 5','z1':'Zone 1','z2':'Zone 2','z3':'Zone 3','z4':'Zone 4','z6':'Zone 6',
       'zUK':'Zone 3 UK','zmar':'Zone 4 India','cp3':'Checkpoint','cp5':'Checkpoint'}
CODE=r'\b(\d{4}/[A-Z\d]{2})\b'
TIMED=re.compile(r'(.+?) '+CODE+r' (.+?) (\w+day \d\d \w+ 2027)(?: (AM|PM|EV))?$')
WINDOW=re.compile(r'(.+?) '+CODE+r' (\d\d/\d\d/\d{4})\s*[–-]\s*(\d\d/\d\d/\d{4})$')
def parse():
    for name,region in ZONES.items():
        doc=pdf(name)
        season='Mar' if name in ('zmar','cp3') else 'May' if name=='cp5' else 'Jun'
        revision=re.search(r'Version \d+, \w+ \d{4}',clean(doc[0]))[0]
        sid=source('cie-'+name,name+'.pdf','CAIE',season,region,revision)
        check(season in doc[0] and '2027' in doc[0],name)
        if name.startswith('z'):check('Administrative zone '+('3 (UK)' if name=='zUK' else '4' if name=='zmar' else name[1]) in doc[0],name)
        pending=[]; expected=[];weekly=[];fixed=[]
        for page,part in enumerate(doc[1:],2):
            scheduled='Duration Date' in part
            if not scheduled and 'Test date window' not in part:
                weekly.extend(re.findall(CODE,part))
                continue
            expected.extend(re.findall(CODE,part))
            course=carry=''
            for raw in part.splitlines():
                s=clean(raw)
                if s.startswith('Cambridge ') and s[10:].removesuffix(' Continued') in COURSES:
                    course=COURSES[s[10:].removesuffix(' Continued')]
                    carry=''
                    continue
                if not course or not s or s.startswith(('Syllabus/Component','Syllabus name','Syllabus view')) or len(s)<3:
                    carry=''
                    continue
                if not re.search(CODE,s):
                    carry=s if scheduled or '(' in s else ''
                    continue
                m=(TIMED if scheduled else WINDOW).fullmatch(clean(carry+' '+s))
                carry=''
                check(m,(sid,page,s))
                title,code=m[1],m[2]
                if scheduled:
                    start=fmt(m[4],'%A %d %B %Y')
                    mins,slot,end=duration(m[3]),m[5] or 'DAY',''
                    fixed.append(code)
                else:
                    start,end=fmt(m[3],'%d/%m/%Y'),fmt(m[4],'%d/%m/%Y')
                    mins,slot=0,'WINDOW'
                    if start==end:slot,end='DAY',''
                pending.append((course,title,code,start,slot,mins,end,page))
        check(Counter(expected)==Counter(r[2] for r in pending),(sid,'omitted paper',Counter(expected)-Counter(r[2] for r in pending)))
        check(Counter(weekly)==Counter(fixed),(sid,'weekly mismatch',Counter(weekly)-Counter(fixed),Counter(fixed)-Counter(weekly)))
        titles=defaultdict(list)
        for course,title,code,*_ in pending:
            titles[code[:4]].append(re.split(r' \(| – ',title)[0])
        names={k:Counter(v).most_common(1)[0][0] for k,v in titles.items()}
        for course,title,code,start,slot,mins,end,page in pending:
            subject=names[code[:4]]
            rest=title.removeprefix(subject).strip(' –')
            label='Paper '+code[5:]+(' · '+rest if rest else '')
            add(sid,course,subject,code,label,start,slot,mins,end,page)
