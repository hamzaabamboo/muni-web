"""Cut the two font weights the site uses into small WOFF2 files, so that a page loads only the characters it shows.

    python3 -m pip install fonttools brotli
    python3 scripts/subsetFonts.py

scripts/fontCharacters.txt lists the characters of player and event names, most used first.
"""
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "public/fonts"
TARGET = SOURCE / "rodin"
WEIGHTS = {500: "FOT-RodinPro-M", 700: "FOT-RodinPro-B_5"}
UNUSED = {100: "FOT-RodinPro-L", 800: "FOT-RodinPro-EB", 900: "FOT-RodinPro-UB"}
KANJI = range(0x4E00, 0xA000)
FREQUENT, FREQUENT_SIZE, RARE_SIZE = 2200, 60, 500
FEATURES = ["ccmp", "liga", "clig", "calt", "locl", "kern", "mark", "mkmk", "vert", "vrt2", "vkrn", "halt", "vhal"]


def chunks(items, size):
    return [items[i : i + size] for i in range(0, len(items), size)]


def ranges(part):
    runs = []
    for c in sorted(part):
        if runs and c == runs[-1][1] + 1:
            runs[-1][1] = c
        else:
            runs.append([c, c])
    return ",".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in runs)


def slices(covered):
    """Characters and range of each file. A later range wins where two overlap, so the rare kanji come first with one wide range each."""
    used = [c for c in map(ord, (ROOT / "scripts/fontCharacters.txt").read_text().strip()) if c in covered]
    frequent = [c for c in used if c in KANJI][:FREQUENT]
    rare = chunks(sorted(c for c in covered if c in KANJI and c not in set(frequent)), RARE_SIZE)
    latin = [c for c in covered if c < 0x250]
    kana = [c for c in covered if 0x3000 <= c < 0x3100 or 0xFF00 <= c < 0xFFF0 or 0x2010 <= c < 0x2030]
    done = {*latin, *kana}
    symbols = [c for c in used if c not in KANJI and c not in done]
    done |= {*symbols}
    others = sorted(c for c in covered if c not in KANJI and c not in done)
    return [(part, f"U+{part[0]:X}-{part[-1]:X}") for part in rare] + [
        (part, ranges(part)) for part in [*chunks(others, RARE_SIZE), *chunks(frequent, FREQUENT_SIZE), symbols, kana, latin]
    ]


def main():
    TARGET.mkdir(exist_ok=True)
    for old in TARGET.iterdir():
        old.unlink()
    # All weights are named in one file: a page that knows only the unused ones downloads those in full.
    face = "@font-face{{font-family:'Rodin Pro';font-style:normal;font-weight:{};font-display:swap;src:url({}) format('{}'){}}}".format
    css = [face(weight, f"../{name}.otf", "opentype", "") for weight, name in UNUSED.items()]
    for weight, name in WEIGHTS.items():
        source = SOURCE / f"{name}.otf"
        for index, (part, span) in enumerate(slices(set(TTFont(source).getBestCmap()))):
            options = subset.Options(flavor="woff2", layout_features=FEATURES, notdef_outline=True)
            font = subset.load_font(str(source), options)
            subsetter = subset.Subsetter(options)
            subsetter.populate(unicodes=part)
            subsetter.subset(font)
            file = f"{weight}-{index}.woff2"
            subset.save_font(font, str(TARGET / file), options)
            css.append(face(weight, file, "woff2", f";unicode-range:{span}"))
    (TARGET / "rodin.css").write_text("\n".join(css) + "\n")


main()
