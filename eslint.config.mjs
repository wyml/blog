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
    // 旧 Hugo 站点遗留目录（不参与 Next.js 构建）
    "static/**",
    "themes/**",
    "layouts/**",
    "assets/**",
    "data/**",
    "i18n/**",
    "scripts/**",
  ]),
]);

export default eslintConfig;
