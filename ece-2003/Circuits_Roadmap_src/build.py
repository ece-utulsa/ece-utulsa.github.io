#!/usr/bin/env python3
"""build.py: build the Circuits Roadmap release file from this folder alone.

Usage: python3 build.py --out PATH
  PATH is a folder (the file Circuits_Roadmap_v2.0.12.html is written inside it) or a file name ending in .html.
Reads, by paths relative to this script, never by hand:
  data/lectures.json   the lecture schedule (week, topic, id, title, file relative to ece-2003/)
  data/figtree_font.css  the Figtree @font-face rule (SIL Open Font License 1.1), so the page makes no network request
Every connection carries its evidence (ARCS, INSIDE), quoted from the built lectures; check_roadmap.py
verifies each quote against the lectures' visible text (the author's checker, kept beside this folder). The output is deterministic: the same inputs give the same bytes.
"""
import argparse
import base64
import hashlib
import html
import json
import math
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
VERSION = 'v2.0.30'
RELEASED = '2026-12-31'
OUT_NAME = 'Circuits_Roadmap_%s.html' % VERSION
LECTURES_JSON = os.path.join(HERE, 'data', 'lectures.json')
FONT_CSS = os.path.join(HERE, 'data', 'figtree_font.css')
N_LECTURES = 39           # lectures in the schedule: C1 to C32, no C19, with C3a/C3b, C16b, C18b, C20b, C25b/C26b, C27b and C32b
N_WEEKS = 16              # weeks in the semester

# ═══ LECTURES, from data/lectures.json ═══


def read_series():
    """Read the schedule into weeks: {wk, topic, items:[{id,title,file}], none}."""
    weeks = json.load(open(LECTURES_JSON, encoding='utf8'))['weeks']
    for w in weeks:
        w.setdefault('none', None)
    assert [w['wk'] for w in weeks] == list(range(1, N_WEEKS + 1)), 'the schedule must hold weeks 1 to %d' % N_WEEKS
    return weeks


WEEKS = read_series()
LEC = {it['id']: dict(it, wk=w['wk']) for w in WEEKS for it in w['items']}
assert len(LEC) == N_LECTURES, 'expected %d lectures in the schedule, found %d' % (N_LECTURES, len(LEC))


def href(i):
    """Link to lecture i, relative to ece-2003/."""
    return LEC[i]['file'].replace(' ', '%20')


# ═══ PHASES: weeks checked against the schedule ═══
PHASES = [
    dict(n=1, name='Laws and impedance', l1='Laws and', l2='impedance', weeks=[1, 2],
         what='Charge, current, voltage and power; the lumped model; Kirchhoff’s current and voltage laws (KCL, KVL); '
              'the passive sign convention. Then complex algebra and phasors, impedance and the elements R, L and C.'),
    dict(n=2, name='Analysis tools', l1='Analysis', l2='tools', weeks=[3, 4, 5, 6, 7],
         what='Series and parallel, wye–delta, voltage and current division, superposition, source transformation, '
              'Thévenin and Norton, then node-voltage and mesh-current analysis.'),
    dict(n=3, name='The op-amp', l1='The', l2='op-amp', weeks=[8],
         what='The ideal op-amp’s two rules: no input current, and, with negative feedback and the output inside the rails '
              '(the supply voltages, ±V_{CC}), equal input voltages; the inverting, summing, non-inverting and difference '
              'amplifiers; two op-amps solved by node voltages; then the integrator and the differentiator, a capacitor in place of one '
              'resistor.'),
    dict(n=4, name='AC power', l1='AC power', l2='', weeks=[10, 11],
         what='After spring break: effective (rms) values and complex power, maximum power transfer with resistors, '
              'the power factor (cos θ = P/|S|, the share of the apparent power that is real power) and its correction, '
              'and maximum power in AC circuits.'),
    dict(n=5, name='Transients', l1='Transients', l2='', weeks=[12],
         what='What a circuit does after a switch moves: first-order RC and RL circuits and how their differential '
              'equation is solved; then second-order RLC circuits that are overdamped, critically damped or underdamped '
              '(ringing), and how theirs is solved.'),
    dict(n=6, name='The s-domain', l1='The', l2='s-domain', weeks=[13, 14, 15],
         what='The Laplace transform and its inverse, elements in the s-domain with stored energy as sources, '
              'then whole circuits, mesh and node analysis in s.'),
]
MORE = {   # the "More" text of each phase row: which lectures also use impedance
    1: 'Impedance and phasors start here: C5, C6 and C7.',
    2: 'Eight of these thirteen lectures also work with impedances (C8–C12, C14, C16, C18b). Superposition (C13), '
       'Thévenin and Norton Equivalent Circuits (C15), node-voltage (C17) and mesh-current analysis (C18) use resistors only. '
       'C16b, before C17, solves two or three equations at once with a matrix, X = A⁻¹K, by hand and on a calculator, with real and complex numbers. '
       'C18b, after C18, solves one AC circuit twice with phasors, by node voltage and by mesh current.',
    3: 'C20 works with resistors only. C20b, after C20, puts a capacitor in place of one resistor: the integrator and the '
       'differentiator, in time and then with phasors and the impedance of the capacitor. The op-amp returns in the s-domain in C32.',
    4: 'C21, C23 and C24 work with phasors and impedance; C22 uses resistors only.',
    5: 'All four lectures work in time, with differential equations from KVL or KCL; Phase 6 solves the same circuits in s. '
       'C25b and C26b solve those equations step by step. C26 takes phasors as known only to read its ringing as a cosine '
       'and a sine, so it carries no AC tag.',
    6: 'Every lecture here works in the s-domain. C27b, between C27 and C28, is the algebra on the way: completing the square of a '
       'quadratic in s, the form a denominator with no real roots needs. C32b, after C32, chooses between mesh current and node voltage by '
       'counting the unknowns first. Week 16 is the last day of class.',
}
for p in PHASES:
    p['ids'] = [it['id'] for w in WEEKS if w['wk'] in p['weeks'] for it in w['items']]
covered = [i for p in PHASES for i in p['ids']]
assert sorted(covered) == sorted(LEC) and len(covered) == len(set(covered)), 'phases must hold every lecture once'
assert [w for p in PHASES for w in p['weeks']] == sorted(w for p in PHASES for w in p['weeks']), 'phases in week order'
PHASE_OF = {i: p['n'] for p in PHASES for i in p['ids']}
PHASE_OF_WEEK = {w: p['n'] for p in PHASES for w in p['weeks']}

# Lectures that work with phasors and impedance (AC) or in the s-domain (s): counted from each lecture's visible text.
TAG_AC = {'C5', 'C6', 'C7', 'C8', 'C9', 'C10', 'C11', 'C12', 'C14', 'C16', 'C18b', 'C20b', 'C21', 'C23', 'C24'}
TAG_S = {'C27', 'C28', 'C29', 'C30', 'C31', 'C32', 'C32b'}

# ═══ CONNECTIONS between phases (the arrows), each backed by lecture-level evidence ═══
# (from phase, to phase, short reason, narration sentence, [(from ids, to ids, what carries over, where a lecture says it:
#  the later lecture unless the row names the earlier one, or 'shown by content')])
ARCS = [
    (1, 2, 'KCL, KVL and the passive sign convention, and impedance in eight of its thirteen lectures',
     'Node analysis writes KCL at every node (C17, from C3a); mesh analysis writes KVL round every mesh (C18, from C3b). '
     'The passive sign convention of C4 holds throughout, and C8 to C12, C14, C16 and C18b use the impedances of C6.', [
        ('C3a', 'C17', 'KCL at every node', 'C17 Summary: “Why it works: the line is KCL, already arranged.”'),
        ('C3b', 'C18', 'KVL round every mesh', 'C18, slide 2: “It is Kirchhoff\'s voltage law, already arranged.”'),
        ('C4', 'C10, C11, C12', 'the passive sign convention', 'each lecture’s Model: “Passive sign convention throughout (C4)”'),
        ('C6', 'C8, C9, C10, C11, C12, C14, C16', 'impedance and admittance',
         'shown by content: each works with impedances; C8 and C9 add impedances in series and admittances in parallel'),
    ]),
    (2, 3, 'node voltages solve op-amp circuits',
     'The op-amp lecture writes KCL at the nodes, and solves a pair of op-amps by node voltages, the method of C17. '
     'C20 shows this by working it; it does not cite C17 by number.', [
        ('C17', 'C20', 'KCL at each node, the output treated as a source',
         'shown by content: C20 does not cite C17 by number. C20 Summary: “Do not use KCL at an op-amp output to find its voltage.”; '
         'Two op-amps: “Add the two at node N2”'),
    ]),
    (1, 4, 'phasors become complex power',
     'Complex power S = VI* is written with rms phasors (C21, from C5), and the conjugate match of C24 is worked with '
     'impedances (C6).', [
        ('C5', 'C21', 'phasors', 'shown by content: C21 writes complex power S = VI* = P + jQ “with rms phasors”'),
        ('C6', 'C24', 'impedance', 'shown by content: in C24, 60 V rms behind 6 + j8 Ω gives 150 W to 6 − j8 Ω, the conjugate'),
    ]),
    (2, 4, 'the source seen as its Thévenin equivalent',
     'Both maximum-power lectures see the source as its Thévenin equivalent, found by the methods of C15 and C16.', [
        ('C15, C16', 'C22', 'V_{Th} and R_{Th} by the circuit’s type', 'C22 Summary: find V_{Th} and R_{Th} “by the circuit’s type”'),
        ('C15, C16', 'C24', 'Thévenin equivalents', 'C24, Model: “Thévenin equivalents (C15, C16) and complex power (C21) are taken as known”'),
    ]),
    (1, 5, 'the capacitor and inductor laws, and phasors',
     'The first-order lecture takes the capacitor and inductor laws of C7 as known. The RLC lecture works in time, and '
     'takes phasors (C5) as known to read its ringing as “a cosine and a sine as with phasors” (C26).', [
        ('C7', 'C25', 'i = C\u00a0dv/dt, v = L\u00a0di/dt, continuity', 'C25, Model: “the capacitor and inductor laws (C7) are taken as known”'),
        ('C5', 'C26', 'phasors with e^{jωt}', 'shown by content: C26 does not cite C5 by number. C26, Model: “the time constant (C25), and phasors” with e^{jωt} “are taken as known”; its ringing: “a cosine and a sine as with phasors”'),
    ]),
    (2, 5, 'the Thévenin resistance',
     'The first-order lecture takes the Thévenin resistance of C15 as known.', [
        ('C15', 'C25', 'the resistance the capacitor or inductor sees', 'C25, Model: “Thévenin resistance (C15) … taken as known”'),
    ]),
    (1, 6, 'impedance and the passive sign convention return in s',
     'In the s-domain, setting s = jω gives the impedances of C6 (C29); the passive sign convention of C4 still holds; '
     'and C32 treats the AC steady state as s = jω (C5, C6).', [
        ('C6', 'C29', 's = jω gives the phasor impedances', 'C29 Summary: “s = jω gives C6’s phasor impedances”'),
        ('C4', 'C29', 'the passive sign convention', 'C29, Model: “passive sign convention, C4”'),
        ('C5, C6', 'C32', 'the AC steady state as s = jω', 'C32, slide 8: “AC steady state: s = jω”, “every source is a phasor”'),
    ]),
    (2, 6, 'the same tools, now in s',
     'Impedances combine as in C8 and C9, and each pair of s-domain models is one source transformation (C14). '
     'KVL and KCL become algebra (C30), mesh analysis returns in C31 and node-voltage analysis in C32.', [
        ('C8, C9', 'C29', 'combining impedances', 'C29: “combine as in C8 and C9”'),
        ('C14', 'C29', 'series and parallel models', 'C29 Summary: “each pair of models is one source transformation (C14)”'),
        ('C17, C18', 'C30', 'KVL and KCL as algebra', 'C30 Summary: “solve with algebra, by KVL or KCL (C17, C18)”'),
        ('C18', 'C31', 'mesh analysis', 'C31, Opening: “Your mesh-current steps, now in the s-domain”; slide 1: “The five steps are the ones you know.”'),
        ('C17', 'C32', 'node-voltage analysis', 'C32, Opening: “Your node-voltage steps, now with stored energy”; Summary: “Same six steps”'),
    ]),
    (3, 6, 'the op-amp in s',
     'C32 takes the inverting amplifier of C20 into the s-domain with impedances, as a first-order active low-pass.', [
        ('C20', 'C32', 'the inverting amplifier, with impedances', 'C32, slide 7: “The same line at an op-amp”; “This is the inverting amplifier, with a capacitor across the 20 kilohms.”'),
    ]),
    (5, 6, 'the switched circuits the transform solves',
     'C27 transforms the circuits of C25 and C26; C26b’s quadratic returns, its roots now called poles. C28 inverts '
     'C26’s current; C30 solves an inductor circuit in time (C25), then in s; C32 solves both without a differential '
     'equation.', [
        ('C25, C26', 'C27', 'switched RC, RL and RLC circuits', 'C27, Model: “Circuits are those of C25 and C26”'),
        ('C26b', 'C27', 'the characteristic quadratic; its roots become poles',
         'C27’s Previous line: “C26b Solving the Second-Order Differential Equation”; C27: “poles at −a ± jω: C26’s '
         'underdamped response”; C26b, Lecture (the earlier lecture): “It is a quadratic, so it has two roots.”'),
        ('C26', 'C28', 'the RLC current, inverted and checked', 'C28 Summary: “the inverse of C26’s I(s) is C26’s current”'),
        ('C25', 'C30', 'a switched inductor solved in time first', 'C30, Opening: “in time (C25)”'),
        ('C25, C26', 'C32', 'first- and second-order circuits, now in s', 'C32, slide 8: “After a switch or a pulse, keep s.”'),
    ]),
]

