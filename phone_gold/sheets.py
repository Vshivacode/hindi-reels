from type_hi import *
pages=['पुराना फ़ोन, सोने की दुकान','फ़ोन में सोना कहाँ है?','तो कितने पैसे मिलेंगे?']
notes=[
('TRACK IN','पिंटू अपना पुराना फ़ोन बेचने','सीधा सुनार की दुकान पहुँच गया!'),
('TILT DOWN','इस टूटे फ़ोन के कितने पैसे मिलेंगे?','वो आखिर में देखते हैं।'),
('PUSH IN','लेकिन सुनार इस फ़ोन का','करेगा क्या?'),
('ORBIT  /  EXPLODED VIEW','ज़रा इसके अंदर झाँको।','ये रहा सर्किट बोर्ड।'),
('MACRO DOLLY','कुछ कनेक्टरों और पुर्ज़ों पर','असली सोने की पतली परत होती है।'),
('CUTAWAY  /  MAGNIFIED','सोना बिजली का अच्छा चालक है','और उसमें आसानी से जंग नहीं लगती।'),
('TRACK ALONG BELT','फ़ैक्टरी में बैटरी, स्क्रीन और','प्लास्टिक के हिस्से अलग होते हैं।'),
('CRANE OVER SHREDDER','फिर सर्किट बोर्ड को छोटे-छोटे','टुकड़ों में तोड़ा जाता है।'),
('TOP SHOT  /  THREE METALS','औद्योगिक प्रक्रिया से सोना,','चाँदी और ताँबा अलग होते हैं।'),
('RACK FOCUS  /  EXAMPLE','एक फ़ोन में बस कुछ दसियों मिलीग्राम!','एक ग्राम के लिए कई दर्जन फ़ोन।'),
('REVERSE  /  PINTU','“भैया, मेरे फ़ोन के','कितने पैसे दोगे?”'),
('PUNCH IN  /  JEWELLER','“डेढ़ सौ रुपया दूँगा!”','दोस्तों को भेजो और फ़ॉलो करो!')]
def font(sz):return ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',sz)
def hi(im,st,x,y,sz,w,col):
 t=hindi(st,sz,col)
 if t.width>w:t=t.resize((w,int(w*t.height/t.width)),Image.Resampling.LANCZOS)
 im.paste(t,(x,y-t.height//2),t)
for page,title in enumerate(pages):
 bg=['#261a1b','#0c2029','#132725'][page];accent=['#ffbf69','#78e1d6','#ffcb71'][page]
 im=Image.new('RGB',(2012,1176),bg);d=ImageDraw.Draw(im)
 hi(im,title,46,66,58,1200,'#fff4e3')
 d.text((1967,62),f'PHONE GOLD     /     STORYBOARD     +     0{page+1}  OF  03',font=font(26),anchor='rm',fill=accent)
 for j in range(4):
  i=page*4+j;x=43+j*486
  shot,a,b=notes[i]
  im.paste(Image.open(root/'renders'/f'{i+1:02}.png'),(x,127))
  if i==11:
   d.rounded_rectangle((x+96,762,x+372,888),22,fill='#761e27',outline=accent,width=4)
   hi(im,'₹150',x+128,824,88,209,'#ffda81')
  if i==9:
   d.rounded_rectangle((x+18,146,x+196,204),12,fill=bg)
   hi(im,'उदाहरण',x+47,174,31,122,accent)
  d.rectangle((x,959,x+467,964),fill=accent)
  d.text((x,988),f'{i+1:02}    /    {shot}',font=font(21),fill=accent)
  hi(im,a,x,1057,32,464,'#fff4e3');hi(im,b,x,1107,32,464,'#fff4e3')
 im.save(root/'sheets'/f'board-{page+1}.png')
(root/'index.html').write_text('<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Phone Gold | Storyboard</title><style>body{margin:2%;background:#101416}img{width:100%;margin-bottom:2%}</style>'+''.join(f'<a href="sheets/board-{i}.png"><img src="sheets/board-{i}.png"></a>' for i in range(1,4)),encoding='utf8')
