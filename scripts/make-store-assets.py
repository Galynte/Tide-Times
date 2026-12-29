#!/usr/bin/env python3
"""Build the Zepp store icon and listing screenshots."""

import json
import math
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "store"
WIDTH = 432
HEIGHT = 514
NOW = datetime(2026, 12, 27, 22, 8, tzinfo=timezone.utc)  # 5:08 PM Eastern

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def font(size, bold=False):
    return ImageFont.truetype(FONT_BOLD if bold else FONT, size)


def load_stations():
    text = (ROOT / "data" / "stations.js").read_text()
    start = text.index("export const STATIONS = ") + len("export const STATIONS = ")
    end = text.index(";\nexport const ZONES")
    stations = json.loads(text[start:end])
    zone_start = text.index("export const ZONES = ") + len("export const ZONES = ")
    zones = json.loads(text[zone_start:].rstrip().rstrip(";"))
    return stations, zones


def load_events(station_id):
    if station_id == "noaa/8518750":
        text = (ROOT / "data" / "new-york.js").read_text()
        return json.loads(text[text.index("[") :].strip().rstrip(";"))
    name = station_id.replace("/", "_") + ".js"
    text = (ROOT / "data" / "harbor" / name).read_text()
    return json.loads(text[text.index("[") :].strip().rstrip(";"))


def zone_offset(zones, name, ms):
    offset = 0
    for stamp, minutes in zones.get(name, []):
        if stamp <= ms:
            offset = minutes
        else:
            break
    return offset


def local_parts(ms, zone, zones):
    shifted = datetime.fromtimestamp(ms / 1000 + zone_offset(zones, zone, ms) * 60, timezone.utc)
    return shifted


def format_clock(ms, zone, zones):
    local = local_parts(ms, zone, zones)
    hour = local.hour % 12 or 12
    suffix = "PM" if local.hour >= 12 else "AM"
    return f"{hour}:{local.minute:02d} {suffix}"


def format_day(ms, zone, zones):
    local = local_parts(ms, zone, zones)
    return local.strftime("%b ") + str(local.day)


def format_height(cm):
    return f"{cm / 100:.2f} m"


def format_until(ms, now):
    minutes = round((ms - now) / 60000)
    if minutes < 1:
        return "now"
    hours, minutes = divmod(minutes, 60)
    if hours <= 0:
        return f"{minutes} min"
    if hours < 48:
        return f"{hours} h {minutes} min"
    days, hours = divmod(hours, 24)
    return f"{days} d {hours} h"


def upcoming(events, now, limit):
    found = [event for event in events if event[0] > now]
    return found[:limit]


def curve_level(start, end, at):
    span = end[0] - start[0]
    if span <= 0:
        return end[2]
    progress = (at - start[0]) / span
    wave = (1 - math.cos(math.pi * progress)) / 2
    return start[2] + (end[2] - start[2]) * wave


def rounded(draw, box, radius, fill):
    draw.rounded_rectangle(box, radius=radius, fill=fill)


