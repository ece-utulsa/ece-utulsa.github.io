"""Copies the machine views to fig/ and crops the panel views (section, winding, B-H, power flow) to their drawings.
Boxes are in pixels of the 2x screenshots taken by figures.js at a 1366 px wide window."""
import pathlib, shutil
from PIL import Image
HERE = pathlib.Path(__file__).parent
RAW, OUT = HERE / 'fig_raw', HERE / 'fig'
CROPS = {'v_section': (0, 0, 1320, 1045), 'v_bh': (0, 0, 1335, 685), 'v_winding': (0, 160, 1320, 930), 'v_flow': (0, 130, 1320, 625)}
MACHINE = ['m_Parts', 'm_Fit', 'm_Field', 'm_Commutation', 'm_Shaft', 'm_Running']
# The three widest views are turned a quarter turn (top to the left) and printed on a page of their own, so their
# smallest text prints at 8.25 pt or more (VIS-DSM-040): upright they would need 571 pt of a 511 pt column.
TURNED = ['m_Parts', 'm_Fit', 'm_Shaft']
TURN_DEG = 90  # counter-clockwise: the drawing's top lies along the page's left edge
OUT.mkdir(exist_ok=True)
for name in MACHINE:
    if name in TURNED:
        Image.open(RAW / (name + '.png')).rotate(TURN_DEG, expand=True).save(OUT / (name + '.png'))
    else:
        shutil.copyfile(RAW / (name + '.png'), OUT / (name + '.png'))
for name, box in CROPS.items():
    Image.open(RAW / (name + '.png')).crop(box).save(OUT / (name + '_c.png'))
