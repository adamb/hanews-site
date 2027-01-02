"""Render favicon.svg with Python GObject and librsvg (gir1.2-rsvg-2.0)."""
from pathlib import Path
from struct import pack
from xml.etree import ElementTree as ET

import gi

gi.require_version("Rsvg", "2.0")
from gi.repository import Rsvg

root = Path(__file__).resolve().parents[1]
ET.register_namespace("", "http://www.w3.org/2000/svg")


def render(size, apple=False):
    svg = ET.parse(root / "favicon.svg").getroot()
    svg.attrib.update(width=str(size), height=str(size))
    if apple:
        # Leave space for iOS to mask the corners of the opaque tile.
        svg.set("viewBox", "-2 -2.25 28 28")
        tile = svg.find("{http://www.w3.org/2000/svg}rect")
        tile.attrib.update(x="-2", y="-2.25", width="28", height="28", rx="0")
    pixels = Rsvg.Handle.new_from_data(ET.tostring(svg)).get_pixbuf()
    return pixels.save_to_bufferv("png", [], [])[1]


for size in (192, 512):
    (root / f"icon-{size}.png").write_bytes(render(size))
(root / "apple-touch-icon.png").write_bytes(render(180, apple=True))

# ICO directory followed by the independently rendered PNG frames.
sizes = (16, 32, 48)
directory = pack("<HHH", 0, 1, len(sizes))
frames = b""
for size in sizes:
    frame = render(size)
    offset = 6 + 16 * len(sizes) + len(frames)
    directory += pack("<BBBBHHII", size, size, 0, 0, 1, 32, len(frame), offset)
    frames += frame
(root / "favicon.ico").write_bytes(directory + frames)
