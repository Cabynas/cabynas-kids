#!/usr/bin/env python3
"""Tạo trang /mau/<mã>/ cho từng mẫu trong app.js: ảnh đóng mã, og.jpg 1200x630, index.html.
Mã cũ CKAD.. -> trang chuyển hướng sang mã mới. Chạy: python3 tools/make_mau.py (từ thư mục gốc web)."""
import re, os, shutil, html
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = os.path.join(ROOT, "tools", "fonts")
SITE = "https://kids.cabynas.com.vn"
MSG = "https://m.me/61597995712659"
def font(n, s): return ImageFont.truetype(os.path.join(F, n), s)
src = open(os.path.join(ROOT, "app.js"), encoding="utf-8").read()
prods = []
for line in src.splitlines():
    m = re.search(r'code:"([^"]+)", alias:"([^"]+)", name:"([^"]+)", price:(null|\d+)', line)
    if not m: continue
    imgs = re.findall(r'"(assets/products/[^"?]+)', line)
    desc = re.search(r'desc:"([^"]*)"', line).group(1)
    p2 = re.search(r'price2:(\d+)', line)
    prods.append(dict(code=m[1], alias=m[2], name=m[3], price=None if m[4]=="null" else int(m[4]), price2=int(p2[1]) if p2 else None, imgs=imgs, desc=desc))

# Thông số chi tiết (specs.js, theo catalog Liena) – không chứa giá
import json as _json
_sj = open(os.path.join(ROOT, "specs.js"), encoding="utf-8").read()
SPECS = _json.loads(_sj[_sj.index("{"):_sj.rindex("}")+1])
def spec_html(code):
    S = SPECS.get(code.split(" ")[0])
    if not S: return ""
    e = html.escape
    info = "".join(f"<tr><th>{k}</th><td>{e(v)}</td></tr>" for k, v in [("Chất liệu", S["mat"]), ("Phụ kiện", S["pk"]), ("Bộ gồm", S["bg"]), ("Xuất xứ", S["xx"])] if v)
    uu = "".join(f"<li>{e(u)}</li>" for u in S["uu"])
    rows = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in S["rows"])
    return f'<table>{info}</table><ul>{uu}</ul><h3>Bảng thông số (cm)</h3><table class="sp"><tr><th>Size</th><th>Cân nặng (kg)</th><th>Dài áo</th><th>Vòng ngực</th><th>Dài tay</th><th>Dài quần</th></tr>{rows}</table>\n'

def size_txt(code):
    return "Size S1–S10 (bé 10–35kg)" if code.startswith("AD") else "Size S1–S3 (bé 5–11kg)"

def plabel(p):
    return f'{vnd(p["price"])} (size 1–5) · {vnd(p["price2"])} (size 6–10)' if p.get("price2") else vnd(p["price"])

def vnd(p): return "Liên hệ" if p is None else f"{p:,}".replace(",", ".") + "đ"

def stamp(im, code, name):
    im = im.convert("RGB"); w, h = im.size; d = ImageDraw.Draw(im)
    s = w / 900
    f1, f2, f3 = font("Baloo2-ExtraBold.ttf", int(46*s)), font("BeVietnamPro-Medium.ttf", int(22*s)), font("BeVietnamPro-Bold.ttf", int(20*s))
    t2 = name
    bw = max(d.textlength(code, f1), d.textlength(t2, f2)) + 44*s
    bh = 108*s; x1, y1 = w - 26*s, h - 26*s; x0, y0 = x1 - bw, y1 - bh
    d.rounded_rectangle((x0, y0, x1, y1), radius=18*s, fill=(255, 246, 236))
    d.text(((x0+x1)/2, y0+10*s), code, font=f1, fill=(47, 59, 89), anchor="mt")
    d.text(((x0+x1)/2, y1-14*s), t2, font=f2, fill=(110, 16, 35), anchor="mb")
    tag = "Cabynas Kids"; tw = d.textlength(tag, f3) + 28*s
    d.rounded_rectangle((22*s, 22*s, 22*s+tw, 22*s+40*s), radius=20*s, fill=(242, 164, 143))
    d.text((22*s+tw/2, 42*s), tag, font=f3, fill="white", anchor="mm")
    return im

def og(p, out):
    W, H = 1200, 630; c = Image.new("RGB", (W, H), (255, 246, 236))
    ims = [Image.open(os.path.join(ROOT, x)) for x in p["imgs"][:2]]
    pw = 330
    for i, im in enumerate(ims):
        k = max(pw/im.width, H/im.height); r = im.resize((round(im.width*k), round(im.height*k)))
        l = (r.width-pw)//2; top = min(int(r.height*0.04), r.height-H)
        c.paste(r.crop((l, top, l+pw, top+H)), (i*(pw+6), 0))
    x = len(ims)*(pw+6) + 50; d = ImageDraw.Draw(c)
    d.text((x, 90), "Cabynas Kids", font=font("BeVietnamPro-Bold.ttf", 30), fill=(242, 164, 143))
    d.text((x, 140), ("Áo dài Tết cho bé" if p["code"].startswith("AD") else "Đồ Tết cho bé"), font=font("BeVietnamPro-Medium.ttf", 34), fill=(47, 59, 89))
    nm = p["name"].replace("Áo dài ", "").replace(" (mẹ & bé)", "")
    fz = 76
    while font("Baloo2-ExtraBold.ttf", fz).getlength(nm) > W - x - 40: fz -= 4
    d.text((x, 185), nm, font=font("Baloo2-ExtraBold.ttf", fz), fill=(110, 16, 35))
    fc = font("Baloo2-ExtraBold.ttf", 52); cw = fc.getlength(p["code"]) + 50
    d.rounded_rectangle((x, 300, x+cw, 380), radius=18, fill=(47, 59, 89))
    d.text((x+cw/2, 343), p["code"], font=fc, fill="white", anchor="mm")
    fm = font("BeVietnamPro-Medium.ttf", 28)
    d.text((x, 420), size_txt(p["code"]), font=fm, fill=(47, 59, 89))
    d.text((x, 462), "Nhắn mã để được tư vấn size", font=fm, fill=(47, 59, 89))
    c.save(out, quality=86)

