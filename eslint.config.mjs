import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["app/**/*.tsx", "components/layout/**/*.tsx", "components/shared/**/*.tsx", "components/features/**/*.tsx"],
    rules: {
      "no-restricted-syntax": ["error",
        { selector: "JSXOpeningElement[name.name='button']", message: "Use the shadcn/ui Button component." },
        { selector: "JSXOpeningElement[name.name='input']", message: "Use the shadcn/ui Input component." },
        { selector: "JSXOpeningElement[name.name='select']", message: "Use the shadcn/ui Select component." },
        { selector: "JSXOpeningElement[name.name='textarea']", message: "Use the shadcn/ui Textarea component." },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "test-results/**",
    "playwright-report/**",
    "reports/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
