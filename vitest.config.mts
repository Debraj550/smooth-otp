import { version } from "react";
import { defineConfig } from "vitest/config";

// React 17 has these files but does not list them as exports, so Node needs the full name.
const react17 = version.startsWith("17.")
  ? {
      "react/jsx-dev-runtime": "react/jsx-dev-runtime.js",
      "react/jsx-runtime": "react/jsx-runtime.js",
    }
  : {};

export default defineConfig({
  test: { environment: "jsdom", setupFiles: "./test/setup.ts", alias: react17 },
});
