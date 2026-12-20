from type_hi import *
for key,label in zip(['au','ag','cu'],['सोना','चाँदी','ताँबा']):
 im=Image.new('RGB',(400,155),'#EAD8AD');center(im,label,76,95,'#541A0F',350);im.save(root/'art'/(key+'.png'))
