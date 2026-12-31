import next from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const config = [
  ...next,
  ...typescript,
  { rules: { "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }] } },
  { ignores: [".next/", "src/lib/schema.d.ts", "next-env.d.ts", "playwright-report/"] },
];

export default config;
