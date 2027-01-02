"""Render favicon.svg with Python GObject and librsvg (gir1.2-rsvg-2.0)."""
from pathlib import Path
from struct import pack
from xml.etree import ElementTree as ET

import gi

gi.require_version("Rsvg", "2.0")
from gi.repository import Rsvg

root = Path(__file__).resolve().parents[1]
ET.register_namespace("", "http://www.w3.org/2000/svg")


def render(size, home_screen=False):
    svg = ET.parse(root / "favicon.svg").getroot()
    svg.attrib.update(width=str(size), height=str(size))
    if home_screen:
        # Keep the house inside the central circle of radius 40% of the width.
        svg.set("viewBox", "-6 -6.25 36 36")
        tile = svg.find("{http://www.w3.org/2000/svg}rect")
        tile.attrib.update(x="-6", y="-6.25", width="36", height="36", rx="0")
    return Rsvg.Handle.new_from_data(ET.tostring(svg)).get_pixbuf()


def dib(size):
    pixels = render(size)
    rgba = pixels.get_pixels()
    stride = pixels.get_rowstride()
    # ICO stores bottom-up BGRA rows followed by a DWORD-aligned AND mask.
    colors = bytearray()
    row_bytes = ((size + 31) // 32) * 4
    mask = bytearray(row_bytes * size)
    for row in range(size):
        for x in range(size):
            i = (size - 1 - row) * stride + 4 * x
            r, g, b, a = rgba[i:i + 4]
            colors.extend((b, g, r, a))
            if not a:
                mask[row * row_bytes + x // 8] |= 128 >> (x % 8)
    header = pack("<IiiHHIIiiII", 40, size, size * 2, 1, 32, 0, len(colors), 0, 0, 0, 0)
    return header + colors + mask


for size in (180, 192, 512):
    name = "apple-touch-icon.png" if size == 180 else f"icon-{size}.png"
    render(size, home_screen=True).savev(str(root / name), "png", [], [])

# ICO directory followed by the independently rendered DIB frames.
sizes = (16, 32, 48)
directory = pack("<HHH", 0, 1, len(sizes))
frames = b""
for size in sizes:
    frame = dib(size)
    offset = 6 + 16 * len(sizes) + len(frames)
    directory += pack("<BBBBHHII", size, size, 0, 0, 1, 32, len(frame), offset)
    frames += frame
(root / "favicon.ico").write_bytes(directory + frames)
