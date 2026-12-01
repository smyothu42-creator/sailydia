"""Create local web derivatives: python3 scripts/prepare-photos.py SOURCE_FOLDER."""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageOps

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('source', type=Path)
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
out = root / 'public' / 'photos'
(out / 'thumbs').mkdir(parents=True, exist_ok=True)
files = sorted(p for p in args.source.rglob('*') if p.suffix.lower() in {'.jpg', '.jpeg', '.png', '.webp'} and not p.name.startswith('.') and 'messages' not in p.relative_to(args.source).parts)
photos = []
provenance = []
for index, source in enumerate(files, 1):
    key = f'photo-{index:03}'
    with Image.open(source) as original:
        image = ImageOps.exif_transpose(original).convert('RGB')
        width, height = image.size
        display = image.copy()
        display.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
        display.save(out / f'{key}.webp', 'WEBP', quality=86, method=6)
        thumb = image.copy()
        thumb.thumbnail((480, 480), Image.Resampling.LANCZOS)
        thumb.save(out / 'thumbs' / f'{key}.webp', 'WEBP', quality=78, method=6)
    photos.append({'id': key, 'src': f'/photos/{key}.webp', 'thumbnail': f'/photos/thumbs/{key}.webp', 'width': width, 'height': height})
    provenance.append({'id': key, 'source': source.name, 'sourceSha256': hashlib.sha256(source.read_bytes()).hexdigest()})
(root / 'src' / 'photos.json').write_text(json.dumps(photos, indent=2) + '\n')
(root / 'docs' / 'verification' / 'photos' / 'source-map.json').write_text(json.dumps(provenance, indent=2) + '\n')
print(f'Prepared {len(photos)} photos; full images and thumbnails: {sum(p.stat().st_size for p in out.rglob("*.webp")) / 1_000_000:.2f} MB')
