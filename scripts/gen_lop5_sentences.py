import asyncio, json, re, pathlib, edge_tts

REPO = pathlib.Path(r"E:\vn-primary-eng-commons")
AUDIO_ROOT = REPO / "audio" / "lop5"
MANIFEST_PATH = AUDIO_ROOT / "manifest.json"
VOICE = "en-US-AnaNeural"
RATE = "-6%"

def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "_", text.strip().lower()).strip("_")
    return s[:80] or "sentence"

def collect_sentences():
    items = []
    for path in (REPO / "exercises" / "lop5").rglob("*"):
        if path.suffix.lower() not in {".html", ".js", ".json"}:
            continue
        text = path.read_text(encoding="utf-8", errors="ignore")
        # Tìm unit nếu có trên đường dẫn
        m_unit = re.search(r"(u\d+|review\d+)", path.as_posix(), re.I)
        unit = m_unit.group(1).lower() if m_unit else "common"
        # Lấy các câu tiếng Anh trong ngoặc kép hoặc thẻ ví dụ
        for q in re.findall(r'"([A-Z][^".?!]{6,}[.?!])"', text):
            items.append((unit, q.strip()))
    return items

async def main():
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")) if MANIFEST_PATH.exists() else {}
    sentences = collect_sentences()
    added = 0

    for unit, sentence in sentences:
        unit_dir = AUDIO_ROOT / unit
        unit_dir.mkdir(parents=True, exist_ok=True)
        fname = f"{slugify(sentence)}.mp3"
        out_file = unit_dir / fname
        rel_path = f"audio/lop5/{unit}/{fname}"

        if not out_file.exists() or out_file.stat().st_size < 4096:
            comm = edge_tts.Communicate(sentence, VOICE, rate=RATE)
            await comm.save(str(out_file))
            added += 1

        manifest.setdefault(unit, {})
        manifest[unit].setdefault(sentence, rel_path)

    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Done. Generated/fixed {added} sentence MP3 files.")

asyncio.run(main())