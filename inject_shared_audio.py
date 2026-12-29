import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
EX_ROOT = ROOT / "exercises" / "lop5"

START = "<!-- SHARED_AUDIO_START -->"
END = "<!-- SHARED_AUDIO_END -->"

SNIPPET = f"""{START}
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

    function extractTarget(btn) {{
      const card = btn.closest(".vocab-card, .card, .item, [data-word], [data-audio-key]") || document;
      const unit = Number(btn.dataset.unit || card.dataset?.unit || defaultUnit);
      const key =
        btn.dataset.audioKey ||
        btn.dataset.word ||
        card.dataset?.audioKey ||
        card.dataset?.word ||
        "";
      const text =
        btn.dataset.text ||
        card.dataset?.text ||
        card.querySelector(".word, .term, .en, h3, h4, strong")?.textContent?.trim() ||
        "";
      return {{ unit, key, text }};
    }}

    document.addEventListener("click", (e) => {{
      const btn = e.target.closest(
        "[data-audio-key], [data-word], .btn-speak, .speak-btn, .audio-btn, button, [role='button']"
      );
      if (!btn) return;
      const label = (
        (btn.textContent || "") + " " + (btn.getAttribute("aria-label") || "") + " " + (btn.getAttribute("title") || "")
      ).toLowerCase();
      const isExplicitAudio = btn.matches("[data-audio-key], [data-word], .btn-speak, .speak-btn, .audio-btn");
      const isLabelAudio = /nghe|speak|audio|pronounce|loa|sound/.test(label) && !/âm thanh:\\s*(bật|tắt)/.test(label);
      if (!isExplicitAudio && !isLabelAudio) return;

      if (window.speechSynthesis) {{
        window.speechSynthesis.cancel();
      }}

      const {{ unit, key, text }} = extractTarget(btn);
      if (!key && !text) return;
      if (typeof window.SharedAudio.playUnitAudio === "function") {{
        window.SharedAudio.playUnitAudio(unit, key, text);
      }}
    }}, true);
  }})();
</script>
{END}"""

BLOCK_RE = re.compile(rf"{re.escape(START)}.*?{re.escape(END)}\s*", re.DOTALL)


def patch_file(p: Path) -> str:
    raw = p.read_text(encoding="utf-8", errors="ignore")
    if START in raw and END in raw:
        upd = BLOCK_RE.sub(lambda _: SNIPPET + "\n", raw, count=1)
        if upd != raw:
            p.write_text(upd, encoding="utf-8")
            return "updated"
        return "unchanged"
    if re.search(r"</body>", raw, re.IGNORECASE):
        upd = re.sub(r"</body>", lambda m: SNIPPET + "\n" + m.group(0), raw, count=1, flags=re.IGNORECASE)
        p.write_text(upd, encoding="utf-8")
        return "injected"
    return "no_body"


def main():
    if not EX_ROOT.exists():
        print("Không tìm thấy:", EX_ROOT)
        return
    files = sorted(EX_ROOT.rglob("*.html"))
    stats = {"injected": 0, "updated": 0, "unchanged": 0, "no_body": 0}
    for f in files:
        st = patch_file(f)
        stats[st] += 1
    print(f"Tổng HTML: {len(files)} | {stats}")


if __name__ == "__main__":
    main()