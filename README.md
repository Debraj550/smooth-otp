# SmoothOTP

A one-time-password input for React. It moves to the next box as you type, goes back on Backspace, and spreads a pasted code across the boxes.

[![npm](https://img.shields.io/npm/v/smooth-otp)](https://www.npmjs.com/package/smooth-otp) [![license](https://img.shields.io/npm/l/smooth-otp)](LICENSE)

```bash
npm install smooth-otp
```

## Use it

```tsx
import { SmoothOTP } from "smooth-otp";

export function VerifyCode() {
  return <SmoothOTP length={6} onComplete={(code) => console.log(code)} />;
}
```

`onComplete` runs once every box is filled. No stylesheet import is needed, because the styles come with the component.

In the Next.js App Router, use it in a file that starts with `"use client"`.

## What it handles

- **Typing:** only digits are accepted, and focus moves forward by itself
- **Backspace:** on an empty box, it moves to the one before
- **Pasting:** works in any box, and drops spaces and dashes, so `123-456` is fine
- **Phones:** opens the number keypad, and is marked as a one-time code so the phone can suggest it from a message
- **Screen readers:** each box is announced with its position, such as "Digit 2 of 6"

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `onComplete` | `(otp: string) => void` | required | Receives the full code |
| `length` | `number` | `6` | Number of digits |
| `type` | `"slots" \| "single-field"` | `"slots"` | Separate boxes, or one field. See the known issues |
| `className` | `string` | `""` | Classes for the wrapper |
| `inputClassName` | `string` | `""` | Classes for each input |
| `separator` | `string` | `"-"` | Shown between boxes. Use `""` for none |
| `separatorClassName` | `string` | `"text-black"` | Classes for the separator |
| `spacing` | `number \| string` | `2` | Has no effect at the moment. See the known issues |

## Known issues in 2.0.9

- With `type="single-field"`, `onComplete` is not called. Use the default `slots` until this is fixed.
- `spacing` does nothing. Set the gap with your own class in `className` instead.
- The package lists React 17 and 18. React 19 is not supported yet, so npm will report a conflict there.
- The included styles contain Tailwind's base reset, which can change the look of other elements on the page.

## Work on it

```bash
git clone https://github.com/Debraj550/smooth-otp.git
cd smooth-otp
npm install
npm run build
```

The whole component is in [`src/SmoothOTP.tsx`](src/SmoothOTP.tsx). Issues and pull requests are welcome.

## License

[MIT](LICENSE)
