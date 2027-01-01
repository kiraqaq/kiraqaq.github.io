#!/usr/bin/env python3
"""
Import Desktop\电子切册 into kiraqaq-blog:
- Drops 13 exact duplicates (3 internal rescans + 9 meetings/04..12 + 1 avatar-polaroid)
- Rotates 8 sideways landscape chekis 90 deg CCW (ROTATE_90)
- Rotates 3 三拼 triptych panels 90 deg CW (ROTATE_270) and stacks them vertically
- Outputs optimized WebP + 600px grid WebP + 24px base64 LQIP into public/images/chekis/
- Rebuilds src/data/chekis.json and updates chekiCount / venues in src/data/meetings.json
- Generates a verification contact sheet for the 9 landscape WebPs
"""

import base64
import io
import json
import os
import re
import shutil
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

REPO_ROOT = Path(r"C:\Users\ALIENWARE\.gemini\antigravity\scratch\kiraqaq-blog")
SRC_DIR = Path(r"C:\Users\ALIENWARE\Desktop\电子切册")
OUT_DIR = REPO_ROOT / "public" / "images" / "chekis"
MEETINGS_JSON = REPO_ROOT / "src" / "data" / "meetings.json"
CHEKIS_JSON = REPO_ROOT / "src" / "data" / "chekis.json"
VERIFY_SHEET = Path(
    r"C:\Users\ALIENWARE\.gemini\antigravity\brain\1c704098-382c-4192-8fa8-4b16ae752ec7\scratch\verify_landscape.jpg"
)

# 13 excluded source files
INTERNAL_DUPES = {
    "2026.1.10 长春音浪.jpg",  # keep 2026.1.10长春音浪.jpg
    "2026.1.17 长春音浪.jpg",  # keep 2026.1.17长春音浪.jpg
    "2026.1.25长春乐活.jpg",   # keep 2026.1.25 长春乐活.jpg ("我们的 100天")
}

MEETING_DUPES = {
    "2026.3.14长春乐活3.jpg",
    "2026.4.25长春乐活生日sp2.jpg",
    "2026.5.3长春乐活2.jpg",
    "2026.5.4长春运动会1.jpg",
    "2026.5.23 长春国营3.jpg",
    "2026.6.6 沈阳DOlive house1.jpg",
    "2026.6.7 沈阳DOlive house9.jpg",
    "2026.8.22 长春新音浪3.jpg",
    "2026.8.23 长春新音浪7.jpg",
}

AVATAR_DUPE = "2026.6.7 沈阳DOlive house8.jpg"

EXCLUDED = INTERNAL_DUPES | MEETING_DUPES | {AVATAR_DUPE}

# 8 sideways landscape files: rotate 90° CCW
ROTATE_90_CCW = {
    "2026.10.24 长春新音浪.jpg",
    "2026.3.14长春乐活4.jpg",
    "2026.4.25长春乐活生日sp1.jpg",
    "2026.6.7 沈阳DOlive house7.jpg",
    "2026.8.22 长春新音浪1 百切纪念.jpg",
    "2026.8.23 长春新音浪4.jpg",
    "2026.9.13 长春新音浪.jpg",
    "2026夏日祭宿题1.jpg",
}

# Triptych panels: rotate 90° CW and stack vertically top-to-bottom
TRIPTYCH_FILES = [
    "2026.8.22 长春新音浪补充三拼1.jpg",
    "2026.8.22 长春新音浪补充三拼2.jpg",
    "2026.8.22 长春新音浪补充三拼3.jpg",
]
TRIPTYCH_SET = set(TRIPTYCH_FILES)

# Venue refinement for the 12 in-person meetings (keep strictly 12!)
MEETING_VENUE_UPDATES = {
    1: "哈尔滨",
    2: "长春",
    3: "长春木西有戏",
    4: "长春乐活 Livehouse",
    5: "长春乐活 Livehouse",
    6: "长春乐活 Livehouse",
    7: "长春",
    8: "长春国营",
    9: "沈阳 DOlive house",
    10: "沈阳 DOlive house",
    11: "长春新音浪",
    12: "长春新音浪",
}

