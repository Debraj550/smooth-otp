const css = `
.smooth-otp { display: flex; align-items: center; gap: 0.5rem; }
.smooth-otp-input {
  box-sizing: border-box; min-width: 0; height: 3rem; margin: 0; padding: 0;
  border: 2px solid #868d9a; border-radius: 0.375rem;
  font: inherit; font-size: 1.25rem; text-align: center;
}
.smooth-otp-input:focus { border-color: #2563eb; outline: 2px solid #2563eb; outline-offset: -1px; }
.smooth-otp-slot { flex: 0 1 3rem; width: 3rem; }
.smooth-otp-field { width: 100%; }
`;

const id = "smooth-otp-styles";

/**
 * Goes first in <head>, so any class passed by the app comes later and wins.
 * Every selector starts with .smooth-otp, so nothing else on the page changes.
 */
export function addStyles(): void {
  if (typeof document === "undefined" || document.getElementById(id)) return;
  const style = document.createElement("style");
  style.id = id;
  style.textContent = css;
  document.head.prepend(style);
}
