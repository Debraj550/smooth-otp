import { defineConfig } from "tsdown";

export default defineConfig({
  entry: "src/index.ts",
  format: ["esm", "cjs"],
  platform: "neutral",
  dts: true,
  // Lets Next.js import it from a server component.
  banner: { js: '"use client";' },
});
