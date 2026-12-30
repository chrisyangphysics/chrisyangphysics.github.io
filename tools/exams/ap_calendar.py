from common import *

# These are College Board subject numbers, not new-qualification guesses.
# The new Business with Personal Finance course uses its name until listed.
NUMBERS={
'United States History':'07','African American Studies':'10','Art History':'13','Biology':'20','Seminar':'22','Chemistry':'25',
'Chinese Language and Culture':'28','Computer Science A':'31','Computer Science Principles':'32','Microeconomics':'34',
'Macroeconomics':'35','English Language and Composition':'36','English Literature and Composition':'37',
'Environmental Science':'40','European History':'43','French Language and Culture':'48','Human Geography':'53',
'German Language and Culture':'55','United States Government and Politics':'57','Comparative Government and Politics':'58',
'Latin':'60','Italian Language and Culture':'62','Japanese Language and Culture':'64','Precalculus':'65','Calculus AB':'66',
'Calculus BC':'68','Networking':'70','Cybersecurity':'71','Music Theory':'75','Physics C: Mechanics':'80',
'Physics C: Electricity and Magnetism':'82','Physics 1: Algebra-Based':'83','Physics 2: Algebra-Based':'84',
'Psychology':'85','Spanish Language and Culture':'87','Spanish Literature and Culture':'89','Statistics':'90',
'World History: Modern':'93','Business with Personal Finance':''
}
def clocks():
    def hour(t):return datetime.strptime(t.replace('.','').upper(),'%I:%M %p').strftime('%H:%M')
    offsets={}
    for r in web('times').xpath('//tbody/tr'):
        zone,a,b=[clean(x.text_content())for x in r.xpath('./th|./td')]
        off=zone.split()[0]
        check(re.fullmatch(r'[+-]\d\d:\d\d',off),off)
        offsets[off]=[hour(a),hour(b)]
    check(len(offsets)==24 and offsets['+08:00']==['09:00','13:00'],offsets)
    return offsets

def parse():
    codes=clean(pdf('apcode')[3])
    for n,v in NUMBERS.items():
        if v:check(v+' ' in codes,(v,n))
    durations={}
    lookup={}
    for sub in NUMBERS:
        if sub=='Networking':
            durations[sub]=0   # 2026/27 pilot. The next year's digital format does not apply.
            continue
        slug=re.sub('[^a-z0-9]+','-',sub.lower().replace(' with ',' '))
        key='ap-'+slug
        text=clean(web(key).text_content())
        label=re.search(r'(?:Exam|Assessment) Duration (.*?) (?:Exam|Assessment) Date',text)[1]
        mins=duration(label.replace('Approximately','').replace('~',''))
        durations[sub]=-mins if 'Approximately' in label or '~' in label else mins
        lookup[sub]=CAT['urls'][key+'.html']
    for f,series in [('ap','May'),('late','Late')]:
        sid=source('ap-'+f,f+'.html','AP',series,'AP','2027',times=CAT['urls']['times.html'],codes=CAT['urls']['apcode.pdf'])
        subjects=[]
        for tr in web(f).xpath('//tbody/tr'):
            when,*cells=tr.xpath('./th|./td')
            d=fmt(clean(when.text_content()),'%A, %B %d, %Y')
            check(len(cells)==2,(d,cells))
            for session,cell in enumerate(cells,1):
                for element in cell.itertext():
                    sub=clean(element).removesuffix(' (2026-27 pilot schools only)')
                    if not sub:continue
                    subjects.append(sub)
                    number=NUMBERS[sub]
                    code='AP '+(number or sub)
                    title='Session '+str(session)+(' · Pilot schools only' if sub=='Networking' else '')
                    add(sid,'AP',sub,code,title,d,'S'+str(session),durations[sub],key=sub)
        check(len(set(subjects))==len(subjects)==len(NUMBERS),(sid,subjects))
    return {'offsets':clocks(),'details':lookup}
