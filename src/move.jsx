import React, { useLayoutEffect, useRef } from "react";
import { Avatar, buddyName } from "./buddy";

const storageKey = "lastbench.tour.position.v1";
const clamp = (v, limit) => Math.max(0, Math.min(v, limit));
const hints = {
  en: [
    "Drag to move. Tap the grip to change corners. Arrow keys move, Home resets.",
    "Move buddy",
    "Drag the tour panel or tap to switch sides",
  ],
  hi: [
    "खिसकाने के लिए खींचें। कोना बदलने के लिए बिंदु दबाएँ। तीर से खिसकाएँ, Home से वापस लाएँ।",
    "बडी खिसकाएँ",
    "टूर पैनल खींचें या जगह बदलने के लिए दबाएँ",
  ],
  mix: [
    "Drag karo ya dots dabakar corner badlo. Arrow keys se hilao, Home se reset karo.",
    "Buddy hilao",
    "Tour ko drag karo ya side badalne ke liye tap karo",
  ],
};
function readPosition() {
  try {
    const pos = JSON.parse(localStorage.getItem(storageKey));
    if ([pos?.x, pos?.y].every((v) => Number.isFinite(v) && v >= 0 && v <= 1))
      return pos;
  } catch {}
  return null;
}

// Save proportions of the available travel area, not raw screen pixels.
// The parent is a safe-area inset layer or the full-screen tour dialog.
export function useMove(ref, { persistent = false, pad = 0, stage } = {}) {
  const drag = useRef(null),
    blockClick = useRef(false),
    touchTap = useRef(null),
    position = useRef(null);
  const area = () => {
    const el = ref.current;
    const parent = el.parentElement;
    return {
      w: Math.max(0, parent.clientWidth - el.offsetWidth - pad * 2),
      h: Math.max(0, parent.clientHeight - el.offsetHeight - pad * 2),
    };
  };
  function render() {
    const el = ref.current,
      pos = position.current;
    if (!el || !pos) return;
    const { w, h } = area();
    el.style.left = Math.round(pad + w * pos.x) + "px";
    el.style.top = Math.round(pad + h * pos.y) + "px";
  }
  function save() {
    if (persistent)
      try {
        localStorage.setItem(storageKey, JSON.stringify(position.current));
      } catch {}
  }
  function move(x, y) {
    const { w, h } = area();
    position.current = {
      x: clamp(x - pad, w) / (w || 1),
      y: clamp(y - pad, h) / (h || 1),
    };
    render();
  }
  useLayoutEffect(() => {
    const el = ref.current;
    position.current = persistent ? readPosition() || { x: 1, y: 1 } : null;
    const observer = new ResizeObserver(render);
    observer.observe(el);
    observer.observe(el.parentElement);
    render();
    return () => {
      observer.disconnect();
      drag.current = null;
      delete el.dataset.dragging;
    };
  }, [stage]);
  function down(e) {
    if (!e.isPrimary || e.button !== 0 || drag.current) return;
    const el = ref.current;
    const handle = e.target.closest("button") || e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    blockClick.current = false;
    touchTap.current = null;
    drag.current = {
      handle,
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      left: el.offsetLeft,
      top: el.offsetTop,
      previous: position.current,
    };
  }
  function slide(e) {
    const start = drag.current;
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    if (!blockClick.current && Math.hypot(dx, dy) < 6) return;
    blockClick.current = true;
    ref.current.dataset.dragging = "true";
    move(start.left + dx, start.top + dy);
  }
  function end(e) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    delete ref.current.dataset.dragging;
    if (!blockClick.current) {
      if (e.type === "pointerup" && e.pointerType === "touch")
        touchTap.current = d.handle;
      return;
    }
    if (e.type === "pointercancel") {
      position.current = d.previous;
      ref.current.style.left = d.left + "px";
      ref.current.style.top = d.top + "px";
    } else save();
  }
  // Some mobile browsers suppress the first click just after a swipe.
  // Activate a confirmed tap on touchend and prevent its synthetic mouse click.
  function touchEnd(e) {
    if (e.cancelable) e.preventDefault();
    const target = touchTap.current;
    touchTap.current = null;
    if (!e.touches.length && target?.isConnected) {
      target.click();
      blockClick.current = true;
    }
  }
  function click(e) {
    if (blockClick.current && e.detail !== 0) {
      e.preventDefault();
      e.stopPropagation();
    }
    blockClick.current = false;
  }
  function key(e) {
    const el = ref.current;
    const distance = e.shiftKey ? 60 : 16;
    const by = {
      ArrowLeft: [-distance, 0],
      ArrowRight: [distance, 0],
      ArrowUp: [0, -distance],
      ArrowDown: [0, distance],
    };
    if (e.key === "Home") {
      position.current = { x: 1, y: 1 };
      render();
    } else if (by[e.key]) {
      const [dx, dy] = by[e.key];
      move(el.offsetLeft + dx, el.offsetTop + dy);
    } else return;
    e.preventDefault();
    e.stopPropagation();
    save();
  }
  function cycle() {
    const { w, h } = area(),
      el = ref.current;
    const right = el.offsetLeft - pad >= w / 2,
      bottom = el.offsetTop - pad >= h / 2;
    position.current = persistent
      ? { x: +!bottom, y: +right }
      : w > h
        ? { x: +!right, y: 0.5 }
        : { x: 0.5, y: +!bottom };
    render();
    save();
  }
  return {
    render,
    cycle,
    events: {
      onPointerDown: down,
      onPointerMove: slide,
      onPointerUp: end,
      onPointerCancel: end,
      onLostPointerCapture: end,
      onClickCapture: click,
      onTouchEnd: touchEnd,
      onKeyDown: key,
    },
  };
}

export function BuddyLauncher({ buddy, lang, label, timer, open }) {
  const dock = useRef(null);
  const move = useMove(dock, { persistent: true });
  const [help, grip] = hints[lang];
  return (
    <div className={"buddyTravel" + (timer ? " aboveTimer" : "")}>
      <div className="buddyDock" ref={dock} {...move.events}>
        <button
          type="button"
          aria-haspopup="dialog"
          className={"tourLaunch" + (timer ? " aboveTimer" : "")}
          aria-label={label}
          title={help}
          onClick={open}
        >
          <Avatar buddy={buddy} reading />
          <span className="buddyTag">
            <b dir="auto">{buddyName(buddy, lang)}</b>
            <span>{label}</span>
          </span>
        </button>
        <button
          type="button"
          className="buddyMove"
          title={help}
          aria-label={grip}
          onClick={move.cycle}
        >
          <span />
        </button>
      </div>
    </div>
  );
}
export function cardHint(lang) {
  return hints[lang][2];
}
