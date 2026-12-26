"""Pre-generate resized WebP copies of every image the hasnainauto site references, so pages no longer
depend on Vercel's image optimizer (the Hobby plan's monthly quota returns 402 for new sizes).

Usage: python -I make_img_opt.py <repo> [--force]
Writes public/img-opt/<width>/<same path under /images, .webp> for widths 480, 960, 1600 (never upscaled),
and src/data/image-opt-manifest.json listing the /images paths that have copies.
A photo whose 1600 copy is heavier than 180 KB also gets a phone copy in public/img-opt/1200 (it fits
1200 x 1600, at the best quality that stays under 180 KB, or at quality 40 if even that is heavier);
the manifest lists those under "images1200" and src/image-loader.ts gives them to screens that ask for
up to 1200 px. The phone copy is made again whenever the 1600 copy is made again.
Existing copies are kept: only missing copies are made. Some heavy copies were made lighter by hand
(26 Dec 2026), and writing them again at this script's one quality would make them heavy again.
Use --force only when a photo was replaced under the same file name: it writes EVERY copy again.
(To renew one photo only, delete its copies under img-opt/480, 960 and 1600 and run without --force;
its phone copy under img-opt/1200, if it has one, is then made again too.)
Originals in public/images are never changed."""
import json, re, sys
from pathlib import Path
from PIL import Image, ImageOps

force = "--force" in sys.argv[1:]
repo = Path([a for a in sys.argv[1:] if a != "--force"][0])
src_dir, pub = repo / "src", repo / "public"
WIDTHS = (480, 960, 1600)
PHONE_W, PHONE_H, HEAVY_BYTES = 1200, 1600, 180_000
pat = re.compile(r"/images/[^\"'` )\]]+\.(?:jpe?g|png|webp)", re.I)
refs = set()
for f in src_dir.rglob("*"):
    if f.suffix.lower() in {".ts", ".tsx", ".json", ".js", ".css"} and f.is_file():
        refs.update(pat.findall(f.read_text(encoding="utf-8", errors="ignore")))

done, phone_done, missing, total_out, made, kept = [], [], [], 0, 0, 0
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
        made_big = False
        for w in WIDTHS:
            out = pub / "img-opt" / str(w) / rel
            if out.is_file() and not force:
                kept += 1
                total_out += out.stat().st_size
                continue
            out.parent.mkdir(parents=True, exist_ok=True)
            img = im
            if im.width > w:
                h = round(im.height * w / im.width)
                img = im.resize((w, h), Image.LANCZOS)
            img.save(out, "WEBP", quality=78, method=6)
            made += 1
            made_big = made_big or w == 1600
            total_out += out.stat().st_size
        # Phone copy, only for a photo whose 1600 copy is heavy and that really gets smaller.
        # It follows the 1600 copy: made again when that one was made again in this run, and removed
        # when the photo no longer needs one (so a replaced photo never keeps an old phone copy).
        big = pub / "img-opt" / "1600" / rel
        phone = pub / "img-opt" / str(PHONE_W) / rel
        scale = min(PHONE_W / im.width, PHONE_H / im.height, 1.0)
        wanted = big.stat().st_size > HEAVY_BYTES and scale <= 0.92
        if not wanted and made_big and phone.is_file():
            phone.unlink()
        if wanted and (made_big or not phone.is_file()):
            phone.parent.mkdir(parents=True, exist_ok=True)
            img = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
            for q in (76, 70, 64, 58, 52, 46, 40):
                img.save(phone, "WEBP", quality=q, method=6)
                if phone.stat().st_size <= HEAVY_BYTES:
                    break
            made += 1
        if phone.is_file():
            phone_done.append(ref)
            total_out += phone.stat().st_size
    done.append(ref)

manifest = repo / "src" / "data" / "image-opt-manifest.json"
manifest.write_text(json.dumps({"widths": list(WIDTHS), "images": done, "images1200": phone_done}, indent=0) + "\n", encoding="utf-8")
print(f"referenced={len(refs)} converted={len(done)} missing={len(missing)} output_MB={total_out/1e6:.1f}")
print(f"copies made={made} kept={kept}" + (" (existing copies are kept; --force writes all again)" if kept else ""))
print(f"phone copies (img-opt/{PHONE_W}): {len(phone_done)}")
for m in missing:
    print("missing:", m)
