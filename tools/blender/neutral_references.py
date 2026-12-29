"""Prepare neutral rest-pose inputs from the first turnaround (Pillow + NumPy)."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'assets/mascot/meshy_output/turnaround-v1'
OUTPUT = ROOT / 'assets/mascot/meshy_output/turnaround-neutral'
SHEET = ROOT / 'docs/mascot/turnaround/neutral-reference.png'


def closed_lips(original, profile):
    """Recover local cheek shading between clean scanlines; retain the face contour."""
    pixels = np.array(original.convert('RGBA'))
    left, right, top, bottom = (234, 275, 262, 288) if profile else (157, 231, 255, 285)
    section = pixels[top:bottom, left:right]
    y, x = np.mgrid[top:bottom, left:right]
    if profile:
        # Sample on curves parallel to the chin rather than across its transparent edge.
        edge = np.array([np.flatnonzero(row[:,3] > 128)[-1] for row in pixels[top:bottom]])
        inset = edge[:,None] - x
        first = pixels[top, np.clip(edge[0]-inset, 0, edge[0]), :3]
        last = pixels[bottom-1, np.clip(edge[-1]-inset, 0, edge[-1]), :3]
        radius = np.clip((x-left)/8,0,1)
        # A closed line in profile ends at the leading edge of the lips.
        along = (x-246)/21
        centre = 273.3 + .4*np.sin(np.pi*along)
        taper = np.clip(along*6,0,1)
    else:
        first, last = section[0,:,:3], section[-1,:,:3]
        radius = np.clip(np.minimum(x-left,right-x)/10,0,1)
        along = (x-205)/22
        centre = 269.5 + .42*(1-along**2)
        taper = np.clip((1-np.abs(along))*5,0,1)**.6
    t = (y-top)/(bottom-top-1)
    fill = first*(1-t[...,None]) + last*t[...,None]
    amount = radius*np.clip(np.minimum(y-top,bottom-1-y)/4,0,1)*(section[:,:,3]>0)
    colour = section[:,:,:3]*(1-amount[...,None])+fill*amount[...,None]
    dy = y-centre
    # Use the source skin gradient for lip volume and a small tapered occlusion seam.
    volume = -np.exp(-((dy+1.1)/2.1)**2)*.10 + np.exp(-((dy-2.3)/1.7)**2)*.066
    colour *= 1+(volume*taper)[...,None]
    seam = (.86*taper*np.exp(-(dy/.99)**2))[...,None]
    colour = colour*(1-seam)+np.array([54,23,17])*seam
    section[:,:,:3] = np.clip(colour,0,255).round().astype('uint8')
    return Image.fromarray(pixels)


def make_sheet(views):
    sheet = Image.new('RGB',(1200,820),'#F5F1E8')
    draw = ImageDraw.Draw(sheet)
    title = ImageFont.truetype('georgia.ttf',32)
    label = ImageFont.truetype('consola.ttf',18)
    ink = '#174B38'
    draw.text((38,24),'Resting expression',font=title,fill=ink)
    draw.text((1162,45),'MASCOT   /   REFERENCE 02',font=label,fill=ink,anchor='rm')
    draw.line((38,83,1162,83),fill='#D8D1C5')
    for i,(view,caption) in enumerate(zip(views,['Front','Profile','Back'])):
        tile = view.crop(view.getbbox())
        tile = tile.resize((round(tile.width*626/tile.height),626),Image.Resampling.LANCZOS)
        cx = 153+i*256
        sheet.paste(tile,(cx-tile.width//2,111),tile)
        draw.text((cx,774),caption,font=label,fill=ink,anchor='mm')
    draw.line((802,109,802,778),fill='#D8D1C5')
    for i,box in enumerate([(45,26,355,323),(0,26,310,323)]):
        crop = views[i].crop(box).resize((326,312),Image.Resampling.LANCZOS)
        sheet.paste(crop,(824,105+i*346),crop)
    sheet.save(SHEET,optimize=True)


if __name__=='__main__':
    OUTPUT.mkdir(parents=True,exist_ok=True)
    originals = [Image.open(SOURCE/f'view-{i}.png').convert('RGBA') for i in range(3)]
    views = [closed_lips(originals[0],False),closed_lips(originals[1],True),originals[2]]
    for source,view,name in zip(originals,views,['front','profile','back']):
        dest = OUTPUT/f'{name}.png'
        view.save(dest,optimize=True)
        result = np.array(Image.open(dest))
        assert np.array_equal(result[:,:,3],np.asarray(source)[:,:,3])
        changed = np.any(result!=np.asarray(source),axis=2)
        rows,cols = np.nonzero(changed)
        print(name,view.size,'changed pixels:',len(rows),'bounds:',(cols.min(),rows.min(),cols.max(),rows.max()) if rows.size else 'none')
    make_sheet(views)
