import { SkySettings, useSky } from "./LocalSky";
import React, { useRef } from "react";
import {
  Settings as Gear,
  Sun,
  Moon,
  Monitor,
  Contrast,
  Palette,
  X,
  Globe,
  ArrowUp,
  ArrowDown,
  Download,
  Upload,
  LayoutGrid,
  ChevronDown,
  GripVertical,
} from "lucide-react";
import { useApp, Panel, Btn } from "./core";
import { readStore, fresh, iso, key } from "./model";
import { glyphs } from "./goals";
import { order } from "./home";
import { swatches, selectedAccent } from "./palette";
import { csv, calendarFile } from "./exports";
export function Segment({ values, k, initial, icons = [] }) {
  const { t, p, pref } = useApp();
  return (
    <div className="segment">
      {values.map((v, i) => (
        <Btn
          key={v}
          icon={icons[i]}
          aria-pressed={(p[k] ?? initial) === v}
          onClick={() => pref({ [k]: v })}
        >
          {t(v)}
        </Btn>
      ))}
    </div>
  );
}
export function Language({ compact = false }) {
  let { p, pref, t } = useApp();
  return (
    <div className={"language " + (compact ? "compact" : "")}>
      <Globe />
      <select
        aria-label={t("Language")}
        value={p.lang || "en"}
        onChange={(e) => pref({ lang: e.target.value })}
      >
        <option value="en">English</option>
        <option value="hi">हिन्दी</option>
        <option value="mix">Hinglish</option>
      </select>
      <ChevronDown />
    </div>
  );
}
export function Settings() {
  const sky = useSky();
  const { t, close, p, pref, db, replace, demo, go, show, locale } = useApp(),
    file = useRef();
  const accent = selectedAccent(p.accent);
  const mono = p.mono === true;
  const chooseColor = (value) => pref({ accent: value, mono: false });
  function download() {
    let a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ ...db, demo }, null, 2)], {
        type: "application/json",
      }),
    );
    a.download = "last-bench-" + (demo ? "demo-" : "") + iso() + ".json";
    a.click();
    pref({ backup: Date.now() });
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  return (
    <div className="settings" role="region" aria-label={t("Settings")}>
      <div className="head">
        <h3>
          <Gear />
          {t("Settings")}
        </h3>
        <Btn icon={X} label={t("Close")} onClick={close} />
      </div>
      <Btn className="outline" onClick={() => show("profile")}>
        {t("Study profile")}
      </Btn>
      {["hideBot", "classic"].map((k, i) => (
        <label key={k} className="inline">
          <input
            type="checkbox"
            checked={!!p[k]}
            onChange={(e) => pref({ [k]: e.target.checked })}
          />
          {t(i ? "Classic dashboard" : "Hide tour buddy")}
        </label>
      ))}
      <h3>{t("Appearance")}</h3>
      <label>{t("Theme")}</label>
      <Segment
        values={["Light", "Dark", "System"]}
        icons={[Sun, Moon, Monitor]}
        k="theme"
        initial="Light"
      />
      <div className="segment colorMode" role="group" aria-label={t("Color")}>
        <Btn
          icon={Palette}
          aria-pressed={!mono}
          onClick={() => pref({ mono: false })}
        >
          {t("Color")}
        </Btn>
        <Btn
          icon={Contrast}
          aria-pressed={mono}
          onClick={() => pref({ mono: true })}
        >
          {t("Monochrome")}
        </Btn>
      </div>
      <label>{t("Accent color")}</label>
      <div className="swatches">
        {swatches.map((c) => (
          <button
            type="button"
            aria-label={c}
            key={c}
            style={{ background: c }}
            aria-pressed={!mono && accent === c}
            onClick={() => chooseColor(c)}
          />
        ))}
        <input
          type="color"
          aria-label={t("Custom accent")}
          value={accent}
          onChange={(e) => chooseColor(e.target.value)}
        />
      </div>
      <hr />
      <h3>{t("Language")}</h3>
      <Language />
      <hr />
      <label>{t("Text size")}</label>
      <Segment values={["A−", "A", "A+"]} k="size" initial="A" />
      <label>{t("Density")}</label>
      <Segment
        values={["compact", "normal", "expanded"]}
        k="density"
        initial="normal"
      />
      <label>
        {t("Atmosphere")}
        <select
          value={p.atmos || "Follow local time"}
          onChange={(e) => pref({ atmos: e.target.value })}
        >
          {["Follow local time", "Ambient", "Moonlight", "Subtle", "Off"].map(
            (v) => (
              <option key={v} value={v}>
                {t(v === "Ambient" ? "Golden sun" : v)}
              </option>
            ),
          )}
        </select>
      </label>
      <SkySettings />
      <label className="inline">
        <input
          type="checkbox"
          checked={!!p.still}
          onChange={(e) => pref({ still: e.target.checked })}
        />
        {t("Reduce motion")}
      </label>
      <hr />
      <Btn
        icon={LayoutGrid}
        className="outline"
        onClick={() => go("Workspace")}
      >
        {t("Workspace")}
      </Btn>
      <h3>{t("Data & privacy")}</h3>
      <small>
        {t(
          "Saved only in this browser. Export a backup before clearing site data or changing devices.",
        )}
      </small>
      <small>
        {t("Last saved")} ·{" "}
        {db.savedAt ? new Date(db.savedAt).toLocaleString(locale) : "—"}
        <br />
        {t("Last backup")} ·{" "}
        {p.backup ? new Date(p.backup).toLocaleString(locale) : "—"}
      </small>
      <div className="actions">
        <Btn className="outline" onClick={() => csv(db)}>
          CSV
        </Btn>
        <Btn className="outline" onClick={() => calendarFile(db)}>
          {t("Calendar")} · ICS
        </Btn>
        <Btn
          onClick={() => {
            try {
              let prev = readStore(
                localStorage.getItem(key + (demo ? ".demo" : "") + ".previous"),
              );
              if (confirm(t("Replace the current workspace with this file?")))
                replace(prev);
            } catch {
              alert(t("No valid snapshot available."));
            }
          }}
        >
          {t("Restore previous save")}
        </Btn>
      </div>
      <div className="tools" data-backup="">
        <Btn className="outline" icon={Download} onClick={download}>
          {t("Export")}
        </Btn>
        <Btn icon={Upload} onClick={() => file.current.click()}>
          {t("Import")}
        </Btn>
        <input
          hidden
          type="file"
          accept=".json"
          ref={file}
          onChange={async (e) => {
            try {
              const input = e.currentTarget;
              const selected = input.files?.[0];
              if (!selected) return;
              input.value = "";
              const d = readStore(await selected.text());
              if (!input.isConnected) return;
              const isSample =
                d.demo ??
                d.sessions.some((x) => x.id === "s00" && x.goal === "goal0");
              if (isSample !== demo)
                return alert(t("Switch to the matching workspace first."));
              const content = ({
                savedAt,
                demo,
                prefs: { backup, ...prefs },
                ...rest
              }) => JSON.stringify({ ...rest, prefs });
              if (content(d) === content(db))
                return alert(t("Already recorded."));
              if (confirm(t("Replace the current workspace with this file?")))
                replace(d);
            } catch {
              alert(t("Invalid backup. No data changed."));
            }
          }}
        />
      </div>
      <Btn
        className="error"
        onClick={() => {
          if (confirm(t("Erase all data in this workspace?"))) {
            sky.clear();
            replace(fresh());
          }
        }}
      >
        {t("Reset data")}
      </Btn>
    </div>
  );
}
export function Workspace() {
  let { p, pref, t, go } = useApp(),
    a = p.order || order;
  function move(i, j) {
    let b = [...a];
    b.splice(j, 0, ...b.splice(i, 1));
    pref({ order: b });
  }
  return (
    <Panel
      title="Workspace"
      icon={LayoutGrid}
      extra={
        <Btn className="primary" onClick={() => go("Dashboard")}>
          {t("Dashboard")}
        </Btn>
      }
    >
      <label className="inline">
        <input
          type="checkbox"
          checked={!!p.big}
          onChange={() => pref({ big: !p.big })}
        />
        {t("Wide calendar")}
      </label>
      <details className="symbols">
        <summary>{t("Calendar symbols")}</summary>
        {["Study", "New topic", "Revision", "Practice", "Test", "Multiple"].map(
          (activity) => {
            const selected = p["glyph-" + activity] || activity;
            const Icon = Object.hasOwn(glyphs, selected)
              ? glyphs[selected]
              : glyphs.Study;
            return (
              <label key={activity} className="inline">
                <Icon />
                {t(activity)}
                <select
                  value={selected}
                  onChange={(e) =>
                    pref({
                      ["glyph-" + activity]: e.target.value,
                      cells: "expanded",
                    })
                  }
                >
                  {Object.keys(glyphs).map((v) => (
                    <option key={v} value={v}>
                      {t(v)}
                    </option>
                  ))}
                </select>
              </label>
            );
          },
        )}
      </details>
      {a.map((x, i) => (
        <div
          key={x}
          className="module"
          draggable
          onDragStart={(e) => e.dataTransfer.setData("text/plain", x)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            let j = a.indexOf(e.dataTransfer.getData("text/plain"));
            if (j >= 0) move(j, i);
          }}
        >
          <b>
            <GripVertical />
            {t(x === "Weakest subject" ? "Lowest reported confidence" : x)}
          </b>
          <div className="tools">
            <Btn
              icon={ArrowUp}
              label={t("Move up")}
              disabled={!i}
              onClick={() => move(i, i - 1)}
            />
            <Btn
              icon={ArrowDown}
              label={t("Move down")}
              disabled={i === a.length - 1}
              onClick={() => move(i, i + 1)}
            />
            {["large", "fold", "hide"].map((k, j) => (
              <Btn
                key={k}
                aria-pressed={!!p[k + x]}
                onClick={() => pref({ [k + x]: !p[k + x] })}
              >
                {t(["Wide", "Collapse", "Hide"][j])}
              </Btn>
            ))}
          </div>
        </div>
      ))}
      <Btn
        className="outline"
        onClick={() =>
          pref({
            order,
            big: false,
            cells: "normal",
            density: "normal",
            ...Object.fromEntries(
              order.flatMap((x) =>
                ["hide", "large", "fold"].map((k) => [k + x, false]),
              ),
            ),
          })
        }
      >
        {t("Restore layout")}
      </Btn>
    </Panel>
  );
}
