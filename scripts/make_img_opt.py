"""Pre-generate resized WebP copies of every image the hasnainauto site references, so pages no longer
depend on Vercel's image optimizer (the Hobby plan's monthly quota returns 402 for new sizes).

Usage: python -I make_img_opt.py <repo>
Writes public/img-opt/<width>/<same path under /images, .webp> for widths 480, 960, 1600 (never upscaled),
and src/data/image-opt-manifest.json listing the /images paths that have copies.
Originals in public/images are never changed."""
import json, re, sys
from pathlib import Path
from PIL import Image, ImageOps

repo = Path(sys.argv[1])
src_dir, pub = repo / "src", repo / "public"
WIDTHS = (480, 960, 1600)
pat = re.compile(r"/images/[^\"'` )\]]+\.(?:jpe?g|png|webp)", re.I)
refs = set()
for f in src_dir.rglob("*"):
    if f.suffix.lower() in {".ts", ".tsx", ".json", ".js", ".css"} and f.is_file():
        refs.update(pat.findall(f.read_text(encoding="utf-8", errors="ignore")))

done, missing, total_out = [], [], 0
for ref in sorted(refs):
    srcf = pub / ref.lstrip("/")
    if not srcf.is_file():
        missing.append(ref)
        continue
    with Image.open(srcf) as im:
        im = ImageOps.exif_transpose(im)
        has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
        im = im.convert("RGBA" if has_alpha else "RGB")
        rel = Path(ref[len("/images/"):]).with_suffix(".webp")
        for w in WIDTHS:
            out = pub / "img-opt" / str(w) / rel
            out.parent.mkdir(parents=True, exist_ok=True)
            img = im
            if im.width > w:
                h = round(im.height * w / im.width)
                img = im.resize((w, h), Image.LANCZOS)
            img.save(out, "WEBP", quality=78, method=6)
            total_out += out.stat().st_size
    done.append(ref)

manifest = repo / "src" / "data" / "image-opt-manifest.json"
manifest.write_text(json.dumps({"widths": list(WIDTHS), "images": done}, indent=0) + "\n", encoding="utf-8")
print(f"referenced={len(refs)} converted={len(done)} missing={len(missing)} output_MB={total_out/1e6:.1f}")
for m in missing:
    print("missing:", m)
