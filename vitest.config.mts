import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    projects: [
      {
        // pnpm test: tidak memakai internet, datanya dari data/samples
        extends: true,
        test: { name: "unit", include: ["src/**/*.test.ts"], env: { DATA_SOURCE: "sample" } },
      },
      {
        // pnpm check:api: memanggil API sungguhan
        extends: true,
        test: { name: "api", include: ["tests/api/**/*.test.ts"], env: { DATA_SOURCE: "live" }, testTimeout: 60_000 },
      },
    ],
  },
});