# Inside a phase: the chain each lecture names (Previous/Next lines and Model text).
INSIDE = {
    1: [('C1', 'C2', 'charge, current, voltage and power', 'C2’s Previous line: “charge, current, voltage and power”'),
        ('C2', 'C3a', 'the lumped model: nodes store no charge',
         'C3a’s Previous line: “the lumped circuit model”; C3a: “KCL rests on conservation of charge, with nodes storing no charge”'),
        ('C3a', 'C3b', 'the currents KCL found, on the same circuit', 'C3b: “Grey dots show the currents found in the KCL lecture”'),
        ('C1, C3a, C3b', 'C4', 'one circuit, carried through Week 1',
         'C4: “From the power lecture the source delivers 36 W”, “the arrows are the KCL lecture’s”, and its Previous line: '
         '“the KVL lecture”'),
        ('C4', 'C5, C6', 'the Week 1 circuit, carried into Week 2',
         'C4’s Next line (the earlier lecture): “Week 2, complex algebra and phasors, on this same circuit”; C6, Model: '
         '“the Week 1 circuit with R₄ replaced by a 3 mH coil”'),
        ('C5', 'C6, C7', 'phasors, then impedance and the elements',
         'C6’s Previous line: “the phasors lecture”; C6: “Check with the phasors lecture”; C7, worked example: “the currents of the phasors lecture”'),
        ('C6', 'C7', 'impedance first, then why each element has its impedance', 'C7’s Previous line: “impedance and admittance”; C6 (the earlier lecture): “A coil’s impedance is jωL, and a capacitor’s is −j/(ωC). The next lecture shows why.”')],
    2: [('C11, C12', 'C13', 'superposition by voltage division and the parallel pair', 'C13: “voltage division (C11)”, “as in C12 slide 1”'),
        ('C13, C14', 'C15', 'superposition and source transformation', 'C15, Model: “Derivations use source transformation, superposition”'),
        ('C15', 'C16', 'the three circuit types', 'C16 Summary: “the three processes from the last lecture hold for every circuit here”'),
        ('C16b', 'C17', 'two or three equations at once, solved with a matrix and its inverse', 'C17’s Previous line: “C16b Two Equations at Once”'),
        ('C17', 'C18', 'node analysis known before mesh', 'C18, Opening: “That is the node-voltage method you already know.”'),
        ('C17, C18', 'C18b', 'node voltage and mesh current, now with phasors', 'C18b: “the two methods you know from DC, node voltage and mesh current, work for AC without any change”')],
    3: [('C20', 'C20b', 'the inverting circuit and its five steps', 'C20b, opening: “This is the inverting op amp circuit. Two resistors set its gain.”; '
         '“The method is the one you know. The same five steps as for the inverting circuit.”')],
    4: [('C21', 'C23', 'complex power and the power triangle', 'C23, Model: “Complex power and the power triangle (C21) are taken as known”'),
        ('C21', 'C24', 'complex power', 'C24, Model: “… complex power (C21) are taken as known”')],
    5: [('C25', 'C25b', 'the RC and RL circuits, now solved step by step', 'C25b’s Previous line: “C25 First-Order RC and RL Circuits”'),
        ('C25', 'C26', 'DC steady state, continuity, the time constant', 'C26, Model: “DC steady state, continuity and the time constant (C25) … are taken as known”'),
        ('C26', 'C26b', 'the source-free RLC loop, now solved step by step',
         'C26b’s Previous line: “C26 Second-Order RLC Circuits”')],
    6: [('C27', 'C28', 'the transform, then its inverse', 'C28: “C27 gave C25’s capacitor voltage”'),
        ('C27b', 'C28', 'a square plus a number, for a denominator with no real roots', 'C27b: “You need that form when a denominator has no real roots.”; C28: “complete the square: α = 5000,”'),
        ('C27, C28', 'C29', 'the 0⁻ start and partial fractions', 'C29: “the definition C27 uses”, “partial fractions (C28)”'),
        ('C29', 'C30', 'the s-domain models as sources', 'C30, Model: “drawn as sources by C29’s models”'),
        ('C29', 'C31', 'stored energy as a source', 'C31, Opening: “stored energy adds sources”'),
        ('C29', 'C32', 'stored energy as a current source', 'C32 Summary: “Stored energy is a current source in parallel with its element”'),
        ('C31', 'C32', 'one matrix form', 'C32’s Previous line: “Mesh Analysis in the s-Domain”; slide 4: “use the inverse of a 2 by 2 matrix”'),
        ('C31, C32', 'C32b', 'mesh current or node voltage: count the unknowns, then choose', 'C32b: “With mesh current you can solve these circuits with a two by two matrix. Often one equation is enough.”; “Every node still has its equation. The sources just give you two of the three.”')],
}

# Phrases quoted in the page's own text (Opening, Start here), checked against the lecture named.
TEXT_QUOTES = [
    ('C6', 'Ohm’s law, KCL and KVL work unchanged with phasors'),
    ('C26', 'a cosine and a sine as with phasors'),
    ('C27', 's = σ + jω'),
    ('C5', 'the AC version of resistance'),
    ('C5', 'Engineers write j, because i is current'),
    ('C29', 'differential equation becomes algebra'),
    ('C32', 'After a switch or a pulse: keep s'),
    ('C30', 'L short, C open'),
    ('C21', 'the conjugate makes the angle'),
    ('C24', 'the reactances cancel'),
]


def ids_in(s):
    """Lecture ids named in a comma list such as 'C15, C16'."""
    return [x.strip() for x in s.split(',')]


for a, b, _, _, rows in ARCS:
    for f, t, _, _ in rows:
        assert all(PHASE_OF[i] == a for i in ids_in(f)) and all(PHASE_OF[i] == b for i in ids_in(t)), (f, t)
for n, rows in INSIDE.items():
    for f, t, _, _ in rows:
        assert all(PHASE_OF[i] == n for i in ids_in(f) + ids_in(t)), (f, t)

# ═══ TOUR: staged text, shown as text (not spoken); written in the cards' notation ═══
TOUR = [
    dict(chip='The idea', focus=[1, 2, 3, 4, 5, 6], arcs=[], text=(
        'A map of all 39 circuit lectures: six phases over Weeks 1–15, spring break in Week 9, the last day in Week 16. '
        'Impedance Z arrives in Week 2; twelve lectures in Weeks 3–11 use it. Other tools come first with resistors or in '
        'time, then join in the s-domain.')),
    dict(chip='Phase 1', focus=[1], arcs=[], text=(
        'Phase 1, Weeks 1–2: charge, current, voltage and power; the lumped model; KCL and KVL; the passive sign '
        'convention, all on one circuit. Then complex algebra and phasors (a sinusoid as one complex number), '
        'impedance Z = R + jX, admittance Y = 1/Z, and R, L and C.')),
    dict(chip='Phase 2', focus=[2], arcs=[1], text=(
        'Phase 2, Weeks 3–7, the analysis tools: series and parallel, wye–delta, voltage and current division, '
        'superposition, source transformation, Thévenin and Norton, node and mesh analysis. These write KCL at every node '
        'and KVL round every mesh. Eight lectures (C8–C12, C14, C16, C18b) use impedances.')),
    dict(chip='Phase 3', focus=[3], arcs=[2], text=(
        'Phase 3, Week 8, the op-amp. Two ideal rules: no current enters either input; with negative feedback and the '
        'output inside the supply rails, both inputs sit at the same voltage. Two op-amps are solved by KCL at the nodes, '
        'the node-voltage method of Week 6 (C17). Then a capacitor in place of one resistor makes an integrator or a '
        'differentiator (C20b).')),
    dict(chip='Phase 4', focus=[4], arcs=[3, 4], text=(
        'Phase 4, Weeks 10–11: complex power S = VI* = P + jQ, with rms phasors. Maximum power transfer sees the source as '
        'its Thévenin equivalent: resistors first (C22), then the conjugate match, where “the reactances cancel” (C24). '
        'Between them: the power factor and its correction (C23).')),
    dict(chip='Phase 5', focus=[5], arcs=[5, 6], text=(
        'Phase 5, Week 12, transients: a circuit after a switch moves. First-order circuits (C25) use the capacitor and '
        'inductor laws of Week 2 and the Thévenin resistance of Week 5; C25b solves their equation. RLC circuits (C26) '
        'build on C25; C26b solves their quadratic.')),
    dict(chip='Phase 6', focus=[6], arcs=[7, 10], text=(
        'Phase 6, Weeks 13–15: the Laplace transform (C27) and its inverse (C28), on the circuits of Week 12, with completing the square (C27b) between them, and choosing the easier method (C32b) at the end; '
        's = σ + jω is a complex frequency. Each element in s: R, sL, 1/(sC), stored energy as a source (C29). '
        'Setting s = jω gives back the impedances of Week 2.')),
    dict(chip='One method', focus=[6], arcs=[8, 9], text=(
        'The earlier tools return: source transformation links the s-domain models, node and mesh analysis work unchanged '
        'in s, and the inverting amplifier of Week 8 becomes a low-pass filter. DC is s = 0, the AC steady state is '
        's = jω, and after a switch or a pulse you keep s (C32).')),
]
for _s in TOUR:   # a stage lights its own phase and both ends of every arrow it shows
    _s['focus'] = sorted(set(_s['focus']) | {n for k in _s['arcs'] for n in ARCS[k - 1][:2]})
SCROLL_PAD = 64            # px kept clear under the sticky section bar (48 px) for focus and in-page jumps
SCROLL_PAD_RING = 124      # the same while the sticky outline line (top 52 px, up to 2 lines) is shown
SCROLL_PAD_PHONE = 8       # phone: the bar does not stick
SCROLL_PAD_PHONE_RING = 140   # phone: the outline line sticks at the top, up to 3 lines
WPM_SILENT = 150          # words per minute: a stage's reading time when it is not spoken, then the next stage

# ═══ MAP GEOMETRY (SVG user units; schematic, not to scale) ═══
VB_W = 1000               # viewBox width
CARD_W, CARD_H = 148, 200  # phase card
CARD_GAP = 10             # between neighbouring cards
BREAK_GAP = 44            # extra space for the Week 9 break label, between Phases 3 and 4 (clears both cards by >= 6 px)
BRK_LINE = 16             # line spacing of the break label
BRK_CLEAR = 8             # gap between the dashed line and the label
CARD_X0 = (VB_W - (6 * CARD_W + 5 * CARD_GAP + BREAK_GAP)) / 2.0
BADGE_R = 13              # arrow-number badge radius
BADGE_GAP = 18            # card top to badge centre
BADGE_STEP = 30           # between badges on one card
OUT_DX = CARD_W - 22      # where an arrow leaves its source card, from the card's left edge
RISE0, RISE_PER = 30, 12  # rise of an arrow above its badge: RISE0 + RISE_PER per extra phase spanned
ARC_TOP_MARGIN = 8        # space above the highest arrow
ARROW_TIP_GAP = 3         # between an arrowhead and its badge
CARD_Y = ARC_TOP_MARGIN + RISE0 + RISE_PER * 4 + BADGE_GAP + BADGE_R + ARROW_TIP_GAP   # band = what the tallest arrow (Phase 1 to 6) needs
BADGE_Y = CARD_Y - BADGE_GAP  # badge centres: the sockets the arrows end in, above each target card
VB_H = CARD_Y + CARD_H + 6
ZIG_LEAD = 3              # straight lead at each end of a resistor zigzag
ARC_CORNER = 22          # corner radius of an arrow's rounded path
THUMB_X, THUMB_Y = 6, 64  # thumbnail origin inside a card
THUMB_W, THUMB_H = 136, 92
MIN_SVG_FONT = 13         # smallest font in the map (the subscripts), user units
FIG_MIN_PX = int(math.ceil(VB_W * 13.0 / MIN_SVG_FONT / 10.0) * 10)   # map's narrowest width, px, so 14 units stay >= 13 px


def card_x(n):
    """Left edge of phase card n (1 to 6)."""
    return CARD_X0 + (n - 1) * (CARD_W + CARD_GAP) + (BREAK_GAP if n >= 4 else 0)


