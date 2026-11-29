"""Render the FitForge report diagrams as large, page-ready PNGs.

The layouts use classic UML/DFD notation and explicit connector routes so the
relationships remain readable when printed in the UCS503P report.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import shutil
import math
import html

OUT = Path(__file__).parent
APP_DIAGRAMS = OUT.parents[2] / "code" / "frontend" / "public" / "diagrams"
REG = r"C:\Windows\Fonts\times.ttf"
BOLD = r"C:\Windows\Fonts\timesbd.ttf"
INK = (0, 0, 0)
ACCENT = INK
PALE = (255, 255, 255)
MID = INK
TITLES = {
    "use_case_diagram": "Use Case Diagram",
    "activity_swimlane_diagram": "Activity and Swimlane Diagram",
    "dfd_level_0": "Data Flow Diagram Level 0",
    "dfd_level_1": "Data Flow Diagram Level 1",
    "dfd_level_2": "Data Flow Diagram Level 2",
    "class_diagram": "Class Diagram",
    "sequence_diagram_case_1": "Sequence Diagram Case 1 Assessment",
    "sequence_diagram_case_2": "Sequence Diagram Case 2 Coach Override",
    "collaboration_diagram_case_1": "Collaboration Diagram Case 1 Assessment",
    "collaboration_diagram_case_2": "Collaboration Diagram Case 2 Coach Override",
    "state_chart_case_1": "State Chart Case 1 Assessment Record",
    "state_chart_case_2": "State Chart Case 2 Athlete Profile",
    "component_diagram": "Component Diagram",
    "deployment_diagram": "Deployment Diagram",
}


def write_html_previews():
    APP_DIAGRAMS.mkdir(parents=True, exist_ok=True)
    images=sorted(OUT.glob("*.png"))
    def page(title, entries):
        blocks=[]
        for f in entries:
            name=f.stem
            label=html.escape(TITLES.get(name,name.replace("_"," ").title()))
            blocks.append(f'<figure><h2>{label}</h2><img src="{html.escape(f.name)}" alt="{label}"></figure>')
        return """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FitForge UML and DFD Diagrams</title><style>
