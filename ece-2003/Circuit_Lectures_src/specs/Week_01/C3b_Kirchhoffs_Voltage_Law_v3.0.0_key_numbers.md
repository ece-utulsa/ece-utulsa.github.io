# C3b · Kirchhoff's Voltage Law v3.0.0 — key numbers for lecture_check (check 11)

The spec is the Director's `10 Tools/ECE2003 Circuit Lectures/Week 01/C3b_Kirchhoffs_Voltage_Law_v3.0.0_slide_spec.md`
(Dropbox). It has no "## Key numbers" section in the form `scripts/lecture_check.py` reads, so Claude Code lists here the
strings that must appear in the built file, taken from the spec's models, bridge table and slides. The spec itself is
unchanged. Every value is recomputed independently in `tests/independent_check.py` (C-4).

## Key numbers

| String | Where it comes from |
|---|---|
| `Both give 12.6` | slide 2: v_A by both routes |
| `7 − 4 + 1 = 4` | slide 2: independent loops of the car |
| `6 − 4 + 1 = 3` | slide 6: loops with the blower off |
| `350.7 Ω` | slide 4: gauge at 1000 µε |
| `5.004995 V` | slide 4: v_a at 1000 µε |
| `4.995 mV` | slide 4: v_o at 1000 µε |
| `53.13°` | slide 5: v_s = 10 sin(ωt + 53.13°) |
| `2.25 A` | exit ticket 2, 2 Ω branch |
| `0.75 A` | exit ticket 2, 6 Ω branch |
| `1.31 mV` | exit ticket 3 |
| `8 − 5 + 1 = 4` | exit ticket 1 |