def badge_x():
    """x of each arrow's badge (socket) above its target card: left half when the card also sends arrows."""
    res = {}
    for n in range(1, 7):
        mine = [k for k, a in enumerate(ARCS) if a[1] == n]
        mine.sort(key=lambda k: -ARCS[k][0])        # nearer source on the left, farther on the right (arrows nest)
        sends = any(a[0] == n for a in ARCS)
        x0 = card_x(n) + 22 if sends else card_x(n) + CARD_W / 2.0 - BADGE_STEP * (len(mine) - 1) / 2.0
        for j, k in enumerate(mine):
            res[k] = x0 + j * BADGE_STEP
    return res


def arc_pts(k, bx):
    """Corners of arrow k: up from its source card, across above the cards, down into its badge (a farther arrow runs higher, so shown arrows nest)."""
    a, b = ARCS[k][0], ARCS[k][1]
    h = RISE0 + RISE_PER * (b - a - 1)
    x0, y0 = card_x(a) + OUT_DX, CARD_Y
    x1, y1 = bx[k], BADGE_Y - BADGE_R - ARROW_TIP_GAP
    top = min(y0, y1) - h
    assert top >= ARC_TOP_MARGIN - 0.01, 'arrow %d leaves the top of the map' % (k + 1)
    return [(x0, y0), (x0, top), (x1, top), (x1, y1)]


# ═══ THUMBNAILS: each redrawn small from a figure in that phase's lectures ═══
def zig_h(x1, x2, y, amp=5, n=6):
    """A horizontal resistor zigzag from x1 to x2 (polyline points)."""
    a, b = x1 + ZIG_LEAD, x2 - ZIG_LEAD
    w = (b - a) / float(n)
    pts = [(x1, y), (a, y)] + [(a + (j + 0.5) * w, y + (amp if j % 2 else -amp)) for j in range(n)] + [(b, y), (x2, y)]
    return '<polyline class="res" points="%s"/>' % ' '.join('%.1f,%.1f' % p for p in pts)


def zig_v(x, y1, y2, amp=5, n=6):
    """A vertical resistor zigzag from y1 to y2."""
    a, b = y1 + ZIG_LEAD, y2 - ZIG_LEAD
    w = (b - a) / float(n)
    pts = [(x, y1), (x, a)] + [(x + (amp if j % 2 else -amp), a + (j + 0.5) * w) for j in range(n)] + [(x, b), (x, y2)]
    return '<polyline class="res" points="%s"/>' % ' '.join('%.1f,%.1f' % p for p in pts)


def arrow(x, y, d, cls):
    """A small filled arrowhead at (x, y) pointing d ('r', 'l', 'u', 'd')."""
    s = 5
    pts = {'r': [(x + s, y), (x - s, y - s), (x - s, y + s)], 'l': [(x - s, y), (x + s, y - s), (x + s, y + s)],
           'u': [(x, y - s), (x - s, y + s), (x + s, y + s)], 'd': [(x, y + s), (x - s, y - s), (x + s, y - s)]}[d]
    return '<polygon class="%s" points="%s"/>' % (cls, ' '.join('%.1f,%.1f' % p for p in pts))


def thumb1():
    """Phase 1: the Week 1 circuit (C1–C4): 12 V source, R1 on the top wire, R2 across, R3 above R4 in series on the right."""
    return ''.join([
        '<circle class="el" cx="14" cy="47" r="10"/>',
        '<line class="vlt" x1="14" y1="40" x2="14" y2="46"/><line class="vlt" x1="11" y1="43" x2="17" y2="43"/>',
        '<line class="vlt" x1="11" y1="52" x2="17" y2="52"/>',
        '<path d="M14,37 V12 H34" class="wire"/>', zig_h(34, 60, 12), '<path d="M60,12 H122 V16" class="wire"/>',
        '<path d="M80,12 V26" class="wire"/>', zig_v(80, 26, 68), '<path d="M80,68 V84" class="wire"/>',
        zig_v(122, 16, 43), '<path d="M122,43 V53" class="wire"/>', '<circle class="node" cx="122" cy="48" r="2.2"/>',
        zig_v(122, 53, 80), '<path d="M122,80 V84 H14 V57" class="wire"/>',
        '<circle class="node" cx="80" cy="12" r="2.6"/><circle class="node" cx="80" cy="84" r="2.6"/>',
        '<text class="tht vlt-t" x="30" y="56">12 V</text>',
        arrow(25, 12, 'r', 'cur'),
    ])


def thumb2():
    """Phase 2: C17's two-node circuit: current sources at each end, a resistor from each node to the reference and one between."""
    return ''.join([
        '<circle class="el" cx="12" cy="50" r="9"/><line class="curl" x1="12" y1="56" x2="12" y2="50"/>', arrow(12, 47, 'u', 'cur'),
        '<path d="M12,41 V18 H50" class="wire"/>', '<path d="M12,59 V82 H124 V59" class="wire"/>',
        '<path d="M50,18 V28" class="wire"/>', zig_v(50, 28, 68), '<path d="M50,68 V82" class="wire"/>',
        '<path d="M50,18 H62" class="wire"/>', zig_h(62, 90, 18), '<path d="M90,18 H100" class="wire"/>',
        '<path d="M100,18 V28" class="wire"/>', zig_v(100, 28, 68), '<path d="M100,68 V82" class="wire"/>',
        '<path d="M100,18 H124 V41" class="wire"/>',
        '<circle class="el" cx="124" cy="50" r="9"/><line class="curl" x1="124" y1="44" x2="124" y2="50"/>', arrow(124, 53, 'd', 'cur'),
        '<circle class="vnode" cx="50" cy="18" r="4"/><circle class="vnode" cx="100" cy="18" r="4"/>',
        '<text class="tsv vlt-t" x="32" y="10">V<tspan class="tsub" dy="4">A</tspan></text><text class="tsv vlt-t" x="104" y="10">V<tspan class="tsub" dy="4">B</tspan></text>',
    ])


def thumb3():
    """Phase 3: C20's inverting amplifier: R_in to the − input, R_f from the output back to it, + input grounded."""
    return ''.join([
        '<circle class="term" cx="6" cy="38" r="3"/>', '<path d="M9,38 H16" class="wire"/>', zig_h(16, 40, 38),
        '<path d="M40,38 H64" class="wire"/>', '<path d="M50,38 V12 H62" class="wire"/>', zig_h(62, 90, 12),
        '<path d="M90,12 H114 V50" class="wire"/>', '<polygon class="el" points="64,26 64,74 104,50"/>',
        '<text class="tht" x="67" y="43">−</text><text class="tht" x="67" y="67">+</text>',
        '<path d="M104,50 H128" class="wire"/>', '<circle class="term" cx="131" cy="50" r="3"/>',
        '<path d="M64,62 H54 V80" class="wire"/>', '<path d="M46,80 H62" class="wire"/><path d="M49,84 H59" class="wire"/><path d="M52,88 H56" class="wire"/>',
        '<circle class="node" cx="50" cy="38" r="2.6"/><circle class="node" cx="114" cy="50" r="2.6"/>',
        arrow(28, 27, 'r', 'cur'), '<line class="curl" x1="20" y1="27" x2="24" y2="27"/>',
    ])


def thumb4():
    """Phase 4: C21's power triangle, S = 500∠36.87° VA = 400 + j300 VA (drawn 4 : 3)."""
    return ''.join([
        '<line class="pw2" x1="22" y1="72" x2="102" y2="72"/>', '<line class="pw2 dsh" x1="102" y1="72" x2="102" y2="12"/>',
        '<line class="pw3" x1="22" y1="72" x2="102" y2="12"/>',
        '<path d="M44,72 A22,22 0 0 0 39.6,58.8" class="ang"/>',
        '<text class="tht pow-t" x="58" y="89">P</text><text class="tht pow-t" x="108" y="46">Q</text>',
        '<text class="tht pow-t" x="48" y="34">S</text><text class="tht" x="48" y="66">θ</text>',
    ])


def ring_path():
    """Phase 5 curve: C26 slide 9, a 10 V step from rest at 10 Ω: the capacitor peaks at 16 V (60 % overshoot), settles at 10 V."""
    zeta_ratio = -math.log(0.6) / math.pi       # alpha / omega_d for a 60 % first overshoot
    x0, x1, ytop, ybot, vmax = 72, 134, 8, 84, 17.0
    periods = 3.0
    pts = []
    for j in range(97):
        th = 2 * math.pi * periods * j / 96.0    # omega_d * t
        v = 10 * (1 - math.exp(-zeta_ratio * th) * (math.cos(th) + zeta_ratio * math.sin(th)))
        pts.append((x0 + (x1 - x0) * j / 96.0, ybot - (ybot - ytop) * v / vmax))
    y10 = ybot - (ybot - ytop) * 10 / vmax
    return pts, y10


def thumb5():
    """Phase 5: C26's step circuit (slide 8): 10 V source, switch, R and L on the top wire, C on the right; and v_C against t."""
    pts, y10 = ring_path()
    coil = 'M42,14 ' + ' '.join('a3.5,3.5 0 0 1 7,0' for _ in range(2))
    return ''.join([
        '<circle class="el" cx="10" cy="50" r="10"/>',
        '<line class="vlt" x1="10" y1="42" x2="10" y2="48"/><line class="vlt" x1="7" y1="45" x2="13" y2="45"/>',
        '<line class="vlt" x1="7" y1="55" x2="13" y2="55"/>',
        '<path d="M10,40 V14 H12" class="wire"/>', '<circle class="term" cx="13.5" cy="14" r="1.6"/>',
        '<line class="blade" x1="15" y1="13" x2="23" y2="6"/>', '<circle class="term" cx="24.5" cy="14" r="1.6"/>',
        zig_h(26, 42, 14, amp=4), '<path d="%s" class="coil"/>' % coil, '<path d="M56,14 H60 V45" class="wire"/>',
        '<line class="plate" x1="53" y1="45" x2="67" y2="45"/><line class="plate" x1="53" y1="51" x2="67" y2="51"/>',
        '<path d="M60,51 V84 H10 V60" class="wire"/>',
        '<text class="tht vlt-t" x="24" y="74">10 V</text>',
        '<path d="M72,6 V84 H134" class="axis"/>', '<line class="fin" x1="72" y1="%.1f" x2="134" y2="%.1f"/>' % (y10, y10),
        '<path d="M%s" class="volt"/>' % ' L'.join('%.1f,%.1f' % p for p in pts),
        '<text class="tsv vlt-t" x="102" y="16">v<tspan class="tsub" dy="4">C</tspan></text>',
        '<text class="tht" x="125" y="80">t</text>',
    ])


def thumb6():
    """Phase 6: the s-plane with C28's complex pole pair, −2 ± j3."""
    ox, oy, u = 100, 48, 9                      # origin and units per 1 s⁻¹
    px, py1, py2 = ox - 2 * u, oy - 3 * u, oy + 3 * u
    cross = lambda x, y: ('<line class="pole" x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>'
                          '<line class="pole" x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>') % (x - 5, y - 5, x + 5, y + 5, x - 5, y + 5, x + 5, y - 5)
    return ''.join([
        '<line class="ax2" x1="8" y1="%d" x2="132" y2="%d"/>' % (oy, oy), '<line class="ax2" x1="%d" y1="4" x2="%d" y2="90"/>' % (ox, ox),
        cross(px, py1), cross(px, py2),
        '<text class="tht" x="122" y="64">σ</text><text class="tht" x="104" y="14">jω</text>',
        '<text class="tht" x="6" y="22">−2 ± j3</text>',
    ])


THUMBS = {1: (thumb1, 'the Week 1 circuit (C1 to C4): a 12 V source, R1 on the top wire, R2 across, and R3 and R4 in series on the right'),
          2: (thumb2, 'a two-node circuit with node voltages V_A and V_B (C17)'),
          3: (thumb3, 'the inverting amplifier (C20)'),
          4: (thumb4, 'the power triangle: P, Q and S (C21)'),
          5: (thumb5, 'C26’s step circuit: a 10 V source, a switch, R and L on the top wire and C on the right; beside it the capacitor voltage against time t, overshooting and ringing down to 10 V'),
          6: (thumb6, 'the s-plane, σ across and jω up, with the crosses marking the circuit’s poles at −2 ± j3 (C28)')}

# ═══ HTML PARTS ═══
E = html.escape


# Units that must not break across lines: s-domain words, equations (tokens joined by =, +, −, →) and ranges.
NOBREAK = (r's-(?:[Dd]omain|plane)'
           r'|(?:cos )?[^\s(“]+(?: [=+−→] [^\s,;”]*[^\s,;:.)”])+'
           r'|C\d+[ab]?–C\d+[ab]?'
           r'|Weeks? \d+–\d+')
NOBREAK_JS = json.dumps(NOBREAK)   # the same pattern, as a string for the script's RegExp


def protect(t):
    """Wrap every no-break unit of already-escaped text in a nowrap span."""
    return re.sub(NOBREAK, lambda m: '<span class="nw">%s</span>' % m.group(0), t)


