/**
 * A recording whose media file is missing (mediaMissing) says so above the
 * viewer, which stays for its transcript, and offers no download link. Every
 * other recording has the viewer and the download, and no notice.
 */
import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { interviews, mediaMissingLine } from "@/content/interviews";
import InterviewDetail from "@/pages/InterviewDetail";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
Element.prototype.scrollIntoView ??= () => {};

function render(slug: string) {
  const el = document.createElement("div");
  document.body.appendChild(el);
  const root = createRoot(el);
  act(() => {
    root.render(
      <LanguageProvider>
        <MemoryRouter initialEntries={[`/interviews/${slug}`]}>
          <Routes>
            <Route path="/interviews/:slug" element={<InterviewDetail />} />
          </Routes>
        </MemoryRouter>
      </LanguageProvider>,
    );
  });
  const out = {
    text: el.textContent ?? "",
    frames: el.querySelectorAll("iframe").length,
    downloads: el.querySelectorAll("a[download]").length,
  };
  act(() => root.unmount());
  el.remove();
  return out;
}

describe("interview media", () => {
  it.each(interviews.map((iv) => [iv.slug, !!iv.mediaMissing] as const))("%s (missing: %s)", (slug, missing) => {
    const page = render(slug);
    if (missing) {
      expect(page.text).toContain(mediaMissingLine.en);
      expect(page.frames).toBe(1);
      expect(page.downloads).toBe(0);
    } else {
      expect(page.text).not.toContain(mediaMissingLine.en);
      expect(page.frames).toBe(1);
      expect(page.downloads).toBe(1);
    }
  });
});
