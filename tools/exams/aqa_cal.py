"""Use the component index. AQA UK and OxfordAQA have separate session rules."""
from common import *
DUR=r'(\d+h(?: \d+m)?|\d+m)'
DATE=r'(\d\d [A-Z][a-z]+ 2027)'
OX=re.compile(r'^([\w/]+) '+DUR+' '+DATE+'(.*)$')
def parse_ox():
    for f,season in [('ox1','Jan'),('ox6','Jun'),('ox11','Nov')]:
        doc=pdf(f)
        ver=re.search(r'(?:Confirmed|Provisional) v\d+\.\d+ (?:\w+ \d{4})',clean(doc[1]))[0]
        sid=source('ox-'+season,f+'.pdf','OxfordAQA',season,'Intl',ver,provisional=f=='ox11',times=CAT['urls']['oxtime.xlsx'])
        weekly={};examset=set(); subject=''
        for p in doc:
            if 'UNIT CODE' not in p:continue
            for l in p.splitlines():
                m=re.match(r'^([A-Z0-9/]{4,7}) \d[hm\d].*?(GCSE|AS|A-level)$',clean(l))
                if m:weekly[m[1]]={'GCSE':'International GCSE','AS':'International AS','A-level':'International A Level'}[m[2]]
        for page,p in enumerate(doc,1):
            if 'CODE DURATION DATE' not in p or 'Subject and ' not in p:continue
            lines=list(map(clean,p.splitlines()))+['']
            for i,l in enumerate(lines[:-1]):
                head=re.match(r'^(\d{4}) ([A-Z]\D.*)$',l)
                if head and 'Submit by' not in l:
                    qualification,subject=head[1],head[2]
                    continue
                if re.match(r'^(9280|9265|9269)/S ',l):
                    start,end=('2027-03-26','2027-04-30') if f=='ox6' else ('2027-10-12','2027-11-13')
                    check(f!='ox1' and all(date.fromisoformat(d).strftime('%d %B') in clean(' '.join(doc[:2])) for d in (start,end)),(f,l))
                    add(sid,'International GCSE',subject,l.split()[0],'Speaking',start,'WINDOW',duration(l.split()[1].strip(',')),end,page)
                    continue
                m=OX.match(l)
                if not m:continue
                code,span,day,title=m.groups()
                check(code in weekly and qualification and code not in examset,(f,qualification,l))
                examset.add(code)
                if re.match('^(?:the |business activity|distribution |sources of |finance|communic|and |role of |science$|Pakistan$|product:|Accounting$)',lines[i+1]):
                    title+=' '+lines[i+1]
                title=re.sub(r'(?:either|or)$','',title).strip().replace('governement','government')
                if f=='ox1' and code[:2] in ('BL','CH','PH'):title=re.sub(r' [12]$','',title)
                if '/' not in code: title=qualification+' · '+title
                start=fmt(day)
                # The October transition week is inconsistent with the zone calculator.
                # Keep only the date until OxfordAQA confirms the provisional series.
                slot='DAY' if '2027-10-25'<=start<'2027-10-31' else 'LOCAL'
                add(sid,weekly[code],subject,code,title,start,slot,duration(span),page=page)
        check(examset==set(weekly),(f,examset^set(weekly)))

def parse_short():
    for name,season in [('aq1','Jan'),('aq11','Nov')]:
        doc=pdf(name)
        sid=source('aqa-'+season,name+'.pdf','AQA UK',season,'UK','Confirmed v1.0')
        seen={}
        for page,p in enumerate(doc,1):
            if 'CODE DURATION DATE' not in p:continue
            for l in p.splitlines():
                m=OX.match(clean(l))
                if not m:continue
                code,span,day,tail=m.groups()
                time=re.fullmatch(r' (am|pm)\d?(.*)',tail)
                check(time,(name,l))
                subject={'8300':'Mathematics','8700':'English Language','ABS':'Applied Business','ASC':'Applied Science'}[code[:3]if name=='aq1' else code[:4]]
                detail=subject,fmt(day),time[1],span
                if code in seen:
                    check(seen[code]==detail,(name,l))
                    continue
                seen[code]=detail
                add(sid,'Applied General' if name=='aq1'else 'GCSE',subject,code,time[2],fmt(day),time[1].upper(),duration(span),page=page)
        check(len(seen)==(5 if name=='aq1' else 8),seen)

