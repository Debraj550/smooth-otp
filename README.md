# SmoothOTP

A one-time-password input for React. It moves to the next box as you type, and spreads a pasted or autofilled code across the boxes.

[See it on npm](https://www.npmjs.com/package/smooth-otp)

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

`onComplete` runs when the last missing digit goes in. The styles come with the component, so there is no stylesheet to import. It works in React 17, 18 and 19. In the Next.js App Router, use it in a client component, because `onComplete` is a function.

## What it handles

- **Typing:** only digits are accepted, and focus moves forward by itself
- **Correcting:** typing over a digit replaces it, Backspace on an empty box deletes the one before, and the arrow keys move between boxes
- **Pasting:** spaces and dashes are dropped, so `123-456` is fine
- **Phones:** opens the number keypad, and accepts a code suggested from a message
- **Screen readers:** each box is announced with its position, such as "Digit 2 of 6"

## Props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `onComplete` | `(otp: string) => void` | required | Receives the full code. Runs again if a digit is then changed |
| `length` | `number` | `6` | Number of digits |
| `type` | `"slots" \| "single-field"` | `"slots"` | Separate boxes, or one field |
| `autoFocus` | `boolean` | `true` | Focus the input when it appears |
| `spacing` | `number \| string` | `0.5rem` | Gap between boxes. `4` means `1rem`, as in Tailwind. Text such as `"12px"` is used as it is |
| `separator` | `string` | `"-"` | Shown between boxes. Use `""` for none |
| `className` | `string` | `""` | Classes for the wrapper |
| `inputClassName` | `string` | `""` | Classes for each input |
| `separatorClassName` | `string` | `""` | Classes for the separator |
| `aria-label` | `string` | `"One-time code"` | What screen readers call the whole input |

## Styling

Your classes win over the built-in ones:

```tsx
<SmoothOTP onComplete={verify} separator="" inputClassName="my-otp-box" />
```

Tailwind 4 puts its classes in a layer, which any normal style beats. Add `!` there, as in `inputClassName="border-red-500!"`.

Upgrading from version 2? See the [changelog](CHANGELOG.md).

## Work on it

```bash
git clone https://github.com/Debraj550/smooth-otp.git
cd smooth-otp
npm install
npm run check   # types, tests, build and package checks
```

The whole component is in [`src/SmoothOTP.tsx`](src/SmoothOTP.tsx). Issues and pull requests are welcome.

## License

[MIT](LICENSE)
