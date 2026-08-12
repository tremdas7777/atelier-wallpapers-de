#!/usr/bin/env python3
"""Generate German Instagram DM screenshots from Portuguese originals."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
SRC_SUFFIX = {
    1: "prova-nova-1-C7yDiA3h.webp",
    2: "prova-nova-2-DrgaOB0x.webp",
    3: "prova-nova-3-D9Q7lHpz.webp",
    4: "prova-nova-4-BvmNTR79.webp",
    5: "prova-nova-5-DHfDGXPg.webp",
    6: "prova-nova-6-BxVrvyPP.webp",
}

W, H = 610, 1298
BG = (0, 0, 0)
IN = (38, 38, 38)
OUT = (131, 58, 180)
TEXT = (255, 255, 255)
MUTED = (168, 168, 168)
INPUT_BG = (38, 38, 38)


@dataclass
class Bubble:
    text: str
    outgoing: bool
    y: int
    max_w: int = 420
    size: int = 26
    muted: bool = False


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    candidates = [
        "/System/Library/Fonts/SFNS.ttf",
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/Library/Fonts/Arial.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def wrap_text(text: str, font: ImageFont.FreeTypeFont, max_w: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        trial = f"{current} {word}".strip()
        if font.getlength(trial) <= max_w:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines or [""]


def draw_round_rect(draw: ImageDraw.ImageDraw, xy, radius: int, fill):
    x0, y0, x1, y1 = xy
    draw.rounded_rectangle(xy, radius=radius, fill=fill)


def bubble_height(lines: list[str], font: ImageFont.FreeTypeFont, pad_y: int = 18) -> int:
    ascent, descent = font.getmetrics()
    line_h = ascent + descent + 6
    return pad_y * 2 + line_h * len(lines)


def draw_bubble(
    draw: ImageDraw.ImageDraw,
    bubble: Bubble,
    x_margin: int = 24,
) -> int:
    font = load_font(bubble.size, bold=not bubble.muted)
    lines = wrap_text(bubble.text, font, bubble.max_w - 36)
    height = bubble_height(lines, font)
    width = min(
        bubble.max_w,
        max(font.getlength(line) for line in lines) + 36,
    )
    x0 = W - x_margin - width if bubble.outgoing else x_margin
    x1 = x0 + width
    y0 = bubble.y
    y1 = y0 + height
    color = OUT if bubble.outgoing else IN
    if bubble.muted:
        draw.text((x0, y0), bubble.text, fill=MUTED, font=font)
        return y1
    draw_round_rect(draw, (x0, y0, x1, y1), 22, color)
    ascent, _ = font.getmetrics()
    ty = y0 + 18
    for line in lines:
        draw.text((x0 + 18, ty), line, fill=TEXT, font=font)
        ty += ascent + 10
    return y1


def paste_photo(canvas: Image.Image, src: Image.Image, box: tuple[int, int, int, int]):
    crop = src.crop(box)
    target_w = box[2] - box[0]
    target_h = box[3] - box[1]
    crop = crop.resize((target_w, target_h), Image.Resampling.LANCZOS)
    canvas.paste(crop, (box[0], box[1]))


def draw_header(canvas: Image.Image, src: Image.Image, height: int = 170):
    header = src.crop((0, 0, src.width, height)).resize((W, height), Image.Resampling.LANCZOS)
    canvas.paste(header, (0, 0))


def draw_footer(canvas: Image.Image):
    draw = ImageDraw.Draw(canvas)
    y = H - 96
    draw_round_rect(draw, (16, y, W - 16, H - 20), 28, INPUT_BG)
    font = load_font(24)
    draw.text((56, y + 22), "Nachricht…", fill=MUTED, font=font)
    # camera dot
    draw.ellipse((24, y + 24, 48, y + 48), fill=(88, 86, 214))


def build_canvas(src: Image.Image) -> Image.Image:
    canvas = Image.new("RGB", (W, H), BG)
    draw_header(canvas, src)
    draw_footer(canvas)
    return canvas


def save_webp(img: Image.Image, name: str):
    out = ASSETS / name
    img.save(out, "WEBP", quality=88, method=6)
    print("wrote", out)


def gen_1(src: Image.Image):
    c = build_canvas(src)
    d = ImageDraw.Draw(c)
    paste_photo(c, src, (24, 130, 420, 430))
    y = 450
    y = draw_bubble(d, Bubble("Melde mich gleich", True, y))
    y = draw_bubble(d, Bubble("Alles klar", False, y + 14))
    y = draw_bubble(d, Bubble("Du hast geantwortet", True, y + 28, max_w=380, size=20, muted=True))
    y = draw_bubble(d, Bubble("Sieht mega aus", True, y + 8))
    draw_bubble(d, Bubble("Haha", True, y + 74))
    save_webp(c, "prova-de-1.webp")


def gen_2(src: Image.Image):
    c = build_canvas(src)
    d = ImageDraw.Draw(c)
    font = load_font(20)
    d.text((W // 2 - 90, 196), "29 Follower · 3 Beiträge", fill=MUTED, font=font)
    d.text((W // 2 - 165, 224), "Ihr folgt euch nicht auf Instagram", fill=MUTED, font=font)
    draw_round_rect(d, (W // 2 - 95, 252, W // 2 + 95, 296), 10, (18, 18, 18))
    d.text((W // 2 - 62, 262), "Profil ansehen", fill=TEXT, font=font)
    d.text((W // 2 - 52, 320), "4. JAN. 00:03", fill=MUTED, font=load_font(18))
    y = 360
    y = draw_bubble(d, Bubble("Hey", True, y))
    paste_photo(c, src, (24, y + 16, 420, y + 216))
    y += 240
    y = draw_bubble(
        d,
        Bubble("Krasser Content — hab's direkt auf Laptop und PC gemacht", False, y, max_w=460),
    )
    y = draw_bubble(d, Bubble("Sieht richtig geil aus, mega schön", True, y + 14, max_w=420))
    draw_bubble(
        d,
        Bubble("Danke für den Zugang, alles ohne Fehler angekommen", False, y + 92, max_w=460),
    )
    save_webp(c, "prova-de-2.webp")


def gen_3(src: Image.Image):
    c = build_canvas(src)
    d = ImageDraw.Draw(c)
    font = load_font(20)
    d.text((W // 2 - 95, 196), "663 Follower · 5 Beiträge", fill=MUTED, font=font)
    d.text((W // 2 - 165, 224), "Ihr folgt euch nicht auf Instagram", fill=MUTED, font=font)
    draw_round_rect(d, (W // 2 - 95, 252, W // 2 + 95, 296), 10, (18, 18, 18))
    d.text((W // 2 - 62, 262), "Profil ansehen", fill=TEXT, font=font)
    y = 350
    y = draw_bubble(d, Bubble("Hey", False, y))
    y = draw_bubble(d, Bubble("Hey", True, y + 14))
    paste_photo(c, src, (24, y + 24, 420, y + 224))
    y += 248
    y = draw_bubble(d, Bubble("Der gefällt mir haha — wundervoll", False, y, max_w=440))
    y = draw_bubble(d, Bubble("😍", False, y + 14, max_w=120))
    d.text((24, y + 72), "Doppeltippen für ❤️", fill=MUTED, font=load_font(18))
    draw_bubble(d, Bubble("Sieht echt gut aus haha", True, y + 104))
    save_webp(c, "prova-de-3.webp")


def gen_4(src: Image.Image):
    c = build_canvas(src)
    d = ImageDraw.Draw(c)
    font = load_font(20)
    d.text((W // 2 - 95, 196), "524 Follower · 4 Beiträge", fill=MUTED, font=font)
    d.text((W // 2 - 165, 224), "Ihr folgt euch nicht auf Instagram", fill=MUTED, font=font)
    draw_round_rect(d, (W // 2 - 95, 252, W // 2 + 95, 296), 10, (18, 18, 18))
    d.text((W // 2 - 62, 262), "Profil ansehen", fill=TEXT, font=font)
    y = 350
    y = draw_bubble(
        d,
        Bubble("Hey, hab den Zugang — wirklich sehr interessant", False, y, max_w=460),
    )
    y = draw_bubble(d, Bubble("Boah Alter, danke fürs Feedback", True, y + 14, max_w=420))
    y = draw_bubble(d, Bubble("Schau mal, wie's geworden ist", False, y + 92))
    paste_photo(c, src, (24, y + 24, 420, y + 224))
    y += 248
    draw_bubble(d, Bubble("Pack ich mir auch drauf haha 👀", True, y))
    save_webp(c, "prova-de-4.webp")


def gen_5(src: Image.Image):
    c = build_canvas(src)
    d = ImageDraw.Draw(c)
    font = load_font(20)
    draw_round_rect(d, (W // 2 - 95, 252, W // 2 + 95, 296), 10, (18, 18, 18))
    d.text((W // 2 - 62, 262), "Profil ansehen", fill=TEXT, font=font)
    y = 340
    y = draw_bubble(d, Bubble("Hey, schick dir mal wie's bei mir aussieht", False, y, max_w=460))
    y = draw_bubble(d, Bubble("Schick mal haha", True, y + 14))
    paste_photo(c, src, (24, y + 24, 420, y + 224))
    y += 248
    y = draw_bubble(d, Bubble("Was meinst du? 🤣", False, y))
    y = draw_bubble(
        d,
        Bubble("Der ist meiner Meinung nach der schönste haha — mega", True, y + 14, max_w=460),
    )
    draw_bubble(d, Bubble("Absolut 🔥", False, y + 110))
    save_webp(c, "prova-de-5.webp")


def gen_6(src: Image.Image):
    c = Image.new("RGB", (585, 1223), BG)
    src = src.resize((585, 1223), Image.Resampling.LANCZOS)
    d = ImageDraw.Draw(c)
    header = src.crop((0, 0, 585, 130))
    c.paste(header, (0, 0))
    draw_round_rect(d, (16, 1123, 569, 1203), 28, INPUT_BG)
    font = load_font(22)
    d.text((52, 1143), "Nachricht…", fill=MUTED, font=font)
    d.ellipse((22, 1145, 44, 1167), fill=(88, 86, 214))
    y = 150
    y = draw_bubble(d, Bubble("Alles klar", False, y, max_w=400), x_margin=20)
    y = draw_bubble(d, Bubble("Richtig geil", False, y + 12, max_w=400), x_margin=20)
    y = draw_bubble(d, Bubble("Digga*", False, y + 12, max_w=400), x_margin=20)
    d.text((20, y + 58), "10:41", fill=MUTED, font=load_font(18))
    y += 88
    y = draw_bubble(d, Bubble("Hey Digga", False, y, max_w=400), x_margin=20)
    paste_photo(c, src, (20, y + 20, 400, y + 220))
    y += 244
    y = draw_bubble(
        d,
        Bubble("Die Wallpapers sind richtig nice", False, y, max_w=440),
        x_margin=20,
    )
    draw_bubble(
        d,
        Bubble(
            "Dein Setup ist richtig krass, Digga — besonders mit den Wallpapers 💸🚀",
            True,
            y + 16,
            max_w=460,
            size=24,
        ),
        x_margin=20,
    )
    save_webp(c, "prova-de-6.webp")


GENERATORS = {1: gen_1, 2: gen_2, 3: gen_3, 4: gen_4, 5: gen_5, 6: gen_6}


def main():
    for idx, filename in SRC_SUFFIX.items():
        src = Image.open(ASSETS / filename).convert("RGB")
        GENERATORS[idx](src)


if __name__ == "__main__":
    main()
