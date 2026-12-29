"""Extract the source textures and replace the painted mouth with clean skin.

Run with system Python (numpy + Pillow). Coordinates are in source glTF space.
"""
import io
import json
from pathlib import Path
from struct import unpack_from

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

assets = Path(__file__).resolve().parents[2] / 'assets/mascot'
out = assets / 'textures'
out.mkdir(exist_ok=True)
data = (assets / 'meshy_output/character-neutral/source.glb').read_bytes()
end = 20 + unpack_from('<I', data, 12)[0]
doc = json.loads(data[20:end])


def buffer(index):
    view = doc['bufferViews'][index]
    start = end + 8 + view.get('byteOffset', 0)
    return data[start:start + view['byteLength']]


def attribute(index, dtype, width):
    entry = doc['accessors'][index]
    return np.frombuffer(buffer(entry['bufferView']), dtype, offset=entry.get('byteOffset', 0)).reshape(-1, width)


def texture(index):
    view = doc['images'][doc['textures'][index]['source']]['bufferView']
    return Image.open(io.BytesIO(buffer(view))).convert('RGB')


colour = texture(0)
xyz = attribute(0, '<f4', 3)
uv = attribute(1, '<f4', 2) * colour.size
tri = attribute(3, '<u4', 3)
x, height, front = xyz.T
height = (height - height.min()) / np.ptp(height)
# Remove the painted line before fitting a separately deformable lip surface.
mouth = (front > .165) & ((x/.079)**2 + ((height-.749)/.012)**2 < 1)
mask = Image.new('L', colour.size)
brush = ImageDraw.Draw(mask)
for face in tri[mouth[tri].any(axis=1)]:
    brush.polygon(uv[face].ravel().tolist(), fill=255)
mask = mask.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2))
cheek = (front > .18) & (np.abs(x) > .087) & (np.abs(x) < .11) & (np.abs(height-.748) < .01)
u, v = uv[cheek].astype(int).T
skin = tuple(np.median(np.asarray(colour)[v, u],axis=0).astype(int).tolist())
print('Skin sample',skin,'mouth area',mask.getbbox())
colour.paste(skin,(0,0,*colour.size),mask)
# Match the drawn brown and cyan without affecting whites or eye reflections.
rgb = np.asarray(colour, dtype=np.float32)
r, g, b = rgb.transpose(2,0,1)
warm = np.clip((r-g-12)/48,0,1)*np.clip((g-b)/15,0,1)
cool = np.clip((b-r-65)/60,0,1)*np.clip((g-90)/65,0,1)
rgb *= 1 - warm[...,None]*np.array([.105,.09,.065])
rgb += cool[...,None]*np.array([13,1,-15])
Image.fromarray(np.clip(rgb,0,255).astype('uint8')).save(out/'mascot.jpg',quality=93,subsampling=0,optimize=True)
texture(1).getchannel('G').resize((512,512)).save(out/'roughness.png')
texture(2).resize((1024,1024)).save(out/'normal.png')
