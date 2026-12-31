import { expect, test } from "vitest";
import { looksLikePerson, normalizeName } from "./names";

// Tabel di SPEC.md bagian 10.1
test.each([
  ["CONTOH CHARCOAL LIMITED", "contoh charcoal"],
  ["Contoh Charcoal Ltd", "contoh charcoal"],
  ["O'CONTOH AND COMPANY LI MITED", "ocontoh"],
  ["Kokos Import B.V.", "kokos import"],
  ["Müller & Söhne GmbH", "muller and sohne"],
  ["Al Contoh Trading W.L.L.", "al contoh trading"],
  ["CONTOH (UK) LTD", "contoh uk"],
  ["Company", "company"],
  ["شركة المثال للتجارة ذ.م.م", "المثال للتجارة"],
])("normalizeName(%s)", (name, expected) => {
  expect(normalizeName(name)).toBe(expected);
});

// Tabel di SPEC.md bagian 10.2
test.each([
  ["MR JOHN EXAMPLE", true],
  ["JOHN EXAMPLE", true],
  ["JOHN EXAMPLE T/A COCO SHOP", true],
  ["J & M EXAMPLE", true],
  ["CONTOH CHARCOAL LTD", false],
  ["COCO TRADERS", false],
  ["Kokos Groothandel", false],
  ["شركة المثال للتجارة", false],
  ["320 LTD", false],
])("looksLikePerson(%s)", (name, expected) => {
  expect(looksLikePerson(name)).toBe(expected);
});
