import { describe, expect, it } from "vitest";
import { canonicalState } from "../src/utils/states.js";

describe("canonicalState", () => {
  it.each([
    ["Ogun", "Ogun"],
    ["ogun", "Ogun"],
    [" OGUN ", "Ogun"],
    ["akwa  ibom", "Akwa Ibom"],
    ["fct", "FCT"],
  ])("%j -> %s", (input, expected) => expect(canonicalState(input)).toBe(expected));

  it("rejects anything that isn't a state", () => {
    expect(canonicalState("Texas")).toBeNull();
    expect(canonicalState("")).toBeNull();
    expect(canonicalState(null)).toBeNull();
  });
});
