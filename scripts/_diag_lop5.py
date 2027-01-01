import json, pathlib

repo = pathlib.Path(r"E:\vn-primary-eng-commons")
m_path = repo / "audio/lop5/manifest.json"
print("manifest exists:", m_path.exists(), "size:", m_path.stat().st_size if m_path.exists() else -1)
m = json.loads(m_path.read_text(encoding="utf-8"))
print("units:", sorted(m.keys()))
for u in ["u1", "u4", "u10", "u17"]:
    sec = m.get(u, {})
    keys = list(sec.keys())
    print(u, "count:", len(keys), "sample:", keys[:5])

ex_dir = repo / "exercises/lop5"
files = [p for p in ex_dir.rglob("*") if p.suffix.lower() in {".html", ".js", ".json"}]
print("exercise files:", len(files))
for p in files[:8]:
    print(" -", p.relative_to(repo))