# These choices share one exam sitting. Keep the official range so that
# students selecting two sections do not get two calendar appointments.
GROUPS={
  '8061':[('8061/1–5','Sections A & B')],
  '8062':[('8062/11–17','Paper 1 · Study of religions'),('8062/2A–2B','Paper 2 · Thematic studies')],
  '8063':[('8063/1','Paper 1 · Catholic Christianity'),('8063/2A–2Y','Paper 2 · Perspectives on faith')],
}
PRACTICAL={'8261/X':('2027-01-15','2027-05-31','Drama · Texts in practice'),
           '7272/P':('2027-03-01','2027-05-15','Music · Performance'),
           '7237/X':('2027-03-01','2027-05-31','Dance · Performance and choreography'),
           '7262/X':('2027-02-01','2027-05-31','Drama · Making theatre')}
def parse_summer():
    stamped=re.compile(DUR+' '+DATE+r' (am|pm)')
    for name in ['aqal','aqgc']:
        high=name=='aqal'
        doc=pdf(name)
        ver=re.search(r'Version [\d.]+',doc[3])[0]
        sid=source('aqa-'+name,name+'.pdf','AQA UK','Jun','UK',ver)
        all_times=found=0
        seen={}
        for page,raw in enumerate(doc[3:22],4):
            lines=list(map(clean,raw.splitlines()))
            cursor=0
            for i,s in enumerate(lines):
                header=re.match(r'^(.+?)\s+(\d{4})(?: continued| \(new\)| \(final sitting\))?$',s)
                if header and header[2]!='2027' and not re.match(r'^\d{4}/',s):
                    subject,spec=header.groups()
                    if high:
                        if subject.endswith(' AS'):subject,course=subject[:-3],'AS'
                        elif subject.endswith(' A-level'):subject,course=subject[:-8],'A Level'
                        elif spec=='1350':course='Level 3 Certificate'
                        else:course='Applied General'
                    else:course='GCSE' if spec!='8365' else 'Level 2 Certificate'
                    cursor=0
                    continue
                if not s:continue
                code=s.split()[0]
                if code in PRACTICAL:
                    a,b,t=PRACTICAL[code]
                    add(sid,course,subject,code,t,a,'WINDOW',0,b,page)
                if 'speaking test' in s.lower() and 'Submit by' in s:
                    a,b=('2027-04-19','2027-05-28')if high else ('2027-04-12','2027-05-21')
                    add(sid,course,subject,code,re.split(r' \d',s[len(code)+1:])[0],a,'WINDOW',0,b,page)
                stamp=stamped.search(s)
                if not stamp:continue
                all_times+=1
                span,day,slot=stamp.groups()
                common=dict(sid=sid,course=course,subject=subject,start=fmt(day),slot=slot.upper(),mins=duration(span),page=page)
                if spec in GROUPS:
                    code,title=GROUPS[spec][cursor]
                    cursor+=1
                    add(code=code,paper=title,**common)
                elif spec in ('7061','7062') and stamp.start()==0:
                    for c,t in re.findall(spec+r'/(2[A-E]) (.*)',raw):
                        add(code=spec+'/'+c,paper=t,**common)
                elif spec=='8145' and s.startswith('- '):
                    # This is the sum of two subsections whose individual codes are listed below.
                    continue
                else:
                    start=s[:stamp.start()].strip()
                    if spec=='8145' and not start.startswith('8145/'):start=lines[i-1]+' '+start
                    start=re.sub(r'^(Either|or) ','',start)
                    code,desc=start.split(' ',1)
                    check(code.startswith(spec+'/') or re.fullmatch(r'(?:ABS|ASC)\d',code),(page,s,spec,subject,code))
                    if spec=='8145':desc=desc.removesuffix(' 12')
                    if spec=='1350':desc=desc.removesuffix(' 7 & 16')
                    desc=re.sub(r' (?:On screen )?7$','',desc)
                    if code.startswith('ABS'):common['subject']='Applied Business'
                    if code.startswith('ASC'):common['subject']='Applied Science'
                    if code in seen:
                        check(code=='ABS1' and seen[code]==(desc,day,span,slot),code)
                    else:
                        add(code=code,paper=desc,**common)
                        seen[code]=(desc,day,span,slot)
                found+=1
        check(all_times==(200 if high else 158) and found==all_times-(0 if high else 2),(sid,found,all_times))

def parse():
    parse_ox()
    parse_short()
    parse_summer()
