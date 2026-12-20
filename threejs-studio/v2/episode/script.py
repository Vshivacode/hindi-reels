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
def parts():
 for n,(keys,line) in enumerate(SCRIPT,1):
  clips=[[p.strip() for p in item.split('/')] for item in line.split('|')]
  assert len(clips)==len(keys.split())
  yield n,spoken(line),list(zip(keys.split(),clips))
