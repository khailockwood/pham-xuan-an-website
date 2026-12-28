/**
 * Searches and filters on the Interviews and Bibliography pages live in the
 * URL, so a shared or refreshed link opens on the same view.
 */
import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { sources } from "@/content/bibliography";
import Bibliography from "@/pages/Bibliography";
import Interviews from "@/pages/Interviews";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function render(path: string, url: string, page: JSX.Element) {
  const el = document.createElement("div");
  document.body.appendChild(el);
  const root = createRoot(el);
  act(() => {
    root.render(
      <LanguageProvider>
        <MemoryRouter initialEntries={[url]}>
          <Routes>
            <Route path={path} element={page} />
          </Routes>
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

beforeEach(() => {
  // The passage text is fetched on the first search; the test does not need it.
  vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("offline"))));
});
afterEach(() => vi.unstubAllGlobals());

describe("URL state", () => {
  it("opens the Interviews search from ?q=", () => {
    const { el, done } = render("/interviews", "/interviews?q=Saigon", <Interviews />);
    expect(el.querySelector<HTMLInputElement>("#interview-search")?.value).toBe("Saigon");
    done();
  });

  it("opens the Bibliography search from ?q= and filters the register", () => {
    const first = sources[0];
    const word = first.title.split(/\s+/).find((w) => w.length > 4) ?? first.title;
    const { el, done } = render("/bibliography", `/bibliography?q=${encodeURIComponent(word)}`, <Bibliography />);
    expect(el.querySelector<HTMLInputElement>("#bib-search")?.value).toBe(word);
    expect(el.querySelector('[role="status"]')?.textContent).toMatch(/\d+ sources?/);
    done();
  });

  it("ignores a filter value that names nothing", () => {
    const { el, done } = render("/bibliography", "/bibliography?decade=1066&kind=Scroll&lang=xx", <Bibliography />);
    expect(el.querySelectorAll('[aria-pressed="true"]').length).toBe(0);
    expect(el.querySelector('[role="status"]')?.textContent).toBe("");
    done();
  });
});
