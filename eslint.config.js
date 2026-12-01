import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import globals from "globals";

export default defineConfig(
  { ignores: ["dist/", "node_modules/"] },
  {
    files: ["assets/js/**/*.js"],
    extends: [js.configs.recommended],
    ignores: ["assets/js/mortgage*.js"],
    languageOptions: { sourceType: "script", globals: globals.browser },
  },
  {
    // The mortgage calculator is an ES module so the tests can import its math.
    files: ["assets/js/mortgage*.js"],
    extends: [js.configs.recommended],
    languageOptions: { sourceType: "module", globals: globals.browser },
  },
  {
    files: ["scripts/**/*.mjs", "tests/**/*.mjs", "eslint.config.js"],
    extends: [js.configs.recommended],
    languageOptions: { sourceType: "module", globals: globals.node },
  },
);
