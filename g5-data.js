'use strict';
// 2027 entry. University course pages take precedence over older UAT-UK tables.
// Keep course requirements, optional routes and school-specific sittings separate.
const g5Data=(()=>{
 const uat='https://esat-tmua.ac.uk/',cam='https://www.undergraduate.study.cam.ac.uk/',ic='https://www.imperial.ac.uk/study/',
  lse='https://www.lse.ac.uk/study-at-lse/undergraduate/',ucl='https://www.ucl.ac.uk/',ocr='https://www.ocr.org.uk/students/step-mathematics/',
  ucat='https://www.ucat.ac.uk/',lnat='https://lnat.ac.uk/';
 const sources={
  oxford:'https://www.ox.ac.uk/admissions/undergraduate/applying/guide-for-applicants/admissions-tests',
  oxSummary:'https://www.ox.ac.uk/admissions/undergraduate/courses/admissions-requirements/summary-table-of-admissions-requirements',
  oxMusic:'https://www.ox.ac.uk/admissions/undergraduate/courses/course-listing/music',
  icChem:'https://www.imperial.ac.uk/chemistry/undergraduate/applying/',
  icBiomedical:ic+'courses/undergraduate/biomedical-engineering/',
  icMolecular:ic+'courses/undergraduate/molecular-bioengineering/',
  cambridge:cam+'apply/how/admission-tests',imperial:ic+'apply/undergraduate/process/admissions-tests/',
  ucl:ucl+'study/prospective-students/school-teachers-and-counsellors/tests-tasks-and-interviews',
  lse:lse+'prospective-students/how-to-apply/admissions-information',
  list:'https://uat-wp.s3.eu-west-2.amazonaws.com/wp-content/uploads/2026/04/01172717/Course_List_2027_Entry_Final.pdf',
  foundation:'https://foundationyear.ox.ac.uk/admissions-tests',camE:cam+'apply/how/science-engineering-admission-test',
  camT:cam+'apply/how/maths-admission-test',camMath:cam+'courses/mathematics-ba-hons-mmath',
  camVet:cam+'courses/veterinary-medicine-vetmb',camCS:cam+'courses/computer-science-ba-hons-meng',camA:cam+'apply/after/college-assessments',
  icE:ic+'apply/undergraduate/process/admissions-tests/esat/',icT:ic+'apply/undergraduate/process/admissions-tests/tmua/',
  icMed:ic+'courses/undergraduate/medicine/',icMath:'https://www.imperial.ac.uk/mathematics/undergraduate/degree-courses-and-admissions/faqs/',
  lseT:'https://www.lse.ac.uk/Study-at-LSE/Undergraduate/Prospective-Students/How-to-Apply/Test-of-Mathematics-for-University-Admission-TMUA',
  camLaw:cam+'apply/how/law-admission-test',mature:cam+'apply/before/mature-student-applications',
  lseLaw:lse+'llb-bachelor-of-laws',ugaa:lse+'prospective-students/how-to-apply/ugaa',
  lseFinance:lse+'bsc-finance',lseAccounting:lse+'bsc-accounting-and-finance',lsePPE:lse+'bsc-philosophy-politics-and-economics',
  lsePsych:lse+'bsc-psychological-and-behavioural-science',
  uclMath:ucl+'mathematical-physical-sciences/maths/study-us/bscmsci-mathematics/admissions',
  uclTst:ucl+'arts-humanities/european-international-social-political-studies/study/how-apply',
  uclPharm:ucl+'life-sciences/pharmacy/study/master-pharmacy-mpharm/applications-mpharm-pharmacy',
  ESAT:uat+'about-the-tests/esat-test/',TARA:uat+'about-the-tests/tara/',TMUA:uat+'about-the-tests/tmua-test/',
  UAT:uat+'deadlines/',STEP:ocr+'key-dates-and-fees/',UCAT:ucat+'about-ucat/ucat-test-dates/',LNAT:lnat+'registration/dates-and-deadlines/',
  score:uat+'test-results/',prepare:uat+'prepare/',booking:uat+'register/',simulation:'https://www.pearsonvue.com/us/en/uatuk.html',
  AEA:'https://qualifications.pearson.com/en/qualifications/edexcel-a-levels/advanced-extension-award-mathematics-2018.html',
  CSAT:'https://openclimb.io/csat/',rSTEP:ocr+'scoring-and-results/',rUCAT:ucat+'results/test-statistics/',rUCAT25:ucat+'results/test-statistics-2025/',
  pESAT:uat+'esat-preparation-materials/',pTARA:uat+'tara-preparation-materials/',pTMUA:uat+'tmua-preparation-materials/',
  pSTEP:ocr+'preparing-for-step/',pLNAT:lnat+'how-to-prepare/practice-test/',pUCAT:ucat+'prepare/practice-tests/',
  MAT:'https://www.maths.ox.ac.uk/study-here/undergraduate-study/maths-admissions-test',
  PAT:'https://www.physics.ox.ac.uk/study/undergraduates/how-apply/engineering-and-science-admissions-test-esat/pat-past-papers'
 };
 for(const slug of ['physics-bsc','physics-msci','chemistry-bsc','biological-sciences-bsc','biochemistry-bsc','natural-sciences-bsc',
  'biomedical-sciences-bsc','psychology-bsc','psychology-msci','psychology-and-language-sciences-bsc','psychology-and-language-sciences-msci',
  'chemical-engineering-beng','civil-engineering-beng','biomedical-engineering-beng',
  'philosophy-politics-and-economics-bsc','data-science-bsc','statistics-bsc','geography-bsc','history-ba','english-ba']){
  sources[slug]=ucl+'study/prospective-students/undergraduate/courses/'+slug;
 }
 const schools={
  oxford:['牛津大学','Oxford','University of Oxford O33 牛津 Oxon'],
  cambridge:['剑桥大学','Cambridge','University of Cambridge C05 剑桥 Cantab'],
  imperial:['帝国理工学院','Imperial','Imperial College London IC ICL I50 帝国理工 帝大'],
  lse:['伦敦政治经济学院','LSE','London School of Economics and Political Science L72 伦政经 伦敦政经'],
  ucl:['伦敦大学学院','UCL','University College London U80 伦大']
 };
 // Chinese name, English name, Chinese and English format, official resource, booking page.
 const tests={
  ESAT:['工程与科学入学考试','Engineering and Science Admissions Test','每个模块 27 道选择题，40 分钟。模块组合按专业选择。','27 multiple-choice questions in 40 minutes per module. Modules depend on the course.','pESAT',sources.booking],
  TMUA:['数学入学考试','Test of Mathematics for University Admission','数学应用、数学推理两卷。每卷 20 道选择题，75 分钟。','Applications of mathematics and mathematical reasoning. Two papers, each with 20 questions in 75 minutes.','pTMUA',sources.booking],
  TARA:['学术推理入学考试','Test of Academic Reasoning for Admissions','批判性思维、问题解决各 22 题，写作三选一。每个模块 40 分钟。','Critical thinking and problem solving have 22 questions each. Choose one of three writing tasks. Each module lasts 40 minutes.','pTARA',sources.booking],
  STEP:['数学进阶考试','Sixth Term Examination Paper','STEP 2、STEP 3 每卷 3 小时，取最高的 6 题计分，满分 120。','STEP 2 and STEP 3 each take 3 hours. The best six answers count towards 120 marks.','pSTEP',ocr+'how-to-register/'],
  UCAT:['医学入学考试','University Clinical Aptitude Test','言语推理、决策、定量推理与情境判断。使用官方机考题库和模拟测试。','Verbal reasoning, decision making, quantitative reasoning and situational judgement. Official practice is online.','pUCAT',ucat+'register/booking-your-test/'],
  LNAT:['法律入学考试','National Admissions Test for Law','阅读选择 42 题，95 分钟。写作三选一，40 分钟。','42 multiple-choice questions in 95 minutes, then one of three essays in 40 minutes.','pLNAT',lnat+'registration/register-for-your-test/'],
  CSAT:['计算机科学能力测试','Computer Science Aptitudes Test','剑桥 Peterhouse 与 Trinity 的计算机申请者，按学院面试通知参加。','Computer Science at Peterhouse and Trinity. Follow the interviewing college’s instructions.','CSAT'],
  UGAA:['伦政经本科入学评估','LSE Undergraduate Admissions Assessment','仅限收到邀请的申请人。英语写作与数学共 3 小时，按专业选卷。','By invitation only. Three hours for an essay and a maths paper suited to the programme.','ugaa'],
  AEA:['数学拓展考试','Advanced Extension Award in Mathematics','Pearson 9811，3 小时。可用于 UCL 数学部分录取方案。','Pearson 9811, 3 hours. An alternative qualification for some UCL Mathematics offers.','AEA'],
  TST:['UCL 思维能力测试','UCL Thinking Skills Test','欧洲及国际社会与政治研究专业线上测试。系里在 10 月至次年 2 月按月安排，具体场次见报名表。','Online EISPS test. The department offers monthly dates from October to February. Check the registration form.','uclTst'],
  MPharm:['UCL 药学选拔测试','UCL Pharmacy selection test','考查计算、沟通及情境判断，具体安排见学院通知。','Numeracy, communication and scenario-based questions. The school provides the assessment arrangements.','uclPharm'],
  COLLEGE:['剑桥学院加试','Cambridge college assessments','进入面试名单后由学院安排，无需预先报名。','Arranged by the college for shortlisted applicants. No separate advance registration.','camA'],
  MAT:['牛津数学旧制试卷','Oxford Mathematics Admissions Test','','','MAT'],
  PAT:['牛津物理旧制试卷','Oxford Physics Admissions Test','','','PAT'],
  ENGAA:['剑桥工程旧制试卷','Engineering Admissions Assessment','仅第 1 部分','Section 1 only','pESAT'],
  NSAA:['剑桥自然科学旧制试卷','Natural Sciences Admissions Assessment','仅第 1 部分','Section 1 only','pESAT'],
  TSA:['思维能力旧制试卷','Thinking Skills Assessment','仅第 1 部分','Section 1 only','pTARA'],
  BMAT:['医学旧制思维题','BioMedical Admissions Test','仅第 1 部分，供 TARA 思维训练。','Section 1 only, for TARA reasoning practice.','pTARA']
 };
 const legacy={MAT:'TMUA',PAT:'ESAT',ENGAA:'ESAT',NSAA:'ESAT',TSA:'TARA',BMAT:'TARA'};
 const modules={
  physics:['数学 1、数学 2、物理','Maths 1, Maths 2, Physics'],
  chemistry:['数学 1、数学 2、化学','Maths 1, Maths 2, Chemistry'],
  bio:['数学 1、化学、生物','Maths 1, Chemistry, Biology'],
  maths:['只考数学 1 和数学 2','Maths 1 and Maths 2 only'],
  any:['数学 1 必考，数学 2、物理、化学、生物中任选两门','Maths 1 plus two of Maths 2, Physics, Chemistry and Biology']
 };
 const status={
  required:['必考','Required'],recommended:['建议参加','Recommended'],offer:['录取条件','Offer condition'],conditional:['可能加考','Conditional'],
  alternative:['可选方案','Alternative'],invited:['收到邀请后','By invitation'],college:['按学院','By college'],foundation:['预科','Foundation']
 };
 const groups=[];
 function add(uni,exam,type,source,combo,rows,hint){
  // One row for each course family. A code can cover more than one pathway.
  const courses=rows.map(([zh,en,code='',alias=''])=>({zh,en,code,alias}));
  groups.push({uni,exam,type,source,combo,courses,hint});
 }
 add('oxford','ESAT','required','oxford','physics',[
  ['物理','Physics','F303'],['物理与哲学','Physics and Philosophy','VF53'],
  ['工程科学','Engineering Science','H100'],
  ['生物医学工程','Biomedical Engineering','H811'],['化学工程','Chemical Engineering','H800','化工'],
  ['土木工程','Civil Engineering','H200'],['电气工程','Electrical Engineering','H620','电机'],
  ['信息工程','Information Engineering','H630'],['机械工程','Mechanical Engineering','H300']
 ]);
 add('oxford','ESAT','required','oxford','any',[['生物医学科学','Biomedical Sciences','BC98','生医']]);
 add('oxford','TMUA','required','oxford','',[
  ['数学、数学与统计','Mathematics / Mathematics and Statistics','G100','Maths'],
  ['计算机科学','Computer Science','G400','CS 计算机'],
  ['数学与计算机科学','Mathematics and Computer Science','GG14','JMC CS'],
  ['计算机科学与哲学','Computer Science and Philosophy','IV15','CS'],
  ['数学与哲学','Mathematics and Philosophy','GV15']
 ]);
 add('oxford','TARA','required','oxford','',[
  ['经济与管理','Economics and Management','LN12','E&M 经管'],
  ['哲学、政治与经济','Philosophy, Politics and Economics','L0V0','PPE'],
  ['历史与经济','History and Economics','LV11'],['历史与政治','History and Politics','LV21'],
  ['人类科学','Human Sciences','BCL0'],['实验心理学','Experimental Psychology','C830'],
  ['心理学与哲学','Psychology and Philosophy','CV85','PPL'],['心理学与语言学','Psychology and Linguistics','CQ81','PPL'],
  ['哲学与语言学','Philosophy and Linguistics','VQ51','PPL']
 ]);
 add('oxford','UCAT','required','oxford','',[['医学','Medicine','A100','临床医学'],['医学（学士后）','Graduate-entry Medicine','A101']]);
 add('oxford','LNAT','required','oxford','',[['法律及欧洲法律方向','Law (Jurisprudence) and Law with Law Studies in Europe','M100 M190 M191 M192 M193 M194','法学 LLB']]);
 add('oxford','ESAT','foundation','foundation','physics',[
  ['工程科学预科及各工程方向','Engineering Science with Foundation Year','H10F H81F H80F H20F H62F H63F H30F','化学工程 生物医学工程 土木工程 电气工程 信息工程 机械工程']
 ]);
 add('oxford','TARA','foundation','foundation','',[['哲学、政治与经济预科','PPE with Foundation Year','L0VF']]);
 add('oxford','LNAT','foundation','foundation','',[['法律预科','Law with Foundation Year','','法学']]);
 add('cambridge','ESAT','required','camE','physics',[['工程','Engineering','H100','工程学 engineering science']]);
 add('cambridge','ESAT','required','camE','any',[
  ['自然科学','Natural Sciences','BCF0','NatSci 物理 化学 生物 Physics Chemistry Biology'],
  ['化学工程与生物技术','Chemical Engineering and Biotechnology','H810','化工 生物科技']
 ]);
 add('cambridge','ESAT','required','camVet','any',[['兽医学','Veterinary Medicine','D100','VetMB']],
  ['入读资格受 RCVS 认证结果影响，详见课程页。','Enrolment depends on RCVS accreditation. Check the course page.']);
 const camMath=[['数学（含数学与物理方向）','Mathematics, including Mathematics with Physics','G100','Maths 数学与物理']];
 const camCS=[['计算机科学','Computer Science','G400','计算机 CS Peterhouse Trinity 三一 彼得']];
 add('cambridge','TMUA','required','camT','',[...camMath,...camCS,['经济学','Economics','L100']]);
 add('cambridge','STEP','offer','camMath','',camMath,
  ['数学通常需参加 STEP 2 和 STEP 3，等级要求以学院录取通知为准。','Usually both STEP 2 and STEP 3. Grades depend on the college offer.']);
 add('cambridge','CSAT','college','camCS','',camCS,
  ['限 Peterhouse、Trinity，入围面试后另考，仍需参加 TMUA。','Peterhouse and Trinity at interview, in addition to the TMUA.']);
 add('cambridge','UCAT','required','cambridge','',[['医学','Medicine','A100','临床医学'],['医学（学士后）','Graduate Course in Medicine','A101']]);
 add('cambridge','LNAT','required','cambridge','',[['法律','Law','M100','法学']]);
 add('cambridge','COLLEGE','college','camA','',[
  ['建筑','Architecture'],['设计','Design'],['古典学','Classics'],['亚洲与中东研究（合修欧洲语言）','Asian and Middle Eastern Studies with a European language'],
  ['英语','English'],['地理','Geography'],['历史','History'],['历史与现代语言','History and Modern Languages'],
  ['历史与政治','History and Politics'],['人类、社会与政治科学','Human, Social and Political Sciences','','HSPS'],
  ['语言学','Linguistics'],['语言学与现代语言','Linguistics and Modern Languages'],
  ['现代与中世纪语言','Modern and Medieval Languages','','MML'],['音乐','Music'],['哲学','Philosophy'],['心理与行为科学','Psychological and Behavioural Sciences','','PBS']
 ],['入围面试后由学院安排。各专业涉及的学院不同。','For shortlisted applicants at participating colleges.']);
 const collegeRules={
  建筑:['所有学院，图形与空间能力 30 分钟','All colleges. Graphic and spatial ability, 30 minutes.'],
  设计:['所有学院，图形与空间能力 30 分钟','All colleges. Graphic and spatial ability, 30 minutes.'],
  古典学:['所有学院，语言能力面试 20 分钟。四年制 Pembroke 另考。','All colleges. 20-minute language interview. Extra test at Pembroke for the four-year route.'],
  '亚洲与中东研究（合修欧洲语言）':['所有学院，外语写作 40 分钟，英语写作 20 分钟','All colleges. 40 minutes in the foreign language and 20 in English.'],
  英语:['Gonville & Caius'],地理:['Hughes Hall'],历史:['Hughes Hall、St Edmund’s','Hughes Hall and St Edmund’s'],
  历史与政治:['Hughes Hall、St Edmund’s','Hughes Hall and St Edmund’s'],
  历史与现代语言:['所有学院考语言。Hughes Hall、St Edmund’s 另考历史。','Language assessment at all colleges. History at Hughes Hall and St Edmund’s as well.'],
  '人类、社会与政治科学':['Hughes Hall、King’s、Newnham','Hughes Hall, King’s and Newnham'],
  语言学:['Churchill, Clare, Downing, Emmanuel, Fitzwilliam, Girton, Gonville & Caius, Homerton, Hughes Hall, Jesus, King’s, Magdalene, Murray Edwards, Newnham, Pembroke, Peterhouse, Queens’, Robinson, Selwyn, Sidney Sussex, St Edmund’s, Trinity, Trinity Hall, Wolfson'],
  语言学与现代语言:['按学院和语言基础安排。Christ’s 免考，其他学院见名单。','Depends on college and prior study. No assessment at Christ’s. Check the college list.'],
  现代与中世纪语言:['所有学院，外语写作 40 分钟，英语写作 20 分钟','All colleges. 40 minutes in the foreign language and 20 in English.'],
  音乐:['Downing, Girton, Gonville & Caius, Jesus, Newnham, Queens’, Robinson, Selwyn, St Edmund’s, St John’s, Trinity, Trinity Hall'],
  哲学:['Jesus、Trinity','Jesus and Trinity'],心理与行为科学:['Selwyn、St Edmund’s','Selwyn and St Edmund’s']
 };
 for(const c of groups.find(g=>g.exam==='COLLEGE').courses){
  const [zh,en=zh]=collegeRules[c.zh];
  c.colleges=[zh,en];
 }
 add('imperial','ESAT','required','icE','physics',[
  ['物理','Physics','F300 F303 F309'],['物理与理论物理','Physics with Theoretical Physics','F325 F390'],
  ['航空工程','Aeronautical Engineering','H401','航空航天 Aero'],
  ['土木工程','Civil Engineering','H201 H202'],['机械工程','Mechanical Engineering','H301'],
  ['电气与电子工程','Electrical and Electronic Engineering','H600 H604 H6N2','电子电气工程 EEE'],
  ['电子与信息工程','Electronic and Information Engineering','HG65 GH56','EIE']
 ]);
 add('imperial','ESAT','required','icE','chemistry',[['化学工程','Chemical Engineering','H801','化工']]);
 add('imperial','ESAT','required','icE','maths',[['设计工程','Design Engineering','28G3','Dyson 戴森']]);
 add('imperial','ESAT','required','icE','bio',[
  ['生物化学','Biochemistry','C700 C703 C7R1 C7R2 C7R4','生化'],
  ['生物科学','Biological Sciences','C100 C103 C1R1 C1R2 C1R4','Biology 生命科学'],
  ['生物技术','Biotechnology','J700 J703 J7R1 J7R2 J7R4'],['微生物学','Microbiology','C500'],
  ['生态与环境生物学','Ecology and Environmental Biology','C180']
 ]);
 const icMath=[
  ['数学与纯数学','Mathematics and Pure Mathematics','G100 G103 G125 G104','Maths'],
  ['应用数学与数学物理','Mathematics with Applied Mathematics / Mathematical Physics','G1F3'],
  ['数学与计算','Mathematics with Mathematical Computation','G102'],
  ['数学与统计','Mathematics with Statistics','G1G3'],['数学与金融统计','Mathematics with Statistics for Finance','G1GH']
 ];
 add('imperial','TMUA','required','icT','',[
  ['计算机及各专业方向','Computing','G400 G401 G700 G402 G501 G610 G600 GG47','计算机科学 CS Computer Science 人工智能 机器学习 软件工程 AI'],
  ['数学与计算机科学','Mathematics and Computer Science','GG14 GG41','JMC CS'],
  ...icMath,
  ['经济、金融与数据科学','Economics, Finance and Data Science','L1N3','EFDS']
 ]);
 add('imperial','STEP','conditional','icMath','',icMath,
  ['数学系在 TMUA 成绩临界，或申请晚于 2026 年 12 月 21 日且未考 TMUA 时，可能把 STEP 列为录取条件。','The Maths department may require STEP for borderline TMUA scores or applications after 21 December 2026 without TMUA.']);
 add('imperial','UCAT','required','icMed','',[['医学','Medicine','A100','MBBS 临床医学']]);
 add('lse','TMUA','required','lseT','',[
  ['经济学','Economics','L101'],['计量经济与数理经济','Econometrics and Mathematical Economics','L140','EME 计量经济学']
 ]);
 add('lse','TMUA','recommended','lseT','',[
  ['精算科学','Actuarial Science','N321'],['数据科学','Data Science','N3UD'],
  ['经济与数据科学','Economics and Data Science','L1N3'],
  ['金融数学与统计','Financial Mathematics and Statistics','GN13'],
  ['数学、统计与商业','Mathematics, Statistics and Business','G0N0','MSB 商科'],
  ['数学与数据科学','Mathematics with Data Science','G140'],
  ['数学主修与经济','Mathematics with Economics','G1L1'],['数学与经济','Mathematics and Economics','GL11']
 ]);
 add('lse','LNAT','required','lseLaw','',[['法律','Law LLB','M100','法学 Bachelor of Laws']]);
 add('lse','UGAA','invited','ugaa','',[['部分非标准学历申请人','Selected applicants with non-standard qualifications','','本科入学评估']],
  ['仅按 LSE 邀请参加，不能自行报名。','Only LSE can invite you to take this assessment.']);
 add('ucl','ESAT','required','ucl','any',[
  ['电子与电气工程','Electronic and Electrical Engineering','H600 H601','EEE 电子电气工程 电气与电子工程']
 ]);
 add('ucl','TMUA','required','ucl','',[
  ['经济学','Economics','L100'],['经济学（含海外学习）','Economics with Study Abroad','L101']
 ]);
 add('ucl','TARA','required','ucl','',[
  ['计算机科学','Computer Science','G400 G402','CS'],['计算机科学与数学','Computer Science and Mathematics','G430','CS'],
  ['机器人与人工智能','Robotics and Artificial Intelligence','H700','AI'],
  ['机械工程','Mechanical Engineering','H300 H301']
 ]);
 add('ucl','UCAT','required','ucl','',[['医学','Medicine','A100','临床医学 MBBS']]);
 add('ucl','LNAT','required','ucl','',[['法律本科各方向','Undergraduate Laws programmes','M100','法学 LLB']]);
 const uclMath=[
  ['数学','Mathematics','G100 G107','Maths'],['数学与经济','Mathematics with Economics','G1L1 G1LC'],
  ['数学与管理','Mathematics with Management Studies','G1N2 G1NF'],
  ['数学与现代语言','Mathematics with Modern Languages','G1T9 G1TX'],
  ['数学与统计科学','Mathematics and Statistical Science','GG13 GGC3'],
  ['数学与数学物理','Mathematics with Mathematical Physics','G1F3 G1FH'],
  ['数学与物理','Mathematics and Physics','GF13 GF1H']
 ];
 add('ucl','STEP','alternative','uclMath','',uclMath,
  ['部分录取方案接受任一张 STEP 达到 2 级，或数学 AEA 达到 Distinction。','For the alternative offer, grade 2 in any STEP paper or a Distinction in AEA Mathematics.']);
 add('ucl','AEA','alternative','uclMath','',uclMath,['数学 AEA 达到 Distinction 可替代备选方案中的 STEP。','A Distinction can replace STEP for the alternative offer.']);
 add('ucl','TST','required','uclTst','',[
  ['欧洲社会与政治研究（含双学位）','European Social and Political Studies','','ESPS EISPS'],
  ['国际社会与政治研究','International Social and Political Studies','','ISPS EISPS']
 ],['院系线上测试，获豁免者除外。','Online departmental test, unless exempted.']);
 add('ucl','MPharm','required','uclPharm','',[['药学','Pharmacy MPharm','B230','药剂']],
  ['收到选拔邀请后先参加测试，通过后进入面试。','After an invitation to selection activities, take the test before progressing to interview.']);
 return {schools,sources,tests,legacy,modules,status,groups,entry:2027,checked:'2026-12-29'};
})();

