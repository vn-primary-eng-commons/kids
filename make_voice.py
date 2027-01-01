#!/usr/bin/env python3
"""
make_voice.py - Batch TTS audio generator for Global Success 4 (Units 1-20 + Reviews 1-4)
Reads audio_manifest_lop4.json and generates MP3 files into ./audio/lop4/<folder>/<key>.mp3
Supports edge-tts (default, free) or ElevenLabs API.
"""
import asyncio
import json
import os
from pathlib import Path

MANIFEST_PATH = Path("audio_manifest_lop4.json")
OUT_ROOT = Path("audio/lop4")
VOICE = os.environ.get("TTS_VOICE", "en-US-AnaNeural")  # Child-friendly US English voice

async def generate_with_edge_tts(items):
    import edge_tts
    total = len(items)
    for idx, item in enumerate(items, 1):
        out_path = OUT_ROOT / item["folder"] / f"{item['id']}.mp3"
        out_path.parent.mkdir(parents=True, exist_ok=True)
        if out_path.exists() and out_path.stat().st_size > 1000:
            print(f"[{idx}/{total}] SKIP (exists): {out_path}")
            continue
        communicate = edge_tts.Communicate(item["text"], VOICE, rate="-6%")
        await communicate.save(str(out_path))
        print(f"[{idx}/{total}] OK: {out_path} -> {item['text']}")

def main():
    if not MANIFEST_PATH.exists():
        print(f"Error: {MANIFEST_PATH} not found.")
        return
    data = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    items = data.get("items", [])
    print(f"Loaded {len(items)} audio items for Global Success 4.")
    asyncio.run(generate_with_edge_tts(items))
    print("Done! Upload ./audio/lop4/ to your GitHub Pages repo.")

if __name__ == "__main__":
    main()
