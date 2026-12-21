"""Embebe los datos en las plantillas -> web/index.html (red) y web/tramo.html (v0)."""
from pathlib import Path

w = Path("web")
if (w / "red.json").exists():
    (w / "index.html").write_text((w / "red_template.html").read_text().replace("__DATA__", (w / "red.json").read_text()))
    print("wrote web/index.html")
if (w / "scenario.json").exists():
    (w / "tramo.html").write_text((w / "template.html").read_text().replace("__DATA__", (w / "scenario.json").read_text()))
    print("wrote web/tramo.html")
