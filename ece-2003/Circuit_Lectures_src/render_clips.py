#!/usr/bin/env python3
"""Render the narration clips of one lecture (Cn/notes.json) into Cn/clips/ (one mp3 per note segment).

Usage: python3 render_clips.py C1 [--force] [clip ...]   (no clip names: every clip that is missing)
Shell v0.2 lectures (C3a, C3b) also list "branches" in notes.json: one clip b_<key>.mp3 per listed wrong answer.
Voice en-GB-SoniaNeural at rate -4 % (edge-tts; same voice as the Laplace L1-L10 and ECE 3033 narration), then
ffmpeg to mono 24 kHz 32 kbit/s mp3 with no metadata. This step needs the network and is not byte-reproducible;
the rendered clips are committed, and build.py only reads them.
The spoken text is the note text with markup turned into words: a leading watch-cue mark is dropped, _{ab} is read
as its letters, and the symbols listed in SPOKEN are read as words. notes.json may also hold "spoken": {clip name: text},
the words to speak for that clip in place of its screen text (C3a v3.4.0 slide 2: "R one", "i sub s", "equals").
meta.json may name a "voice" (an edge-tts voice; default en-GB-SoniaNeural; voices alternate by lecture, Week 2 briefings
22 Dec 2026) and "respell": [[regex, words], ...], whole-word respellings applied, case-insensitive, to every clip's spoken
text only (Week 2: cosine → "cosign", theta → "thayta", phasor → "fayzer"); meta.json "rate" may override the rate (C16b: "-15%",
the speech rate 0.85 of Doug's page). SHARED_RESPELL then applies to every
lecture's spoken text (Doug, 23 Dec 2026: "voltage" → "voltidge"; i₁, i₂ → "eye one", "eye two", with ′ and ″ read as
"prime" and "double prime"; also once written out as "i 1", "i sub 1" or "i one", lowercase i only). Prints each clip's length and words per minute
(standard N-6: 100-280 wpm).
"""
import asyncio
import json
import os
import re
import subprocess
import sys

import edge_tts

HERE = os.path.dirname(os.path.abspath(__file__))
VOICE, RATE = 'en-GB-SoniaNeural', '-4%'          # default voice; meta.json "voice" overrides it per lecture
CUE_MARKS = '①②③④⑤⑥'
WPM_MIN, WPM_MAX = 100, 280
SPOKEN = [('dw/dq', 'd w by d q'), ('dq/dt', 'd q by d t'), ('q/C', 'q over C'), ('Ω', ' ohms'), ('Σ', 'the sum of '), ('→', ' to '), ('×', ' times '), ('λ', 'lambda'), ('−', 'minus '), ('≈', 'about ')]
SUBSCRIPT_DIGITS = '₀₁₂₃₄₅₆₇₈₉'
DIGIT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
PRIME_WORDS = {'′': ' prime', '″': ' double prime', '': ''}
SHARED_RESPELL = [(r'\bvoltages\b', 'voltidges'), (r'\bvoltage\b', 'voltidge')]   # whole words, any case; spoken text only
I_SUB = re.compile(r'(?<![A-Za-z])i([' + SUBSCRIPT_DIGITS + r'])([′″]?)')               # i₁, i₂′, i₃″ (current symbols)
I_SUB_SPOKEN = re.compile(r'(?<![A-Za-z])i (?:sub )?([0-9])\b')   # the same symbols once written out: "i 1", "i sub 1" (lecture respells)
I_WORD_SPOKEN = re.compile(r'(?<![A-Za-z])i (one|two|three|four|five|six|seven|eight|nine)\b')   # "i one" (case-sensitive: I is a phasor)


def spoken(text):
    """Note text as it should be spoken."""
    if text and text[0] in CUE_MARKS:
        text = text[1:].strip()
    text = re.sub(r'_\{([^}]*)\}', lambda m: ' ' + ' '.join(m.group(1)) + ' ', text)
    text = re.sub(r'\^\{([^}]*)\}', lambda m: ' to the ' + m.group(1) + ' ', text)
    for sym, word in SPOKEN:
        text = text.replace(sym, word)
    return re.sub(r'\s+', ' ', text).strip()


