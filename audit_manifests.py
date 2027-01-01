import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent

GRADE_FILES = {
    "lop1": ROOT / "audio_manifest_lop1.json",
    "lop2": ROOT / "audio_manifest_lop2.json",
    "lop3": ROOT / "audio_manifest_lop3_missing.json",
    "lop4": ROOT / "audio_manifest_lop4.json",
    "lop5": ROOT / "audio_manifest_lop5.json",
}
ALL_FILE = ROOT / "audio_manifest_all_grades.json"


def extract_keys(data):
    keys = set()
    if isinstance(data, dict):
        if isinstance(data.get("items"), list):
            for it in data["items"]:
                if isinstance(it, dict):
                    g = it.get("grade", "")
                    f = it.get("folder", "")
                    k = it.get("id") or it.get("key") or it.get("text", "")
                    keys.add((g, f, str(k)))
        elif isinstance(data.get("grades"), dict):
            for g, gmap in data["grades"].items():
                if isinstance(gmap, dict):
                    for f, fmap in gmap.items():
                        if isinstance(fmap, dict):
                            for k in fmap.keys():
                                keys.add((g, f, str(k)))
        else:
            for f, fmap in data.items():
                if isinstance(fmap, dict):
                    for k in fmap.keys():
                        keys.add(("", f, str(k)))
    return keys


def main():
    if not ALL_FILE.exists():
        print("[ERR] Không tìm thấy audio_manifest_all_grades.json")
        return

    all_data = json.loads(ALL_FILE.read_text(encoding="utf-8"))
    all_keys = extract_keys(all_data)
    print(f"Tổng key đọc được từ all_grades: {len(all_keys)}")

    grade_union = set()
    for g, path in GRADE_FILES.items():
        if not path.exists():
            print(f"[MISS] Thiếu file {path.name}")
            continue
        data = json.loads(path.read_text(encoding="utf-8"))
        ks = {(it_g or g, f, k) for (it_g, f, k) in extract_keys(data)}
        grade_union |= ks
        missing_in_all = ks - all_keys
        print(f"- {path.name}: {len(ks)} mục | thiếu trong all_grades: {len(missing_in_all)}")

    extra_in_all = all_keys - grade_union
    print(f"Mục có trong all_grades nhưng không khớp 5 file khối: {len(extra_in_all)}")

    # Kiểm tra file MP3 thực tế theo đường dẫn trong all_data
    missing_mp3 = 0
    if isinstance(all_data, dict) and isinstance(all_data.get("items"), list):
        for it in all_data["items"]:
            rel = it.get("path") or it.get("file") or ""
            if rel and not (ROOT / rel).exists():
                missing_mp3 += 1
    print(f"File MP3 tham chiếu nhưng chưa tồn tại trên ổ đĩa: {missing_mp3}")


if __name__ == "__main__":
    main()