"""Makes src/lib/offer-fonts.ts: the font and the mark that offer letters are printed with.

Needs: pip install fonttools pillow, and Figtree[wght].ttf (github.com/google/fonts, ofl/figtree) as figtree.ttf here.
Run:   python3 scripts/offer-fonts.py public/assets/quietora-mark.png src/lib/offer-fonts.ts
"""
import base64, io, json, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset
from PIL import Image
out = {}
chars = [*range(0x20, 0x7f), *range(0xa0, 0x180), 0x2013, 0x2014, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2026, 0x20b9]
for name, w in (('regular', 400), ('bold', 650)):
    f = instantiateVariableFont(TTFont('figtree.ttf'), {'wght': w}, updateFontNames=False)
    n = f['name']; ps = 'Figtree-' + ('Regular' if w == 400 else 'SemiBold')
    n.setName(ps, 6, 3, 1, 0x409); n.setName(ps, 6, 1, 0, 0)
    o = subset.Options(); o.layout_features = []; o.hinting = False; o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]; o.notdef_outline = True; o.recalc_timestamp = False
    s = subset.Subsetter(o); s.populate(unicodes=chars); s.subset(f)
    c, h, em = f.getBestCmap(), f['hmtx'], f['head'].unitsPerEm
    b = io.BytesIO(); f.save(b)
    out[name] = {'file': base64.b64encode(b.getvalue()).decode(), 'widths': {chr(k): round(h[v][0] * 1000 / em, 2) for k, v in sorted(c.items())}}
    print(name, len(b.getvalue()), len(c), [hex(x) for x in chars if x not in c])
m = Image.open(sys.argv[1]).convert('RGBA'); box = m.getchannel('A').getbbox(); m = m.crop(box); print(m.size); m.thumbnail((220, 220), Image.LANCZOS); b = io.BytesIO(); m.save(b, 'PNG'); print('mark', m.size, len(b.getvalue()))
ts = '''/* eslint-disable */
// Made by scripts/offer-fonts.py. Do not edit by hand.
// Figtree, Copyright 2022 The Figtree Project Authors, SIL Open Font License 1.1, cut down to the
// characters an offer letter can print. The widths are what the letter is measured with, in the
// browser and on the server alike, so the preview breaks its lines exactly where the PDF does.
export interface LetterFont { file: string; widths: Record<string, number> }
'''
ts += 'export const REGULAR: LetterFont = ' + json.dumps(out['regular'], ensure_ascii=False, separators=(',', ':')) + ';\n'
ts += 'export const BOLD: LetterFont = ' + json.dumps(out['bold'], ensure_ascii=False, separators=(',', ':')) + ';\n'
ts += 'export const MARK = { width: %d, height: %d, file: "%s" };\n' % (*m.size, base64.b64encode(b.getvalue()).decode())
open(sys.argv[2], 'w').write(ts)