def protect_html(doc):
    """Apply protect() to the text of the page body, outside tags, scripts, styles, SVG and existing nowrap spans."""
    out, skip, spans = [], 0, []
    for part in re.split(r'(<[^>]+>)', doc):
        if part.startswith('<'):
            tag = re.match(r'<(/?)([a-zA-Z]+)', part)
            close, name = (tag.group(1), tag.group(2).lower()) if tag else ('', '')
            if name in ('svg', 'script', 'style', 'title') and not part.endswith('/>'):
                skip += -1 if close else 1
            if name == 'span':
                if close:
                    spans.pop()
                else:
                    spans.append('class="nw"' in part)
            out.append(part)
        elif skip or any(spans) or not part.strip():
            out.append(part)
        else:
            out.append(protect(part))
    return ''.join(out)


def rich(t):
    """Escape t, keep its equations on one line, then turn _{x} and ^{x} into real subscripts and superscripts."""
    out = re.sub(r'_\{([^}]*)\}', r'<sub>\1</sub>', protect(E(t)))
    return re.sub(r'\^\{([^}]*)\}', r'<sup>\1</sup>', out)


def weeks_of(p):
    """'Week 8' or 'Weeks 3–7'."""
    wk = p['weeks']
    return 'Week %d' % wk[0] if len(wk) == 1 else 'Weeks %d–%d' % (wk[0], wk[-1])


def span_of(p):
    """'C20' or 'C8–C18'."""
    ids = p['ids']
    return ids[0] if len(ids) == 1 else '%s–%s' % (ids[0], ids[-1])


def svg_map():
    """The map: six phase cards with thumbnails in week order, the Week 9 break, badges and (hidden) arrows."""
    bx = badge_x()
    out = ['<svg id="map" viewBox="0 0 %d %d" role="group" aria-labelledby="mapT">' % (VB_W, VB_H),
           '<title id="mapT">The six phases in week order; the numbered badges above a phase are what it takes from earlier phases</title>',
           '<defs>']
    for n in range(1, 7):
        out.append('<marker id="ah%d" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto">'
                   '<path d="M0,0 L10,5 L0,10 z" class="fp%d"/></marker>' % (n, n))
    out.append('</defs>')
    mx = (card_x(3) + CARD_W + card_x(4)) / 2.0
    mid = CARD_Y + CARD_H / 2.0
    lab_top, lab_bot = mid - 1.5 * BRK_LINE - 4, mid + 1.5 * BRK_LINE   # the three-line label's extent
    out.append('<g class="brk"><line class="brkl" x1="%.1f" y1="%d" x2="%.1f" y2="%.1f"/><line class="brkl" x1="%.1f" y1="%.1f" x2="%.1f" y2="%d"/>'
               % (mx, CARD_Y + 8, mx, lab_top - BRK_CLEAR, mx, lab_bot + BRK_CLEAR, mx, CARD_Y + CARD_H - 8)
               + ''.join('<text class="bt" x="%.1f" y="%.1f" text-anchor="middle">%s</text>' % (mx, mid - BRK_LINE + 5 + j * BRK_LINE, w)
                         for j, w in enumerate(('Week', '9', 'break'))) + '</g>')
    for p in PHASES:
        n, x = p['n'], card_x(p['n'])
        cx = x + CARD_W / 2.0
        fn, desc = THUMBS[n]
        t = ['<g id="ph%d" class="pbox" data-ph="%d"><title>Phase %d: %s</title>' % (n, n, n, E(p['name'])),
             '<rect x="%.1f" y="%d" width="%d" height="%d" rx="12" class="pr%d"/>' % (x, CARD_Y, CARD_W, CARD_H, n),
             '<rect x="%.1f" y="%d" width="%d" height="6" rx="3" class="fp%d"/>' % (x + 10, CARD_Y + 6, CARD_W - 20, n),
             '<text x="%.1f" y="%d" class="pk px%d" text-anchor="middle">PHASE %d</text>' % (cx, CARD_Y + 28, n, n)]
        if p['l2']:
            t.append('<text x="%.1f" y="%d" class="pt" text-anchor="middle">%s</text>' % (cx, CARD_Y + 47, E(p['l1'])))
            t.append('<text x="%.1f" y="%d" class="pt" text-anchor="middle">%s</text>' % (cx, CARD_Y + 65, E(p['l2'])))
        else:
            t.append('<text x="%.1f" y="%d" class="pt" text-anchor="middle">%s</text>' % (cx, CARD_Y + 56, E(p['l1'])))
        out.append(''.join(t))
        out.append('<g class="thumb" transform="translate(%.1f,%d)" role="img" aria-label="%s">%s</g>'
                   % (x + THUMB_X, CARD_Y + THUMB_Y + 6, E(desc), fn()))
        out.append('<text x="%.1f" y="%d" class="pw" text-anchor="middle">%s</text>'
                   '<text x="%.1f" y="%d" class="pw" text-anchor="middle">%s</text></g>'
                   % (cx, CARD_Y + CARD_H - 24, weeks_of(p), cx, CARD_Y + CARD_H - 7, span_of(p)))
    out.append('<g class="arcs">')
    for k, (a, b, reason, _, _) in enumerate(ARCS):
        P = arc_pts(k, bx)
        (x0, y0), (_, top), _, (x1, y1) = P
        r = ARC_CORNER
        out.append('<path id="arc%d" data-k="%d" class="arc sp%d" d="M%.1f,%.1f V%.1f Q%.1f,%.1f %.1f,%.1f H%.1f Q%.1f,%.1f %.1f,%.1f V%.1f" marker-end="url(#ah%d)"/>'
                   % (k + 1, k + 1, a, x0, y0, top + r, x0, top, x0 + r, top, x1 - r, x1, top, x1, top + r, y1, a))
        out.append('<circle class="dot fp%d" data-k="%d" cx="%.1f" cy="%.1f" r="4"/>' % (a, k + 1, P[0][0], P[0][1]))
    out.append('</g><g class="labs">')
    for k in sorted(range(len(ARCS)), key=lambda k: bx[k]):   # tab order = left-to-right order on screen
        a, b, reason = ARCS[k][:3]
        out.append('<g class="lab" data-k="%d" role="button" tabindex="0" aria-pressed="false" '
                   'aria-label="Connection %d: Phase %d to Phase %d, %s"><circle cx="%.1f" cy="%d" r="%d" class="fp%d"/>'
                   '<text x="%.1f" y="%d" class="ln" text-anchor="middle">%d</text></g>'
                   % (k + 1, k + 1, a, b, E(reason), bx[k], BADGE_Y, BADGE_R, a, bx[k], BADGE_Y + 5, k + 1))
    out.append('</g></svg>')
    return '\n'.join(out)


def tag_of(i):
    """The AC or s tag of lecture i, as text."""
    return 'AC' if i in TAG_AC else ('s' if i in TAG_S else '')


def lec_link(i):
    """One lecture as a link: C-number badge, title, week, and an AC or s tag where it applies."""
    L = LEC[i]
    tg = tag_of(i)
    tag = '<span class="tag">%s</span>' % tg if tg else ''
    return ('<a class="lec lp%d" id="lec-%s" data-id="%s" href="%s"><span class="lid">%s</span><span class="ltt">%s</span>'
            '<span class="lwk">Week %d%s</span></a>' % (PHASE_OF[i], i, i, html.escape(href(i)), i, E(L['title']), L['wk'], tag))


def more_button(rid, label='More'):
    """A visible toggle for a hidden region."""
    return ('<button type="button" class="more" aria-expanded="false" aria-controls="%s">%s</button>' % (rid, label))


def phase_rows():
    """Each phase as a row: what it covers (more behind a toggle), then its weeks with every lecture as a link."""
    out = []
    for p in PHASES:
        n = p['n']
        ins = [(k + 1, a, r) for k, (a, b, r, _, _) in enumerate(ARCS) if b == n]
        outs = [(k + 1, b, r) for k, (a, b, r, _, _) in enumerate(ARCS) if a == n]
        s = ['<article class="phase pp%d" id="phase%d" aria-labelledby="phase%dh">' % (n, n, n),
             '<div class="phead"><p class="pnum px%d">Phase %d · %s</p><h3 id="phase%dh">%s</h3><p class="pwhat">%s</p>'
             % (n, n, weeks_of(p), n, E(p['name']), rich(p['what'])),
             more_button('pm%d' % n), '<div class="moretext" id="pm%d" hidden><p class="small">%s</p>' % (n, E(MORE[n]))]
        if ins:
            s.append('<p class="bl"><b>Builds on</b></p><ul class="conn">' + ''.join(
                '<li><button type="button" class="cb" data-k="%d" aria-pressed="false"><span class="cn fp%d-bg">%d</span>Phase %d: %s</button></li>'
                % (k, a, k, a, E(r)) for k, a, r in ins) + '</ul>')
        if outs:
            s.append('<p class="bl"><b>Used again in</b></p><ul class="conn">' + ''.join(
                '<li><button type="button" class="cb" data-k="%d" aria-pressed="false"><span class="cn fp%d-bg">%d</span>Phase %d: %s</button></li>'
                % (k, n, k, b, E(r)) for k, b, r in outs) + '</ul>')
        s.append('</div></div><div class="pweeks">')
        for w in WEEKS:
            if w['wk'] not in p['weeks']:
                continue
            s.append('<div class="week" id="week%d"><h4><span class="wkn">Week %d</span>%s</h4><div class="lecs">%s</div></div>'
                     % (w['wk'], w['wk'], E(w['topic']), ''.join(lec_link(it['id']) for it in w['items'])))
        if n == 3:
            s.append('<p class="none" id="week9"><span class="wkn">Week 9</span>%s</p>' % E(WEEKS[8]['none']))
        if n == 6:
            s.append('<p class="none" id="week16"><span class="wkn">Week 16</span>%s</p>' % E(WEEKS[15]['none']))
        s.append('</div></article>')
        out.append(''.join(s))
    return '\n'.join(out)


def timeline():
    """The 16 weeks as a timeline: phase bands, the break and the last day, each week's lectures as chips."""
    bands = []
    for p in PHASES:
        bands.append('<div class="band bp%d gc%d gs%d">Phase %d</div>' % (p['n'], p['weeks'][0], len(p['weeks']), p['n']))
    bands.append('<div class="band bx gc9 gs1">Break</div><div class="band bx gc16 gs1">Last day</div>')
    cells = []
    for w in WEEKS:
        n = PHASE_OF_WEEK.get(w['wk'], 0)
        chips = ''.join('<a class="wchip lp%d" href="%s" aria-label="%s, %s">%s</a>' % (n, html.escape(href(it['id'])), it['id'], E(it['title']), it['id'])
                        for it in w['items'])
        if not chips:
            chips = '<span class="wnone">%s</span>' % ('spring break' if w['wk'] == 9 else 'last day')
        ph = ('Phase %d' % n) if n else ('Break' if w['wk'] == 9 else 'Last day')
        cells.append('<div class="wcell %s gc%d"><a class="wnum" href="#week%d"><span class="wph">%s · </span><span class="wk">Week</span> %d</a>%s</div>'
                     % ('wp%d' % n if n else 'w0', w['wk'], w['wk'], ph, w['wk'], chips))
    return '<div class="tline" role="group" aria-label="The sixteen weeks">' + ''.join(bands) + ''.join(cells) + '</div>'


def conn_list():
    """The ten connections as buttons: number, phases, reason."""
    return '<ol class="clist">' + ''.join(
        '<li><button type="button" class="cb" data-k="%d" aria-pressed="false"><span class="cn fp%d-bg">%d</span>'
        '<span class="cft">Phase %d → %d</span><span class="crs">%s</span></button></li>'
        % (k + 1, a, k + 1, a, b, E(r)) for k, (a, b, r, _, _) in enumerate(ARCS)) + '</ol>'


def evidence_table():
    """Every lecture-level link with the words of the lecture that confirm it (the later one unless the row says otherwise)."""
    rows = ['<table class="ev"><thead><tr><th scope="col">#</th><th scope="col">From</th><th scope="col">To</th>'
            '<th scope="col">What carries over</th><th scope="col">Where a lecture says so</th></tr></thead><tbody>']
    rows.append('<tr class="grp"><th colspan="5" scope="rowgroup">Between phases (the numbered arrows)</th></tr>')
    for k, (a, b, r, _, items) in enumerate(ARCS):
        for f, t, what, where in items:
            rows.append('<tr><td><span class="cn fp%d-bg">%d</span></td><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>'
                        % (a, k + 1, E(f), E(t), rich(what), rich(where)))
    rows.append('<tr class="grp"><th colspan="5" scope="rowgroup">Inside a phase</th></tr>')
    for n in range(1, 7):
        for f, t, what, where in INSIDE[n]:
            rows.append('<tr><td><span class="pn px%d">P%d</span></td><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>'
                        % (n, n, E(f), E(t), rich(what), rich(where)))
    rows.append('</tbody></table>')
    return ''.join(rows)