def draw_home(station, events, zones, now):
    image = Image.new("RGB", (WIDTH, HEIGHT), "#0c4a60")
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, WIDTH, 62), fill="#083848")
    draw.text((18, 18), "Tide Times", font=font(22, True), fill="white")
    draw.text((WIDTH - 18, 20), "5:08", font=font(20), fill="white", anchor="ra")

    rounded(draw, (12, 70, WIDTH - 12, 116), 16, "#f4fbff")
    draw.text((WIDTH / 2, 93), station["place"], font=font(22, True), fill="#083040", anchor="mm")
    for row in range(5):
        draw.rectangle((WIDTH - 34 + row, 88 + row * 2, WIDTH - 34 + row + 10 - row * 2, 90 + row * 2), fill="#083040")

    later = upcoming(events, now, 4)
    nxt = later[0]
    high = nxt[1] == 1
    title = ("NEXT HIGH  " if high else "NEXT LOW  ") + format_clock(nxt[0], station["timezone"], zones)
    draw.text((WIDTH / 2, 137), title, font=font(18, True), fill="#ffe08a" if high else "#d7f4ff", anchor="mm")
    draw.text((WIDTH / 2, 171), format_until(nxt[0], now), font=font(28, True), fill="white", anchor="mm")
    meta = f"{format_height(nxt[2])}    {format_day(nxt[0], station['timezone'], zones)}    {station['datum']}"
    draw.text((WIDTH / 2, 201), meta, font=font(16), fill="#d7f4ff", anchor="mm")

    chart = (12, 218, WIDTH - 12, 336)
    rounded(draw, chart, 16, "#083848")
    window_start = now - 2 * 3600000
    window_end = window_start + 16 * 3600000

    def level_at(at):
        if at <= events[0][0]:
            return events[0][2]
        for left, right in zip(events, events[1:]):
            if left[0] <= at <= right[0]:
                return curve_level(left, right, at)
        return events[-1][2]

    columns = 28
    levels = [level_at(window_start + (window_end - window_start) * i / columns) for i in range(columns + 1)]
    min_h = min(levels)
    max_h = max(levels)
    pad = max(8, round((max_h - min_h) * 0.12))
    min_h -= pad
    max_h += pad
    col_w = max(4, (WIDTH - 24 - 16) // columns)
    for i in range(columns):
        at = window_start + (window_end - window_start) * i / (columns - 1)
        level = level_at(at)
        top = 226 + round(((max_h - level) / (max_h - min_h)) * 90)
        x = 20 + i * col_w
        draw.rectangle((x, top, x + max(3, col_w - 1), 314), fill="#3d8eaa" if at < now else "#7ee7ff")
    now_x = 20 + round(((now - window_start) / (window_end - window_start)) * (WIDTH - 40))
    draw.rectangle((now_x, 224, now_x + 4, 314), fill="#ffe08a")
    draw.text((now_x + 2, 322), "Now", font=font(12, True), fill="#ffe08a", anchor="mm")

    row_y = 350
    for event in later[1:]:
        is_high = event[1] == 1
        draw.text((16, row_y), "High" if is_high else "Low", font=font(22), fill="#ffe08a" if is_high else "#d7f4ff")
        draw.text((90, row_y), format_clock(event[0], station["timezone"], zones), font=font(22), fill="white")
        draw.text((WIDTH - 16, row_y), format_height(event[2]), font=font(22), fill="#d7f4ff", anchor="ra")
        row_y += 32
    return image


def load_menu():
    text = (ROOT / "data" / "menu.js").read_text()
    start = text.index("export const MENU = ") + len("export const MENU = ")
    return [line.split("|") for line in json.loads(text[start:].strip().rstrip(";")).split("\n")]


def draw_places(menu):
    counts = {}
    for row in menu:
        area, continent, country = row[3], row[4], row[5]
        if continent == "North America" and country == "United States" and area:
            counts[area] = counts.get(area, 0) + 1
    rows = [("Back", "North America / United States")]
    for area in sorted(counts, key=str.lower):
        rows.append((area, f"{counts[area]} {'place' if counts[area] == 1 else 'places'}"))

    image = Image.new("RGB", (WIDTH, HEIGHT), "#0c4a60")
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, WIDTH, 62), fill="#083848")
    draw.text((18, 18), "Tide Times", font=font(22, True), fill="white")
    draw.text((WIDTH - 18, 20), "5:08", font=font(20), fill="white", anchor="ra")
    y = 68
    for name, meta in rows:
        rounded(draw, (0, y, WIDTH - 1, y + 71), 16, "#145e78")
        draw.text((16, y + 12), name, font=font(22, True), fill="white")
        draw.text((16, y + 42), meta, font=font(16), fill="#d7f4ff")
        y += 80
        if y >= HEIGHT:
            break
    return image


def store_shot(screen):
    canvas = Image.new("RGBA", (360, 360), (0, 0, 0, 0))
    scale = 360 / HEIGHT
    fitted = screen.resize((round(WIDTH * scale), 360), Image.Resampling.LANCZOS)
    canvas.paste(fitted, ((360 - fitted.width) // 2, 0))
    return canvas


def store_icon():
    icon = Image.open(ROOT / "assets" / "bip-max" / "icon.png").convert("RGBA")
    icon = icon.resize((240, 240), Image.Resampling.LANCZOS)
    return icon


def main():
    OUT.mkdir(exist_ok=True)
    stations, zones = load_stations()
    by_place = {station["place"]: station for station in stations}
    now = int(NOW.timestamp() * 1000)
    shots = {
        "screenshot-1-new-york.png": draw_home(by_place["New York"], load_events(by_place["New York"]["id"]), zones, now),
        "screenshot-2-boston.png": draw_home(by_place["Boston"], load_events(by_place["Boston"]["id"]), zones, now),
        "screenshot-3-harbors.png": draw_places(load_menu()),
        "screenshot-4-london.png": draw_home(by_place["London"], load_events(by_place["London"]["id"]), zones, now),
    }
    for name, screen in shots.items():
        store_shot(screen).save(OUT / name)
    store_icon().save(OUT / "icon-240.png")
    print("wrote store assets to", OUT)


if __name__ == "__main__":
    main()