# Mapping date prefix in filename -> meetingN (ONLY the 12 meetings)
MEETING_DATE_PREFIX_MAP = {
    "2026.1.1": 3,
    "2026.3.14": 4,
    "2026.4.25": 5,
    "2026.5.3": 6,
    "2026.5.4": 7,
    "2026.5.23": 8,
    "2026.6.6": 9,
    "2026.6.7": 10,
    "2026.8.22": 11,
    "2026.8.23": 12,
}

# Milestones for special chekis
MILESTONES = {
    "2025空时纪行出道御守.jpg": "出道御守",
    "2026.1.25 长春乐活.jpg": "初遇 100 天",
    "2026.8.22 长春新音浪1 百切纪念.jpg": "百切纪念",
}

def make_lqip(im: Image.Image) -> str:
    """Create a tiny 24px-wide WebP base64 LQIP data URI."""
    w, h = im.size
    tw = 24
    th = max(12, round(h * tw / w))
    small = im.convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    small.save(buf, format="WEBP", quality=38, method=4)
    return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode("ascii")

def get_img_meta_from_path(path: Path) -> tuple[int, int, str]:
    with Image.open(path) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        w, h = im.size
        lqip = make_lqip(im)
    return w, h, lqip

def resize_max_edge(im: Image.Image, max_edge: int) -> Image.Image:
    w, h = im.size
    longest = max(w, h)
    if longest <= max_edge:
        return im
    scale = max_edge / longest
    return im.resize((round(w * scale), round(h * scale)), Image.Resampling.LANCZOS)

def resize_width(im: Image.Image, target_w: int) -> Image.Image:
    w, h = im.size
    if w <= target_w:
        return im
    scale = target_w / w
    return im.resize((target_w, round(h * scale)), Image.Resampling.LANCZOS)

def save_webp_pair(im: Image.Image, base_name: str, full_max_edge: int = 1400, full_q: int = 82, grid_w: int = 600, grid_q: int = 78):
    rgb = im.convert("RGB")
    full_im = resize_max_edge(rgb, full_max_edge)
    full_path = OUT_DIR / f"{base_name}.webp"
    full_im.save(full_path, format="WEBP", quality=full_q, method=4)

    grid_im = resize_width(rgb, grid_w)
    grid_path = OUT_DIR / f"{base_name}-600.webp"
    grid_im.save(grid_path, format="WEBP", quality=grid_q, method=4)

    gw, gh = grid_im.size
    lqip = make_lqip(grid_im)
    return (
        f"/images/chekis/{base_name}.webp",
        f"/images/chekis/{base_name}-600.webp",
        gw,
        gh,
        lqip,
    )

