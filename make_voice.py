import argparse
import asyncio
import json
from pathlib import Path

import edge_tts


def load_manifest(manifest_path: Path) -> dict:
    with manifest_path.open("r", encoding="utf-8") as f:
        return json.load(f)


def build_jobs(manifest: dict) -> list[dict]:
    jobs = []
    defaults = manifest.get("defaults", {})
    out_dir = Path(manifest.get("output_dir", f"audio/u{manifest.get('unit', 2)}"))
    default_voice = defaults.get("voice", "en-US-AnaNeural")
    default_rate = defaults.get("rate", "-8%")

    for item in manifest.get("items", []):
        item_type = item.get("type")
        item_id = item["id"]
        voice = item.get("voice", default_voice)
        rate = item.get("rate", default_rate)

        if item_type == "vocab":
            if item.get("text"):
                jobs.append({
                    "id": f"{item_id}_word",
                    "text": item["text"],
                    "out_dir": out_dir,
                    "voice": voice,
                    "rate": rate,
                })
            if item.get("example"):
                jobs.append({
                    "id": f"{item_id}_ex",
                    "text": item["example"],
                    "out_dir": out_dir,
                    "voice": voice,
                    "rate": rate,
                })

        elif item_type == "substitution_drill":
            sentences = item.get("sentences")
            if not sentences and item.get("base") and item.get("slots"):
                sentences = [
                    item["base"].replace("___", slot) for slot in item["slots"]
                ]
            for idx, sentence in enumerate(sentences or [], start=1):
                jobs.append({
                    "id": f"{item_id}_{idx:02d}",
                    "text": sentence,
                    "out_dir": out_dir,
                    "voice": voice,
                    "rate": rate,
                })
    return jobs


async def _save_tts_async(text: str, out_path: Path, voice: str, rate: str) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    communicate = edge_tts.Communicate(text, voice=voice, rate=rate)
    await communicate.save(str(out_path))


def synthesize_job(job: dict, dry_run: bool = True, overwrite: bool = False) -> None:
    out_path = job["out_dir"] / f"{job['id']}.mp3"
    if dry_run:
        print(f"[DRY-RUN] {out_path} <- {job['text']} ({job['voice']}, rate={job['rate']})")
        return

    if out_path.exists() and not overwrite:
        print(f"Skip (exists): {out_path}")
        return

    asyncio.run(_save_tts_async(job["text"], out_path, job["voice"], job["rate"]))
    print(f"Saved: {out_path}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate TTS audio from Unit 2 manifest using edge-tts.")
    parser.add_argument("--manifest", default="manifest_u2.json", help="Path to manifest JSON")
    parser.add_argument("--run", action="store_true", help="Actually generate audio files")
    parser.add_argument("--overwrite", action="store_true", help="Overwrite existing MP3 files")
    args = parser.parse_args()

    manifest = load_manifest(Path(args.manifest))
    jobs = build_jobs(manifest)
    print(f"Loaded {len(jobs)} audio jobs for Unit {manifest.get('unit')}.")
    for job in jobs:
        synthesize_job(job, dry_run=not args.run, overwrite=args.overwrite)


if __name__ == "__main__":
    main()