def start_here():
    """The first box: a large C1 button, the rest of Week 1, what a lecture is, and what the C-numbers mean."""
    nxt = ''.join('<a class="schip" href="%s"><b>%s</b> %s</a>' % (html.escape(href(i)), i, E(LEC[i]['title'])) for i in ('C2', 'C3a', 'C3b', 'C4'))
    icon_play = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" class="ic-b"/><path d="M9,7 L18,12 L9,17 z" class="ic-f"/></svg>'
    icon_lab = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" class="ic-g"/><path d="M6,15 H9 L11,9 L13,15 L15,9 H18" class="ic-s"/></svg>'
    icon_chk = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" class="ic-r"/><path d="M7,12.5 L10.5,16 L17,8.5" class="ic-s"/></svg>'
    return f'''<section id="start" class="start" aria-labelledby="startH">
<div class="sgrid">
<div>
<p class="kicker">Start here</p>
<h2 id="startH">Week 1 starts with C1</h2>
<a class="bigc1" href="{html.escape(href('C1'))}"><span class="bigid">C1</span><span class="bigt">{E(LEC['C1']['title'])}<small>Week 1 · the first lecture · open it</small></span></a>
<p class="then">Then, in Week 1:</p>
<div class="schips">{nxt}</div>
<p class="small">The C-numbers give the order. There is no C19; C3 comes in two parts, C3a and C3b; C16b comes before C17; C18b follows C18; C20b follows C20; C25b and C26b follow C25 and C26; C27b follows C27; and C32b follows C32. So the {N_LECTURES} lectures are numbered C1 to C32.</p>
</div>
<div class="what">
<h3>What a lecture is</h3>
<p class="small">Each lecture is one page that opens with a question to predict, then:</p>
<div class="wi">{icon_play}<div><b>Narrated slides</b><span>Step through them with Play, Back and Next, with the voice on.</span></div></div>
<div class="wi">{icon_lab}<div><b>A live lab and four experiments</b><span>Change the circuit and watch it respond. Most lectures have a worksheet to export; in C3a and C3b you check your predictions in the lab.</span></div></div>
<div class="wi">{icon_chk}<div><b>A summary and an exit ticket</b><span>Check yourself at the end.</span></div></div>
</div>
</div>
</section>'''


def opening():
    """Four ideas that run through the series, each with plain meanings; the details behind More toggles."""
    ideas = [
        ('r1', 'from Week 2', 'Impedance', 'Z = V/I = R + jX',
         'Impedance Z is “the AC version of resistance” (C5): R is resistance and X is reactance, the part set by '
         'inductors and capacitors. A phasor is a sinusoid written as one complex number (C5). Admittance Y = 1/Z is '
         'its reciprocal (C6).',
         'j is the imaginary unit, √−1 (“Engineers write j, because i is current”, C5). A phasor holds the sinusoid’s '
         'size and phase. C6: “Ohm’s law, KCL and KVL work unchanged with phasors”.'),
        ('r2', 'Weeks 3–11', 'Twelve lectures also use it', 'C8–C12 · C14 · C16 · C18b · C20b · C21 · C23 · C24',
         'Impedances add in series and admittances in parallel; dividers share by impedance (C11) and by admittance (C12). '
         'Complex power S = VI* holds the real power P and the reactive power Q in one number (C21).',
         'Q goes into inductors and capacitors and comes back each cycle (C21). I* is the conjugate of I, its angle’s sign '
         'reversed: “the conjugate makes the angle θ_{v} − θ_{i}” (C21). With phasors too: wye–delta (C10), source '
         'transformation (C14), Thévenin and Norton: Harder Cases (C16), node voltage and mesh current with phasors (C18b), '
         'the op-amp integrator and differentiator (C20b), the power factor (C23), and the conjugate match '
         '(C24), the load that takes the most power.'),
        ('r0', 'Weeks 4–12, alongside', 'Resistors first, or in time', 'C13 · C15 · C17 · C18 · C20 · C22 · C25–C26b',
         'Superposition, Thévenin and Norton (a circuit seen from two terminals, replaced by one source and one resistance, '
         'C15), node and mesh analysis, the op-amp and maximum power transfer (C22) are taught with resistors only.',
         'The transients of Week 12 (what a circuit does after a switch moves, C25 to C26b) are solved in time, with '
         'differential equations from KVL or KCL. C26 takes phasors as known, to read its ringing as a cosine and a sine, but does '
         'not work with impedance.'),
        ('r6', 'Weeks 13–15', 'One method: the s-domain', 'R, sL, 1/(sC)',
         'The s-domain rewrites a circuit with the Laplace transform, so its “differential equation becomes algebra” (C29); '
         's = σ + jω is a complex frequency (C27). Stored energy enters as a source, and node, mesh, the op-amp and the '
         'transients return in s (C30–C32).',
         'C32: “DC: s = 0”, “AC steady state: s = jω”, “After a switch or a pulse: keep s”. s = 0 gives the DC circuit, with “L short, '
         'C open” (C30); s = jω gives the phasor impedances of Week 2 (C29).'),
    ]
    cards = []
    for j, (cls, wk, head, eq, text, more) in enumerate(ideas):
        cards.append('<div class="step %s"><p class="sk">Idea %d · %s</p><h3>%s</h3><p class="eq">%s</p><p class="stx">%s</p>%s'
                     '<div class="moretext" id="om%d" hidden><p class="small">%s</p></div></div>'
                     % (cls, j + 1, wk, E(head), rich(eq), rich(text), more_button('om%d' % j), j, rich(more)))
    return f"""<section id="opening" aria-labelledby="openingH">
<p class="kicker">The idea</p>
<h2 id="openingH">Four ideas that run through all {N_LECTURES} lectures</h2>
<p class="small">They are not four stages one after another: the second and third run side by side through Weeks 3–12.</p>
<div class="steps">{''.join(cards)}</div>
</section>"""


# ═══ STYLE ═══
def font_face():
    """The Figtree @font-face rule (SIL Open Font License 1.1), taken from the C26 lecture into data/figtree_font.css."""
    return re.search(r'@font-face\{[^}]*\}', open(FONT_CSS, encoding='utf8').read()).group(0)


LIGHT = dict(bg='#ffffff', page='#f3f5f8', panel='#f1f6ff', line='#cfd8e3', ink='#111418', ink2='#2b3440', acc='#0038ff',
             accbg='#e3eeff', band='#e8f0fe', gray='#5d6873', tgray='#eef1f4',
             p1='#0038ff', p2='#007a35', p3='#b04600', p4='#c4000f', p5='#5a4fd0', p6='#00707a',
             q1='#e3eeff', q2='#e3f5ec', q3='#fdeedd', q4='#fde7e8', q5='#ecebfd', q6='#dff4f5',
             volt='#0038ff', curr='#c4000f', pow='#007a35', red='#c4000f', redl='#e00012', wire='#1b1f24')
DARK = dict(bg='#0e1116', page='#0a0c10', panel='#151c28', line='#2c3644', ink='#eef1f4', ink2='#d0d7de', acc='#4d94ff',
            accbg='#18284a', band='#13213a', gray='#a5afb9', tgray='#1c232c',
            p1='#4d94ff', p2='#1fe05a', p3='#ffa31a', p4='#ff6b6b', p5='#aba5f5', p6='#3fd0d8',
            q1='#162a48', q2='#10302a', q3='#3a2612', q4='#3a1618', q5='#25224a', q6='#0f2e31',
            volt='#4d94ff', curr='#ff6b6b', pow='#1fe05a', red='#ff6b6b', redl='#ff3d3d', wire='#dfe4ea')


def theme_vars(d):
    """CSS custom properties for one theme (explicit values: no light-dark())."""
    return ';'.join('--%s:%s' % (k, v) for k, v in d.items())


