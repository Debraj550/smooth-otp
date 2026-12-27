import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SmoothOTP, type SmoothOTPProps } from "../src";

function setup(props: Partial<SmoothOTPProps> = {}) {
  const onComplete = vi.fn();
  render(<SmoothOTP length={4} onComplete={onComplete} {...props} />);
  const inputs = screen.getAllByRole<HTMLInputElement>("textbox");
  return {
    user: userEvent.setup(),
    onComplete,
    inputs,
    first: inputs[0]!,
    group: screen.getByRole("group"),
    values: () => inputs.map((input) => input.value).join("|"),
  };
}

describe("separate boxes", () => {
  it("moves forward while typing and reports the code once", async () => {
    const { user, onComplete, values } = setup();
    await user.keyboard("1234");
    expect(values()).toBe("1|2|3|4");
    expect(onComplete.mock.calls).toEqual([["1234"]]);
  });

  it("ignores anything that is not a digit", async () => {
    const { user, onComplete, values } = setup();
    await user.keyboard("a -.1e2");
    expect(values()).toBe("1|2||");
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("replaces a digit typed over another one", async () => {
    const { user, onComplete, inputs, values } = setup();
    await user.keyboard("1234");
    await user.type(inputs[1]!, "9");
    expect(values()).toBe("1|9|3|4");
    expect(onComplete).toHaveBeenLastCalledWith("1934");
  });

  it("deletes the digit before when Backspace is pressed on an empty box", async () => {
    const { user, inputs, values } = setup();
    await user.keyboard("12{Backspace}");
    expect(values()).toBe("1|||");
    expect(document.activeElement).toBe(inputs[1]);
    await user.keyboard("{Backspace}");
    expect(values()).toBe("|||");
    expect(document.activeElement).toBe(inputs[0]);
  });

  it("moves with the arrow keys and stops at the ends", async () => {
    const { user, inputs } = setup();
    await user.keyboard("{ArrowLeft}{ArrowRight}{ArrowRight}{ArrowLeft}");
    expect(document.activeElement).toBe(inputs[1]);
  });

  it("reports the same code again after it was deleted and typed again", async () => {
    const { user, onComplete } = setup();
    await user.keyboard("1234{Backspace}4");
    expect(onComplete.mock.calls).toEqual([["1234"], ["1234"]]);
  });

  it.each(["1234", "12-34", " 1 2 3 4 ", "123456"])("fills every box when %j is pasted", async (text) => {
    const { user, onComplete, first, values } = setup();
    await user.click(first);
    await user.paste(text);
    expect(values()).toBe("1|2|3|4");
    expect(onComplete.mock.calls).toEqual([["1234"]]);
  });

  it("pastes part of a code where the cursor is", async () => {
    const { user, inputs, values } = setup();
    await user.click(inputs[1]!);
    await user.paste("78");
    expect(values()).toBe("|7|8|");
  });

  it("does nothing when a paste has no digits", async () => {
    const { user, values } = setup();
    await user.keyboard("12");
    await user.paste("hello");
    expect(values()).toBe("1|2||");
  });

  it("spreads a code that a phone fills into the first box", () => {
    const { onComplete, first, values } = setup();
    // Autofill sets the value in one step, without a paste event.
    fireEvent.change(first, { target: { value: "1234" } });
    expect(values()).toBe("1|2|3|4");
    expect(onComplete.mock.calls).toEqual([["1234"]]);
  });

  it("lets a phone fill more than one digit into the first box", () => {
    const { first } = setup();
    expect(first.maxLength).toBe(-1);
  });
});

describe("single field", () => {
  const type = "single-field";

  it("reports the code after typing", async () => {
    const { user, onComplete, first } = setup({ type });
    await user.keyboard("12a34");
    expect(first.value).toBe("1234");
    expect(onComplete.mock.calls).toEqual([["1234"]]);
  });

  it("reports the code after pasting, and cuts off extra digits", async () => {
    const { user, onComplete, first } = setup({ type });
    await user.paste("12-3456");
    expect(first.value).toBe("1234");
    expect(onComplete.mock.calls).toEqual([["1234"]]);
  });

  it("does not report a code that is too short", async () => {
    const { user, onComplete } = setup({ type });
    await user.keyboard("123");
    expect(onComplete).not.toHaveBeenCalled();
  });
});

describe("spacing", () => {
  it.each([
    [4, "1rem"],
    ["4", "1rem"],
    ["12px", "12px"],
  ])("turns %j into a gap of %s", (spacing, gap) => {
    expect(setup({ spacing }).group.style.gap).toBe(gap);
  });

  it("leaves the gap to className when it is not set", () => {
    const { group } = setup({ className: "gap-6" });
    expect(group.style.gap).toBe("");
    expect(group.className).toContain("gap-6");
  });
});

describe("accessibility", () => {
  it("names the group and each box", () => {
    setup();
    expect(screen.getByRole("group", { name: "One-time code" })).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Digit 2 of 4" })).toBeTruthy();
  });

  it("does not call an empty box invalid before anyone has typed", () => {
    expect(setup().first.getAttribute("aria-invalid")).toBeNull();
  });

  it("focuses the first box, unless told not to", () => {
    const { first } = setup();
    expect(document.activeElement).toBe(first);
  });

  it("can leave focus alone", () => {
    const { first } = setup({ autoFocus: false });
    expect(document.activeElement).not.toBe(first);
  });
});

describe("styles", () => {
  it("only touches its own elements", () => {
    setup();
    const css = [...document.querySelectorAll("style")].map((style) => style.textContent).join("");
    const selectors = [...css.matchAll(/([^{}]+)\{/g)].map(([, selector]) => selector!.trim());
    expect(selectors.length).toBeGreaterThan(0);
    for (const selector of selectors) expect(selector).toMatch(/^\.smooth-otp/);
  });
});
