/**
 * The Interviews page lists each recording's passages as a table of contents:
 * the first four, a button for the rest, and a sentence when there is no index.
 */
import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { interviews } from "@/content/interviews";
import { noIndexLine, passagesOf } from "@/content/passages";
import { PassageList } from "@/components/PassageList";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function mount(iv: (typeof interviews)[number]) {
  const el = document.createElement("div");
  document.body.appendChild(el);
  const root = createRoot(el);
  act(() => {
    root.render(
      <LanguageProvider>
        <MemoryRouter>
          <PassageList iv={iv} />
        </MemoryRouter>
      </LanguageProvider>,
    );
  });
  return {
    el,
    done: () => {
      act(() => root.unmount());
      el.remove();
    },
  };
}

describe("PassageList", () => {
  const long = interviews.find((iv) => passagesOf(iv).length > 4)!;
  const unindexed = interviews.find((iv) => passagesOf(iv).length === 0);

  it("shows the first four passages, each linking to its moment, then all on request", () => {
    const { el, done } = mount(long);
    const links = () => [...el.querySelectorAll("a")];
    expect(links()).toHaveLength(4);
    expect(links()[0].getAttribute("href")).toBe(`/interviews/${long.slug}#segment${passagesOf(long)[0].start}`);

    const button = el.querySelector("button")!;
    expect(button.getAttribute("aria-expanded")).toBe("false");
    act(() => button.click());
    expect(links()).toHaveLength(passagesOf(long).length);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    done();
  });

  it.runIf(unindexed)("says so when a recording has no index", () => {
    const { el, done } = mount(unindexed!);
    expect(el.textContent).toContain(noIndexLine.en);
    expect(el.querySelectorAll("a")).toHaveLength(0);
    done();
  });
});

describe("Interviews page order", () => {
  it("lists a voice with no indexed recording last", async () => {
    const { default: Interviews } = await import("@/pages/Interviews");
    const el = document.createElement("div");
    document.body.appendChild(el);
    const root = createRoot(el);
    act(() => {
      root.render(
        <LanguageProvider>
          <MemoryRouter>
            <Interviews />
          </MemoryRouter>
        </LanguageProvider>,
      );
    });
    const headings = [...el.querySelectorAll("h2")].map((h) => h.textContent ?? "");
    const unindexedVoices = interviews
      .filter((iv) => passagesOf(iv).length === 0)
      .map((iv) => iv.interviewer);
    if (unindexedVoices.length) expect(headings.at(-1)).toContain(unindexedVoices[0]);
    act(() => root.unmount());
    el.remove();
  });
});
