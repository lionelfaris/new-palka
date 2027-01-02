import { expect, test } from "vitest";
import { SOURCES } from "@/server/sources/registry";
import { SERVICES, servicesText, type Service } from "./health";

const service = (name: string, status: Service["status"]): Service => ({ name, status, effect: "" });

test("hanya menyebut sumber data yang terdaftar, ditambah AI", () => {
  const registered: string[] = Object.values(SOURCES).map(({ name }) => name);
  expect(SERVICES.filter(({ name }) => !registered.includes(name)).map(({ name }) => name)).toEqual(["AI"]);
});

test("menulis yang bermasalah dulu, lalu sisanya", () => {
  expect(servicesText([service("A", "ok"), service("B", "ok")])).toBe("Semua layanan lancar.");
  expect(servicesText([service("A", "ok"), service("B", "slow")])).toBe("B lambat, layanan lain lancar.");
  expect(servicesText([service("A", "down"), service("B", "slow"), service("C", "ok")])).toBe(
    "A tidak menjawab dan B lambat, layanan lain lancar.",
  );
  expect(servicesText([service("A", "down"), service("B", "slow")])).toBe("A tidak menjawab dan B lambat.");
});
