"""Make comparison sheets and lightweight posters from the actual renders."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[2]
out = root/'docs/mascot/turnaround'


def sheet(name,labels,prefix,cols,w,h):
    page = Image.new('RGB',(w*cols,(h+38)*((len(labels)+cols-1)//cols)),'#f5f2ea')
    draw = ImageDraw.Draw(page)
    try:
        font = ImageFont.truetype('consola.ttf',17)
    except OSError:
        font = ImageFont.load_default()
    for i,label in enumerate(labels):
        image = Image.open(out/(prefix+label.lower()+'.png')).convert('RGBA')
        image.thumbnail((w,h),Image.Resampling.LANCZOS)
        x,y = (i%cols)*w,(i//cols)*(h+38)
        page.paste(image,(x+(w-image.width)//2,y),image)
        draw.text((x+w//2,y+h+12),label,font=font,fill='#144637',anchor='mm')
    page.save(out/(name+'.png'))


sheet('expressions',['Neutral','Glance','Blink','Brows','Jaw','Corners'],'face-',3,328,328)
sheet('views',['Front','Three-quarter','Side','Back'],'',4,285,480)
sheet('actions','Idle Run Walk Jump Land Slide Inspect Point Wave PushAway'.split(),'pose-',5,245,366)
public = root/'public/models'
for name in ['front','pose-wave','pose-point','pose-jump','pose-land','pose-inspect']+[f'stride-{i}' for i in range(8)]:
    if (out/(name+'.png')).is_file():
        image = Image.open(out/(name+'.png')).convert('RGBA')
        image.resize((128,192),Image.Resampling.LANCZOS).save(public/('mascot-'+name+'.webp'),quality=92)
