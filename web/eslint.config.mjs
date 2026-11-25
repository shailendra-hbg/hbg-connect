import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Async server components render once per request, so Date.now() there is fine.
    files: [
      "src/app/**/page.tsx",
      "src/app/**/layout.tsx",
      "src/components/credentials-panel.tsx",
      "src/components/survey-performance.tsx",
      "src/components/usage-panel.tsx",
      "src/components/supplier-performance.tsx",
      "src/components/allocation-editor.tsx",
      "src/components/quota-table.tsx",
      "src/components/activity-feed.tsx",
    ],
    rules: { "react-hooks/purity": "off" },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "drizzle/**"]),
]);
