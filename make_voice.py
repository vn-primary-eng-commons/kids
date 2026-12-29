import asyncio
import json
import re
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "js" / "data" / "grade5"
OUT_ROOT = ROOT / "audio" / "lop5"

VOICE = "en-US-AnaNeural"   # Giọng thiếu nhi Mỹ tự nhiên, dễ nghe cho học sinh tiểu học
RATE = "-5%"                # Hơi chậm một chút để học sinh luyện nghe
CONCURRENCY = 6             # Giới hạn luồng để tránh nghẽn mạng


def slug_name(text: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9]+", "_", text.strip().lower()).strip("_")
    return s[:60] or "item"


def extract_unit_items(js_text: str):
    """Lấy (tên_file, câu_tiếng_anh) từ các trường word/example/question phổ biến trong unit*.js."""
    items = {}
    for m in re.finditer(r"""["']word["']\s*:\s*["']([^"']+)["']""", js_text):
        w = m.group(1).strip()
        if w:
            items[slug_name(w)] = w

    for idx, m in enumerate(re.finditer(r"""["']example["']\s*:\s*["']([^"']+)["']""", js_text), 1):
        ex = m.group(1).strip()
        if ex:
            items[f"ex_{idx}"] = ex

    for idx, m in enumerate(re.finditer(r"""["'](?:question|text|prompt)["']\s*:\s*["']([^"']+)["']""", js_text), 1):
        q = m.group(1).strip()
        if re.search(r"[A-Za-z]{2,}", q):
            items[f"q_{idx}"] = q
    return items


async def synth_one(sem: asyncio.Semaphore, text: str, out_file: Path):
    if out_file.exists() and out_file.stat().st_size > 0:
        return
    out_file.parent.mkdir(parents=True, exist_ok=True)
    async with sem:
        communicate = edge_tts.Communicate(text, VOICE, rate=RATE)
        await communicate.save(str(out_file))


async def main():
    sem = asyncio.Semaphore(CONCURRENCY)
    tasks = []
    manifest = {}

    for u in range(1, 21):
        js_file = DATA_DIR / f"unit{u}.js"
        if not js_file.exists():
            continue
        js_text = js_file.read_text(encoding="utf-8", errors="ignore")
        items = extract_unit_items(js_text)
        unit_dir = OUT_ROOT / f"u{u}"
        manifest[f"u{u}"] = {}

        for key, text in items.items():
            out_file = unit_dir / f"{key}.mp3"
            rel_path = f"audio/lop5/u{u}/{key}.mp3"
            manifest[f"u{u}"][key] = rel_path
            tasks.append(synth_one(sem, text, out_file))

    print(f"Đang tạo {len(tasks)} file MP3...")
    await asyncio.gather(*tasks)

    manifest_path = OUT_ROOT / "manifest.json"
    OUT_ROOT.mkdir(parents=True, exist_ok=True)
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    manifest_path = OUT_ROOT / "manifest.json"
    print("Hoàn tất! Đã ghi:", manifest_path)


if __name__ == "__main__":
    asyncio.run(main())