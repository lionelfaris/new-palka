import { describe, expect, it } from "vitest";
import { databaseUrl } from "./env";

const read = (value?: string) => databaseUrl("DATABASE_URL", { DATABASE_URL: value });

describe("databaseUrl", () => {
  it("selalu meminta SSL", () => {
    expect(read("postgresql://kairou:rahasia@db.example:6543/postgres")).toBe(
      "postgresql://kairou:rahasia@db.example:6543/postgres?sslmode=require",
    );
    expect(read("postgres://kairou:rahasia@db.example/postgres?sslmode=disable")).toContain("sslmode=require");
  });

  it("menyebut nama variabel yang kosong", () => {
    expect(() => read()).toThrow("DATABASE_URL belum diisi");
    expect(() => read("  ")).toThrow("DATABASE_URL belum diisi");
  });

  it("tidak membocorkan password saat alamatnya salah", () => {
    for (const value of ["https://kairou:rahasia@db.example", "rahasia"]) {
      expect(() => read(value)).toThrow("bukan alamat Postgres");
      expect(() => read(value)).not.toThrow("rahasia");
    }
  });
});
