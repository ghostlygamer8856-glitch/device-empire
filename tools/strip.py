# Joins screenshots into one sheet: python3 tools/strip.py OUT COLUMNS name name ...
import sys,os
from PIL import Image
D='/tmp/claude-0/s/076543610846/scratchpad/';o,n,L=sys.argv[1],int(sys.argv[2]),[x for x in sys.argv[3:] if os.path.exists(D+x+'.png')]
if L:
    im=Image.new('RGB',(300*n,592*((len(L)+n-1)//n)))
    for i,x in enumerate(L): im.paste(Image.open(D+x+'.png').convert('RGB').resize((300,592)),(300*(i%n),592*(i//n)))
    im.save(D+o+'.png')
print(len(L),'shots')
