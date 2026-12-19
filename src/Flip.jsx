import React, { memo, useLayoutEffect, useRef } from "react";
import "./flip.css";

// Keep actual text in the DOM. The two hinged leaves are purely visual.
const Digit = memo(function Digit({ value }) {
  const previous = useRef(value);
  const old = previous.current;
  useLayoutEffect(() => {
    previous.current = value;
  }, [value]);
  return (
    <i key={value} className="flap" data-prev={old!==value?old:undefined}>
      {value}
      {old !== value && (
        <i
          key={value}
          className="leaves"
          aria-hidden="true"
          data-old={old}
          data-next={value}
        />
      )}
    </i>
  );
});
export default function Flip({ value }) {
  return (
    <i role="img" aria-label={value} className={"flip" + (value.length > 5 ? " long" : "")}>
      {[...value].map((char, i) =>
        char === ":" ? (
          <i key={i} className="ticks">
            :
          </i>
        ) : (
          <Digit key={value.length - i + "d"} value={char} />
        ),
      )}
    </i>
  );
}
