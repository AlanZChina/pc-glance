"""自己画的 5x7 像素字体（字母、数字、符号），给像素风格用。每个字 7 行，# 是亮点。"""
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
G={}
def a(s):
    rows=[r for r in s.strip('\n').split('\n')]
    names=rows[0].split(); body=[r.split('|') for r in rows[1:]]
    for i,n in enumerate(names): G[{'SP':' '}.get(n,n)]=[b[i] for b in body]
a("""0 1 2 3 4 5 6 7 8 9
 ### |  #  | ### | ### |   # |#####| ### |#####| ### | ### 
#   #| ##  |#   #|#   #|  ## |#    |#    |    #|#   #|#   #
#   #|  #  |    #|    #| # # |#### |#    |   # |#   #|#   #
#   #|  #  |  ## |  ## |#  # |    #|#### |  #  | ### | ####
#   #|  #  | #   |    #|#####|    #|#   #|  #  |#   #|    #
#   #|  #  |#    |#   #|   # |#   #|#   #|  #  |#   #|    #
 ### | ### |#####| ### |   # | ### | ### |  #  | ### | ### """)
a("""A B C D E F G H I J K L M
 ### |#### | ### |#### |#####|#####| ### |#   #|###|  ###|#   #|#    |#   #
#   #|#   #|#   #|#   #|#    |#    |#   #|#   #| # |   # |#  # |#    |## ##
#   #|#   #|#    |#   #|#    |#    |#    |#   #| # |   # |# #  |#    |# # #
#####|#### |#    |#   #|#### |#### |# ###|#####| # |   # |##   |#    |# # #
#   #|#   #|#    |#   #|#    |#    |#   #|#   #| # |   # |# #  |#    |#   #
#   #|#   #|#   #|#   #|#    |#    |#   #|#   #| # |#  # |#  # |#    |#   #
#   #|#### | ### |#### |#####|#    | ### |#   #|###| ##  |#   #|#####|#   #""")
a("""N O P Q R S T U V W X Y Z
#   #| ### |#### | ### |#### | ####|#####|#   #|#   #|#   #|#   #|#   #|#####
##  #|#   #|#   #|#   #|#   #|#    |  #  |#   #|#   #|#   #|#   #|#   #|    #
# # #|#   #|#   #|#   #|#   #|#    |  #  |#   #|#   #|#   #| # # | # # |   # 
#  ##|#   #|#### |#   #|#### | ### |  #  |#   #|#   #|# # #|  #  |  #  |  #  
#   #|#   #|#    |# # #|# #  |    #|  #  |#   #|#   #|# # #| # # |  #  | #   
#   #|#   #|#    |#  # |#  # |    #|  #  |#   #| # # |## ##|#   #|  #  |#    
#   #| ### |#    | ## #|#   #|#### |  #  | ### |  #  |#   #|#   #|  #  |#####""")
a("""a b c d e f g h i j k l m
     |#    |     |    #|     |  ##|     |#    |#|  #|#   |# |     
     |#    |     |    #|     | #  |     |#    | |   |#   |# |     
 ### |#### | ### | ####| ### |####| ####|#### |#|  #|#  #|# |## # 
    #|#   #|#    |#   #|#   #| #  |#   #|#   #|#|  #|# # |# |# # #
 ####|#   #|#    |#   #|#####| #  | ####|#   #|#|  #|##  |# |# # #
#   #|#   #|#    |#   #|#    | #  |    #|#   #|#|# #|# # |# |#   #
 ####|#### | ### | ####| ### | #  | ### |#   #|#| # |#  #| #|#   #""")
a("""n o p q r s t u v w x y z
     |     |     |     |    |    | #  |     |     |     |     |     |     
     |     |     |     |    |    | #  |     |     |     |     |     |     
#### | ### |#### | ####|# ##| ###|####|#   #|#   #|#   #|#   #|#   #|#####
#   #|#   #|#   #|#   #|##  |#   | #  |#   #|#   #|# # #| # # |#   #|   # 
#   #|#   #|#### | ####|#   | ## | #  |#   #|#   #|# # #|  #  | ####|  #  
#   #|#   #|#    |    #|#   |   #| #  |#   #| # # |# # #| # # |    #| #   
#   #| ### |#    |    #|#   |### |  ##| ####|  #  | # # |#   #| ### |#####""")
a("""SP . , : ; ! ? ' " ( ) [ ] / \\
   | |  | |  |#| ### |#|# #| #|# |##|##|    #|#    
   | |  | |  |#|#   #|#|# #|# | #|# | #|    #|#    
   | |  |#| #|#|    #| |   |# | #|# | #|   # | #   
   | |  | |  |#|  ## | |   |# | #|# | #|  #  |  #  
   | |  | |  |#|  #  | |   |# | #|# | #| #   |   # 
   | | #|#| #| |     | |   |# | #|# | #|#    |    #
   |#|# | |# |#|  #  | |   | #|# |##|##|#    |    #""")
a("""+ - = * < > % & # @ _ | ° $ ^ ~ { } `
     |    |    |     |   |   |##  #| ##  | # # | ### |     |# |###|  #  | # |    | #|# |# 
  #  |    |    |# # #|  #|#  |##  #|#  # | # # |#   #|     |# |# #| ####|# #|    |# | #| #
  #  |    |####| ### | # | # |   # | ##  |#####|# ###|     |# |###|# #  |   | #  |# | #|  
#####|####|    |#####|#  |  #|  #  | ##  | # # |# # #|     |# |   | ### |   |# ##|# |# |  
  #  |    |####| ### | # | # | #   |#  ##|#####|# ###|     |# |   |  # #|   |    |# | #|  
  #  |    |    |# # #|  #|#  |#  ##|#  # | # # |#    |     |# |   |#### |   |    |# | #|  
     |    |    |     |   |   |#  ##| ## #| # # | ### |#####|# |   |  #  |   |    | #|# |  """.replace("| ° $","BAR ° $",1))
G['|']=G.pop('BAR',['#']*7) 
U=100; order=['.notdef']; cmap={}; gl={}; mt={}
def draw(rows):
    p=TTGlyphPen(None)
    for y,r in enumerate(rows):
        x=0
        while x<len(r):
            if r[x]=='#':
                x1=x
                while x1<len(r) and r[x1]=='#': x1+=1
                t=(7-y)*U; b=t-U; p.moveTo((x*U,b)); p.lineTo((x*U,t)); p.lineTo((x1*U,t)); p.lineTo((x1*U,b)); p.closePath(); x=x1
            else: x+=1
    return p.glyph()
gl['.notdef']=draw(['###']*7); mt['.notdef']=(400,0)
for ch,rows in G.items():
    n='u%04X'%ord(ch); w=max(len(r) for r in rows); rows=[r.ljust(w) for r in rows]; order.append(n); cmap[ord(ch)]=n; gl[n]=draw(rows)
    if ch.isdigit(): w=5
    left=min((r.index('#') for r in rows if '#' in r),default=0)*U; mt[n]=((w+1)*U,left)
fb=FontBuilder(900,isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(gl); fb.setupHorizontalMetrics(mt); fb.setupHorizontalHeader(ascent=850,descent=-150)
fb.setupNameTable({'familyName':'ShPixel','styleName':'Regular'}); fb.setupOS2(sTypoAscender=850,sTypoDescender=-150,usWinAscent=850,usWinDescent=150); fb.setupPost()
fb.font.flavor='woff2'; fb.save(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../../stellarhub/ui/fonts/pixel.woff2')); import string
print('字数',len(cmap),'缺:',[c for c in map(chr,range(32,127)) if ord(c) not in cmap])
