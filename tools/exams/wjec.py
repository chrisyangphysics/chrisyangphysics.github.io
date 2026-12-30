"""Read each WJEC grid in its original columns including merged option cells."""
from common import *
import pdfplumber

CODE=r'(?:[A-Z0-9]{7}[-–][A-Z0-9]|\d{4}/\d\d)'
SUBJECTS={
    '5962':"Children’s Care, Play, Learning and Development",'4963':"Children’s Care, Play, Learning and Development",
    '5972':'Health and Social Care','4973':'Health and Social Care','5322':'Additional Mathematics','9550':'Additional Mathematics (legacy)',
    'E819':'Construction and the Built Environment','E309':'Health and Social Care','9811':'Constructing the Built Environment',
    '5799':'Engineering','5599':'Event Operations','5409':'Hospitality and Catering','5539':'ICT','5789':'Retail Business',
    '5259':'Sport and Coaching Principles','9511':'Latin','9514':'Latin','9512':'Latin','5879':'Global Business Communication (French)',
    '5889':'Global Business Communication (German)','5899':'Global Business Communication (Spanish)','9802':'Tourism',
    '4783':'Business','4563':'Food Science and Nutrition','4523':'Food Science and Nutrition','4543':'Criminology',
    '4573':'Health and Social Care','4463':'Medical Science','4403':'Medical Science','4923':'Sport','4803':'Tourism',
    'D913':'Building Services Engineering for Construction',
}
def details(filename,code,title,page):
    first=code[0]
    prefix=code[:4]
    if filename=='wal' or first in ('3','C') and filename in ('wgc','w1','w11'):
        region='Eduqas' if first in 'ABC' else 'Wales'
        check(not ('Eduqas' in title and region!='Eduqas' or 'WALES' in title and region!='Wales'),(code,title))
        course=('AS' if first in '2B' else 'A Level') if filename=='wal' else 'GCSE'
        label=clean(re.sub(r'\((?:Eduqas|WALES)\)','',title,flags=re.I))
        subject=re.split(r' (?:AS |A2 |A level |Unit |Component |Paper |– |Foundation |Higher |\()',label,flags=re.I)[0].removeprefix('NEW ')
        return region,course,subject,label
    if filename=='wv' and page==2:return 'WJEC','Entry Level',title,title
    region='WJEC'
    if prefix in ('5962','5972','4963','4973','9811','4783','4923','5322'):region='Wales'
    if prefix in ('4573','E309','D913'):region='England'
    if prefix=='E819':region='England' if filename=='w1'else 'Outside Wales'
    if prefix=='4803':region='Outside England'
    course='T Level' if prefix=='D913' else 'Level 1/2'
    if prefix.startswith('4'):course='Level 3'
    elif prefix in ('5962','5972','9550','5322'):course='Level 2'
    elif prefix.startswith('951'):course='Level 1'
    return region,course,SUBJECTS[prefix],title

def grid(name,table,pg):
    positions={z for r in table for z,s in enumerate(r) if s and re.match(r'^(Date|[A-Z][a-z]+day)',s)}
    if not any(re.search(CODE,c or '')for r in table for c in r):return []
    check(len(positions)==1,(name,pg,positions))
    i=positions.pop()
    last={}
    day=''
    records=[]
    for row in table:
        if row[i] and 'day' in row[i]:
            day=fmt(clean(row[i])+' 2027','%A %d %B %Y')
            last={}
        for slot,half in [('AM',row[:i]),('PM',row[i+1:])]:
            parts=[clean(x) for x in half if x and clean(x)]
            if not parts:continue
            codes=re.findall(CODE,parts[0])
            if not codes:
                if slot in last:
                    for item in last[slot]:
                        for fragment in parts:
                            if fragment.startswith('approx'):item[2]=-abs(item[2])
                            else:item[1]+=' '+fragment
                continue
            check(day,(name,pg,row))
            if len(parts)==3:
                _,title,length=parts
                span=duration(length.split('approx')[0])
                if 'approx' in length:span=-span
            else:
                check(len(parts)==1 and slot in last,(name,pg,day,parts))
                _,title,span,*_=last[slot][0]
            last[slot]=[[c.replace('–','-'),title,span,day,slot]for c in codes]
            records.extend(last[slot])
    return records

def parse():
    for f in ('w1','wal','wgc','wv','w11'):
        season={'w1':'Jan','w11':'Nov'}.get(f,'Jun')
        raw=pdf(f)
        with pdfplumber.open(path(f+'.pdf')) as file:pages=[p.extract_tables() for p in file.pages]
        for pg,tables in enumerate(pages,1):
            records=[r for block in tables for r in grid(f,block,pg)]
            expect=Counter(re.findall(CODE,raw[pg-1].replace('–','-')))
            if f=='w1' and pg==6 and 'rescheduled to summer 2027' in raw[pg-1]:
                del expect['9550/01']  # footnote, not a January sitting
            actual=Counter(r[0] for r in records)
            check(expect==actual,(f,pg,expect-actual,actual-expect))
            for code,title,minutes,start,time in records:
                region,course,subject,paper=details(f,code,title,pg)
                key=f+'-'+region.lower().replace(' ','-')
                if key not in sources:source(key,f+'.pdf','WJEC',season,region,'Final 2027')
                if code=='C120U60-1' and 'Route B' in paper:
                    # This option is shared with Route A on the same afternoon or morning.
                    same=[r for r in rows if r[0]==key and r[3]==code]
                    check(len(same)==1 and same[0][5:9]==[start,'',time,minutes],(code,paper))
                    same[0][4]='Religious Studies · Component 3 · Route A / Route B (Option 4)'
                    continue
                add(key,course,subject,code,paper,start,time,minutes,page=pg)
