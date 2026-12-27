/** @jsxRuntime classic */
// React 17 has no "exports" entry for the newer JSX runtime, which breaks it in plain Node.
import * as React from "react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactElement,
} from "react";
import { addStyles } from "./styles";

export interface SmoothOTPProps {
  /** Runs when the last missing digit is entered, and again if a digit is then changed. */
  onComplete: (otp: string) => void;
  /** Number of digits. Default: 6 */
  length?: number;
  /** Separate boxes, or one field. Default: "slots" */
  type?: "slots" | "single-field";
  /** Focus the input when it appears. Default: true */
  autoFocus?: boolean;
  /** Gap between boxes: a number counts in steps of 0.25rem, other text is used as a CSS length. */
  spacing?: number | string;
  /** Shown between boxes. Use "" for none. Default: "-" */
  separator?: string;
  className?: string;
  inputClassName?: string;
  separatorClassName?: string;
  /** What screen readers call the whole input. Default: "One-time code" */
  "aria-label"?: string;
}

addStyles();

const digitsIn = (text: string) => text.replace(/\D/g, "");
const classes = (...names: string[]) => names.filter(Boolean).join(" ");

function toGap(spacing: number | string) {
  return spacing === "" || Number.isNaN(Number(spacing)) ? String(spacing) : `${Number(spacing) * 0.25}rem`;
}

export function SmoothOTP({
  onComplete,
  length = 6,
  type = "slots",
  autoFocus = true,
  spacing,
  separator = "-",
  className = "",
  inputClassName = "",
  separatorClassName = "",
  "aria-label": label = "One-time code",
}: SmoothOTPProps): ReactElement {
  // One entry per box. "" is an empty box, so a gap in the middle keeps its place.
  const [entered, setEntered] = useState<string[]>([]);
  const digits = Array.from({ length }, (_, i) => entered[i] ?? "");
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (autoFocus) inputs.current[0]?.focus();
    // Only when it first appears. Changing the prop later should not move focus.
  }, []);

  function update(next: string[]) {
    setEntered(next);
    const code = next.join("");
    if (code.length === length && code !== digits.join("")) onComplete(code);
  }

  function focusBox(index: number) {
    const input = inputs.current[Math.max(0, Math.min(index, length - 1))];
    input?.focus();
    input?.select();
  }

  /** A whole code always starts at the first box. Part of one goes in where it was entered. */
  function fill(text: string, index: number) {
    const start = text.length >= length ? 0 : index;
    const added = text.slice(0, length - start);
    update(digits.map((digit, i) => added[i - start] ?? digit));
    focusBox(start + added.length);
  }

  function handleBoxChange({ target }: ChangeEvent<HTMLInputElement>, index: number) {
    const text = digitsIn(target.value);
    const before = digits[index];

    if (target.value === "") {
      update(digits.map((digit, i) => (i === index ? "" : digit)));
    } else if (before && text.length === 2 && text.includes(before)) {
      // Typed next to the digit already there, so the other one is the new one.
      fill(text.replace(before, ""), index);
    } else if (text) {
      // More than one digit means the phone or browser filled in the code.
      fill(text, index);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      event.preventDefault();
      update(digits.map((digit, i) => (i === index - 1 ? "" : digit)));
      focusBox(index - 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      focusBox(index + (event.key === "ArrowLeft" ? -1 : 1));
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>, index: number) {
    event.preventDefault();
    const text = digitsIn(event.clipboardData.getData("text"));
    if (text) fill(text, index);
  }

  const shared = {
    type: "text",
    inputMode: "numeric",
    autoComplete: "one-time-code",
    required: true,
  } as const;

  return (
    <div
      className={classes("smooth-otp", className)}
      style={spacing === undefined ? undefined : { gap: toGap(spacing) }}
      role="group"
      aria-label={label}
    >
      {type === "single-field" ? (
        <input
          {...shared}
          ref={(element) => {
            inputs.current[0] = element;
          }}
          className={classes("smooth-otp-input smooth-otp-field", inputClassName)}
          pattern={`\\d{${length}}`}
          value={digits.join("")}
          onChange={(event) => update([...digitsIn(event.target.value).slice(0, length)])}
          aria-label={`Enter ${length}-digit code`}
        />
      ) : (
        digits.map((digit, index) => (
          <React.Fragment key={index}>
            <input
              {...shared}
              ref={(element) => {
                inputs.current[index] = element;
              }}
              className={classes("smooth-otp-input smooth-otp-slot", inputClassName)}
              pattern="\d"
              value={digit}
              onChange={(event) => handleBoxChange(event, index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              onPaste={(event) => handlePaste(event, index)}
              onFocus={(event) => event.target.select()}
              aria-label={`Digit ${index + 1} of ${length}`}
            />
            {separator && index < length - 1 && (
              <span className={separatorClassName || undefined} aria-hidden="true">
                {separator}
              </span>
            )}
          </React.Fragment>
        ))
      )}
    </div>
  );
}