CSS = r'''
:root{color-scheme:light;%(light)s}
:root[data-theme=dark]{color-scheme:dark;%(dark)s}
*{box-sizing:border-box;min-width:0}
[hidden]{display:none!important}
body{margin:0;background:var(--page);color:var(--ink);font:17px/1.55 Figtree,system-ui,-apple-system,"Segoe UI",sans-serif;overflow-x:clip}
main{max-width:1240px;margin:0 auto;padding:16px 16px 60px}
header{background:var(--band);border-left:8px solid var(--acc);border-radius:10px;padding:12px 14px;display:flex;flex-wrap:wrap;gap:10px 24px;align-items:end;justify-content:space-between}
h1{font-size:32px;line-height:1.1;margin:0;font-weight:800}
.sub{color:var(--ink2);margin:4px 0 0;font-size:15px}
.badge{background:var(--acc);color:var(--bg);border-radius:6px;padding:1px 7px;font-weight:700;white-space:nowrap}
.hbtns{display:flex;gap:6px;flex-wrap:wrap}
button{font:inherit;font-size:15px;min-height:40px;padding:6px 12px;border-radius:9px;border:1px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer}
button:hover{border-color:var(--acc)}button:focus-visible,a:focus-visible,summary:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
#map .lab:focus-visible{outline:none}#map .lab:focus-visible circle{stroke:var(--ink);stroke-width:3}
button.pri{background:var(--acc);border-color:var(--acc);color:var(--bg);font-weight:700}
button.rs{border-color:var(--redl);color:var(--red);font-weight:700}
button[aria-pressed=true]{background:var(--accbg);border-color:var(--acc);font-weight:700}
button:disabled{cursor:not-allowed}
nav{position:sticky;top:0;z-index:5;background:var(--page);display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 14px;padding:6px 0}
nav a{flex:none;color:var(--ink);text-decoration:none;font-weight:600;font-size:14px;padding:5px 10px;border:2px solid;border-radius:999px}
nav a.t0{border-color:var(--gray);background:var(--tgray)}nav a.t1{border-color:var(--p1);background:var(--q1)}
nav a.t2{border-color:var(--p2);background:var(--q2)}nav a.t3{border-color:var(--p3);background:var(--q3)}nav a.t4{border-color:var(--p5);background:var(--q5)}
section{background:var(--bg);border:1px solid var(--line);border-radius:16px;padding:18px;margin:0 0 22px}
html{scroll-padding-top:%(pad)dpx}html.ringed{scroll-padding-top:%(padring)dpx}
.kicker{margin:0;font-size:14px;font-weight:700;color:var(--ink2);text-transform:uppercase;letter-spacing:.04em}
section h2{font-size:26px;line-height:1.15;margin:2px 0 12px;padding-left:10px;border-left:6px solid var(--acc)}
.small{font-size:15px;color:var(--ink2);margin:8px 0 0}
.more{min-height:32px;padding:2px 12px;font-size:14px;border-radius:999px;margin-top:8px;font-weight:700;color:var(--acc);border-color:var(--acc)}
.more[aria-expanded=true]{background:var(--accbg)}
/* start here */
.start{border:3px solid var(--acc);background:var(--band);margin-top:14px}
.sgrid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:22px;align-items:start}
.start h2{font-size:30px}
.bigc1{display:flex;gap:16px;align-items:center;text-decoration:none;color:var(--bg);background:var(--acc);border-radius:16px;padding:14px 18px;max-width:560px}
.bigc1:hover{filter:brightness(1.08)}
.bigid{font-size:40px;font-weight:800;line-height:1;background:var(--bg);color:var(--acc);border-radius:12px;padding:10px 14px}
.bigt{font-size:22px;font-weight:800;line-height:1.2}.bigt small{display:block;font-size:15px;font-weight:600;margin-top:4px}
.then{margin:14px 0 6px;font-weight:700}
.schips{display:flex;flex-wrap:wrap;gap:8px}
.schip{text-decoration:none;color:var(--ink);background:var(--bg);border:2px solid var(--p1);border-radius:999px;padding:4px 12px;font-size:15px}
.schip b{color:var(--p1);margin-right:4px}
.what{background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:12px 16px}
.what h3{margin:0;font-size:20px}
.wi{display:grid;grid-template-columns:40px minmax(0,1fr);gap:12px;align-items:start;margin-top:12px}
.wi b{display:block;font-size:17px}.wi span{display:block;font-size:15.5px;color:var(--ink2)}
.ico{width:40px;height:40px}
.ic-b{fill:var(--q1);stroke:var(--volt);stroke-width:1.5}.ic-g{fill:var(--q2);stroke:var(--pow);stroke-width:1.5}.ic-r{fill:var(--q4);stroke:var(--curr);stroke-width:1.5}
.ic-f{fill:var(--volt)}.ic-s{fill:none;stroke:var(--ink);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
/* opening steps */
.steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.step{border-top:6px solid;border-radius:12px;padding:12px 14px;background:var(--panel)}
.step h3{margin:2px 0 4px;font-size:19px;line-height:1.2}
.sk{margin:0;font-size:14px;font-weight:700;color:var(--ink2)}
.step .eq{margin:0 0 6px;font-size:18px;font-weight:700}
.stx{margin:0;font-size:15.5px}
.r1{border-color:var(--p1)}.r2{border-color:var(--p2)}.r0{border-color:var(--gray)}.r6{border-color:var(--p6)}
/* map */
.fig{background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:8px}
.fig svg{display:block;width:100%%;height:auto}
.swipe{display:none}.maphint{margin:0 0 8px;font-size:15.5px;color:var(--ink2)}
.nw{white-space:nowrap}sub,sup{font-size:.87em}
.count{font-size:15px;font-weight:700;color:var(--ink2);margin-left:4px}
.tnote{font-size:14.5px;color:var(--ink2);margin:6px 0 0}
.ringkey{position:sticky;top:52px;z-index:4;background:var(--accbg);border:2px solid var(--acc);border-radius:10px;padding:4px 10px;margin:0 0 12px;font-size:15.5px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.ringkey button{min-height:32px;padding:2px 12px}
button[aria-disabled=true]{color:var(--gray);border-style:dashed;cursor:not-allowed}
svg text{font-family:Figtree,system-ui,sans-serif}
.pk{font-size:14px;font-weight:800;letter-spacing:.05em}.pt{font-size:17px;font-weight:800;fill:var(--ink)}.pw{font-size:14px;fill:var(--ink2)}
.bt{font-size:14px;font-weight:700;fill:var(--ink2)}.brkl{stroke:var(--gray);stroke-width:2;stroke-dasharray:6 6}
.ln{font-size:15px;font-weight:800;fill:var(--bg);pointer-events:none}
.lab{cursor:pointer}.lab circle{stroke:var(--bg);stroke-width:2}
.pbox rect{stroke-width:2}
.pr1{fill:var(--q1);stroke:var(--p1)}.pr2{fill:var(--q2);stroke:var(--p2)}.pr3{fill:var(--q3);stroke:var(--p3)}
.pr4{fill:var(--q4);stroke:var(--p4)}.pr5{fill:var(--q5);stroke:var(--p5)}.pr6{fill:var(--q6);stroke:var(--p6)}
.thumb .wire,.thumb .axis{fill:none;stroke:var(--wire);stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.thumb .res,.thumb .coil{fill:none;stroke:var(--wire);stroke-width:2;stroke-linejoin:round}
.thumb .el{fill:var(--bg);stroke:var(--wire);stroke-width:2}
.thumb .plate{stroke:var(--wire);stroke-width:2.6}.thumb .blade{stroke:var(--wire);stroke-width:2;stroke-linecap:round}
.thumb .node{fill:var(--wire)}.thumb .term{fill:var(--bg);stroke:var(--wire);stroke-width:2}
.thumb .vnode{fill:var(--volt)}.thumb .vlt{stroke:var(--volt);stroke-width:2}
.thumb .cur{fill:var(--curr)}.thumb .curl{stroke:var(--curr);stroke-width:2}
.thumb .pw2{stroke:var(--pow);stroke-width:3}.thumb .pw3{stroke:var(--pow);stroke-width:4}.thumb .dsh{stroke-dasharray:5 4}
.thumb .ang{fill:none;stroke:var(--ink);stroke-width:1.5}
.thumb .volt{fill:none;stroke:var(--volt);stroke-width:2.6}.thumb .fin{stroke:var(--gray);stroke-width:1.5;stroke-dasharray:4 4}
.thumb .ax2{stroke:var(--ink);stroke-width:1.6}.thumb .pole{stroke:var(--curr);stroke-width:2.6}
.tht{font-size:14px;font-weight:700;fill:var(--ink)}.tsv{font-size:16px;font-weight:700}.tsub{font-size:13px}.vlt-t{fill:var(--volt)}.pow-t{fill:var(--pow)}
.arc{fill:none;stroke-width:4;display:none}.arc.on{display:inline}
.dot{display:none}.dot.on{display:inline}
%(srccls)s
.fp1{fill:var(--p1)}.fp2{fill:var(--p2)}.fp3{fill:var(--p3)}.fp4{fill:var(--p4)}.fp5{fill:var(--p5)}.fp6{fill:var(--p6)}
.px1{fill:var(--p1);color:var(--p1)}.px2{fill:var(--p2);color:var(--p2)}.px3{fill:var(--p3);color:var(--p3)}
.px4{fill:var(--p4);color:var(--p4)}.px5{fill:var(--p5);color:var(--p5)}.px6{fill:var(--p6);color:var(--p6)}
#map.focus .pbox.off rect{fill:var(--tgray);stroke:var(--gray)}
#map.focus .pbox.off .pk{fill:var(--ink2)}
#map.focus .pbox.off .thumb>*:not(text){opacity:.45}
#map.focus .lab.off circle{fill:var(--bg);stroke:var(--gray);stroke-width:1.5}
#map.focus .lab.off .ln{fill:var(--ink2)}
#map .lab.on circle{animation:pulse 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.frozen #map .lab.on circle{animation:none}
@keyframes pulse{50%%{transform:scale(1.18)}}
.nar{margin-top:8px;background:var(--q1);border-left:5px solid var(--acc);border-radius:8px;padding:8px 12px;font-size:16.5px;min-height:4.6em}
.cue{display:inline-block;border-radius:4px;background:var(--acc);color:var(--bg);font-weight:800;font-size:14px;padding:1px 8px;margin-right:10px;letter-spacing:.02em}
.nlecs{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.nlec{text-decoration:none;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:999px;padding:2px 10px;font-size:15px;font-weight:800;min-width:3.2em;text-align:center}
.ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}
.ctl .pos{color:var(--ink2);font-size:15px;margin-left:6px}
#play{min-width:7.2em}
.mot-off{display:none}
.bar{height:6px;border-radius:3px;background:var(--line);margin-top:6px;overflow:hidden}
.bar span{display:block;height:100%%;width:0;background:var(--acc);transition:width .3s}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 0;align-items:center}.chips .w{font-size:14px;font-weight:700;color:var(--ink2)}
.chips button{min-height:32px;padding:3px 10px;font-size:14px;border-radius:999px}
.mapgrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start;margin-top:12px}
.side{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.side h3{margin:0 0 8px;font-size:18px;padding-bottom:4px;border-bottom:2px solid var(--line)}
.key{margin:0 0 10px;padding-left:18px;font-size:15px;color:var(--ink2)}.key li{margin:2px 0}
.clist,.conn{list-style:none;margin:0;padding:0}
.clist li{margin:0 0 6px}
.cb{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:8px;align-items:center;text-align:left;width:100%%;min-height:40px;padding:5px 8px;font-size:15px;line-height:1.3}
.cb .cft{font-weight:700;font-size:14px;color:var(--ink2)}.cb .crs{grid-column:2}
.cn{display:inline-grid;place-items:center;min-width:26px;height:26px;border-radius:50%%;color:var(--bg);font-weight:800;font-size:14px;grid-row:span 2;padding:0 4px}
.conn li{margin:0 0 4px}.conn .cb{font-size:14.5px}.conn .cn{grid-row:auto}
/* timeline */
.tlh{margin:22px 0 8px;font-size:20px}
.tline{display:grid;grid-template-columns:repeat(16,minmax(0,1fr));gap:4px}
.band{grid-row:1;border-radius:8px;padding:3px 6px;font-size:13.5px;font-weight:800;color:var(--bg);text-align:center;white-space:nowrap}
.bp1{background:var(--p1)}.bp2{background:var(--p2)}.bp3{background:var(--p3)}.bp4{background:var(--p4)}.bp5{background:var(--p5)}.bp6{background:var(--p6)}
.band.bx{background:var(--bg);color:var(--ink2);border:2px dashed var(--gray);padding:1px 2px}
.wcell{grid-row:2;border:2px solid;border-radius:10px;padding:4px 3px 6px;display:flex;flex-direction:column;align-items:center;gap:4px}
.wp1{border-color:var(--p1);background:var(--q1)}.wp2{border-color:var(--p2);background:var(--q2)}.wp3{border-color:var(--p3);background:var(--q3)}
.wp4{border-color:var(--p4);background:var(--q4)}.wp5{border-color:var(--p5);background:var(--q5)}.wp6{border-color:var(--p6);background:var(--q6)}
.w0{border-color:var(--gray);border-style:dashed;background:var(--bg)}
.wnum{font-size:13.5px;font-weight:700;color:var(--ink);text-decoration:none;white-space:nowrap}
.wph{display:none}
@media(max-width:1300px) and (min-width:901px){.wk{display:block;line-height:1.1}.wnum{text-align:center}}
.wchip{display:block;text-decoration:none;font-size:14px;font-weight:800;color:var(--bg);border-radius:6px;padding:1px 6px;min-width:3em;text-align:center}
.lp1.wchip{background:var(--p1)}.lp2.wchip{background:var(--p2)}.lp3.wchip{background:var(--p3)}.lp4.wchip{background:var(--p4)}.lp5.wchip{background:var(--p5)}.lp6.wchip{background:var(--p6)}
.wnone{font-size:13.5px;color:var(--ink2);text-align:center}
.gs1{grid-column-end:span 1}.gs2{grid-column-end:span 2}.gs3{grid-column-end:span 3}.gs5{grid-column-end:span 5}
%(gc)s
/* phases */
.phase{display:grid;grid-template-columns:minmax(0,290px) minmax(0,1fr);gap:16px;border:1px solid var(--line);border-left:8px solid;border-radius:12px;padding:12px 14px;margin:0 0 14px;background:var(--bg)}
.pp1{border-left-color:var(--p1)}.pp2{border-left-color:var(--p2)}.pp3{border-left-color:var(--p3)}.pp4{border-left-color:var(--p4)}.pp5{border-left-color:var(--p5)}.pp6{border-left-color:var(--p6)}
.pnum{margin:0;font-size:14px;font-weight:800;text-transform:uppercase;letter-spacing:.04em}
.phead h3{font-size:22px;margin:2px 0 6px}
.pwhat{margin:0;font-size:16px}
.bl{margin:8px 0 4px;font-size:15px}
.week{margin:0 0 10px}
.week h4{margin:0 0 6px;font-size:16px;font-weight:600;color:var(--ink2)}
.wkn{display:inline-block;font-weight:800;color:var(--ink);margin-right:8px}
.lecs{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%%,230px),1fr));gap:8px}
.lec{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:8px;align-items:start;text-decoration:none;color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:7px 9px;background:var(--panel);transition:box-shadow .3s}
.lec:hover{border-color:var(--acc)}
.lid{grid-row:span 2;font-weight:800;font-size:15px;border-radius:7px;padding:1px 6px;color:var(--bg);align-self:start}
.lp1 .lid{background:var(--p1)}.lp2 .lid{background:var(--p2)}.lp3 .lid{background:var(--p3)}.lp4 .lid{background:var(--p4)}.lp5 .lid{background:var(--p5)}.lp6 .lid{background:var(--p6)}
.ltt{font-weight:700;font-size:15.5px;line-height:1.3;text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:3px}
.lwk{font-size:14px;color:var(--ink2)}
.tag{display:inline-block;margin-left:8px;padding:0 6px;border:1px solid var(--ink2);border-radius:6px;font-size:13.5px;font-weight:700;color:var(--ink)}
.lec.hl{box-shadow:0 0 0 3px var(--acc)}
.none{margin:6px 0 0;font-size:15px;color:var(--ink2);border:2px dashed var(--line);border-radius:9px;padding:6px 10px}
.tags{margin:0 0 14px;font-size:15.5px}.tags li{margin:2px 0}
/* evidence */
details.evd summary{cursor:pointer;font-size:20px;font-weight:800;color:var(--ink);padding:4px 0}
details.evd summary span{font-size:15px;font-weight:600;color:var(--ink2);margin-left:8px}
.ev{border-collapse:collapse;width:100%%;font-size:15px;margin-top:8px}
.ev th,.ev td{border-bottom:1px solid var(--line);padding:6px 6px;text-align:left;vertical-align:top}
.ev thead th{font-size:14px;color:var(--ink2)}
.ev tr.grp th{background:var(--tgray);font-size:15px;padding-top:8px}
.ev td:nth-child(2),.ev td:nth-child(3){white-space:nowrap;font-weight:700}
.pn{font-weight:800}
footer{max-width:1240px;margin:0 auto;padding:10px 20px 24px;display:flex;flex-wrap:wrap;gap:6px 24px;justify-content:space-between;font-size:15px;color:var(--ink2)}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}#motion,.mot-on{display:none}.mot-off{display:inline}}
@media(max-width:1120px){.steps{grid-template-columns:repeat(2,minmax(0,1fr))}.mapgrid{grid-template-columns:minmax(0,1fr)}}
@media(max-width:900px){.tline{grid-template-columns:repeat(4,minmax(0,1fr))}.band{display:none}
 .wcell{grid-row:auto;grid-column:auto!important}.wph{display:inline}}
@media(max-width:820px){.phase,.sgrid{grid-template-columns:minmax(0,1fr)}header h1{font-size:25px}nav{position:static}
 .figscroll{overflow-x:auto}.figscroll svg{min-width:%(figmin)dpx}.swipe{display:inline}.ringkey{top:0}html{scroll-padding-top:%(padphone)dpx}html.ringed{scroll-padding-top:%(padphonering)dpx}
 .tline{grid-template-columns:repeat(2,minmax(0,1fr))}
 .ev thead{display:none}.ev,.ev tbody,.ev tr,.ev td,.ev th{display:block;width:100%%}.ev tr{border-bottom:1px solid var(--line);padding:4px 0}
 .ev td{border:0;padding:2px 4px}.ev td:nth-child(2),.ev td:nth-child(3){display:inline-block;width:auto;white-space:normal}
 .ev td:nth-child(3)::before{content:"→ "}}
@media(max-width:560px){.steps{grid-template-columns:minmax(0,1fr)}.bigid{font-size:30px}.bigt{font-size:19px}}
@media(max-width:480px){h1{font-size:24px}section{padding:12px}main{padding:10px 8px 40px}.start h2{font-size:24px}}
'''
# ═══ SCRIPT ═══
JS_TEMPLATE = r'''/* ═══ CIRCUITS ROADMAP %(version)s SCRIPT ═══
   TOC: CONSTANTS · DOM AND DATA · HELPERS · THEME, ANIMATION AND MORE · MAP STATE · CONNECTION MODE · TOUR PLAYER · START
   No markup is ever parsed: text is set with textContent, links built with createElement, state kept in classes. */
'use strict';
/* ═══ CONSTANTS ═══ */
const WPM_SILENT = %(wpm)d;            /* words per minute: a stage's reading time, then the next stage */
const MS_PER_MIN = 60000;              /* milliseconds in a minute */
const MIN_STAGE_MS = 2500;             /* shortest stage, ms */
const TICK_MS = 1000;                  /* countdown refresh, ms */
const MS_PER_S = 1000;                 /* milliseconds in a second */
const PERCENT = 100;                   /* progress in whole percent; build.py writes one .pgN width rule for every value the
                                          tour stages and the connections can reach, from the same data, and checks it */
const ALL_PHASES = [1, 2, 3, 4, 5, 6];
const PICK_GAP_PX = 8;                 /* px between the sticky bar and the map after a connection is chosen below it */
const REVEAL_PAD = 12;                 /* px kept beyond the lit end when the map scrolls itself */
const SCROLL_TOL_PX = 1;               /* px of rounding allowed before the map counts as wider than its box */
const HALF = 0.5;                      /* the middle of a width */
const NO_CHIP = -1;                    /* no tour chip pressed (connection mode) */
const NOBREAK = new RegExp(%(nobreak)s, 'g');   /* units kept on one line: s-domain words, equations, ranges */

/* ═══ DOM AND DATA ═══ */
/** Parse one of the page's JSON data blocks (tourData, arcData, lecData), written by build.py. */
function data(id) { return JSON.parse(document.getElementById(id).textContent); }
const STAGES = data('tourData'), ARC = data('arcData'), LECS = data('lecData');
const N_ARCS = Object.keys(ARC).length;   /* number of connections, from the data */
const root = document.documentElement, map = document.getElementById('map');
const nar = document.getElementById('narTxt'), cue = document.getElementById('narCue'), nlecs = document.getElementById('narLecs');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ═══ HELPERS ═══ */
/** Set el's text, with each no-break unit in a nowrap span (built with createElement, no markup parsed). */
function setText(el, text) {
  el.replaceChildren();
  let at = 0;
  for (const m of text.matchAll(NOBREAK)) {
    el.append(document.createTextNode(text.slice(at, m.index)));
    const sp = document.createElement('span'); sp.className = 'nw'; sp.textContent = m[0];
    el.append(sp);
    at = m.index + m[0].length;
  }
  el.append(document.createTextNode(text.slice(at)));
}
/** x held inside lo to hi. */
function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
/** Mark the connection buttons of connection k as pressed and all others as not (k = 0: none). */
function pressConn(k) { document.querySelectorAll('button.cb').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.k === k))); }

/* ═══ THEME, ANIMATION AND MORE ═══ */
/** Switch between the light view (default) and the dark view. */
function toggleTheme() {
  const dark = root.dataset.theme !== 'dark';
  root.dataset.theme = dark ? 'dark' : 'light';
  document.getElementById('theme').setAttribute('aria-pressed', String(dark));   /* fixed label "Dark view" */
}
/** Stop or restart the pulsing of the lit arrow numbers (WCAG 2.2 SC 2.3.3); under reduced motion the button is not shown. */
function toggleMotion() {
  const on = document.body.classList.toggle('frozen');
  document.getElementById('motion').setAttribute('aria-pressed', String(on));   /* fixed label "Pause animation" */
}
/** Open or close the region a More button controls. */
function toggleMore(b) {
  const r = document.getElementById(b.getAttribute('aria-controls'));
  const open = b.getAttribute('aria-expanded') !== 'true';
  b.setAttribute('aria-expanded', String(open));
  b.textContent = open ? 'Less' : 'More';
  r.hidden = !open;
}

/* ═══ MAP STATE ═══ */
/** Light phases `focus` and arrows `arcs`; badge `picked` (0: none) reads as pressed; all is plain when nothing is chosen. */
function setMap(focus, arcs, picked) {
  const whole = focus.length === ALL_PHASES.length && arcs.length === 0;
  map.classList.toggle('focus', !whole);
  map.querySelectorAll('.pbox').forEach(g => g.classList.toggle('off', !whole && !focus.includes(+g.dataset.ph)));
  map.querySelectorAll('.arc,.dot,.lab').forEach(g => {
    const k = +g.dataset.k;
    g.classList.toggle('off', !whole && !arcs.includes(k));
    g.classList.toggle('on', arcs.includes(k));
  });
  map.querySelectorAll('.lab').forEach(g => g.setAttribute('aria-pressed', String(+g.dataset.k === picked)));
  reveal();
}
/** On a narrow screen, scroll the map sideways so the lit phases and arrows are in view. */
function reveal() {
  const box = map.parentElement;
  if (box.scrollWidth <= box.clientWidth + SCROLL_TOL_PX) return;
  const lit = [...map.querySelectorAll('.pbox:not(.off) > rect:first-of-type, .arc.on, .lab.on')];
  if (!lit.length || !map.classList.contains('focus')) return;
  const b0 = box.getBoundingClientRect();
  let lo = Infinity, hi = -Infinity;
  lit.forEach(e => { const r = e.getBoundingClientRect(); lo = Math.min(lo, r.left); hi = Math.max(hi, r.right); });
  const wide = hi - lo > box.clientWidth;          /* too wide: show the arrival end, where the arrowheads are */
  const want = wide ? hi - b0.left + box.scrollLeft - box.clientWidth + REVEAL_PAD
                    : (lo + hi) * HALF - b0.left + box.scrollLeft - box.clientWidth * HALF;
  box.scrollLeft = Math.max(0, want);
}
/** Set the position line, the progress bar (frac of the way, 0 to 1) and the pressed chip. */
function setPosition(text, frac, chipIndex, connLabel) {
  document.getElementById('pos').textContent = text;
  document.getElementById('progI').className = 'pg' + Math.round(frac * PERCENT);
  document.querySelectorAll('#chips button.stg').forEach((b, j) => b.setAttribute('aria-pressed', String(j === chipIndex)));
  const cc = document.getElementById('connChip');
  cc.hidden = !connLabel;
  cc.textContent = connLabel || '';
  cc.setAttribute('aria-pressed', String(!!connLabel));
}

/* ═══ CONNECTION MODE ═══ */
let shownArc = 0;
/** Outline the lectures of connection k in "Every lecture" and say so in its key line (0 clears both and hides the line). */
function ringLectures(k) {
  const ids = k ? ARC[String(k)].lecs : [];
  document.querySelectorAll('a.lec').forEach(a => a.classList.toggle('hl', ids.includes(a.dataset.id)));
  document.getElementById('ringKey').hidden = !k;
  root.classList.toggle('ringed', !!k);   /* more scroll padding while the outline line is shown */
  document.getElementById('ringTxt').textContent = k ? 'Outlined below: the ' + ids.length + ' lectures of connection ' + k
    + ' (Phase ' + ARC[String(k)].from + ' → Phase ' + ARC[String(k)].to + ').' : '';
}
/** Label Back and Next for what they step through (tour stages or connections), and mark them unavailable at the ends. */
function labelSteps(conn) {
  const back = document.getElementById('back'), next = document.getElementById('next');
  back.setAttribute('aria-label', conn ? 'Previous connection' : 'Back one stage');
  next.setAttribute('aria-label', conn ? 'Next connection' : 'Next stage');
  back.setAttribute('aria-disabled', String(conn ? shownArc === 1 : stage === 0));
  next.setAttribute('aria-disabled', String(conn ? shownArc === N_ARCS : stage === STAGES.length - 1));
}
/** Show connection k in the narration box: its sentence and its lectures as links. */
function narrateArc(k) {
  const a = ARC[String(k)];
  cue.textContent = 'Connection ' + k;
  setText(nar, 'Phase ' + a.from + ' → Phase ' + a.to + ': ' + a.say);
  nlecs.replaceChildren();
  a.lecs.forEach(id => {
    const l = document.createElement('a');
    l.className = 'nlec'; l.href = LECS[id].href;
    l.textContent = id;
    l.setAttribute('aria-label', id + ', ' + LECS[id].title);
    nlecs.appendChild(l);
  });
  nlecs.hidden = false;
}
/** Show connection k (1 to N_ARCS): map, narration, counter, chip, outlines; Back and Next then step through connections. */
function setArc(k) {
  setPlaying(false);
  shownArc = k;
  pressConn(k);
  ringLectures(k);
  const a = ARC[String(k)];
  setMap([a.from, a.to], [k], k);
  narrateArc(k);
  setPosition('Connection ' + k + ' of ' + N_ARCS, k / N_ARCS, NO_CHIP, 'Connection ' + k);
  labelSteps(true);
}
/** Toggle connection k from any of its controls; choosing it again returns to the tour stage. */
function showArc(k) { if (shownArc === k) show(stage); else setArc(k); }
/** Choose connection k from below the map (the list or a phase row), then bring the map and narration into view. */
function pickArc(k) {
  showArc(k);
  if (!shownArc) return;
  const nav = document.querySelector('nav');
  const bar = getComputedStyle(nav).position === 'sticky' ? nav.getBoundingClientRect().height : 0;
  const top = map.parentElement.getBoundingClientRect().top + window.scrollY - bar - PICK_GAP_PX;
  window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
}
/** Back (d = −1) or Next (d = +1): through the connections in connection mode, else through the tour stages. */
function step(d) {
  if (shownArc) { const k = clamp(shownArc + d, 1, N_ARCS); if (k !== shownArc) setArc(k); return; }
  const i = clamp(stage + d, 0, STAGES.length - 1);
  if (i !== stage) go(i);
}

/* ═══ TOUR PLAYER ═══ */
let stage = 0, playing = false, timer = 0, ticker = 0, due = 0;
let pending = null, heldMs = 0;   /* the stage timer's next step, and the ms it had left when the page was hidden */
/** Show, while the tour plays by itself, how many seconds this stage has left. */
function tick() {
  const left = Math.ceil((due - Date.now()) / MS_PER_S);
  document.getElementById('count').textContent = playing && due && left > 0 ? 'next stage in ' + left + ' s' : '';
}
/** The reading time of the current stage, ms. */
function stageMs() { return Math.max(MIN_STAGE_MS, STAGES[stage].text.split(/\s+/).length / WPM_SILENT * MS_PER_MIN); }
/** Call next after ms (default: the stage's reading time), with a countdown; while the page is hidden, only hold the time. */
function wait(next, ms = stageMs()) {
  pending = next;
  if (document.hidden) { heldMs = ms; due = 0; return; }
  heldMs = 0;
  due = Date.now() + ms;
  timer = setTimeout(() => { pending = null; next(); }, ms);
  ticker = setInterval(tick, TICK_MS);
  tick();
}
/** Stop the stage timer and its countdown, and forget any held time. */
function hush() { clearTimeout(timer); clearInterval(ticker); due = 0; pending = null; heldMs = 0; tick(); }
/** While the page is hidden the playing tour holds its stage; shown again, it goes on with the time the stage had left. */
function onVisibility() {
  if (!playing || !pending) return;
  if (document.hidden && due) {
    const next = pending, ms = Math.max(0, due - Date.now());
    hush();
    pending = next; heldMs = ms;
  } else if (!document.hidden && !due) {
    wait(pending, heldMs);
  }
}
/** Play the current stage: wait its reading time, then go on unless it was the last. */
function run() {
  hush();
  wait(() => { if (!playing) return; if (stage < STAGES.length - 1) { show(stage + 1); run(); } else setPlaying(false); });
}
/** Show stage i of the tour: map, narration, position, chips, progress. */
function show(i) {
  stage = clamp(i, 0, STAGES.length - 1);
  const s = STAGES[stage];
  shownArc = 0;
  pressConn(0);
  ringLectures(0);
  setMap(s.focus, s.arcs, 0);
  cue.textContent = s.chip;
  setText(nar, s.text);
  nlecs.replaceChildren(); nlecs.hidden = true;
  setPosition('Stage ' + (stage + 1) + ' of ' + STAGES.length, (stage + 1) / STAGES.length, stage, '');
  labelSteps(false);
}
/** Set the Play/Pause state and its button. */
function setPlaying(on) {
  playing = on;
  const b = document.getElementById('play');
  b.textContent = on ? '❚❚ Pause' : '▶ Play';
  b.setAttribute('aria-label', on ? 'Pause the tour' : 'Play the tour');   /* changing label, so no aria-pressed */
  if (on) run(); else hush();
}
/** Go to stage i; keep playing if the tour was playing. */
function go(i) { show(i); if (playing) run(); }

/* ═══ START ═══ */
document.getElementById('theme').addEventListener('click', toggleTheme);
document.getElementById('motion').addEventListener('click', toggleMotion);
document.querySelectorAll('button.more').forEach(b => b.addEventListener('click', () => toggleMore(b)));
document.querySelectorAll('button.cb').forEach(b => b.addEventListener('click', () => pickArc(+b.dataset.k)));
document.getElementById('ringClear').addEventListener('click', () => show(stage));
map.querySelectorAll('.lab').forEach(g => {
  g.addEventListener('click', () => showArc(+g.dataset.k));
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showArc(+g.dataset.k); } });
});
document.getElementById('connChip').addEventListener('click', () => showArc(shownArc));
document.getElementById('play').addEventListener('click', () => { if (shownArc) show(stage); setPlaying(!playing); });
document.getElementById('back').addEventListener('click', () => step(-1));
document.getElementById('next').addEventListener('click', () => step(1));
document.getElementById('restart').addEventListener('click', () => { show(0); setPlaying(true); });
document.querySelectorAll('#chips button.stg').forEach((b, j) => b.addEventListener('click', () => go(j)));
document.addEventListener('visibilitychange', onVisibility);
show(0);
'''