def stitch_triptych() -> tuple[str, str, int, int, str]:
    panels = []
    for fname in TRIPTYCH_FILES:
        fpath = SRC_DIR / fname
        with Image.open(fpath) as raw:
            rot = ImageOps.exif_transpose(raw).convert("RGB").transpose(Image.Transpose.ROTATE_270)
            panels.append(rot)

    norm_w = 1200
    pad = 12
    gap = 8
    border = 1

    resized = []
    for p in panels:
        pw, ph = p.size
        nh = round(ph * norm_w / pw)
        resized.append(p.resize((norm_w, nh), Image.Resampling.LANCZOS))

    canvas_w = norm_w + pad * 2
    canvas_h = sum(r.size[1] for r in resized) + pad * 2 + gap * (len(resized) - 1)
    canvas = Image.new("RGB", (canvas_w, canvas_h), "#FAF6F7")
    draw = ImageDraw.Draw(canvas)

    y = pad
    for r in resized:
        rw, rh = r.size
        draw.rectangle([pad - border, y - border, pad + rw + border - 1, y + rh + border - 1], outline="#EAE0E3", width=border)
        canvas.paste(r, (pad, y))
        y += rh + gap

    # Save full WebP capped to max height 2400px, quality=84
    cw, ch = canvas.size
    if ch > 2400:
        scale = 2400 / ch
        full_im = canvas.resize((round(cw * scale), 2400), Image.Resampling.LANCZOS)
    else:
        full_im = canvas
    full_path = OUT_DIR / "20260822-triptych.webp"
    full_im.save(full_path, format="WEBP", quality=84, method=4)

    # Grid 600px width, quality=80
    grid_im = resize_width(canvas, 600)
    grid_path = OUT_DIR / "20260822-triptych-600.webp"
    grid_im.save(grid_path, format="WEBP", quality=80, method=4)

    gw, gh = grid_im.size
    lqip = make_lqip(grid_im)
    return (
        "/images/chekis/20260822-triptych.webp",
        "/images/chekis/20260822-triptych-600.webp",
        gw,
        gh,
        lqip,
    )

def detect_city_and_venue(rest: str, fname: str) -> tuple[str, str]:
    clean = rest.strip()
    city = "长春"
    if "哈尔滨" in clean:
        city = "哈尔滨"
    elif "沈阳" in clean:
        city = "沈阳"
    elif "北京" in clean:
        city = "北京"
    elif "长春" in clean:
        city = "长春"

    # Venue normalization
    if "木西有戏" in clean:
        venue = "长春木西有戏"
    elif "乐活" in clean and "生日sp" in clean.lower():
        venue = "长春乐活 Livehouse · 小黛生日 SP"
    elif "乐活" in clean:
        venue = "长春乐活 Livehouse"
    elif "运动会" in clean:
        venue = "长春运动会"
    elif "国营" in clean:
        venue = "长春国营"
    elif "DOlive" in clean or "dolive" in clean.lower():
        venue = "沈阳 DOlive house"
    elif "新音浪" in clean:
        venue = "长春新音浪"
    elif "音浪" in clean:
        venue = "长春音浪"
    elif "OFF会" in clean:
        venue = "长春 OFF 会"
    elif "长春漫展" in clean:
        venue = "长春漫展"
    elif "沈阳漫展" in clean:
        venue = "沈阳漫展"
    elif "银河系" in clean:
        venue = "沈阳银河系"
    elif "北青" in clean:
        venue = "哈尔滨北青"
    elif "北京" in clean:
        venue = "北京"
    elif "沈阳" in clean:
        venue = "沈阳"
    else:
        venue = city

    return city, venue

def parse_shukudai(fname: str) -> dict:
    stem = Path(fname).stem
    if "圣诞" in stem and "宿题" in stem:
        return {
            "date": "2025-12-25",
            "displayDate": "2025 圣诞",
            "venue": "圣诞宿题",
            "city": "宿题",
            "label": "2025 圣诞宿题" if "圣诞节" not in stem else "2025 圣诞节宿题",
            "title": "2025 圣诞宿题切" if "圣诞节" not in stem else "2025 圣诞节宿题切",
            "tags": ["小黛", "宿题切", "拍立得", "圣诞"],
        }
    if "出道御守" in stem:
        return {
            "date": "2025-10-25",
            "displayDate": "2025.10",
            "venue": "空时纪行出道御守",
            "city": "周边",
            "label": "2025 空时纪行出道御守",
            "title": "2025 空时纪行出道御守",
            "tags": ["小黛", "御守", "纪念"],
        }
    if "情人节宿题" in stem:
        suffix = stem.replace("2026情人节宿题", "").strip()
        if suffix == "隐藏":
            lbl = "2026 情人节宿题 · 隐藏款"
        elif suffix:
            lbl = f"2026 情人节宿题 #{suffix}"
        else:
            lbl = "2026 情人节宿题 #1"
        return {
            "date": "2026-02-14",
            "displayDate": "2026 情人节",
            "venue": "情人节宿题",
            "city": "宿题",
            "label": lbl,
            "title": lbl,
            "tags": ["小黛", "宿题切", "拍立得", "情人节"],
        }
    if "生日宿题" in stem:
        return {
            "date": "2026-04-28",
            "displayDate": "2026.04.28",
            "venue": "小黛生日宿题",
            "city": "宿题",
            "label": "2026 小黛生日宿题",
            "title": "2026 小黛生日宿题",
            "tags": ["小黛", "宿题切", "拍立得", "生日"],
        }
    if "夏日祭宿题" in stem:
        num = stem.replace("2026夏日祭宿题", "").strip()
        lbl = f"2026 夏日祭宿题 #{num}" if num else "2026 夏日祭宿题"
        return {
            "date": "2026-07-25",
            "displayDate": "2026 夏日祭",
            "venue": "夏日祭宿题",
            "city": "宿题",
            "label": lbl,
            "title": lbl,
            "tags": ["小黛", "宿题切", "拍立得", "夏日祭"],
        }
    raise ValueError(f"Unrecognized shukudai file: {fname}")