body{margin:0;background:#fff;color:#142030;font-family:"Times New Roman",serif}main{max-width:1180px;margin:28px auto;padding:0 24px}h1{font-size:30px;text-align:center;margin:20px 0 34px}figure{margin:0 0 36px;padding:18px 8px;break-inside:avoid;border-bottom:1px solid #9aa9b8}h2{font-size:23px;text-align:center;font-weight:700;margin:0 0 14px}img{display:block;width:100%;height:auto;margin:0 auto}@media print{main{max-width:none;margin:0;padding:0}figure{page-break-inside:avoid;margin-bottom:20px}img{max-width:100%}}</style></head><body><main><h1>FitForge Diagram Set</h1>"""+"".join(blocks)+"</main></body></html>"
    for f in images:
        (OUT/(f.stem+".html")).write_text(page(TITLES.get(f.stem,f.stem),[f]),encoding="utf-8")
        shutil.copyfile(f,APP_DIAGRAMS/f.name)
        (APP_DIAGRAMS/(f.stem+".html")).write_text(page(TITLES.get(f.stem,f.stem),[f]),encoding="utf-8")
    gallery=page("FitForge Diagram Set",images)
    for name in ("all_diagrams.html","diagrams_visual_gallery.html"):
        (OUT/name).write_text(gallery,encoding="utf-8")
        (APP_DIAGRAMS/name).write_text(gallery,encoding="utf-8")


class Page:
    def __init__(self, name, w=2200, h=1400):
        self.name, self.w, self.h = name, w, h
        self.im = Image.new("RGB", (w, h), "white")
        self.d = ImageDraw.Draw(self.im)
        self.f = ImageFont.truetype(REG, 42)
        self.fb = ImageFont.truetype(BOLD, 46)
        self.fl = ImageFont.truetype(REG, 34)
        self.fm = ImageFont.truetype(REG, 38)

    def text(self, xy, value, font=None, fill=INK, anchor=None):
        self.d.text(xy, value, font=font or self.fm, fill=fill, anchor=anchor)

    def centered(self, rect, lines, font=None, fill=INK, leading=1.23):
        x1,y1,x2,y2=rect; font=font or self.f
        lines=lines if isinstance(lines,(tuple,list)) else str(lines).split("\n")
        heights=[self.d.textbbox((0,0),s,font=font)[3] for s in lines]
        total=sum(heights)+int((len(lines)-1)*font.size*(leading-1))
        y=y1+(y2-y1-total)/2
        for s,th in zip(lines,heights):
            self.d.text(((x1+x2)/2,y),s,font=font,fill=fill,anchor="mt")
            y+=th+int(font.size*(leading-1))

    def line(self, pts, width=4, fill=INK):
        self.d.line(pts, fill=fill, width=width, joint="curve")

    def arrow(self, pts, width=4, fill=INK, head=18):
        self.line(pts,width,fill)
        x2,y2=pts[-1]; x1,y1=pts[-2]
        a=math.atan2(y2-y1,x2-x1)
        p1=(x2-head*math.cos(a-0.48),y2-head*math.sin(a-0.48))
        p2=(x2-head*math.cos(a+0.48),y2-head*math.sin(a+0.48))
        self.d.polygon([(x2,y2),p1,p2],fill=fill)

    def label(self, xy, value, font=None, fill=INK, bg="white", anchor="mm", pad=7):
        font=font or self.fl
        bb=self.d.multiline_textbbox((0,0),value,font=font,spacing=3,align="center")
        x,y=xy; ww=bb[2]-bb[0]; hh=bb[3]-bb[1]
        self.d.rounded_rectangle((x-ww/2-pad,y-hh/2-pad,x+ww/2+pad,y+hh/2+pad),radius=4,fill=bg)
        self.d.multiline_text((x,y),value,font=font,fill=fill,anchor=anchor,spacing=3,align="center")

    def box(self, rect, lines, font=None, fill="white", width=4, radius=0, border=INK):
        if radius: self.d.rounded_rectangle(rect,radius=radius,fill=fill,outline=border,width=width)
        else: self.d.rectangle(rect,fill=fill,outline=border,width=width)
        self.centered(rect,lines,font)

    def ellipse(self, rect, lines, font=None, fill="white", width=4, border=INK):
        self.d.ellipse(rect,fill=fill,outline=border,width=width)
        self.centered(rect,lines,font)

    def diamond(self, rect, lines, font=None, fill="white", width=4):
        x1,y1,x2,y2=rect; pts=[((x1+x2)//2,y1),(x2,(y1+y2)//2),((x1+x2)//2,y2),(x1,(y1+y2)//2)]
        self.d.polygon(pts,fill=fill,outline=INK)
        self.line(pts+[pts[0]],width)
        self.centered((x1+30,y1+25,x2-30,y2-25),lines,font or self.fl)

    def actor(self, x, y, name, font=None):
        r=24; self.d.ellipse((x-r,y-r,x+r,y+r),outline=INK,width=4)
        self.line([(x,y+r),(x,y+105)],4)
        self.line([(x-50,y+54),(x+50,y+54)],4)
        self.line([(x,y+105),(x-45,y+165)],4)
        self.line([(x,y+105),(x+45,y+165)],4)
        self.text((x,y+195),name,font or self.fl,anchor="mt")

    def start(self, x,y): self.d.ellipse((x-14,y-14,x+14,y+14),fill=INK)
    def end(self,x,y):
        self.d.ellipse((x-20,y-20,x+20,y+20),outline=INK,width=4)
        self.d.ellipse((x-11,y-11,x+11,y+11),fill=INK)

    def save(self):
        self.im.save(OUT/(self.name+".png"),optimize=True)


def make_use_case():
    p=Page("use_case_diagram",2200,1450)
    p.d.rectangle((380,80,1820,1370),fill="white",outline=INK,width=5)
    p.text((1100,115),"FitForge Platform",p.fb,INK,anchor="mt")
    cases=[(900,280,"Record fitness\nassessment"),(900,530,"Review diagnosis"),(900,780,"Approve or override\nrecommendation"),(900,1030,"Prescribe training\nplan"),(1450,300,"Generate sport\nrecommendation"),(1450,820,"View dossier and\nwhat-if results"),(1450,1200,"Manage roster and\nexport summary")]
    for x,y,t in cases:p.ellipse((x-220,y-78,x+220,y+78),t,p.fm)
    p.actor(145,570,"Coach / PE Teacher")
    p.actor(145,1195,"School Admin")
    p.actor(2050,180,"ML Engine")
    p.actor(2050,670,"Student Athlete")
    p.actor(2050,1110,"Parent / Guardian")
    # Plain UML associations run directly from each actor to its use case.
    for yy in [280,530,780,1030]:p.line([(220,650),(680,yy)],3)
    p.line([(220,1275),(1230,1200)],3)
    p.line([(1980,260),(1670,300)],3)
    p.line([(1980,750),(1670,820)],3)
    p.line([(1980,1190),(1670,820)],3)
    p.save()


def make_activity():
    p=Page("activity_swimlane_diagram",1900,1880)
    x0=50; top=70; bottom=1810; widths=[600,600,600]
    labels=["COACH", "FITFORGE PORTAL", "ASSESSMENT + ML"]
    xs=[x0]
    for w in widths:xs.append(xs[-1]+w)
    p.d.rectangle((x0,top,xs[-1],bottom),fill="white",outline=INK,width=4)
    for i,name in enumerate(labels):
        p.d.rectangle((xs[i],top,xs[i+1],top+90),fill=PALE,outline=INK,width=3)
        p.centered((xs[i],top,xs[i+1],top+90),name,p.fb)
        if i: p.line([(xs[i],top),(xs[i],bottom)],3)
    # A single top-to-bottom flow uses the swimlanes as in the course example.
    p.start(350,190)
    p.box((170,250,530,350),"Select athlete",p.fm)
    p.box((150,440,550,555),"Enter test\nmeasurements",p.fm)
    p.arrow([(350,204),(350,250)]);p.arrow([(350,350),(350,440)])
    p.arrow([(550,498),(690,498)])
    p.box((690,440,1210,555),"Check required measurements",p.fm)
    p.diamond((800,640,1100,820),"All values\nvalid?",p.fm)
    p.arrow([(950,555),(950,640)])
    p.label((735,730),"No",p.fl)
    p.arrow([(800,730),(650,730),(650,900),(500,900)])
    p.box((130,850,500,950),"Correct measurements",p.fm)
    p.arrow([(130,900),(90,900),(90,498),(150,498)])
    p.label((1160,730),"Yes",p.fl)
    p.arrow([(1100,730),(1320,730),(1320,870),(1400,870)])
    p.box((1400,810,1780,930),"Normalize metrics and\ncalculate sport gaps",p.fm)
    p.arrow([(1400,870),(1300,870),(1300,1090),(1210,1090)])
    p.box((690,1030,1210,1150),"Show diagnosis to coach",p.fm)
    p.arrow([(950,820),(950,1030)])
    p.arrow([(690,1090),(550,1090),(550,1220)])
    p.box((150,1220,550,1330),"Review diagnosis",p.fm)
    p.diamond((220,1400,480,1560),"Accept?",p.fm)
    p.arrow([(350,1330),(350,1400)])
    p.box((80,1640,300,1740),"Approve",p.fm)
    p.box((400,1640,650,1740),"Set override",p.fm)
    p.arrow([(220,1480),(180,1480),(180,1640)]);p.label((180,1560),"Yes",p.fl)
    p.arrow([(480,1480),(525,1480),(525,1640)]);p.label((555,1560),"No",p.fl)
    p.box((760,1620,1240,1740),"Save and publish dossier",p.fm)
    p.arrow([(190,1740),(190,1780),(740,1780),(740,1680)])
    p.arrow([(650,1690),(760,1690)])
    p.arrow([(1240,1690),(1370,1690)]);p.end(1390,1690)
    p.save()


def make_dfd0():
    p=Page("dfd_level_0",2100,1120)
    p.box((110,390,430,560),"Coach",p.fb,fill=PALE)
    p.box((1670,180,1990,350),"Student /\nParent",p.fb,fill=PALE)
    p.box((1670,730,1990,900),"School\nAdministrator",p.fb,fill=PALE)
    p.ellipse((770,305,1330,665),"0\nFITFORGE\nATHLETE ASSESSMENT\nAND GUIDANCE",p.fb,fill="white")
    p.arrow([(430,425),(770,425)]);p.label((600,390),"test results\ncoach override",p.fl)
    p.arrow([(770,535),(430,535)]);p.label((600,570),"diagnosis and\nremedial plan",p.fl)
    p.arrow([(1330,400),(1670,280)]);p.label((1510,300),"athlete dossier",p.fl)
    p.arrow([(1670,310),(1330,500)]);p.label((1510,440),"profile request",p.fl)
    p.arrow([(1330,570),(1670,790)]);p.label((1510,650),"roster and cohort data",p.fl)
    p.arrow([(1670,830),(1330,610)]);p.label((1510,760),"summary request",p.fl)
    p.save()


def make_dfd1():
    p=Page("dfd_level_1",2400,1500)
    p.box((45,560,340,730),"Coach",p.fb,fill=PALE)
    # Four numbered processes form the main data path.
    proc=[(390,"1.0\nRecord assessment"),(910,"2.0\nCalculate diagnosis"),(1430,"3.0\nReview and prescribe"),(1950,"4.0\nBuild athlete dossier")]
    for x,t in proc:
        # Place the process name above a clear connector channel.
        p.d.ellipse((x,560,x+400,840),fill="white",outline=INK,width=4)
        p.centered((x+18,590,x+382,700),t,p.fm)
    p.box((2050,1120,2350,1280),"Athlete / Parent",p.fb,fill=PALE)
    p.box((45,1120,340,1280),"School admin",p.fb,fill=PALE)
    def store(x,y,w,label):
        p.line([(x,y),(x+w,y)],4);p.line([(x,y+105),(x+w,y+105)],4);p.line([(x+28,y),(x+28,y+105)],4)
        p.centered((x+50,y+4,x+w-8,y+101),label,p.fm)
    store(430,150,370,"D1 Student records")
    store(930,150,370,"D2 Assessment history")
    store(1430,150,370,"D3 Benchmarks")
    store(1930,150,420,"D4 Recommendations\n+ audit log")
    # Flow labels sit above the connectors and outside all process symbols.
    p.arrow([(340,690),(390,770)]);p.label((365,500),"test results",p.fl)
    p.arrow([(790,770),(910,770)]);p.label((850,500),"validated metrics",p.fl)
    p.arrow([(1310,770),(1430,770)]);p.label((1370,500),"scores + gaps",p.fl)
    p.arrow([(1830,770),(1950,770)]);p.label((1890,500),"approved plan",p.fl)
    # Stores are placed above the process they serve to avoid crossed flows.
    p.arrow([(610,560),(610,255)]);p.label((710,465),"student ID",p.fl)
    p.arrow([(1110,560),(1110,255)]);p.label((1015,465),"save assessment",p.fl)
    p.arrow([(1500,255),(1500,430),(1110,430),(1110,560)]);p.label((1320,350),"age / gender norms",p.fl)
    p.arrow([(1615,560),(1615,255)]);p.label((1715,465),"save decision",p.fl)
    p.arrow([(2115,820),(2115,1120)]);p.label((2215,960),"dossier",p.fl)
    p.arrow([(340,1200),(380,1200),(380,820),(430,820)]);p.label((420,1030),"roster update",p.fl)
    p.arrow([(2200,1120),(2200,1030),(2390,1030),(2390,700),(2350,700)]);p.label((2260,985),"summary request",p.fl)
    p.save()


def make_dfd2():
    p=Page("dfd_level_2",2400,1150)
    p.box((70,130,470,300),"Test measurements",p.fm,fill=PALE)
    p.box((70,760,470,930),"Khelo India\nbenchmarks",p.fm,fill=PALE)
    p.ellipse((620,420,1060,700),"3.1\nStandardize\nmetrics",p.fb)
    p.ellipse((1160,420,1600,700),"3.2\nScore candidate\nsports",p.fb)
    p.ellipse((1700,420,2140,700),"3.3\nFind primary\ndeficit",p.fb)
    p.box((1930,850,2350,1020),"Diagnosis for\ncoach review",p.fm,fill=PALE)
    p.arrow([(470,215),(620,500)]);p.label((530,330),"athlete values",p.fl)
    p.arrow([(470,845),(620,620)]);p.label((535,735),"age / gender norms",p.fl)
    p.arrow([(1060,560),(1160,560)]);p.label((1110,510),"normalized vector",p.fl)
    p.arrow([(1600,560),(1700,560)]);p.label((1650,510),"sport scores",p.fl)
    p.arrow([(1920,700),(2050,850)]);p.label((2050,760),"gap % + qualification",p.fl)
    p.save()


def make_class():
    p=Page("class_diagram",2000,2150)
    # UML class compartments: class name / fields / operations
    def cls(rect,name,attrs,ops):
        x1,y1,x2,y2=rect; h1=85; pitch=45; h2=pitch*len(attrs)
        p.d.rectangle(rect,fill="white",outline=INK,width=4)
        p.line([(x1,y1+h1),(x2,y1+h1)],3);p.line([(x1,y1+h1+h2),(x2,y1+h1+h2)],3)
        p.centered((x1,y1,x2,y1+h1),name,p.fb)
        class_font=ImageFont.truetype(REG,34)
        for i,s in enumerate(attrs):p.text((x1+22,y1+h1+5+i*pitch),s,class_font)
        for i,s in enumerate(ops):p.text((x1+22,y1+h1+h2+5+i*pitch),s,class_font)
    cls((650,70,1350,410),"User",["userId: String","username: String","role: Role"],["login(): Boolean","logout(): void"])
    cls((60,560,700,970),"Coach",["licenseId: String","department: String"],["reviewAssessment()","overrideRecommendation()","prescribePlan()"])
    cls((1300,560,1940,970),"Student",["studentId: String","rollNumber: String","fullName: String","dateOfBirth: Date"],["getAge(): Integer","getLatestDossier()"])
    cls((40,1450,800,2070),"PhysicalAssessment",["assessmentId: String","assessmentDate: Date","height, weight: Float","sprint, run, shuttle: Float","pushups: Integer","status: Status"],["calculateBMI(): Float","validateMetrics(): Boolean"])
    cls((850,1450,1470,1990),"Recommendation",["recommendationId: String","sport: String","confidence: Float","primaryGap: String","coachOverride: Boolean"],["calculateGap(): Float","publishDossier(): void"])
    cls((1510,1450,1990,1990),"AuditLog",["actorUserId: String","actionType: String","targetId: String","timestamp: Date"],["persist(): Boolean"])
    # Generalization uses open triangle heads, as in UML class diagrams.
    for pts,tip in [([(380,560),(380,500),(820,500),(930,410)],(930,410)), ([(1620,560),(1620,500),(1180,500),(1070,410)],(1070,410))]:
        p.line(pts,4)
        x,y=tip
        p.d.polygon([(x,y),(x-25,y+42),(x+25,y+42)],fill="white",outline=INK)
        p.line([(x,y),(x-25,y+42)],3);p.line([(x,y),(x+25,y+42)],3);p.line([(x-25,y+42),(x+25,y+42)],3)
    # Association routes use separate corridors so their labels stay clear.
    p.line([(380,970),(380,1450)],4)
    p.label((410,1190),"creates",p.fl)
    p.line([(1500,970),(1500,1140),(700,1140),(700,1450)],4)
    p.label((1120,1100),"1 student — 0..* assessments",p.fl)
    p.arrow([(800,1740),(850,1740)],4,head=22);p.label((825,1695),"1 : 1",p.fl)
    p.save()


def make_sequence(name,case2=False):
    p=Page(name,2500,1550)
    if not case2:
        names=["Coach","Assessment UI","Auth / API","Assessment\nservice","SQLite DB","ML engine"]
        msgs=[(0,1,"1  Enter test results"),(1,2,"2  POST assessment"),(2,3,"3  Validate role"),(3,4,"4  Read benchmarks"),(4,3,"5  Return norms"),(3,5,"6  Send feature vector"),(5,3,"7  Return sports + gaps"),(3,4,"8  Save assessment + diagnosis"),(4,3,"9  Commit"),(3,2,"10  Return result"),(2,1,"11  HTTP 201 + diagnosis"),(1,0,"12  Show athlete dossier")]
    else:
        names=["Coach","Coach dashboard","Override API","Recommendation\nservice","SQLite DB","Audit + notify"]
        msgs=[(0,1,"1  Select override"),(1,2,"2  PUT override request"),(2,3,"3  Check role + reason"),(3,4,"4  Begin transaction"),(3,4,"5  Save sport + plan"),(3,5,"6  Write audit event"),(5,4,"7  Insert audit row"),(4,3,"8  Commit transaction"),(3,5,"9  Notify dossier"),(3,2,"10  Return success"),(2,1,"11  HTTP 200"),(1,0,"12  Show verified result")]
    xs=[190+i*420 for i in range(len(names))]
    for x,n in zip(xs,names):
        p.box((x-145,90,x+145,195),n,p.fm,fill=PALE)
        p.line([(x,195),(x,1410)],3,MID)
        p.d.polygon([(x-14,195),(x+14,195),(x,215)],fill=INK)
    y=270
    for i,(a,b,t) in enumerate(msgs):
        yy=y+i*92
        if a==b:
            x=xs[a];p.arrow([(x,yy),(x+85,yy),(x+85,yy+42),(x+4,yy+42)],3,head=14)
            p.label((x+40,yy-18),t,p.fl)
        else:
            direction=1 if b>a else -1
            p.arrow([(xs[a],yy),(xs[b],yy)],3,head=17)
            p.label(((xs[a]+xs[b])/2,yy-24),t,p.fl)
    p.save()


def make_collab(name,case2=False):
    p=Page(name,2500,1400)
    if not case2:
        nodes=[(80,140,480,300,"Coach"),(700,140,1120,300,"Assessment UI"),(1360,140,1780,300,"API Gateway"),
               (1450,820,1900,1000,"Assessment service"),(1980,820,2400,1000,"SQLite DB"),
               (760,820,1180,1000,"ML Bridge"),(80,820,500,1000,"Python model")]
        links=[
          ([(480,220),(700,220)],(590,115),"1  submit metrics"),
          ([(1120,220),(1360,220)],(1240,115),"2  POST assessment"),
          ([(1570,300),(1570,820)],(1730,560),"3  validate + load norms"),
          ([(1900,910),(1980,910)],(1940,780),"4  save diagnosis"),
          ([(1450,910),(1180,910)],(1315,780),"5  send feature vector"),
          ([(760,910),(500,910)],(630,780),"6  score sports"),
          ([(500,980),(650,1080),(970,1080),(970,1000)],(720,1130),"7  return scores + gaps"),
          ([(1180,980),(1300,1190),(1675,1190),(1675,1000)],(1450,1240),"8  return diagnosis"),
          ([(1900,870),(1950,700),(1950,360),(1570,360),(1570,300)],(2070,540),"9  show diagnosis")]
    else:
        nodes=[(80,140,480,300,"Coach"),(700,140,1120,300,"Coach dashboard"),(1360,140,1780,300,"Override API"),
               (930,820,1390,1000,"Recommendation service"),(80,820,500,1000,"Plan builder"),
               (1640,820,2050,1000,"Audit logger"),(2100,820,2420,1000,"SQLite DB")]
        links=[
          ([(480,220),(700,220)],(590,115),"1  choose override"),
          ([(1120,220),(1360,220)],(1240,115),"2  PUT recommendation"),
          ([(1570,300),(1570,560),(1160,560),(1160,820)],(1430,510),"3  validate role + reason"),
          ([(930,910),(500,910)],(715,780),"4  create remedial plan"),
          ([(1390,910),(1640,910)],(1515,780),"5  record coach decision"),
          ([(2050,910),(2100,910)],(2075,780),"6  write audit row"),
          ([(1160,1000),(1160,1200),(1570,1200),(1570,1000)],(1365,1240),"7  commit transaction"),
          ([(930,860),(820,760),(820,400),(1570,400),(1570,300)],(1130,450),"8  return success")]
    for x1,y1,x2,y2,label in nodes:p.box((x1,y1,x2,y2),label,p.fb,fill=PALE)
    # Message number and label are placed beside, not on top of, each link.
    for pts,pos,label in links:
        p.arrow(pts,3,head=17)
        p.label(pos,label,p.fl)
    p.save()


def make_state1():
    p=Page("state_chart_case_1",1500,2050)
    # Assessment record lifecycle, top-to-bottom with explicit exception exits.
    p.start(750,80)
    states=[("Draft",220), ("Validated",470), ("Processing",720), ("Pending review",970)]
    for text,y in states:p.box((420,y,1080,y+125),text,p.fb,radius=44)
    p.arrow([(750,94),(750,220)]);p.label((900,150),"submit",p.fl)
    p.arrow([(750,345),(750,470)]);p.label((900,410),"valid",p.fl)
    p.arrow([(750,595),(750,720)]);p.label((900,660),"accepted input",p.fl)
    p.arrow([(750,845),(750,970)]);p.label((900,910),"diagnosis ready",p.fl)
    p.diamond((570,1190,930,1400),"Coach\napproves?",p.fm)
    p.arrow([(750,1095),(750,1190)])
    p.box((80,1510,640,1640),"Approved",p.fb,radius=44)
    p.box((860,1510,1420,1640),"Overridden",p.fb,radius=44)
    p.arrow([(650,1295),(360,1295),(360,1510)]);p.label((450,1260),"Yes",p.fl)
    p.arrow([(930,1295),(1140,1295),(1140,1510)]);p.label((1040,1260),"No: coach edits",p.fl)
    p.box((420,1780,1080,1905),"Published",p.fb,radius=44)
    p.arrow([(360,1640),(360,1720),(750,1720),(750,1780)])
    p.arrow([(1140,1640),(1140,1720),(750,1720),(750,1780)])
    p.end(750,1980);p.arrow([(750,1905),(750,1960)])
    p.box((50,490,330,600),"Validation\nfailed",p.fm,radius=24)
    p.arrow([(420,525),(330,545)]);p.label((365,480),"invalid",p.fl)
    p.arrow([(190,490),(190,390),(420,390),(420,282)])
    p.save()


def make_state2():
    p=Page("state_chart_case_2",1600,2050)
    p.start(800,70)
    labels=[("Enrolled",160),("Registered",390),("Assessment complete",620),("Diagnosis ready",850)]
    for t,y in labels:p.box((430,y,1170,y+120),t,p.fb,radius=42)
    for i in range(len(labels)-1):p.arrow([(800,labels[i][1]+120),(800,labels[i+1][1])])
    p.arrow([(800,84),(800,160)])
    p.diamond((600,1080,1000,1300),"Deficits\nremain?",p.fm)
    p.arrow([(800,970),(800,1080)])
    p.box((40,1450,600,1570),"Active conditioning",p.fb,radius=42)
    p.box((1000,1450,1560,1570),"Recommended\nspecialization",p.fb,radius=42)
    p.arrow([(600,1190),(320,1190),(320,1450)]);p.label((420,1155),"Yes",p.fl)
    p.arrow([(1000,1190),(1280,1190),(1280,1450)]);p.label((1170,1155),"No",p.fl)
    p.box((40,1740,600,1860),"Reassessment",p.fb,radius=42)
    p.arrow([(320,1570),(320,1740)])
    p.arrow([(600,1800),(690,1800),(690,910),(800,910)]);p.label((690,1410),"new test results",p.fl)
    p.box((1000,1740,1560,1860),"Selected / advanced",p.fb,radius=42)
    p.arrow([(1280,1570),(1280,1740)])
    p.end(1280,1980);p.arrow([(1280,1860),(1280,1960)])
    p.save()


def make_component():
    p=Page("component_diagram",2300,1350)
    groups=[(80,110,2210,350,"PRESENTATION LAYER"),(80,465,2210,750,"APPLICATION LAYER"),(80,870,2210,1190,"DATA + ML LAYER")]
    for x1,y1,x2,y2,t in groups:
        p.d.rounded_rectangle((x1,y1,x2,y2),radius=18,outline=ACCENT,width=4)
        p.text((x1+30,y1+20),t,p.fb,ACCENT)
    p.box((170,205,700,325),"React web application",p.fm,fill=PALE)
    p.box((170,565,700,685),"REST API + auth",p.fm,fill=PALE)
    p.box((880,565,1410,685),"Assessment + diagnosis",p.fm,fill=PALE)
    p.box((1590,565,2120,685),"Plan + audit services",p.fm,fill=PALE)
    p.box((170,980,700,1100),"SQLite repository",p.fm,fill=PALE)
    p.box((880,980,1410,1100),"Python ML bridge",p.fm,fill=PALE)
    p.box((1590,980,2120,1100),"Random Forest model",p.fm,fill=PALE)
    p.arrow([(435,325),(435,565)]);p.label((560,445),"HTTPS / JSON",p.fl)
    p.arrow([(700,625),(880,625)]);p.label((790,580),"validated request",p.fl)
    p.arrow([(1410,625),(1590,625)]);p.label((1500,580),"coach decision",p.fl)
    p.arrow([(1145,685),(1145,980)]);p.label((1270,835),"IPC / JSON",p.fl)
    p.arrow([(1410,1040),(1590,1040)]);p.label((1500,995),"inference",p.fl)
    p.arrow([(880,700),(780,820),(435,820),(435,980)]);p.label((600,795),"SQL reads / writes",p.fl)
    p.arrow([(1855,685),(1855,800),(650,800),(650,980)]);p.label((1280,775),"save plan + audit",p.fl)
    p.save()


def make_deployment():
    p=Page("deployment_diagram",2200,1450)
    # UML deployment nodes with explicit execution environments
    def node(rect,title,body):
        x1,y1,x2,y2=rect
        p.d.rectangle(rect,fill="white",outline=INK,width=4)
        p.d.polygon([(x2-50,y1),(x2,y1-50),(x2,y2-50),(x2-50,y2)],fill="white",outline=INK)
        p.line([(x2-50,y1),(x2-50,y2)],3);p.line([(x2-50,y1),(x2,y1-50)],3);p.line([(x2,y1-50),(x2,y2-50)],3)
        p.text(((x1+x2-50)//2,y1+35),title,p.fb,anchor="mt")
        p.centered((x1+30,y1+110,x2-80,y2-25),body,p.fm)
    node((90,430,590,960),"Client device","<<device>>\nBrowser\n\nReact web app")
    node((800,350,1370,1020),"Application server","<<node>>\nDocker container\n\nExpress REST API\n\nAuthentication\nAssessment service")
    node((1630,140,2110,590),"ML runtime","<<executionEnvironment>>\nPython process\n\nscikit-learn\nRandom Forest")
    node((1630,820,2110,1270),"Database host","<<node>>\nSQLite file\n\nusers\nassessments\nrecommendations\naudit log")
    p.arrow([(590,650),(800,650)]);p.label((695,600),"HTTPS\nREST / JSON",p.fl)
    p.arrow([(1370,480),(1490,480),(1490,360),(1630,360)]);p.label((1495,290),"IPC\nJSON payload",p.fl)
    p.arrow([(1630,440),(1500,440),(1500,735),(1370,735)]);p.label((1495,675),"diagnosis",p.fl)
    p.arrow([(1370,850),(1480,850),(1480,930),(1630,930)])
    p.label((1510,890),"SQL transaction",p.fl)
    p.arrow([(1630,1110),(1510,1110),(1510,1010),(1370,1010)])
    p.label((1500,1065),"query / result",p.fl)
    p.save()


def main():
    make_use_case(); make_activity(); make_dfd0(); make_dfd1(); make_dfd2(); make_class()
    make_sequence("sequence_diagram_case_1"); make_sequence("sequence_diagram_case_2",True)
    make_collab("collaboration_diagram_case_1"); make_collab("collaboration_diagram_case_2",True)
    make_state1(); make_state2(); make_component(); make_deployment()
    write_html_previews()


if __name__ == "__main__": main()
