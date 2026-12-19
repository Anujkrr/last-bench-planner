import { useLayoutEffect, useRef, useState } from "react";

// Reuse the player authorized by the opening tap. Only static guide tracks
// are requested. No student records or custom buddy names are sent.
export function useNarration(lang, index, words, paused) {
  const player = useRef(null),
    bookmark = useRef(null);
  const [enabled, setEnabled] = useState(true);
  const [attempt, retry] = useState(0);
  const [status, setStatus] = useState("loading");

  useLayoutEffect(() => {
    if (!enabled || paused) {
      if (!enabled) bookmark.current = null;
      setStatus(enabled ? "paused" : "muted");
      return;
    }
    const audio = (player.current ??= new Audio());
    const src = "./guide/" + lang + "-" + (index + 1) + ".mp3";
    const key = src + "#" + attempt;
    const saved = bookmark.current?.key === key ? bookmark.current : null;
    bookmark.current = null;
    if (saved?.ended) {
      setStatus("ended");
      return () => {
        bookmark.current = saved;
      };
    }
    let active = true,
      settled = false,
      phrase,
      timer;
    let position = saved?.position || 0;
    let generation = 0,
      finished = false;

    function finish(result) {
      if (!active || settled) return;
      settled = true;
      finished = result === "ended";
      clearTimeout(timer);
      setStatus(result);
    }
    function stopMedia() {
      generation++;
      clearTimeout(timer);
      audio.onended =
        audio.onplaying =
        audio.onerror =
        audio.ontimeupdate =
        audio.onloadedmetadata =
        audio.onpause =
          null;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    function useDevice() {
      stopMedia();
      try {
        const synth = window.speechSynthesis;
        const language = lang === "hi" ? "hi" : "en";
        const voice = synth
          ?.getVoices()
          .find(
            (v) =>
              v.localService &&
              v.lang.toLowerCase().split(/[-_]/)[0] === language,
          );
        if (!voice) return finish("error");
        phrase = new SpeechSynthesisUtterance(words);
        phrase.lang = voice.lang;
        phrase.voice = voice;
        phrase.onstart = () => {
          if (active && !settled) setStatus("playing");
        };
        phrase.onend = () => {
          phrase = null;
          finish("ended");
        };
        phrase.onerror = () => {
          phrase = null;
          finish("error");
        };
        timer = setTimeout(() => {
          finish("error");
          synth.cancel();
        }, 45000);
        synth.speak(phrase);
      } catch {
        finish("error");
      }
    }
    function start(retried = false) {
      const current = ++generation;
      const live = () => active && !settled && current === generation;
      const ended = () =>
        audio.ended ||
        (Number.isFinite(audio.duration) &&
          audio.duration > 0 &&
          audio.currentTime >= audio.duration - 0.04);
      function interrupted(error) {
        if (!live()) return;
        if (ended()) return finish("ended");
        if (retried || error?.name === "NotAllowedError") return useDevice();
        // Transient network errors and unexpected pauses should not stall a tour.
        position = Math.max(position, audio.currentTime || 0);
        stopMedia();
        setStatus("loading");
        timer = setTimeout(() => {
          if (active) start(true);
        }, 500);
      }
      function watch() {
        clearTimeout(timer);
        timer = setTimeout(interrupted, 8000);
      }
      setStatus("loading");
      watch();
      audio.onloadedmetadata = () => {
        if (live() && position > 0 && position < audio.duration)
          audio.currentTime = position;
      };
      audio.onplaying = () => {
        if (live()) {
          setStatus("playing");
          watch();
        }
      };
      audio.ontimeupdate = () => {
        if (!live()) return;
        if (ended() && audio.paused) return finish("ended");
        if (audio.currentTime > position) {
          position = audio.currentTime;
          watch();
        }
      };
      audio.onended = () => {
        if (live()) finish("ended");
      };
      audio.onerror = interrupted;
      audio.onpause = () => {
        if (!live() || document.hidden) return;
        if (ended()) finish("ended");
        else if (audio.paused) interrupted();
      };
      audio.src = src;
      try {
        audio.play()?.catch(interrupted);
      } catch (e) {
        interrupted(e);
      }
    }
    start();
    return () => {
      active = false;
      bookmark.current = {
        key,
        position: Math.max(position, audio.currentTime || 0),
        ended: finished,
      };
      stopMedia();
      if (phrase) window.speechSynthesis.cancel();
    };
  }, [lang, index, words, enabled, paused, attempt]);
  return {
    status,
    enabled,
    toggle: () => setEnabled((v) => !v),
    replay: () => {
      setEnabled(true);
      retry((v) => v + 1);
    },
  };
}