def parse_dated_filename(fname: str) -> dict:
    stem = Path(fname).stem
    m = re.match(r"^(\d{4})\.(\d{1,2})\.(\d{1,2})(.*)$", stem)
    if not m:
        raise ValueError(f"Cannot parse date from filename: {fname}")
    year, month, day = int(m.group(1)), int(m.group(2)), int(m.group(3))
    rest = m.group(4).strip()
    date_iso = f"{year:04d}-{month:02d}-{day:02d}"
    date_key = f"{year}.{month}.{day}"
    display_date = f"{year:04d}.{month:02d}.{day:02d}"

    city, venue = detect_city_and_venue(rest, fname)
    meeting_n = MEETING_DATE_PREFIX_MAP.get(date_key)
    kind = "meeting" if meeting_n is not None else "solo"

    # Friendly label
    cleaned_rest = re.sub(r"\s+", " ", rest).strip()
    if not cleaned_rest:
        label = city
    else:
        label = cleaned_rest
    # Clean specific labels
    if fname == "2026.8.22 长春新音浪1 百切纪念.jpg":
        label = "长春新音浪 · 百切纪念"
    elif fname == "2026.1.25 长春乐活.jpg":
        label = "长春乐活 · 我们的 100 天"
    elif fname == "2026.8.22 长春新音浪双人.jpg":
        label = "长春新音浪 · 双人切"
    elif "补充" in label:
        label = label.replace("长春新音浪补充", "长春新音浪 · 补充 ")

    title = f"{display_date} {label}".strip()
    milestone = MILESTONES.get(fname)

    tags = ["小黛", "拍立得"]
    if kind == "meeting":
        tags.append("见面")
    else:
        tags.append("电切")
    if city and city not in tags:
        tags.append(city)
    if "Livehouse" in venue or "音浪" in venue or "DOlive" in venue:
        if "Livehouse" not in tags:
            tags.append("Livehouse")
    if milestone:
        tags.append(milestone)

    return {
        "date": date_iso,
        "displayDate": display_date,
        "year": year,
        "month": month,
        "city": city,
        "venue": venue,
        "kind": kind,
        "meetingN": meeting_n,
        "label": label,
        "title": title,
        "milestone": milestone,
        "tags": tags,
        "exactDate": True,
    }

