from type_hi import *
pages=['पुराना फ़ोन, सोने की दुकान','फ़ोन में सोना कहाँ है?','तो कितने पैसे मिलेंगे?']
notes=[
('TRACK IN','पिंटू अपना पुराना फ़ोन बेचने','सीधा सुनार की दुकान पहुँच गया!'),
('ARC OVER COUNTER','इस टूटे फ़ोन के कितने पैसे मिलेंगे?','वो आखिर में देखते हैं।'),
('PUSH IN','लेकिन सुनार इस फ़ोन का','करेगा क्या?'),
('CUT TO WORKBENCH','अपनी दुकान में कारीगर','फ़ोन खोलता है।'),
('MACRO DOLLY','कुछ कनेक्टरों और पुर्ज़ों पर','असली सोने की पतली परत होती है।'),
('FOLLOW THE PROBE','सोना बिजली का अच्छा चालक है','और उसमें आसानी से जंग नहीं लगती।'),
('OVER THE BENCH','कारीगर बैटरी, स्क्रीन और','प्लास्टिक के हिस्से अलग करता है।'),
('HAND SORTING','बोर्ड के टुकड़ों में से कारीगर','अलग-अलग हिस्से छाँटता है।'),
('RECOVERED SAMPLES','औद्योगिक प्रक्रिया से सोना,','चाँदी और ताँबा अलग होते हैं।'),
('DOLLY TO SCALE  /  EXAMPLE','एक फ़ोन में बस कुछ दसियों मिलीग्राम!','एक ग्राम के लिए कई दर्जन फ़ोन।'),
('REVERSE  /  PINTU','“भैया, मेरे फ़ोन के','कितने पैसे दोगे?”'),
('PUNCH IN  /  JEWELLER','“डेढ़ सौ रुपया दूँगा!”','दोस्तों को भेजो और फ़ॉलो करो!')]
def font(sz):return ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',sz)
def hi(im,st,x,y,sz,w,col):
 t=hindi(st,sz,col)
 if t.width>w:t=t.resize((w,int(w*t.height/t.width)),Image.Resampling.LANCZOS)
 im.paste(t,(x,y-t.height//2),t)
for page,title in enumerate(pages):
 bg=['#441d17','#332419','#49241b'][page];accent=['#ffbf69','#f3c889','#ffcb71'][page]
 im=Image.new('RGB',(2012,1176),bg);d=ImageDraw.Draw(im)
 hi(im,title,46,66,58,1200,'#fff4e3')
 hi(im,'सर्राफ़ा बाज़ार   •   चित्रकथा  ४   •   भाग  '+ '१२३'[page],1360,66,36,605,accent)
 for j in range(4):
  i=page*4+j;x=43+j*486
  shot,a,b=notes[i]
  im.paste(Image.open(root/'renders'/f'{i+1:02}.png'),(x,127))
  if i==11:
   d.rounded_rectangle((x+96,762,x+372,888),22,fill='#761e27',outline=accent,width=4)
   hi(im,'₹१५०',x+128,824,88,209,'#ffda81')
  if i==9:
   d.rounded_rectangle((x+18,146,x+196,204),12,fill=bg)
   hi(im,'उदाहरण',x+47,174,31,122,accent)
  d.rectangle((x,959,x+467,964),fill=accent)
  hi(im,f'{i+1:02}   /   '+['सर्राफ़ा बाज़ार','सुनार की गद्दी','सुनार की नज़र','कारीगर की दुकान','बारीक जाँच','सोने की परत','अलग किए हुए पुर्ज़े','हाथ से छँटाई','धातुओं के नमूने','पीतल का तराज़ू','पिंटू का सवाल','सुनार का जवाब'][i],x,998,27,445,accent)
  hi(im,a,x,1057,32,464,'#fff4e3');hi(im,b,x,1107,32,464,'#fff4e3')
 im.save(root/'sheets'/f'board-{page+1}.png')
(root/'index.html').write_text('<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Phone Gold | Storyboard</title><style>body{margin:2%;background:#101416}img{width:100%;margin-bottom:2%}</style>'+''.join(f'<a href="sheets/board-{i}.png"><img src="sheets/board-{i}.png"></a>' for i in range(1,5)),encoding='utf8')
im=Image.new('RGB',(972,758),'#332419');d=ImageDraw.Draw(im)
hi(im,'कारीगर की दुकान',36,48,40,414,'#fff4e3')
hi(im,'कैमरे की चाल   •   दृश्य ४',570,46,27,346,'#f3c889')
for i,(path,lab,note) in enumerate([('work/angle1.png','01','दुकान की झलक'),('renders/04.png','24','कारीगर और फ़ोन'),('work/angle49.png','49','औज़ार की ओर')]):
 x=36+i*310;im.paste(Image.open(root/path).resize((280,499),Image.Resampling.LANCZOS),(x,99))
 d.rectangle((x,598,x+279,601),fill='#f3c889')
 d.text((x,627),lab,font=font(19),fill='#f3c889')
 hi(im,note,x,691,27,279,'#fff4e3')
im.save(root/'sheets/board-4.png')
