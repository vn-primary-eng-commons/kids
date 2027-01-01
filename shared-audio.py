def build_snippet(grade: int, unit_id, unit_kind: str, core_prefix: str, allow_tts: bool) -> str:
    grade_key = f"lop{grade}"
    unit_arg = f'"{unit_id}"' if unit_kind == "string" else str(unit_id)
    allow_tts_js = "true" if allow_tts else "false"

    template = r"""<!-- SHARED_AUDIO_START -->
<script src="__CORE_PREFIX__game-bridge.js"></script>
<script src="__CORE_PREFIX__shared-audio.js"></script>
<script>
  (function () {
    if (!window.SharedAudio) return;
    const defaultGrade = "__GRADE_KEY__";
    const pathMatch = window.location.pathname.match(/\/u(\d+)\//i);
    const revMatch = window.location.pathname.match(/review([1-4])\.html$/i);
    const defaultUnit = pathMatch
      ? Number(pathMatch[1])
      : (revMatch ? `review${revMatch[1]}` : __UNIT_ARG__);

    window.SharedAudio.ttsEnabled = false;
    window.SharedAudio.allowTts = __ALLOW_TTS__;
    if (typeof window.SharedAudio.setMode === "function") {
      window.SharedAudio.setMode("mp3");
    }
    if (typeof window.SharedAudio.loadManifest === "function") {
      try {
        window.SharedAudio.loadManifest(defaultUnit, defaultGrade);
      } catch (_) {
        try { window.SharedAudio.loadManifest(defaultUnit); } catch (__) {}
      }
    }
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }

    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-audio-key], [data-word], .btn-speak, .speak-btn, .audio-btn");
      if (!btn) return;
      if (window.speechSynthesis) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
      const rawUnit = btn.dataset.unit;
      const unit = rawUnit
        ? (/^\d+$/.test(rawUnit) ? Number(rawUnit) : rawUnit)
        : defaultUnit;
      const key = btn.dataset.audioKey || btn.dataset.word || "";
      const text = btn.dataset.text || btn.textContent.trim();
      if (typeof window.SharedAudio.playUnitAudio === "function") {
        window.SharedAudio.playUnitAudio(unit, key, text, {
          grade: defaultGrade,
          allowTts: __ALLOW_TTS__
        });
      }
    });
  })();
</script>
<!-- SHARED_AUDIO_END -->"""

    return (
        template
        .replace("__CORE_PREFIX__", core_prefix)
        .replace("__GRADE_KEY__", grade_key)
        .replace("__UNIT_ARG__", unit_arg)
        .replace("__ALLOW_TTS__", allow_tts_js)
    )