def build_landscape_verify_sheet(landscape_items: list[dict]):
    if not landscape_items:
        return
    VERIFY_SHEET.parent.mkdir(parents=True, exist_ok=True)
    cols = 3
    rows = (len(landscape_items) + cols - 1) // cols
    cell_w, cell_h, label_h, pad = 420, 300, 32, 16
    sheet_w = cols * cell_w + (cols + 1) * pad
    sheet_h = rows * (cell_h + label_h) + (rows + 1) * pad
    sheet = Image.new("RGB", (sheet_w, sheet_h), "#F5F2F3")
    draw = ImageDraw.Draw(sheet)

    for idx, item in enumerate(landscape_items):
        r = idx // cols
        c = idx % cols
        x0 = pad + c * (cell_w + pad)
        y0 = pad + r * (cell_h + label_h + pad)
        draw.rectangle([x0, y0, x0 + cell_w, y0 + cell_h + label_h], fill="#FFFFFF", outline="#DFCFD5")
        img_path = REPO_ROOT / "public" / item["gridWebp"].lstrip("/").split("?")[0]
        with Image.open(img_path) as im:
            im = im.convert("RGB")
            im.thumbnail((cell_w - 16, cell_h - 16), Image.Resampling.LANCZOS)
            ix = x0 + (cell_w - im.width) // 2
            iy = y0 + (cell_h - im.height) // 2
            sheet.paste(im, (ix, iy))
        caption = f"#{idx+1} {item['id']} ({item['w']}x{item['h']})"
        draw.text((x0 + 10, y0 + cell_h + 8), caption, fill="#332229")

    sheet.save(VERIFY_SHEET, format="JPEG", quality=88)
    print(f"Saved landscape verification sheet: {VERIFY_SHEET}")

