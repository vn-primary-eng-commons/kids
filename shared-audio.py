import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
EX_ROOT = ROOT / "exercises" / "lop5"

MARKER_START = "<!-- SHARED_AUDIO_START -->"
MARKER_END = "<!-- SHARED_AUDIO_END -->"

SNIPPET = f"""{MARKER_START}
<script src="../../../js/core/game-bridge.js"></script>
<script src="../../../js/core/shared-audio.js"></script>
<script>
  (function () {{
    if (!window.SharedAudio) return;
    const m = window.location.pathname.match(/\\/u(\\d+)\\//i);
    const defaultUnit = m ? Number(m[1]) : 1;

    window.SharedAudio.ttsEnabled = false;
    window.SharedAudio.allowTts = false;
    if (typeof window.SharedAudio.setMode === "function") {{
      window.SharedAudio.setMode("mp3");
    }}
    if (typeof window.SharedAudio.loadManifest === "function") {{
      window.SharedAudio.loadManifest(3);
    }}
    if (window.speechSynthesis) {{
      window.speechSynthesis.cancel();
    }}

    document.addEventListener("click", (e) => {{
      const btn = e.target.closest("[data-audio-key], [data-word], .btn-speak, .speak-btn, .audio-btn");
      if (!btn) return;
      if (window.speechSynthesis) {{
        window.speechSynthesis.cancel();
      }}
      const unit = Number(btn.dataset.unit || defaultUnit);
      const key = btn.dataset.audioKey || btn.dataset.word || "";
      const text = btn.dataset.text || btn.textContent.trim();
      window.SharedAudio.playUnitAudio(unit, key, text);
    }});
  }})();
</script>
{MARKER_END}"""

BLOCK_RE = re.compile(
    rf"{re.escape(MARKER_START)}.*?{re.escape(MARKER_END)}\s*",
    re.DOTALL,
)


def patch_file(html_path: Path) -> str:
    raw = html_path.read_text(encoding="utf-8", errors="ignore")
    if MARKER_START in raw and MARKER_END in raw:
        updated = BLOCK_RE.sub(lambda _: SNIPPET + "\n", raw, count=1)
        if updated != raw:
            html_path.write_text(updated, encoding="utf-8")
            return "updated"
        return "unchanged"

    if re.search(r"</body>", raw, re.IGNORECASE):
        updated = re.sub(
            r"</body>",
            lambda m: SNIPPET + "\n" + m.group(0),
            raw,
            count=1,
            flags=re.IGNORECASE,
        )
        html_path.write_text(updated, encoding="utf-8")
        return "injected"

    return "no_body"


def main():
    if not EX_ROOT.exists():
        print("Không tìm thấy:", EX_ROOT)
        return

    files = sorted(EX_ROOT.rglob("*.html"))
    stats = {"injected": 0, "updated": 0, "unchanged": 0, "no_body": 0}

    for f in files:
        status = patch_file(f)
        stats[status] = stats.get(status, 0) + 1
        if status == "no_body":
            print("[WARN thiếu </body>]:", f)

    print(f"Tổng file HTML: {len(files)} | {stats}")


if __name__ == "__main__":
    main()