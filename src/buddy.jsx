import React, { useLayoutEffect, useRef, useState } from "react";
import { X, Shuffle, Check } from "lucide-react";
import { Btn } from "./core";

const faces = [
  ["dog", "Tommy", "टॉमी", "#ffdfa8", "Woof!", "भौं भौं!"],
  ["cat", "Mochi", "मोची", "#ffd5ce", "Meow!", "म्याऊँ!"],
  ["panda", "Boba", "बोबा", "#c3e7dc", "Bamboo break?", "बाँस खाओगे?"],
  ["bunny", "Coco", "कोको", "#e3dcff", "Hop along!", "चलो कूदें!"],
  ["bot", "Pixel", "पिक्सेल", "#c6e5ff", "Beep boop!", "बीप बूप!"],
];
const moods = ["curious", "smile", "star"];
const expressionNames = {
  en: ["Expression", "Curious", "Happy", "Starry"],
  hi: ["हावभाव", "उत्सुक", "खुश", "सितारे"],
  mix: ["Mood", "Curious", "Khush", "Starry"],
};
const styles = ["plain", "glasses", "crown", "bow"];
const vocab = {
  en: [
    "Choose your buddy",
    "Buddy name",
    "Suggest a fun name",
    "Style",
    "Save buddy",
    "Cancel",
    "None",
    "Glasses",
    "Crown",
    "Bow",
    "I’m",
    "Storage unavailable. Try again.",
  ],
  hi: [
    "अपना बडी चुनें",
    "बडी का नाम",
    "मज़ेदार नाम सुझाएँ",
    "अंदाज़",
    "बडी सहेजें",
    "रद्द करें",
    "सादा",
    "चश्मा",
    "ताज",
    "बो",
    "मैं हूँ",
    "नाम सेव नहीं हुआ। फिर कोशिश करें।",
  ],
  mix: [
    "Apna buddy chuno",
    "Buddy ka naam",
    "Funny naam sujhao",
    "Style",
    "Buddy save karo",
    "Cancel",
    "Simple",
    "Chashma",
    "Taaj",
    "Bow",
    "Main hoon",
    "Naam save nahi hua. Phir try karo.",
  ],
};
const funny = [
  "Chutney",
  "Professor Paw",
  "Ladoo",
  "Disco",
  "Golgappa",
  "Chiku",
  "Momo",
  "Toffee",
  "Captain Nap",
  "Biscuit",
  "Gulab Jamun",
  "Noodle",
];
const funnyHi = [
  "चटनी",
  "प्रोफ़ेसर पंजा",
  "लड्डू",
  "डिस्को",
  "गोलगप्पा",
  "चीकू",
  "मोमो",
  "टॉफ़ी",
  "झपकी लाल",
  "बिस्कुट",
  "गुलाब जामुन",
  "नूडल",
];
const key = "lastbench.tour.buddy.v1";
const faceFor = (id) => faces.find((f) => f[0] === id) || faces[0];
export function buddyName(buddy, lang) {
  return buddy.name || faceFor(buddy.id)[lang === "hi" ? 2 : 1];
}
export function loadBuddy() {
  let b;
  try {
    b = JSON.parse(localStorage.getItem(key));
  } catch {}
  return {
    id: faceFor(b?.id)[0],
    mood: moods.includes(b?.mood) ? b.mood : "curious",
    style: styles.includes(b?.style) ? b.style : "plain",
    name: typeof b?.name === "string" ? b.name.trim().slice(0, 24) : "",
  };
}
export function Avatar({
  buddy,
  talking = false,
  reading = false,
  emotion = "",
}) {
  const { id, style } = buddy;
  const panda = id === "panda",
    cat = id === "cat",
    dog = id === "dog",
    robot = id === "bot",
    bunny = id === "bunny";
  const ink = "#302530",
    fur = dog ? "#ed9f51" : cat ? "#ffb76c" : bunny ? "#fff5f7" : "#fffffb";
  return (
    <svg
      viewBox={reading ? "-7 -3 114 122" : "0 0 100 100"}
      className={"buddyArt" + (talking ? " talks" : "")}
      aria-hidden="true"
      data-buddy={id}
      data-look={style}
      data-reading={reading ? "yes" : undefined}
      data-mood={emotion === "celebrate" ? "star" : buddy.mood || "curious"}
      data-state={emotion}
    >
      <circle cx="50" cy="50" r="49" fill={faceFor(id)[3]} />
      {reading && (
        <g className="buddyStars">
          <path
            d="M10 11Q11 20 19 21Q11 22 10 31Q9 22 1 21Q9 20 10 11"
            fill="#ffd351"
            stroke="#633e2c"
            strokeWidth="1.8"
          />
          <path
            d="M88 5Q89 12 95 13Q89 14 88 21Q87 14 81 13Q87 12 88 5"
            fill="white"
            stroke="#734037"
            strokeWidth="1.7"
          />
        </g>
      )}
      <g className="buddyHead">
        <g
          stroke={ink}
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {panda &&
            [24, 76].map((x) => (
              <circle key={x} cx={x} cy="32" r="14" fill={ink} />
            ))}
          {bunny &&
            [33, 67].map((x) => (
              <g
                key={x}
                transform={"rotate(" + (x < 50 ? -14 : 14) + " " + x + " 28)"}
              >
                <ellipse cx={x} cy="29" rx="10" ry="23" fill={fur} />
                <ellipse
                  cx={x}
                  cy="28"
                  rx="4"
                  ry="15"
                  stroke="none"
                  fill="#ffa0ae"
                />
              </g>
            ))}
          {robot && (
            <>
              <path d="M50 35V18" />
              <circle
                className="buddyLight"
                cx="50"
                cy="16"
                r="6"
                fill="#ff884b"
              />
              <rect x="7" y="42" width="86" height="24" rx="8" fill="#61aac6" />
            </>
          )}
          {cat ? (
            <path
              d="M17 45Q9 4 38 30Q51 26 62 30Q91 4 83 45C101 100 -1 100 17 45Z"
              fill={fur}
            />
          ) : robot ? (
            <rect x="15" y="28" width="70" height="53" rx="20" fill={fur} />
          ) : (
            <path d="M14 58C14 15 86 15 86 58C86 94 14 94 14 58Z" fill={fur} />
          )}
          {dog && (
            <>
              <path
                className="puppyEars"
                fill="#965237"
                d="M32 28C17 20 0 49 10 59C22 71 31 36 32 28ZM68 28C83 20 100 49 90 59C78 71 69 36 68 28Z"
              />
              <path
                d="M35 76Q26 64 44 58L47 35Q50 28 53 35L56 58Q74 64 65 76Q50 85 35 76"
                stroke="none"
                fill="#fff4db"
              />
            </>
          )}
          {cat && (
            <>
              <path
                d="M50 31v8m-9-7 1 5m17-5-1 5M23 61l-13-3m13 8-12 3m66-8 13-3m-13 8 12 3"
                fill="none"
                strokeWidth="2.6"
              />
            </>
          )}
          {robot && (
            <rect x="22" y="39" width="56" height="28" rx="12" fill={ink} />
          )}
          {[35, 65].map((x) => (
            <g key={x} stroke="none">
              {panda && (
                <ellipse
                  cx={x}
                  cy="54"
                  rx="11"
                  ry="13"
                  transform={"rotate(" + (x < 50 ? 30 : -30) + " " + x + " 54)"}
                  fill={ink}
                />
              )}
              <g className="buddyEye">
                <ellipse
                  cx={x}
                  cy="52"
                  rx="6.6"
                  ry="8.3"
                  fill={robot ? "#91f5ff" : panda ? "#57404b" : ink}
                />
                <circle cx={x - 1.8} cy="49.2" r="2.7" fill="white" />
                <circle
                  cx={x + 2}
                  cy="55.7"
                  r="1.3"
                  fill={robot ? "#426784" : "#ffdc9f"}
                />
              </g>
              <path
                className="joyEye"
                d={"M" + (x - 6) + " 54q6 -11 12 0"}
                fill="none"
                stroke={panda || robot ? "#fff" : ink}
                strokeWidth="4.3"
              />
              <path
                className="starEye"
                d="M0-10L3-4 10-3 5 2 6 9 0 6-6 9-5 2-10-3-3-4Z"
                transform={"translate(" + x + " 52)"}
                stroke={ink}
                strokeWidth="2.2"
                fill="#ffcf42"
              />
              <path
                className="sleepEye"
                d={"M" + (x - 6) + " 52q6 6 12 0"}
                stroke={panda || robot ? "#fff" : ink}
                strokeWidth="3"
                fill="none"
              />
              <ellipse
                cx={x < 50 ? 27 : 73}
                cy={robot ? 70 : 64}
                rx="5.2"
                ry="3"
                fill="#ff7e89"
                opacity=".78"
              />
            </g>
          ))}
          {!robot && (
            <path
              d="M46 60Q50 58 54 60Q50 66 46 60"
              fill={ink}
              strokeWidth="2"
            />
          )}
          <path
            className="buddySmile"
            d={robot ? "M45 72Q50 76 55 72" : "M42 66Q46 72 50 65Q54 72 58 66"}
            strokeWidth="2.6"
            fill="none"
          />
          {talking && (
            <g
              className="chatMouth"
              transform={robot ? "translate(0 5)" : undefined}
            >
              <path
                d="M43 66Q50 69 57 66C57 80 43 80 43 66"
                strokeWidth="2"
                fill={ink}
              />
              <path
                d="M46 73Q50 70 54 73Q50 78 46 73"
                fill="#ff8b96"
                stroke="none"
              />
            </g>
          )}
          {dog && !talking && (
            <path
              d="M45 69Q50 65 55 69C56 82 44 82 45 69Z"
              fill="#ff7683"
              strokeWidth="2.2"
            />
          )}
          {style === "glasses" && (
            <g fill="none" stroke={robot ? "#f9964c" : ink}>
              <circle cx="34" cy="53" r="12" />
              <circle cx="66" cy="53" r="12" />
              <path d="M46 51q4-4 8 0M22 51h-6m62 0h6" />
            </g>
          )}
          {style === "crown" && (
            <g transform="rotate(-9 50 21)">
              <path
                d="M34 31l-4-19 12 7 8-14 9 14 11-7-4 19Z"
                fill="#ffce46"
                strokeWidth="3"
              />
              <circle cx="50" cy="23" r="3" stroke="none" fill="#f16c47" />
            </g>
          )}
          {style === "bow" && (
            <g transform="rotate(18 69 30)" strokeWidth="2.5" fill="#ff7198">
              <path d="M69 28Q48 8 54 38Q60 42 69 32Q89 49 84 22Q81 16 69 28Z" />
              <circle cx="69" cy="30" r="5" fill="#ffafbb" />
            </g>
          )}
        </g>
      </g>
      {reading && (
        <>
          <g
            stroke={ink}
            strokeWidth="3.3"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <path
              d="M5 84Q29 76 50 88Q71 76 95 84L90 111Q74 106 50 115Q26 106 10 111Z"
              fill="#297f76"
            />
            <path
              d="M10 78Q31 73 50 83Q69 73 90 78L86 105Q69 101 50 110Q31 101 14 105Z"
              fill="#fff9e9"
            />
            <path d="M50 84V109" strokeWidth="2.5" />
            <path
              d="M20 91Q31 90 41 94M21 97L34 98M59 94Q69 90 80 91M59 99L71 97"
              stroke="#bd9881"
              fill="none"
              strokeWidth="2.1"
            />
            <path
              d="M63 89L70 87V111L66 108L63 112Z"
              strokeWidth="1.6"
              fill="#ff8057"
            />
            {[23, 77].map((x) => (
              <g key={x} transform={"translate(" + x + " 79)"}>
                <path
                  d="M-10 3C-12-11 12-11 10 3Q9 9 0 9Q-9 9-10 3"
                  fill={panda ? ink : robot ? "#81dfeb" : fur}
                />
                <path
                  d="M-3 7V3M3 7V3"
                  stroke={panda ? "#aaa" : ink}
                  strokeWidth="1.8"
                />
              </g>
            ))}
          </g>
          {emotion === "sleep" && (
            <path
              d="M72 19h8l-8 9h8M84 5h12L84 17h12"
              stroke="#65529c"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          )}
        </>
      )}
    </svg>
  );
}
export function BuddyEditor({ buddy, lang, save, cancel }) {
  const [draft, set] = useState(buddy);
  const [error, fail] = useState(false);
  const ref = useRef(null);
  const hi = lang === "hi";
  const t = vocab[lang];
  const moodText = expressionNames[lang];
  const face = faceFor(draft.id);
  const name = buddyName({ ...draft, name: draft.name.trim() }, lang);
  useLayoutEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  function suggest() {
    const list = (hi ? funnyHi : funny).filter((n) => n !== name);
    set({ ...draft, name: list[Math.floor(Math.random() * list.length)] });
  }
  return (
    <dialog
      ref={ref}
      className="buddyDialog"
      aria-label={t[0]}
      onCancel={(e) => {
        e.stopPropagation();
        e.preventDefault();
        cancel();
      }}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const clean = { ...draft, name: draft.name.trim() };
          try {
            localStorage.setItem(key, JSON.stringify(clean));
          } catch {
            fail(true);
            return;
          }
          save(clean);
        }}
      >
        <div className="split">
          <h2>{t[0]}</h2>
          <Btn label={t[5]} icon={X} onClick={cancel} />
        </div>
        <div className="buddyHero" style={{ background: face[3] }}>
          <Avatar buddy={draft} reading />
          <div>
            {face[hi ? 5 : 4]}
            <br />
            {t[10]} <b dir="auto">{name}</b>!
          </div>
        </div>
        <div className="buddyGrid">
          {faces.map((f) => (
            <button
              type="button"
              key={f[0]}
              aria-pressed={draft.id === f[0]}
              onClick={() => set({ ...draft, id: f[0] })}
            >
              <Avatar buddy={{ id: f[0] }} />
              {f[hi ? 2 : 1]}
            </button>
          ))}
        </div>
        <div className="buddyName">
          <label>
            {t[1]}
            <input
              dir="auto"
              list="buddySuggestions"
              autoComplete="off"
              maxLength={24}
              value={draft.name}
              placeholder={face[hi ? 2 : 1]}
              onChange={(e) => set({ ...draft, name: e.target.value })}
            />
          </label>
          <datalist id="buddySuggestions">
            {(hi ? funnyHi : funny).map((n, i) => (
              <option
                key={n}
                value={n}
                label={
                  (i % 2 ? (hi ? "मज़ेदार" : "Funny") : hi ? "क्यूट" : "Cute") +
                  " · " +
                  (hi ? funny : funnyHi)[i]
                }
              />
            ))}
          </datalist>
          <Btn
            icon={Shuffle}
            label={t[2]}
            className="outline"
            onClick={suggest}
          />
        </div>
        <div>
          <b>{t[3]}</b>
          <div className="buddyLooks">
            {styles.map((style, i) => (
              <button
                key={style}
                type="button"
                aria-pressed={draft.style === style}
                onClick={() => set({ ...draft, style })}
              >
                <Avatar buddy={{ id: draft.id, style }} />
                {t[6 + i]}
              </button>
            ))}
          </div>
        </div>
        <div className="buddyMood">
          <b>{moodText[0]}</b>
          <div className="moodList">
            {moods.map((mood, i) => (
              <button
                type="button"
                key={mood}
                aria-pressed={draft.mood === mood}
                onClick={() => set({ ...draft, mood })}
              >
                <Avatar buddy={{ ...draft, mood }} />
                {moodText[i + 1]}
              </button>
            ))}
          </div>
        </div>
        {error && (
          <small className="error" role="alert">
            {t[11]}
          </small>
        )}
        <button type="submit" className="primary">
          <Check />
          {t[4]}
        </button>
      </form>
    </dialog>
  );
}
