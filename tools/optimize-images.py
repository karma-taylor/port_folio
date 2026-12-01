"""Turn source screenshots into the web assets the site actually serves.

Run from the repo root:  python tools/optimize-images.py
Sources live in assets/src/ (full-size, committed once); outputs are regenerated.
"""
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "src"
COVERS = ROOT / "assets" / "covers"
OG = ROOT / "assets" / "og"

COVER_SOURCES = {
    "calendar": ["calendar-cover-auto.png", "calendar-cover.jpg"],
    "digest": ["digest-cover-auto.png", "digest-cover.png"],
    "money": ["money-cover-auto.png", "money-cover.png"],
    "fx": ["fx-cover-auto.png", "fx-cover.jpg"],
    "report": ["report-cover.png"],
}
OG_SIZE = (1200, 630)


def save_webp(image: Image.Image, path: Path, max_width: int, quality: int = 80) -> None:
    if image.width > max_width:
        image = image.resize((max_width, round(image.height * max_width / image.width)), Image.LANCZOS)
    image.convert("RGB").save(path, "WEBP", quality=quality, method=6)


def main() -> None:
    COVERS.mkdir(parents=True, exist_ok=True)
    OG.mkdir(parents=True, exist_ok=True)

    for project, files in COVER_SOURCES.items():
        for index, name in enumerate(files):
            image = Image.open(SRC / name)
            save_webp(image, COVERS / f"{project}-{index + 1}.webp", 1440)
            if index == 0:
                card = ImageOps.fit(image.convert("RGB"), OG_SIZE, Image.LANCZOS, centering=(0.5, 0.0))
                card.save(OG / f"{project}.jpg", "JPEG", quality=82, optimize=True, progressive=True)

    rag = Image.open(ROOT / "assets" / "cases" / "enterprise-rag" / "qa.webp").convert("RGB")
    ImageOps.fit(rag, OG_SIZE, Image.LANCZOS, centering=(0.5, 0.0)).save(OG / "enterprise-rag.jpg", "JPEG", quality=82, optimize=True, progressive=True)

    avatar = Image.open(SRC / "avatar.png").convert("RGB").crop((216, 0, 856, 640))
    avatar.resize((160, 160), Image.LANCZOS).save(ROOT / "assets" / "avatar.webp", "WEBP", quality=82, method=6)
    avatar.resize((400, 400), Image.LANCZOS).save(ROOT / "assets" / "avatar.jpg", "JPEG", quality=85, optimize=True)

    qr = Image.open(SRC / "wechat-qr.png").convert("RGB")
    qr.resize((360, round(qr.height * 360 / qr.width)), Image.LANCZOS).save(ROOT / "assets" / "wechat-qr.webp", "WEBP", quality=90, method=6)

    for path in sorted([*COVERS.iterdir(), *OG.iterdir(), *(ROOT / "assets").glob("*.*")]):
        print(f"{path.relative_to(ROOT)}  {path.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
