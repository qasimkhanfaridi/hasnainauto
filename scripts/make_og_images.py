"""Make the link-preview pictures (og:image) of the product and collection pages.

WhatsApp, Facebook and other apps show this picture when a page address is shared. Before, these
pages gave their full-size first photo: up to 1.2 MB, and a tall photo was cut. This script makes
one light copy per page instead:
  public/og/<slug>.jpg   1200 x 630, JPG, under about 200 KB
The whole photo is fitted inside (never cropped) and centred on a dark background in the site's
colours. No text is drawn. Originals in public/images are never changed.

Usage: python -I scripts/make_og_images.py <repo>      (Pillow is needed)

It reads the first photo of every product from src/data/products.ts, and for every collection page
(src/app/collections/collection-urls.ts) the first photo of its first live product, the same
picture the page itself names. The budget LED headlights page has no product list of its own: its
photo is the lowest-priced kit of the LED headlights page (DERIVED_PRODUCTS in
src/data/collections-seo.ts). It also writes src/data/og-image-manifest.json: page slug -> the
photo its copy was made from. src/config/seo.ts (ogImage) uses a copy only while that photo is
still the page's first photo; otherwise the page gives the photo itself, as before.

Run it again after adding a product or collection, or after changing a first photo."""
import json, re, sys
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageOps

repo = Path(sys.argv[1])
pub = repo / "public"
out_dir = pub / "og"
W, H = 1200, 630
MAX_BYTES = 200_000
# Night Showroom dark (src/app/showroom.css, --ns-c900; also the site's theme colour).
BG = (11, 13, 17)

products_ts = (repo / "src" / "data" / "products.ts").read_text(encoding="utf-8")
urls_ts = (repo / "src" / "app" / "collections" / "collection-urls.ts").read_text(encoding="utf-8")


def between(text, start, end):
    a = text.index(start)
    return text[a : text.index(end, a)]


# Products, in catalogue order: slug, first photo, hidden or not.
catalogue = between(products_ts, "export const PRODUCTS_DATA", "export const ACTIVE_PRODUCTS_DATA")
marks = list(re.finditer(r'\bslug:\s*"([^"]+)"', catalogue))
first_photo, hidden, price = {}, set(), {}
for i, m in enumerate(marks):
    block = catalogue[m.start() : marks[i + 1].start() if i + 1 < len(marks) else len(catalogue)]
    photo = re.search(r'\bimages:\s*\[\s*"([^"]+)"', block)
    if not photo:
        continue
    first_photo[m.group(1)] = photo.group(1)
    # The price a buyer pays: the sale price when there is one, else the shelf price.
    paid = re.search(r"\bsalePrice:\s*(\d+)", block) or re.search(r"\bprice:\s*(\d+)", block)
    if paid:
        price[m.group(1)] = int(paid.group(1))
    if re.search(r"\bhidden:\s*true", block):
        hidden.add(m.group(1))

# Collection pages: the first live product of the collection ids each page merges, main id first
# (the same order as collectionPageProducts() in src/data/collections-seo.ts).
id_block = between(urls_ts, "SLUG_BY_COLLECTION_ID", "};")
page_ids = {}
for cid, slug in re.findall(r'^\s*"?([\w-]+)"?:\s*"([\w-]+)",', id_block, re.M):
    page_ids.setdefault(slug, []).append(cid)
list_block = between(products_ts, "export const COLLECTION_PRODUCT_SLUGS", "};")
members = {cid: re.findall(r'"([^"]+)"', body) for cid, body in re.findall(r'"?([\w-]+)"?:\s*\[([^\]]*)\]', list_block)}

sources = dict(first_photo)
for slug, ids in page_ids.items():
    live = [s for cid in ids for s in members.get(cid, []) if s in first_photo and s not in hidden]
    if not live:
        continue  # a collection with no live product has no page
    if slug in sources:
        sys.exit(f"A product and a collection share the slug {slug}: their pictures would overwrite each other.")
    sources[slug] = first_photo[live[0]]

# The budget LED headlights page (DERIVED_PRODUCTS in src/data/collections-seo.ts): the kits of the
# LED headlights page under BUDGET_LED_MAX_PRICE, lowest price first; kits at one price keep their
# order. Its first product, so its photo, is the lowest-priced one.
seo_ts = (repo / "src" / "data" / "collections-seo.ts").read_text(encoding="utf-8")
ceiling = re.search(r"\bBUDGET_LED_MAX_PRICE\s*=\s*(\d+)", seo_ts)
if ceiling and re.search(r'"budget-led-headlights"', urls_ts):
    kits = []
    for cid in page_ids.get("led-headlights", []):
        for s in members.get(cid, []):
            if s in first_photo and s not in hidden and s not in kits and price.get(s, 10**9) < int(ceiling.group(1)):
                kits.append(s)
    if kits:
        if "budget-led-headlights" in sources:
            sys.exit("A product has the slug budget-led-headlights: its picture would be overwritten.")
        sources["budget-led-headlights"] = first_photo[min(kits, key=lambda s: price[s])]


canvas = Image.new("RGB", (W, H), BG)
out_dir.mkdir(parents=True, exist_ok=True)
done, missing, total = {}, [], 0
for slug, ref in sorted(sources.items()):
    src = pub / ref.lstrip("/")
    if not src.is_file():
        missing.append(ref)
        continue
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im).convert("RGBA")
        scale = min(W / im.width, H / im.height)
        size = (max(1, round(im.width * scale)), max(1, round(im.height * scale)))
        im = im.resize(size, Image.LANCZOS)
        card = canvas.copy()
        card.paste(im, ((W - size[0]) // 2, (H - size[1]) // 2), im)
    # The best quality that stays under the size limit.
    for quality in (86, 82, 78, 74, 70, 66, 62, 58):
        buf = BytesIO()
        card.save(buf, "JPEG", quality=quality, optimize=True, progressive=True)
        if buf.tell() <= MAX_BYTES:
            break
    (out_dir / f"{slug}.jpg").write_bytes(buf.getvalue())
    total += buf.tell()
    done[slug] = ref

manifest = repo / "src" / "data" / "og-image-manifest.json"
manifest.write_text(json.dumps({"width": W, "height": H, "images": done}, indent=0) + "\n", encoding="utf-8")
print(f"pages={len(sources)} made={len(done)} missing={len(missing)} output_MB={total/1e6:.1f}")
for m in missing:
    print("missing:", m)
for f in sorted(out_dir.glob("*.jpg")):
    if f.stem not in done:
        print("no longer used (delete by hand):", f.relative_to(repo).as_posix())
