import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    // Fungsi murni: tidak boleh memakai database, jaringan, atau AI (SPEC.md bagian 20)
    files: ["src/server/research/{validator,matching,scoring}/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: ["@/db/*", "@/server/sources/*", "@/server/search/*", "@/server/ai/*", "next/*", "node:*"] },
      ],
      "no-restricted-globals": ["error", "fetch"],
    },
  },
]);

export default eslintConfig;
