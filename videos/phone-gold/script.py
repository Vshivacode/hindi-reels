"""One record per spoken breath. Vertical bars are camera cuts, slashes are caption breaks."""
SCRIPT=[
 ('lane arrive','तुम्हारा गरीब दोस्त / अपना पुराना फोन बेचने | सीधा Gold Shop / पहुँच गया!'),
 ('inspect reaction','अब इस फोन के / उसे कितने पैसे मिलेंगे, | वो आखिर में देखते हैं।'),
 ('shop question','लेकिन Gold Shop वाला | इस फोन का करेगा क्या?'),
 ('open reveal contacts layer','दरअसल, फोन के अंदर | Circuit Board के / कुछ Connectors | और Electronic Components पर | असली Gold की / बेहद पतली Layer होती है।'),
 ('conduct protect','क्योंकि Gold बिजली का / अच्छा Conductor है | और आसानी से / Corrode भी नहीं होता।'),
 ('work battery screen shell','अब इस Gold को निकालने के लिए / Recycling Factory में | सबसे पहले फोन की Battery, | Screen और Plastic Parts | अलग किए जाते हैं।'),
 ('break sort refine samples','फिर Circuit Board को / छोटे-छोटे टुकड़ों में / तोड़कर | Special Industrial Process से | उसमें मौजूद Gold, Silver | और Copper को / अलग किया जाता है।'),
 ('trace scale','लेकिन एक फोन में सिर्फ़ | कुछ दसियों Milligram / Gold ही होता है।'),
 ('weights dozens','यानी एक ग्राम Gold के लिए भी | कई दर्जन फोन लग सकते हैं!'),
 ('return','अब तुम्हारे दोस्त ने पूछा —'),
 ('ask','भैया, मेरे फोन के / कितने पैसे दोगे?'),
 ('look','Gold Shop वाला बोला —'),
 ('offer','डेढ़ सौ रुपया दूँगा!'),
 ('share follow','अपने दोस्तों को भेजो! | ऐसे ही पूरा सीन / समझने के लिए / फॉलो करो!')]
PRONOUNCE={'Gold Shop':'गोल्ड शॉप','Circuit Board':'सर्किट बोर्ड','Connectors':'कनेक्टर्स','Electronic Components':'इलेक्ट्रॉनिक कंपोनेंट्स','Gold':'गोल्ड','Layer':'लेयर','Conductor':'कंडक्टर','Corrode':'corrode','Recycling Factory':'रीसाइक्लिंग फ़ैक्टरी','Battery':'बैटरी','Screen':'स्क्रीन','Plastic Parts':'प्लास्टिक पार्ट्स','Special Industrial Process':'स्पेशल इंडस्ट्रियल प्रोसेस','Silver':'सिल्वर','Copper':'कॉपर','Milligram':'मिलीग्राम'}
def spoken(text):
 for a,b in PRONOUNCE.items():text=text.replace(a,b)
 return ' '.join(text.replace('|',' ').replace('/',' ').split())
def original_parts():
 for n,(keys,line) in enumerate(SCRIPT,1):
  clips=[[p.strip() for p in item.split('/')] for item in line.split('|')]
  assert len(clips)==len(keys.split())
  yield n,spoken(line),list(zip(keys.split(),clips))

# Display text has the same phrase boundaries as the recorded Hindi narration.
DISPLAY=dict(zip([k for _,_,cc in original_parts() for k,_ in cc],[s.split('/') for s in [
 'Tumhara gareeb dost/Apna purana phone bechne','Seedha gold shop/Pahunch gaya!',
 'Ab is phone ke/Kitne paise milenge?','End mein dekhte hain!',
 'Lekin gold shop wala','Is phone ka karega kya?',
 'Darasal phone ke andar','Circuit board ke/Kuch connectors','Aur electronic parts par','Asli gold ki/Bahut patli layer hoti hai',
 'Gold bijli ka/Achha conductor hai','Aur aasani se/Corrode bhi nahi hota',
 'Gold nikaalne ke liye/Recycling factory mein','Pehle phone ki battery,','Screen aur plastic parts','Alag kiye jaate hain',
 'Phir circuit board ko/Chhote tukdon mein/Tod kar','Special industrial process se','Uska gold, silver','Aur copper/Alag kiya jaata hai',
 'Par ek phone mein sirf','Kuch dasiyon milligram/Gold hota hai!',
 'Yaani 1 gram ke liye bhi','Kai darjan phone lag sakte hain!',
 'Ab dost ne poocha...','Bhaiya, mere phone ke/Kitne paise doge?', 'Sunaar bola...','Dedh sau rupaye doonga!',
 'Doston ko bhejo!','Aise hi pura scene/Samajhne ke liye/Follow karo!'
]],strict=True))


# Use narration only. Cache IDs stay stable for the existing speech files.
DISPLAY.update({'return':['Ab dost ne poocha...'],'ask':['Phone ke kitne milenge?'],'look':['Sunaar bola...'],'offer':['Sirf ₹150!']})
def parts():
 original=list(original_parts())
 yield from original[:6]
 process=[
  ('break',['फिर सर्किट बोर्ड के','छोटे टुकड़े किए जाते हैं।']),
  ('sort',['फैक्ट्री में वर्कर इन्हें','भट्ठी में भेजता है।']),
  ('smelt',['पिघली धातु से','कॉपर की प्लेटें बनती हैं।']),
  ('refine',['बिजली से शुद्ध कॉपर','दूसरी प्लेट पर जमता है।']),
  ('residue',['नीचे बचे कीचड़ से','अलग रिफाइनिंग के बाद']),
  ('samples',['सोना और चाँदी','मिलते हैं।'])]
 DISPLAY.update(dict(
  **{'break':['Circuit board ke','Chhote tukde hote hain']},
  sort=['Worker in tukdon ko','Bhatti mein bhejta hai'],
  smelt=['Pighli dhaatu se','Copper ki plates banti hain'],
  refine=['Bijli se shuddh copper','Doosri plate par jamta hai'],
  residue=['Neeche bache sludge se','Alag refining ke baad'],
  samples=['Sona aur chandi','Milte hain']))
 yield 20,' '.join(t for _,cc in process for t in cc),process
 yield from original[7:9]
 yield 18,'अब दोस्त ने पूछा कि उसके फोन के कितने पैसे मिलेंगे?',[('return',['अब दोस्त ने पूछा']),('ask',['कि उसके फोन के कितने पैसे मिलेंगे?'])]
 yield 19,'सुनार ने कीमत लगाई, सिर्फ डेढ़ सौ रुपये!',[('look',['सुनार ने कीमत लगाई']),('offer',['सिर्फ डेढ़ सौ रुपये!'])]
 yield original[-1]
