# C3a · Kirchhoff's Current Law v3.0.0 — key numbers for lecture_check (check 11)

The spec is the Director's `10 Tools/ECE2003 Circuit Lectures/Week 01/C3a_Kirchhoffs_Current_Law_v3.0.0_slide_spec.md`
(Dropbox). Its numbers are in a "Key values" table, not the "## Key numbers" section that `scripts/lecture_check.py`
reads, so Claude Code lists here the strings that must appear in the built file, taken from that table and the spec's
slides. The spec itself is unchanged. Every value is recomputed independently in `tests/independent_check.py` (C-4).

## Key numbers

| String | Where it comes from |
|---|---|
| `80/7` | zero crossing of i_r (spec closed forms), slide 5 and Experiment 1 |
| `≈ 11.43` | slide 5 table row, 80/7 A |
| `10.4 amps` | slide 5 narration: battery current with no alternator output |
| `11.43 amps` | slide 5 narration: zero crossing |
| `12 − 18 = −6 A` | slide 3 answer, i_r = i_c − I_alt |
| `cable 0.05 Ω` | netlist label |
| `0.1 Ω` | battery internal resistance |
| `12 V` | battery EMF |
| `i_{r} = −11 A` | slide 6 Your turn (25 A alternator, 14 A loads) |
| `i_{x} = 7 A` | exit ticket 1 |
| `n − 1 = 5` | exit ticket 2 |