// Use explicit course families so a search for Medicine never picks up Veterinary
// Medicine and a Physics applicant sees the Natural Sciences route at Cambridge.
const g5Majors=(()=>{
 const catalog=[
  ['数学与计算机','Mathematics and computing',[
   ['maths','数学','Mathematics','G100 G1F3 G102 G1G3 G1GH GG14 G430 GV15 GN13 G0N0 G140 G1L1 GL11 GG13 G1N2 G1T9 GF13'],
   ['cs','计算机科学','Computer Science','G400 GG14 G430 IV15'],
   ['jmc','数学与计算机','Maths and Computer Science','GG14 G430'],
   ['ai','人工智能与机器人','AI and robotics','G700 H700'],
   ['stats','统计与精算','Statistics and actuarial science','oxford:G100 G1G3 G1GH N321 GN13 G0N0 GG13'],
   ['data','数据科学','Data science','N3UD L1N3 G140']
  ]],
  ['经济、商科与法律','Economics, business and law',[
   ['economics','经济学','Economics','LN12 L0V0 LV11 L100 L101 L1N3 L140 G1L1 GL11'],
   ['finance','金融及金融数学','Finance and financial maths','GN13 G1GH imperial:L1N3'],
   ['business','商业与管理','Business and management','LN12 G0N0 G1N2'],
   ['ppe','哲学、政治与经济（PPE）','PPE','L0V0'],
   ['law','法律','Law','M100']
  ]],
  ['理科与医学','Science and medicine',[
   ['physics','物理','Physics','F303 VF53 F300 F325 BCF0 cambridge:G100 G1F3 GF13'],
   ['chemistry','化学','Chemistry','BCF0'],
   ['biology','生物科学','Biological sciences','C100 C180 C500 BCF0'],
   ['biochem','生物化学','Biochemistry','C700 BCF0'],
   ['biotech','生物技术','Biotechnology','J700 H810'],
   ['natural','自然科学','Natural Sciences','BCF0'],
   ['biomed','生物医学科学','Biomedical sciences','BC98'],
   ['medicine','临床医学','Medicine','A100'],
   ['graduate-medicine','医学（学士后）','Graduate-entry Medicine','A101'],
   ['veterinary','兽医学','Veterinary Medicine','D100'],
   ['pharmacy','药学','Pharmacy','B230'],
   ['psychology','心理学','Psychology','C830 CV85 CQ81 心理与行为科学']
  ]],
  ['工程与建筑','Engineering and architecture',[
   ['engineering','工程（所有方向）','All engineering','H100 H811 H800 H200 H620 H630 H300 H810 H401 H201 H301 H600 HG65 H801 28G3'],
   ['mechanical','机械工程','Mechanical Engineering','H300 H301 cambridge:H100'],
   ['electrical','电子与电气工程','Electrical and electronic engineering','H620 H600 HG65 cambridge:H100'],
   ['information','信息工程','Information Engineering','H630 HG65 cambridge:H100'],
   ['chemical','化学工程','Chemical Engineering','H800 H810 H801'],
   ['civil','土木工程','Civil Engineering','H200 H201 cambridge:H100'],
   ['aero','航空航天工程','Aeronautical Engineering','H401 cambridge:H100'],
   ['bioengineering','生物医学工程','Biomedical Engineering','H811 cambridge:H100'],
   ['design','设计与设计工程','Design and Design Engineering','28G3 设计'],
   ['architecture','建筑','Architecture','建筑']
  ]],
  ['人文与社会科学','Humanities and social sciences',[
   ['history','历史','History','LV11 LV21 历史 历史与现代语言 历史与政治'],
   ['politics','政治与国际研究','Politics and international studies','L0V0 LV21 历史与政治 人类、社会与政治科学 欧洲社会与政治研究（含双学位） 国际社会与政治研究'],
   ['human','人类与社会科学','Human and social sciences','BCL0 人类、社会与政治科学'],
   ['philosophy','哲学','Philosophy','VF53 IV15 GV15 L0V0 CV85 VQ51 哲学'],
   ['language','语言学与现代语言','Linguistics and modern languages','CQ81 VQ51 G1T9 语言学 语言学与现代语言 历史与现代语言 现代与中世纪语言 亚洲与中东研究（合修欧洲语言）'],
   ['classics','古典学','Classics','古典学'],
   ['english','英语','English','英语'],
   ['geography','地理','Geography','地理'],
   ['music','音乐','Music','音乐']
  ]]
 ];
 const lookup=new Map();
 for(const [,,rows] of catalog){
  for(const [key,zh,en,match] of rows)lookup.set(key,{key,zh,en,keys:match.split(' ')});
 }
 // Only explicit exemptions are labelled "No test". "Not listed" describes
 // a course page checked against the university list, not a guarantee.
 const notListed=['未列加试','Not listed'];
 const noTest=['无需笔试','No test'];
 const exceptions=[
  ['cs philosophy','ucl','哲学与计算机科学 BA','Philosophy and Computer Science BA','ucl'],
  ['economics law','cambridge','环境、法律与经济','Environment, Law, and Economics','cambridge'],
  ['business','ucl','管理科学','Management Science','ucl'],
  ['human data','ucl','社会科学与数据科学','Social Sciences with Data Science','ucl'],
  ['human','ucl','社会学、社会科学','Sociology, Social Sciences','ucl'],
  ['biology','oxford','生物','Biology','oxSummary'],
  ['chemistry','oxford','化学','Chemistry','oxSummary'],
  ['chemistry','imperial','化学','Chemistry','icChem'],
  ['bioengineering','imperial','生物医学工程 MEng','Biomedical Engineering MEng','icBiomedical',noTest,'BH9C'],
  ['bioengineering','imperial','分子生物工程 MEng','Molecular Bioengineering MEng','icMolecular',noTest,'H160'],
  ['finance','lse','金融 BSc','Finance BSc','lseFinance',notListed,'N300'],
  ['finance business','lse','会计与金融 BSc','Accounting and Finance BSc','lseAccounting',notListed,'NN34'],
  ['ppe','lse','哲学、政治与经济 BSc','Philosophy, Politics and Economics BSc','lsePPE',notListed,'L0V0'],
  ['psychology','lse','心理与行为科学 BSc','Psychological and Behavioural Science BSc','lsePsych',notListed,'C800'],
  ['physics','ucl','物理 BSc','Physics BSc','physics-bsc',notListed,'F300'],
  ['physics','ucl','物理 MSci','Physics MSci','physics-msci',notListed,'F303'],
  ['chemistry','ucl','化学 BSc','Chemistry BSc','chemistry-bsc',notListed,'F100'],
  ['biology','ucl','生物科学 BSc','Biological Sciences BSc','biological-sciences-bsc',notListed,'C900'],
  ['biochem','ucl','生物化学 BSc','Biochemistry BSc','biochemistry-bsc',notListed,'C700'],
  ['natural','ucl','自然科学 BSc','Natural Sciences BSc','natural-sciences-bsc',notListed,'CFG0'],
  ['biomed','ucl','生物医学科学 BSc','Biomedical Sciences BSc','biomedical-sciences-bsc',notListed,'B990'],
  ['psychology','ucl','心理学 BSc','Psychology BSc','psychology-bsc',notListed,'C800'],
  ['psychology','ucl','心理学 MSci','Psychology MSci','psychology-msci',notListed,'C810'],
  ['psychology language','ucl','心理学与语言科学 BSc','Psychology and Language Sciences BSc','psychology-and-language-sciences-bsc',notListed,'CB86'],
  ['psychology language','ucl','心理学与语言科学 MSci','Psychology and Language Sciences MSci','psychology-and-language-sciences-msci',notListed,'CB87'],
  ['chemical','ucl','化学工程 BEng','Chemical Engineering BEng','chemical-engineering-beng',notListed,'H800'],
  ['civil','ucl','土木工程 BEng','Civil Engineering BEng','civil-engineering-beng',notListed,'H200'],
  ['bioengineering','ucl','生物医学工程 BEng','Biomedical Engineering BEng','biomedical-engineering-beng',notListed,'HC60'],
  ['ppe','ucl','哲学、政治与经济 BSc','Philosophy, Politics and Economics BSc','philosophy-politics-and-economics-bsc',notListed,'4V86'],
  ['data','ucl','数据科学 BSc','Data Science BSc','data-science-bsc',notListed,'G303'],
  ['stats','ucl','统计学 BSc','Statistics BSc','statistics-bsc',notListed,'G300'],
  ['geography','ucl','地理 BSc','Geography BSc','geography-bsc',notListed,'F800'],
  ['history','ucl','历史 BA','History BA','history-ba',notListed],
  ['english','ucl','英语 BA','English BA','english-ba',notListed],
  ['biochem','oxford','生物化学','Biochemistry','oxSummary'],
  ['history','oxford','历史、古代与现代史','History, Ancient and Modern History','oxSummary'],
  ['english','oxford','英语语言与文学','English Language and Literature','oxSummary'],
  ['geography','oxford','地理','Geography','oxSummary'],
  ['classics','oxford','古典学','Classics','oxSummary'],
  ['language','oxford','现代语言、现代语言与语言学','Modern Languages, Modern Languages and Linguistics','oxSummary'],
  ['philosophy','oxford','哲学与神学、哲学与现代语言','Philosophy and Theology, Philosophy and Modern Languages','oxSummary'],
  ['music','oxford','演奏或演唱视频不超过 5 分钟，附乐谱。','Performance video up to 5 minutes with a score.','oxMusic',['表演视频','Video']],
  ['architecture','ucl','建筑作品集，最多 10 页、5 MB，按通知提交。','Architecture portfolio, up to 10 pages and 5 MB. Follow the invitation.','ucl',['作品集','Portfolio']]
 ];
 // The shorter lists are the core routes. Joint degrees that happen to
 // include the subject can have a different requirement (e.g. UCL Maths).
 const core={
  maths:'G100 G1F3 G102 G1G3 G1GH G0N0 G140 lse:G1L1 GL11',
  cs:'G400',economics:'LN12 L100 L101 L140 imperial:L1N3',
  physics:'F303 F300 F325 BCF0 cambridge:G100',law:'M100'
 };
 function fits(major,uni,c,related){
  if(!major)return true;
  const keys=(!related&&core[major])?core[major].split(' '):lookup.get(major)?.keys||[];
  const codes=c.code?c.code.split(' '):[c.zh];
  return codes.some(code=>keys.includes(code)||keys.includes(uni+':'+code));
 }
 function matches(major,related=false){
  if(!major)return g5Data.groups;
  return g5Data.groups.filter(g=>g.type!=='foundation').map(g=>({
   ...g,courses:g.courses.filter(c=>fits(major,g.uni,c,related))
  })).filter(g=>g.courses.length);
 }
 function exclusions(major,uni,related=false){
  if(['cs','economics','law'].includes(major)&&!related)return [];
  return exceptions.filter(([keys,id])=>id===uni&&keys.split(' ').includes(major));
 }
 // Prefer the most widely required test when opening Practice from a major.
 function testsFor(major,related=false,uni=''){
  if(!major)return [];
  const rank=new Map();
  for(const g of matches(major,related)){
   if(uni&&uni!==g.uni)continue;
   rank.set(g.exam,(rank.get(g.exam)||0)+(g.type==='required'?10:1));
  }
  return [...rank.keys()].sort((a,b)=>rank.get(b)-rank.get(a));
 }
 return {catalog,lookup,matches,exclusions,exceptions,core,testsFor,noTest,notListed};
})();
