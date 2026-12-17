import { describe, expect, it } from "vitest";
import { cn } from "../../packages/ui/src/lib/utils";

describe("@okmart/ui cn utility", () => {
  it("merges conditional classes and resolves Tailwind conflicts", () => {
    const isActive = true;
    const isDisabled = false;
    expect(
      cn("px-2 py-1", isActive && "px-4", isDisabled && "opacity-50"),
    ).toBe("py-1 px-4");
  });

  it("handles arrays, undefined, and null inputs cleanly", () => {
    expect(cn(["text-sm", null], undefined, "font-semibold")).toBe(
      "text-sm font-semibold",
    );
  });
});