PAGE = """<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:type" content="product">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{site}/mau/{slug}/og.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:url" content="{site}/mau/{slug}/">
<meta property="og:site_name" content="Cabynas Kids">
{extra}<style>body{{margin:0;font-family:system-ui,sans-serif;background:#FFF6EC;color:#2F3B59}}main{{max-width:720px;margin:auto;padding:20px}}h1{{color:#6E1023;margin:.2em 0}}.code{{display:inline-block;background:#2F3B59;color:#fff;border-radius:12px;padding:4px 14px;font-weight:700}}.price{{font-size:22px;font-weight:800;color:#D9573F;margin:10px 0}}img{{width:100%;border-radius:16px;margin:10px 0}}.btn{{display:block;text-align:center;background:#F2A48F;color:#fff;padding:14px;border-radius:14px;font-weight:700;text-decoration:none;margin:14px 0}}.btn.alt{{background:#2F3B59}}a.home{{color:#2F3B59}}table{{width:100%;border-collapse:collapse;font-size:14px;margin:8px 0}}th,td{{padding:6px;border-bottom:1px solid #EADFD3;text-align:left}}.sp th,.sp td{{text-align:center}}.sp th{{background:#F6EEE4}}</style>
</head><body><main>
<p><a class="home" href="/">Cabynas Kids</a></p>
<h1>{name}</h1><span class="code">Mã {code}</span>
<div class="price">{price}</div>
<p>{body}<br>{sizes}. Ship toàn quốc, kiểm hàng trước khi nhận.<br><b>Mua 2 bộ bất kỳ giảm 30.000đ/bộ, 3 bộ giảm 35.000đ/bộ, 4 bộ giảm 40.000đ/bộ, từ 2 bộ miễn phí ship. Mua 1 bộ phí ship 30.000đ.</b></p>
<a class="btn" href="{msg}">Nhắn tin mã {code} để được tư vấn</a>
{spec}{imgs}
<a class="btn alt" href="/#{slugu}">Đặt hàng trên web</a>
<a class="btn" href="{msg}">Nhắn tin tư vấn size cho bé</a>
</main></body></html>
"""
mau = os.path.join(ROOT, "mau"); os.makedirs(mau, exist_ok=True)
for p in prods:
    if not p["imgs"]: continue          # chưa có ảnh đạt chuẩn (có bé, không logo) thì chưa làm trang
    slug = p["code"].replace(" ", "").lower(); d = os.path.join(mau, slug)
    if os.path.isdir(d): shutil.rmtree(d)
    os.makedirs(d)
    tags = []
    for i, f in enumerate(p["imgs"], 1):
        fn = f"{slug}-{i}.jpg"
        stamp(Image.open(os.path.join(ROOT, f)), p["code"], p["name"].replace(" (mẹ & bé)", "")).save(os.path.join(d, fn), quality=84, optimize=True, progressive=True)
        tags.append(f'<img src="{fn}" alt="{html.escape(p["name"])} {p["code"]}" loading="lazy">')
    og(p, os.path.join(d, "og.jpg"))
    title = f'{p["name"]} ({p["code"]}) – Cabynas Kids'
    desc = f'{p["desc"]} Giá {plabel(p)}. Nhắn mã {p["code"]} để được tư vấn size.'
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(PAGE.format(title=html.escape(title), desc=html.escape(desc), site=SITE, slug=slug, slugu=slug.upper(), extra="", name=html.escape(p["name"]), code=p["code"], price=plabel(p), body=html.escape(p["desc"]), msg=MSG, sizes=size_txt(p["code"]), spec=spec_html(p["code"]), imgs="\n".join(tags)))
    # trang mã cũ -> chuyển sang mã mới (bài đã đăng vẫn bấm được)
    if p["alias"].lower() == slug: continue
    old = os.path.join(mau, p["alias"].lower())
    if os.path.isdir(old): shutil.rmtree(old)
    os.makedirs(old)
    shutil.copy(os.path.join(d, "og.jpg"), os.path.join(old, "og.jpg"))
    extra = f'<link rel="canonical" href="{SITE}/mau/{slug}/">\n<meta http-equiv="refresh" content="0;url=/mau/{slug}/">\n'
    open(os.path.join(old, "index.html"), "w", encoding="utf-8").write(PAGE.format(title=html.escape(title), desc=html.escape(desc), site=SITE, slug=p["alias"].lower(), slugu=slug.upper(), extra=extra, name=html.escape(p["name"]), code=p["code"], price=plabel(p), body=html.escape(p["desc"]), msg=MSG, sizes=size_txt(p["code"]), spec="", imgs=f'<p>Mẫu này đã đổi mã thành <b>{p["code"]}</b>. <a href="/mau/{slug}/">Xem mẫu</a></p>'))
    print(p["code"], slug, len(p["imgs"]))
