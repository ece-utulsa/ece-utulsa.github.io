"""Copies the machine views to fig/ and crops the panel views (section, winding, B-H, power flow) to their drawings.
Boxes are in pixels of the 2x screenshots taken by figures.js at a 1366 px wide window."""
import pathlib, shutil
from PIL import Image
HERE = pathlib.Path(__file__).parent
RAW, OUT = HERE / 'fig_raw', HERE / 'fig'
CROPS = {'v_section': (0, 0, 1320, 1150), 'v_bh': (0, 0, 1335, 820), 'v_winding': (0, 160, 1320, 1066), 'v_flow': (0, 130, 1320, 715)}
MACHINE = ['m_Parts', 'm_Fit', 'm_Field', 'm_Commutation', 'm_Shaft', 'm_Running']
OUT.mkdir(exist_ok=True)
for name in MACHINE:
    shutil.copyfile(RAW / (name + '.png'), OUT / (name + '.png'))
for name, box in CROPS.items():
    Image.open(RAW / (name + '.png')).crop(box).save(OUT / (name + '_c.png'))
