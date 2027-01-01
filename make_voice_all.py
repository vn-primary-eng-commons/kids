#!/usr/bin/env python3
"""
make_voice_all.py - Batch TTS audio generator for Global Success Grades 1-5 (lop1..lop5)
Usage:
  pip install edge-tts
  python make_voice_all.py                  # Generate all 5 grades
  python make_voice_all.py --grades lop4 lop5
"""
import argparse
import asyncio
import json
import os
from pathlib import Path

MANIFEST_PATH = Path("audio_manifest_all_grades.json")
OUT_ROOT = Path("audio")
VOICE = os.environ.get("TTS_VOICE", "en-US-AnaNeural")

async def generate_items(items, concurrency=4):
    import edge_tts
    sem = asyncio.Semaphore(concurrency)
    total = len(items)
    done = 0

    async def worker(item):
        nonlocal done
        out_path = OUT_ROOT / item["grade"] / item["folder"] / f"{item['id']}.mp3"
        out_path.parent.mkdir(parents=True, exist_ok=True)
        if out_path.exists() and out_path.stat().st_size > 1000:
            done += 1
            return
        async with sem:
            comm = edge_tts.Communicate(item["text"], VOICE, rate="-6%")
            await comm.save(str(out_path))
            done += 1
            if done % 25 == 0 or done == total:
                print(f"[{done}/{total}] {item['grade']}/{item['folder']}/{item['id']}.mp3")

    await asyncio.gather(*(worker(it) for it in items))

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--grades", nargs="*", default=["lop1", "lop2", "lop3", "lop4", "lop5"])
    parser.add_argument("--concurrency", type=int, default=4)
    args = parser.parse_args()

    if not MANIFEST_PATH.exists():
        print(f"Missing {MANIFEST_PATH}")
        return
    data = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    allowed = set(args.grades)
    items = [it for it in data.get("items", []) if it.get("grade") in allowed]
    print(f"Generating {len(items)} audio items for grades: {sorted(allowed)}")
    asyncio.run(generate_items(items, concurrency=args.concurrency))
    print("Done.")

if __name__ == "__main__":
    main()