def js():
    """The page script (the tour plays as text at reading pace)."""
    return JS_TEMPLATE % dict(version=VERSION, wpm=WPM_SILENT, nobreak=NOBREAK_JS)


PERCENT = 100   # progress in whole percent, as the script rounds it


def progress_values():
    """Every whole percent the progress bar can show: each tour stage k/len(TOUR) and each connection k/len(ARCS), rounded half up."""
    half_up = lambda x: int(math.floor(x + 0.5))
    return sorted({half_up(PERCENT * (j + 1) / len(TOUR)) for j in range(len(TOUR))}
                  | {half_up(PERCENT * k / len(ARCS)) for k in range(1, len(ARCS) + 1)})


def extra_css():
    """Progress widths (one class per percent the bar can show) and grid-column starts (the CSP allows no inline style)."""
    return ('/* progress widths, one per value the tour and the connections reach (build.py, progress_values) */'
            + ''.join('.bar span.pg%d{width:%d%%}' % (f, f) for f in progress_values()),
            ''.join('.gc%d{grid-column-start:%d}' % (c, c) for c in range(1, N_WEEKS + 1)))


# ═══ PAGE ═══
def page():
    """Assemble the release page and its CSP; return the page and the script and style hashes."""
    prog, gc = extra_css()
    src = sorted({a for a, *_ in ARCS})       # phases that send arrows: only their arrow and number colours are needed
    srccls = ''.join('.sp%d{stroke:var(--p%d)}.fp%d-bg{background:var(--p%d)}' % (n, n, n, n) for n in src)
    css = font_face() + CSS % dict(light=theme_vars(LIGHT), dark=theme_vars(DARK), gc=gc, figmin=FIG_MIN_PX, srccls=srccls,
                                   pad=SCROLL_PAD, padring=SCROLL_PAD_RING, padphone=SCROLL_PAD_PHONE,
                                   padphonering=SCROLL_PAD_PHONE_RING) + prog
    arc_data = {str(k + 1): dict(from_=a, to=b, say=say, lecs=sorted({i for f, t, _, _ in rows for i in ids_in(f) + ids_in(t)},
                                                                       key=lambda x: (int(re.sub(r'\D', '', x)), x)))
                for k, (a, b, r, say, rows) in enumerate(ARCS)}
    arc_json = json.dumps(arc_data, ensure_ascii=False).replace('"from_"', '"from"')
    lec_json = json.dumps({i: dict(href=href(i), title=L['title']) for i, L in LEC.items()}, ensure_ascii=False)
    tour_json = json.dumps(TOUR, ensure_ascii=False, indent=1)
    assert set(progress_values()) == {int(m) for m in re.findall(r'\.pg(\d+)\{', prog)}, 'a progress value has no width rule'
    script = js()
    sha = lambda s: "'sha256-%s'" % base64.b64encode(hashlib.sha256(s.encode('utf8')).digest()).decode()
    csp = ("default-src 'none'; script-src %s; style-src %s; font-src data:; img-src data:; base-uri 'none'; form-action 'none'"
           % (sha(script), sha(css)))
    chips = ''.join('<button type="button" class="stg" aria-pressed="false" aria-label="Show stage %d of %d: %s">%s</button>'
                    % (j + 1, len(TOUR), E(s['chip']), E(s['chip'])) for j, s in enumerate(TOUR))
    title = 'The Circuits Roadmap ' + VERSION
    tour_note = ('The tour is text, not sound: Play shows each stage for its reading time and moves on by itself, with a countdown; '
                 'it waits while this page is out of sight. Back and Next step it by hand; after you choose a connection they '
                 'step through the connections.')
    tag_list = ('<ul class="tags"><li><span class="tag">AC</span> the lecture also works with phasors and impedance, '
                'which you meet in Week 2 (C5, C6).</li><li><span class="tag">s</span> the lecture works in the s-domain, '
                'which you meet in Weeks 13–14 (C27, C29).</li></ul>')
    body = f'''<!DOCTYPE html>
<!-- The Circuits Roadmap {VERSION}
     Version: {VERSION}
     Released: {RELEASED}
     From: v2.0.29 (published 31 Dec 2026)
     Changelog: v2.0.30: the lecture leftovers (Doug, 31 Dec 2026: "great - please finish all the lectures and then maybe we can start on solutions"): C31 Mesh Analysis in the s-Domain v2.1.6 (right source label),
     C18b AC Circuits Two Ways v1.0.13 (phase boxes) and course-page links in C21, C24, C25, C26, C27, C28, C29 and C30, and the links-only cascade after them:
     C1 v2.1.15, C2 v2.1.15, C4 v2.1.15, C3a v3.6.23, C3b v3.6.23, C5 v2.1.15, C6 v2.2.3, C7 v2.2.3, C8 v2.1.15, C9 v2.1.15, C10 v2.1.15, C11 v2.1.15, C12 v2.1.15, C13 v1.1.15, C14 v1.1.15, C15 v2.0.18, C16 v2.0.17, C16b v2.0.9, C17 v2.0.16, C18 v2.0.14, C18b v1.0.13, C20 v2.0.12, C20b v1.0.10, C21 v1.0.20, C22 v2.0.7, C23 v1.0.6, C24 v1.0.6, C25 v1.1.6, C25b v2.1.7, C26 v1.1.6, C26b v2.1.7, C27 v1.0.19, C27b v1.0.10, C28 v1.1.6, C29 v1.1.6, C30 v1.1.6, C31 v2.1.6, C32 v2.0.10, C32b v1.0.9. The file links follow; no quote changes; 39 lectures.
     Also (Doug, 31 Dec 2026: "Fix both, live today"): the Idea 2 card says twelve lectures in Weeks 3–11 use impedance, as the tour does (it said ten and left out
     C18b and C20b): C8–C12, C14, C16, C18b, C20b, C21, C23, C24; C18b gets the AC tag (it solves one AC circuit with phasors and impedances). No other change.
     ECE 2003 Circuit Analysis. Owner Claude: Claude Code (author). Built by build.py in ece-2003/Circuits_Roadmap_src/ from its data/ folder.
     Supersedes Circuits_Roadmap_v2.0.29.html (published). Lecture list: data/lectures.json (the ece-2003/index.html schedule plus the Week 12 additions);
     connections quoted from the built lectures.
     Model: a schematic map, not to scale; each thumbnail is redrawn small from a figure in that phase's lectures. -->
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="version" content="{VERSION}">
<title>{title}</title>
<style>{css}</style>
</head>
<body>
<main>
<header>
<div><h1>The Circuits Roadmap</h1>
<p class="sub">ECE 2003 Circuit Analysis · {N_LECTURES} lectures · <span class="nw">Weeks 1–16</span> · <span class="badge">{VERSION}</span></p></div>
<div class="hbtns"><button type="button" id="motion" aria-pressed="false" aria-describedby="motionWhat">Pause animation</button>
<button type="button" id="theme" aria-pressed="false">Dark view</button></div>
</header>
{start_here()}
<nav aria-label="Sections"><a class="t0" href="#start">Start here</a><a class="t1" href="#opening">The idea</a>
<a class="t2" href="#map-s">The map and tour</a><a class="t3" href="#phases">Every lecture</a><a class="t4" href="#evidence">Evidence</a></nav>
{opening()}
<section id="map-s" aria-labelledby="mapH">
<p class="kicker">The map</p>
<h2 id="mapH">Six phases, and what each takes from the earlier ones</h2>
<p class="maphint">Choose a numbered badge, on the map or in the list of connections, to draw its arrow and read what carries over.<span class="swipe"> The map is wider than this screen: swipe it sideways. The tour and the connections move it for you.</span></p>
<div class="fig figscroll">{svg_map()}</div>
<div class="player" data-p="tour">
<div class="ctl"><button type="button" class="rs" id="restart" aria-label="Restart the tour from stage 1">↺ Restart</button>
<button type="button" id="back" aria-label="Back one stage">◀ Back</button>
<button type="button" class="pri" id="play" aria-label="Play the tour">▶ Play</button>
<button type="button" class="n" id="next" aria-label="Next stage">Next ▶</button><span class="pos" id="pos">Stage 1 of {len(TOUR)}</span><span class="count" id="count" aria-hidden="true"></span></div>
<div class="bar" id="prog"><span id="progI"></span></div>
<div class="chips" id="chips"><span class="w">Tour:</span>{chips}<button type="button" id="connChip" aria-pressed="false" hidden></button></div>
<div class="nar" aria-live="polite"><span class="cue" id="narCue">The idea</span><span id="narTxt"></span><div class="nlecs" id="narLecs" hidden></div></div>
<p class="tnote">{tour_note}</p>
</div>
<div class="mapgrid">
<div class="side"><h3>How to read the map</h3>
<ul class="key"><li>Phases run left to right in week order; the dashed line is the Week 9 break.</li>
<li>A numbered badge above a phase is something it takes from an earlier phase; the badge’s colour is that earlier phase.</li>
<li>Choose a number, here or on the map, to draw its arrow and list its lectures.</li>
<li>Above a phase, the badge from the farthest-back phase sits on the right and its arrow runs highest, so the arrows nest without crossing; that is why the numbers there run right to left.</li>
<li>Phase 6’s picture is the s-plane, σ across and jω up; the crosses are a circuit’s poles, the roots that set its response (C28).</li>
<li id="motionWhat"><span class="mot-on">The lit numbers pulse; Pause animation stops them.</span><span class="mot-off">Your device asks for reduced motion, so the lit numbers do not pulse and there is no Pause animation button.</span></li></ul>
</div>
<div class="side"><h3>Connections</h3>{conn_list()}</div>
</div>
<h3 class="tlh">The sixteen weeks</h3>
{timeline()}
<p class="small">Each chip opens that lecture; each week number jumps to its row below.</p>
</section>

<section id="phases" aria-labelledby="phasesH">
<p class="kicker">Every lecture</p>
<h2 id="phasesH">Every lecture, one click away</h2>
{tag_list}
<p class="ringkey" id="ringKey" hidden><span id="ringTxt"></span> <button type="button" id="ringClear">Clear outline</button></p>
{phase_rows()}
</section>

<section id="evidence" aria-labelledby="evidenceH">
<details class="evd"><summary id="evidenceH">For the curious: the evidence for each link<span>optional</span></summary>
<p class="small">Each row names what carries over and where a lecture says so. Most rows quote the later lecture: its Model and
assumptions, a slide, its summary or its Previous line. A row that quotes the earlier lecture (its Next line or summary) says so,
and “shown by content” means the later lecture works the idea without naming the earlier one. P1 to P6 stand for Phases 1 to 6.</p>
{evidence_table()}
</details>
</section>
</main>
<footer><span><span id="ver">{VERSION}</span> · The Circuits Roadmap · ECE 2003 Circuit Analysis</span><span>{N_LECTURES} lectures, C1 to C32 (no C19; C3 is C3a and C3b; C16b comes before C17; C18b follows C18; C20b follows C20; C25b and C26b follow C25 and C26; C27b follows C27; C32b follows C32), Weeks 1–16</span></footer>
<script type="application/json" id="tourData">{tour_json}</script>
<script type="application/json" id="arcData">{arc_json}</script>
<script type="application/json" id="lecData">{lec_json}</script>
<script>{script}</script>
</body>
</html>
'''
    return protect_html(body), sha(script), sha(css)


def main():
    """Write the release file to --out (a folder, or a file name ending in .html) and print its size, SHA-256 and CSP hashes."""
    ap = argparse.ArgumentParser(description='Build the Circuits Roadmap %s release file.' % VERSION)
    ap.add_argument('--out', required=True, help='output folder, or output file ending in .html')
    path = ap.parse_args().out
    if not path.endswith('.html'):
        path = os.path.join(path, OUT_NAME)
    doc, hjs, hcss = page()
    data = doc.encode('utf8')
    with open(path, 'wb') as f:
        f.write(data)
    print('%s\n  bytes %d  sha256 %s\n  script-src %s\n  style-src %s' % (path, len(data), hashlib.sha256(data).hexdigest(), hjs, hcss))


if __name__ == '__main__':
    main()