def meta_of(lec):
    """The lecture's meta.json."""
    return json.load(open(os.path.join(HERE, lec, 'meta.json'), encoding='utf-8'))


def respelled(text, rules):
    """Spoken text with the lecture's whole-word respellings applied (case-insensitive)."""
    for pat, words in rules:
        text = re.sub(r'\b' + pat + r'\b', words, text, flags=re.I)
    return text


def shared_respelled(text):
    """Spoken text with the respellings every lecture shares: voltage(s) and the subscripted current symbols."""
    for pat, words in SHARED_RESPELL:
        text = re.sub(pat, words, text, flags=re.I)
    text = I_SUB.sub(lambda m: 'eye ' + DIGIT_WORDS[SUBSCRIPT_DIGITS.index(m.group(1))] + PRIME_WORDS[m.group(2)], text)
    text = I_SUB_SPOKEN.sub(lambda m: 'eye ' + DIGIT_WORDS[int(m.group(1))], text)
    return I_WORD_SPOKEN.sub(lambda m: 'eye ' + m.group(1), text)


def clip_list(lec):
    """Every clip name of the lecture with its spoken text."""
    data = json.load(open(os.path.join(HERE, lec, 'notes.json'), encoding='utf-8'))
    rules = meta_of(lec).get('respell', [])
    out = {'s%d_%d' % (s + 1, k + 1): spoken(t) for s, seg in enumerate(data['slides']) for k, t in enumerate(seg)}
    out.update({'b_' + k: spoken(t) for k, t in sorted(data.get('branches', {}).items())})   # shell v0.2 branch clips
    for name, t in data.get('spoken', {}).items():   # per-clip spoken text where the screen text reads badly aloud
        assert name in out, 'spoken text for an unknown clip: ' + name
        out[name] = spoken(t)
    return {n: shared_respelled(respelled(t, rules)) for n, t in out.items()}


def duration(path):
    """Clip length in seconds (ffprobe)."""
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


async def render(lec, name, text, voice, rate=RATE):
    """Speak one segment in voice and store it as Cn/clips/<name>.mp3."""
    folder = os.path.join(HERE, lec, 'clips')
    os.makedirs(folder, exist_ok=True)
    raw = os.path.join(folder, name + '.raw.mp3')
    await edge_tts.Communicate(text, voice, rate=rate, proxy=os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')).save(raw)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-ac', '1', '-ar', '24000', '-b:a', '32k', '-map_metadata', '-1',
                    '-fflags', '+bitexact', '-flags:a', '+bitexact', '-id3v2_version', '0', '-write_xing', '0', os.path.join(folder, name + '.mp3')], check=True)
    os.remove(raw)


async def main():
    """Render the named clips (or every missing one) and report words per minute for all clips."""
    lec, args = sys.argv[1], sys.argv[2:]
    force = '--force' in args
    names = [a for a in args if a != '--force']
    todo = clip_list(lec)
    folder = os.path.join(HERE, lec, 'clips')
    if not names:
        names = [n for n in todo if force or not os.path.exists(os.path.join(folder, n + '.mp3'))]
    voice, rate = meta_of(lec).get('voice', VOICE), meta_of(lec).get('rate', RATE)
    print('voice', voice, 'rate', rate)
    for n in names:
        await render(lec, n, todo[n], voice, rate)
        print('rendered', n)
    bad = 0
    for n, text in todo.items():
        p = os.path.join(folder, n + '.mp3')
        if not os.path.exists(p):
            print('MISSING', n); bad += 1; continue
        sec = duration(p)
        wpm = len(text.split()) / sec * 60
        flag = '' if WPM_MIN <= wpm <= WPM_MAX else '  OUT OF RANGE'
        bad += bool(flag)
        print('%-6s %5.1f s %4d wpm%s' % (n, sec, wpm, flag))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    asyncio.run(main())
