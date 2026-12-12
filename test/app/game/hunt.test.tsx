import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { CareerDig } from "@/app/game/career-dig";
import { TILES, type Discovery } from "@/app/game/hunt";
import { useHunt } from "@/app/game/use-hunt";

const finds: Discovery[] = Array.from({ length: 71 }, (_, i) => ({
  kind: "Project",
  name: `Project ${i}`,
  detail: "Prototype",
  notes: [],
}));

beforeEach(() => {
  vi.useFakeTimers();
  Object.assign(HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement) {
      this.open = true;
    },
    close(this: HTMLDialogElement) {
      this.open = false;
    },
  });
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
});

afterEach(() => {
  // Closing an open journal on unmount still needs the dialog methods below.
  cleanup();
  vi.useRealTimers();
  Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
  Reflect.deleteProperty(HTMLDialogElement.prototype, "close");
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("digging every square unlocks the full feed on the first and shuffled maps", () => {
  const { result } = renderHook(() => useHunt(finds.length));
  vi.spyOn(Math, "random").mockReturnValue(0.25);

  for (let round = 0; round < 2; round++) {
    for (const tile of TILES) {
      act(() => {
        result.current.dig(tile);
      });
      act(() => {
        vi.runOnlyPendingTimers();
      });
      act(() => {
        result.current.setPanel(null);
      });
    }

    expect(result.current.complete).toBe(true);
    expect(result.current.found).toEqual(finds.map((_, i) => i));
    act(() => {
      result.current.restart();
    });
    expect(result.current.found).toEqual([]);
  }
});

test("shrinking the feed while reading a discovery releases the dialog and keyboard", () => {
  const { rerender } = render(<CareerDig name="Player" finds={finds} />);
  fireEvent.keyDown(window, { code: "KeyH" });
  expect(screen.getByText("71 to find")).toBeDefined();
  fireEvent.keyDown(window, { code: "Space" });
  act(() => {
    vi.runOnlyPendingTimers();
  });
  const other = screen.getByRole("button", { name: /Also here/u });
  fireEvent.click(other);
  const title = screen.getByRole("heading", { level: 2 }).textContent;
  expect(other.textContent).toContain(title);

  rerender(<CareerDig name="Player" finds={structuredClone(finds)} />);
  fireEvent.resize(window);
  expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(title);

  rerender(<CareerDig name="Player" finds={[]} />);
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.keyDown(window, { code: "ArrowRight" });
  expect(screen.getByText(/Square E3/u)).toBeDefined();
});

test("a dig started on the old feed cannot uncover a replacement discovery", () => {
  const { rerender } = render(<CareerDig name="Player" finds={finds} />);
  fireEvent.keyDown(window, { code: "Space" });
  expect(screen.getByRole("button", { name: "Journal 0/71" }).hasAttribute("disabled")).toBe(true);

  const replacement = finds.map((item) => ({ ...item, name: `New ${item.name}` }));
  rerender(<CareerDig name="Player" finds={replacement} />);
  act(() => {
    vi.runOnlyPendingTimers();
  });
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByRole("button", { name: "Journal 0/71" }).hasAttribute("disabled")).toBe(false);
  fireEvent.keyDown(window, { code: "Space" });
  act(() => {
    vi.runOnlyPendingTimers();
  });
  expect(screen.getByRole("heading", { level: 2 }).textContent).toMatch(/^New Project/u);
});
