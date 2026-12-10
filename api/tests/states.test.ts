import { describe, expect, it } from "vitest";
import { findStateInText, matchState } from "../src/utils/states.js";

describe("matchState", () => {
  it.each([
    ["Lagos", "Lagos"],
    ["LAGOS STATE", "Lagos"],
    ["akwa-ibom", "Akwa Ibom"],
    ["Federal Capital Territory", "FCT"],
    ["Nassarawa", "Nasarawa"],
  ])("%s -> %s", (input, expected) => expect(matchState(input)).toBe(expected));

  it("rejects non-states", () => {
    expect(matchState("Nigeria")).toBeNull();
    expect(matchState("")).toBeNull();
    expect(matchState(null)).toBeNull();
  });
});

describe("findStateInText", () => {
  it("prefers the last state in an address", () => {
    expect(findStateInText("12 Kano Road, Ikeja, Lagos State, Nigeria")).toBe("Lagos");
  });
  it("does not read Nigeria as Niger", () => {
    expect(findStateInText("Plot 4, Wuse, Abuja, Nigeria")).toBe("FCT");
    expect(findStateInText("Somewhere, Nigeria")).toBeNull();
  });
  it("matches multi-word states", () => {
    expect(findStateInText("5 Marian Road, Calabar, Cross River")).toBe("Cross River");
  });
});
