"""Package the existing skill as an offline Codex marketplace using only Python."""

import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent

# Keep the relative links in SKILL.md, the sample pages and the guide intact.
SKILL_FILES = (
    "SKILL.md",
    "README.md",
    "LICENSE",
    "CREDITS.md",
    "docs/codex.md",
    "index.html",
    "examples/index.html",
    "examples/control.html",
    "examples/club.html",
    "examples/orbit.html",
    "docs/control.png",
    "docs/club.png",
    "docs/orbit.png",
    "assets/atmosphere.css",
    "assets/feedback.js",
    "assets/study.css",
    "assets/study.js",
    "docs/design.md",
    "docs/components.html",
    "docs/button-study.html",
    "docs/components.png",
    "docs/day.png",
    "docs/night.png",
    "docs/night-base.png",
    "docs/mobile.png",
    "docs/compact.png",
)


def build():
    manifest = json.loads((HERE / "plugin.json").read_text(encoding="utf-8"))
    catalog = json.loads((HERE / "marketplace.json").read_text(encoding="utf-8"))
    (entry,) = catalog["plugins"]
    plugin = f"plugins/{manifest['name']}"
    if entry["name"] != manifest["name"] or entry["source"]["path"] != f"./{plugin}":
        raise ValueError("Marketplace entry does not match plugin.json")

    files = {
        "LICENSE": ROOT / "LICENSE",
        f"{plugin}/LICENSE": ROOT / "LICENSE",
        ".agents/plugins/marketplace.json": HERE / "marketplace.json",
        f"{plugin}/plugin.json": HERE / "plugin.json",
        f"{plugin}/assets/logo.svg": HERE / "logo.svg",
        f"{plugin}/skills/ba-atmosphere/agents/openai.yaml": HERE / "openai.yaml",
    }
    for name in SKILL_FILES:
        files[f"{plugin}/skills/ba-atmosphere/{name}"] = ROOT / name

    output = ROOT / "dist" / f"{manifest['name']}-{manifest['version']}.zip"
    output.parent.mkdir(exist_ok=True)
    # Use stable timestamps so unchanged inputs produce identical archives.
    with ZipFile(output.with_suffix(".tmp"), "w") as archive:
        for name, source in files.items():
            archive.writestr(ZipInfo(name), source.read_bytes(), compress_type=ZIP_DEFLATED)
    output.with_suffix(".tmp").replace(output)
    return output


if __name__ == "__main__":
    print(build())