def main():
    if not SRC_DIR.exists():
        print(f"ERROR: Source directory not found: {SRC_DIR}", file=sys.stderr)
        sys.exit(1)

    if OUT_DIR.exists():
        shutil.rmtree(OUT_DIR)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    # Load existing meetings.json
    meetings = json.loads(MEETINGS_JSON.read_text(encoding="utf-8"))
    assert len(meetings) == 12, f"Expected 12 meetings, got {len(meetings)}"

    chekis: list[dict] = []

    # 1. Add the 12 existing meeting chekis (meetings/01..12)
    for m in meetings:
        n = m["n"]
        venue = MEETING_VENUE_UPDATES.get(n, m["venue"])
        m["venue"] = venue
        grid_rel = m["gridWebp"].split("?")[0].lstrip("/")
        grid_abs = REPO_ROOT / "public" / grid_rel
        w, h, lqip = get_img_meta_from_path(grid_abs)
        is_land = w > h
        chekis.append({
            "id": f"m{n:02d}",
            "title": f"{m['ordinal']} · {m['displayDate']} {m['event']} · {m['city']}",
            "label": f"{m['ordinal']} · {m['event']} · {m['city']}",
            "date": m["date"],
            "exactDate": True,
            "displayDate": m["displayDate"].slice(0, 10) if hasattr(str, "slice") else m["displayDate"][:10],
            "year": int(m["date"][:4]),
            "month": int(m["date"][5:7]),
            "city": m["city"],
            "venue": venue,
            "kind": "meeting",
            "meetingN": n,
            "pieces": 1,
            "orientation": "landscape" if is_land else "portrait",
            "landscape": is_land,
            "triptych": False,
            "milestone": None,
            "src": m["photo"],
            "webp": m["webp"],
            "gridWebp": m["gridWebp"],
            "w": w,
            "h": h,
            "lqip": lqip,
            "tags": list(m["tags"]),
        })

    # Fix displayDate for m03 to keep clear date display
    for c in chekis:
        if c["id"] == "m03":
            c["displayDate"] = "2025.12.31"

    # 2. Reuse existing avatar-polaroid (duplicate of 2026.6.7 沈阳DOlive house8.jpg)
    av_grid = REPO_ROOT / "public" / "images" / "avatar-polaroid-600.webp"
    av_w, av_h, av_lqip = get_img_meta_from_path(av_grid)
    chekis.append({
        "id": "av-20260607",
        "title": "2026.06.07 沈阳 DOlive house · To 天奇宝宝",
        "label": "沈阳 DOlive house · To 天奇宝宝",
        "date": "2026-06-07",
        "exactDate": True,
        "displayDate": "2026.06.07",
        "year": 2026,
        "month": 6,
        "city": "沈阳",
        "venue": "沈阳 DOlive house",
        "kind": "meeting",
        "meetingN": 10,
        "pieces": 1,
        "orientation": "portrait",
        "landscape": False,
        "triptych": False,
        "milestone": None,
        "src": "/images/avatar-polaroid.jpg",
        "webp": "/images/avatar-polaroid.webp",
        "gridWebp": "/images/avatar-polaroid-600.webp",
        "w": av_w,
        "h": av_h,
        "lqip": av_lqip,
        "tags": ["小黛", "拍立得", "见面", "沈阳", "Livehouse"],
    })

    # 3. Process all files in SRC_DIR
    all_files = sorted(p.name for p in SRC_DIR.iterdir() if p.is_file() and p.suffix.lower() == ".jpg")
    assert len(all_files) == 133, f"Expected 133 source files, got {len(all_files)}"

    # Verify excluded and special files exist
    for ex in EXCLUDED:
        assert ex in all_files, f"Excluded file missing: {ex}"
    for r in ROTATE_90_CCW:
        assert r in all_files, f"Rotation file missing: {r}"
    for t in TRIPTYCH_FILES:
        assert t in all_files, f"Triptych file missing: {t}"

    # 3a. Stitch triptych
    t_webp, t_grid, t_w, t_h, t_lqip = stitch_triptych()
    chekis.append({
        "id": "trip-20260822",
        "title": "2026.08.22 长春新音浪 · 三拼合集（3 张）",
        "label": "长春新音浪 · 三拼合集",
        "date": "2026-08-22",
        "exactDate": True,
        "displayDate": "2026.08.22",
        "year": 2026,
        "month": 8,
        "city": "长春",
        "venue": "长春新音浪",
        "kind": "meeting",
        "meetingN": 11,
        "pieces": 3,
        "orientation": "triptych",
        "landscape": False,
        "triptych": True,
        "milestone": "三拼",
        "src": t_webp,
        "webp": t_webp,
        "gridWebp": t_grid,
        "w": t_w,
        "h": t_h,
        "lqip": t_lqip,
        "tags": ["小黛", "拍立得", "见面", "长春", "Livehouse", "三拼"],
    })

    # 3b. Single chekis
    landscape_verify_list = []
    seq = 0
    for fname in all_files:
        if fname in EXCLUDED or fname in TRIPTYCH_SET:
            continue
        seq += 1
        fpath = SRC_DIR / fname
        is_shukudai = ("宿题" in fname) or ("御守" in fname)
        if is_shukudai:
            meta = parse_shukudai(fname)
            meta["year"] = int(meta["date"][:4])
            meta["month"] = int(meta["date"][5:7])
            meta["kind"] = "shukudai"
            meta["meetingN"] = None
            meta["milestone"] = MILESTONES.get(fname)
            meta["exactDate"] = False
        else:
            meta = parse_dated_filename(fname)

        with Image.open(fpath) as raw:
            im = ImageOps.exif_transpose(raw).convert("RGB")
            if fname in ROTATE_90_CCW:
                im = im.transpose(Image.Transpose.ROTATE_90)
            date_compact = meta["date"].replace("-", "")
            base_name = f"c{seq:03d}-{date_compact}"
            webp, grid_webp, gw, gh, lqip = save_webp_pair(im, base_name)

        is_land = gw > gh
        item = {
            "id": base_name,
            "title": meta["title"],
            "label": meta["label"],
            "date": meta["date"],
            "exactDate": meta["exactDate"],
            "displayDate": meta["displayDate"],
            "year": meta["year"],
            "month": meta["month"],
            "city": meta["city"],
            "venue": meta["venue"],
            "kind": meta["kind"],
            "meetingN": meta["meetingN"],
            "pieces": 1,
            "orientation": "landscape" if is_land else "portrait",
            "landscape": is_land,
            "triptych": False,
            "milestone": meta["milestone"],
            "src": webp,
            "webp": webp,
            "gridWebp": grid_webp,
            "w": gw,
            "h": gh,
            "lqip": lqip,
            "tags": meta["tags"],
        }
        chekis.append(item)
        if is_land:
            landscape_verify_list.append(item)

    # Sort chronologically ascending by (date, id)
    chekis.sort(key=lambda x: (x["date"], x["id"]))

    # Update meetings.json chekiCount
    for m in meetings:
        n = m["n"]
        m["chekiCount"] = sum(c["pieces"] for c in chekis if c["meetingN"] == n)

    # Write JSON files
    CHEKIS_JSON.write_text(json.dumps(chekis, ensure_ascii=False, indent=2), encoding="utf-8")
    MEETINGS_JSON.write_text(json.dumps(meetings, ensure_ascii=False, indent=2), encoding="utf-8")

    # Build verification contact sheet for the 9 newly imported landscape chekis
    build_landscape_verify_sheet(landscape_verify_list)

    # Compute & assert exact counts
    total_cards = len(chekis)
    total_pieces = sum(c["pieces"] for c in chekis)
    meeting_pieces = sum(c["pieces"] for c in chekis if c["kind"] == "meeting")
    solo_pieces = sum(c["pieces"] for c in chekis if c["kind"] == "solo")
    shukudai_pieces = sum(c["pieces"] for c in chekis if c["kind"] == "shukudai")
    landscape_cards = sum(1 for c in chekis if c["orientation"] == "landscape")
    portrait_cards = sum(1 for c in chekis if c["orientation"] == "portrait")
    triptych_cards = sum(1 for c in chekis if c["orientation"] == "triptych")
    dir_bytes = sum(p.stat().st_size for p in OUT_DIR.glob("*.webp"))

    print("=== IMPORT SUMMARY ===")
    print(f"Total entries (cards): {total_cards}")
    print(f"Total pieces (chekis): {total_pieces}")
    print(f"  meeting pieces: {meeting_pieces} (across {len(meetings)} meetings)")
    print(f"  solo pieces:    {solo_pieces}")
    print(f"  shukudai pieces:{shukudai_pieces}")
    print(f"By orientation:")
    print(f"  portrait cards: {portrait_cards}")
    print(f"  landscape cards:{landscape_cards}")
    print(f"  triptych cards: {triptych_cards} (3 pieces)")
    print(f"Output dir size:  {dir_bytes / (1024*1024):.2f} MB ({len(list(OUT_DIR.glob('*.webp')))} WebP files)")
    print("Per-meeting chekiCount:")
    for m in meetings:
        print(f"  #{m['n']:02d} {m['displayDate']} {m['city']} ({m['venue']}): {m['chekiCount']} 张")

    assert total_cards == 131, f"Expected 131 cards, got {total_cards}"
    assert total_pieces == 133, f"Expected 133 pieces, got {total_pieces}"
    assert meeting_pieces == 78, f"Expected 78 meeting pieces, got {meeting_pieces}"
    assert solo_pieces == 41, f"Expected 41 solo pieces, got {solo_pieces}"
    assert shukudai_pieces == 14, f"Expected 14 shukudai pieces, got {shukudai_pieces}"
    assert landscape_cards == 11, f"Expected 11 landscape cards, got {landscape_cards}"
    assert portrait_cards == 119, f"Expected 119 portrait cards, got {portrait_cards}"
    assert triptych_cards == 1, f"Expected 1 triptych card, got {triptych_cards}"
    assert len(landscape_verify_list) == 9, f"Expected 9 new landscape chekis, got {len(landscape_verify_list)}"
    print("ALL ASSERTIONS PASSED!")

if __name__ == "__main__":
    main()
