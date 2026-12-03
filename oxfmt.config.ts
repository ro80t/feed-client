import type { OxfmtConfig } from "oxfmt";

export default {
  printWidth: 100,
  semi: true,
  useTabs: false,
  tabWidth: 2,
  singleQuote: false,
  trailingComma: "all",
  sortImports: true,
  ignorePatterns: ["dist/**"],
} satisfies OxfmtConfig;
