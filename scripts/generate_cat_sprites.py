from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

SCALE = 4
W, H = 360, 320
OUT = Path("public/assets/pets/cat")


def sc(v):
    return int(round(v * SCALE))


def rgba(color):
    return color


def ellipse(draw, box, fill, outline=None, width=1):
    box = tuple(sc(v) for v in box)
    draw.ellipse(box, fill=fill, outline=outline, width=sc(width) if outline else 1)


def polygon(draw, points, fill, outline=None):
    points = [(sc(x), sc(y)) for x, y in points]
    draw.polygon(points, fill=fill)
    if outline:
        draw.line(points + [points[0]], fill=outline, width=sc(5), joint="curve")


def line(draw, points, fill, width=1):
    draw.line([(sc(x), sc(y)) for x, y in points], fill=fill, width=sc(width), joint="curve")


def arc(draw, box, start, end, fill, width=1):
    draw.arc(tuple(sc(v) for v in box), start, end, fill=fill, width=sc(width))


def rounded(draw, box, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(tuple(sc(v) for v in box), radius=sc(radius), fill=fill, outline=outline, width=sc(width))


def make_frame(pose):
    im = Image.new("RGBA", (W * SCALE, H * SCALE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im, "RGBA")

    orange = (238, 145, 68, 255)
    light = (255, 204, 142, 255)
    inner = (255, 180, 170, 255)
    stripe = (180, 95, 48, 180)
    dark = (75, 50, 38, 255)
    outline = (100, 63, 42, 190)
    cream = (255, 244, 226, 255)
    pink = (232, 112, 146, 210)

    bob = pose.get("bob", 0)
    lean = pose.get("lean", 0)
    head_y = pose.get("head_y", 0)
    head_x = pose.get("head_x", 0)
    tail = pose.get("tail", 0)
    blink = pose.get("blink", False)
    sad = pose.get("sad", False)
    dirty = pose.get("dirty", False)
    eat = pose.get("eat", False)

    ox = pose.get("x", 0)
    oy = bob

    # Soft ground shadow.
    ellipse(draw, (82 + ox, 255, 278 + ox, 292), (70, 47, 27, 42))

    # Long cat tail, behind the body.
    if not eat:
        tail_points = [
            (244 + ox, 204 + oy),
            (292 + ox + tail, 176 + oy),
            (308 + ox + tail, 119 + oy),
            (274 + ox + tail * 0.4, 96 + oy),
        ]
        line(draw, tail_points, outline, 28)
        line(draw, tail_points, orange, 19)
        line(draw, [(281 + ox + tail, 107 + oy), (264 + ox + tail * 0.3, 98 + oy)], stripe, 7)

    # Body and belly.
    ellipse(draw, (103 + ox, 136 + oy, 247 + ox, 263 + oy), orange, outline, 5)
    ellipse(draw, (132 + ox, 174 + oy, 218 + ox, 260 + oy), cream, None)

    # Paws.
    paw_shift = pose.get("paw", 0)
    ellipse(draw, (112 + ox + paw_shift, 239 + oy, 165 + ox + paw_shift, 276 + oy), orange, outline, 4)
    ellipse(draw, (195 + ox - paw_shift, 239 + oy, 248 + ox - paw_shift, 276 + oy), orange, outline, 4)
    for x in [131 + ox + paw_shift, 146 + ox + paw_shift, 214 + ox - paw_shift, 229 + ox - paw_shift]:
        line(draw, [(x, 261 + oy), (x + 1, 268 + oy)], stripe, 2)

    # Head base.
    hx = 180 + ox + head_x
    hy = 107 + oy + head_y
    head_box = (93 + ox + head_x, 48 + oy + head_y, 267 + ox + head_x, 178 + oy + head_y)

    # Pointy ears.
    polygon(draw, [(118 + ox + head_x, 69 + oy + head_y), (96 + ox + head_x, 8 + oy + head_y), (155 + ox + head_x, 45 + oy + head_y)], orange, outline)
    polygon(draw, [(242 + ox + head_x, 69 + oy + head_y), (264 + ox + head_x, 8 + oy + head_y), (205 + ox + head_x, 45 + oy + head_y)], orange, outline)
    polygon(draw, [(120 + ox + head_x, 56 + oy + head_y), (108 + ox + head_x, 25 + oy + head_y), (141 + ox + head_x, 48 + oy + head_y)], inner)
    polygon(draw, [(240 + ox + head_x, 56 + oy + head_y), (252 + ox + head_x, 25 + oy + head_y), (219 + ox + head_x, 48 + oy + head_y)], inner)

    ellipse(draw, head_box, orange, outline, 5)

    # Cheek fur hints.
    polygon(draw, [(105 + ox + head_x, 113 + oy + head_y), (72 + ox + head_x, 119 + oy + head_y), (105 + ox + head_x, 129 + oy + head_y)], light, None)
    polygon(draw, [(255 + ox + head_x, 113 + oy + head_y), (288 + ox + head_x, 119 + oy + head_y), (255 + ox + head_x, 129 + oy + head_y)], light, None)

    # Forehead tabby marks.
    line(draw, [(153 + ox + head_x, 55 + oy + head_y), (160 + ox + head_x, 83 + oy + head_y)], stripe, 5)
    line(draw, [(180 + ox + head_x, 50 + oy + head_y), (180 + ox + head_x, 82 + oy + head_y)], stripe, 5)
    line(draw, [(207 + ox + head_x, 55 + oy + head_y), (200 + ox + head_x, 83 + oy + head_y)], stripe, 5)

    # Eyes.
    if blink:
        line(draw, [(132 + ox + head_x, 102 + oy + head_y), (154 + ox + head_x, 101 + oy + head_y)], dark, 4)
        line(draw, [(206 + ox + head_x, 101 + oy + head_y), (228 + ox + head_x, 102 + oy + head_y)], dark, 4)
    else:
        if sad:
            line(draw, [(128 + ox + head_x, 93 + oy + head_y), (154 + ox + head_x, 100 + oy + head_y)], dark, 4)
            line(draw, [(232 + ox + head_x, 93 + oy + head_y), (206 + ox + head_x, 100 + oy + head_y)], dark, 4)
        ellipse(draw, (129 + ox + head_x, 90 + oy + head_y, 157 + ox + head_x, 121 + oy + head_y), dark)
        ellipse(draw, (203 + ox + head_x, 90 + oy + head_y, 231 + ox + head_x, 121 + oy + head_y), dark)
        ellipse(draw, (137 + ox + head_x, 95 + oy + head_y, 146 + ox + head_x, 105 + oy + head_y), (255, 255, 255, 230))
        ellipse(draw, (211 + ox + head_x, 95 + oy + head_y, 220 + ox + head_x, 105 + oy + head_y), (255, 255, 255, 230))

    ellipse(draw, (154 + ox + head_x, 112 + oy + head_y, 206 + ox + head_x, 148 + oy + head_y), cream)
    ellipse(draw, (174 + ox + head_x, 113 + oy + head_y, 188 + ox + head_x, 124 + oy + head_y), dark)
    if sad:
        arc(draw, (168 + ox + head_x, 135 + oy + head_y, 192 + ox + head_x, 154 + oy + head_y), 200, 340, dark, 3)
    elif eat:
        ellipse(draw, (172 + ox + head_x, 132 + oy + head_y, 190 + ox + head_x, 142 + oy + head_y), (126, 76, 48, 255))
    else:
        arc(draw, (163 + ox + head_x, 124 + oy + head_y, 181 + ox + head_x, 144 + oy + head_y), 10, 155, dark, 3)
        arc(draw, (179 + ox + head_x, 124 + oy + head_y, 197 + ox + head_x, 144 + oy + head_y), 25, 170, dark, 3)

    # Whiskers.
    for dy in [0, 10, 20]:
        line(draw, [(150 + ox + head_x, 122 + dy * .35 + oy + head_y), (96 + ox + head_x, 112 + dy + oy + head_y)], dark, 2)
        line(draw, [(210 + ox + head_x, 122 + dy * .35 + oy + head_y), (264 + ox + head_x, 112 + dy + oy + head_y)], dark, 2)

    # Blush and dirty overlays.
    ellipse(draw, (115 + ox + head_x, 123 + oy + head_y, 143 + ox + head_x, 139 + oy + head_y), pink)
    ellipse(draw, (217 + ox + head_x, 123 + oy + head_y, 245 + ox + head_x, 139 + oy + head_y), pink)

    if dirty:
        for box in [(118, 72, 138, 84), (221, 150, 243, 161), (153, 199, 176, 212)]:
            ellipse(draw, tuple(v + (ox if i % 2 == 0 else oy) for i, v in enumerate(box)), (88, 77, 61, 95))

    # Happy sparkles.
    if pose.get("spark"):
        for x, y in [(74, 52), (286, 72), (268, 196)]:
            line(draw, [(x, y - 12), (x, y + 12)], (255, 216, 99, 220), 4)
            line(draw, [(x - 12, y), (x + 12, y)], (255, 216, 99, 220), 4)

    im = im.filter(ImageFilter.GaussianBlur(sc(0.12)))
    return im.resize((W, H), Image.Resampling.LANCZOS)


def save_sheet(name, poses):
    OUT.mkdir(parents=True, exist_ok=True)
    frames = [make_frame(pose) for pose in poses]
    sheet = Image.new("RGBA", (W * len(frames), H), (0, 0, 0, 0))
    for idx, frame in enumerate(frames):
        sheet.alpha_composite(frame, (idx * W, 0))
    sheet.save(OUT / f"{name}.png")
    print(OUT / f"{name}.png")


save_sheet("cat-idle", [
    {"tail": 0},
    {"bob": -3, "tail": 8},
    {"tail": 16},
    {"bob": -2, "blink": True, "tail": 6},
])

save_sheet("cat-walk", [
    {"x": -3, "bob": 0, "paw": -9, "tail": -8},
    {"x": 0, "bob": -5, "paw": 5, "tail": 4},
    {"x": 3, "bob": 0, "paw": 9, "tail": 12},
    {"x": 0, "bob": -4, "paw": -5, "tail": 2},
])

save_sheet("cat-eat", [
    {"head_y": 22, "eat": True, "tail": 4},
    {"head_y": 34, "eat": True, "blink": True, "tail": 8},
    {"head_y": 26, "eat": True, "tail": 0},
])

save_sheet("cat-happy", [
    {"bob": -8, "tail": 8, "spark": True},
    {"bob": -20, "head_x": -4, "tail": 18, "spark": True},
    {"bob": -8, "head_x": 5, "tail": -2, "spark": True},
])

save_sheet("cat-hungry", [
    {"bob": 4, "sad": True, "tail": -8},
    {"bob": 7, "sad": True, "blink": True, "tail": -14},
])

save_sheet("cat-dirty", [
    {"dirty": True, "sad": True, "tail": -6},
    {"dirty": True, "sad": True, "bob": 3, "blink": True, "tail": -10},
])
