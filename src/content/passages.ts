import type { Bilingual } from "@/contexts/LanguageContext";
import { AN, durationSeconds, interviews, type Interview } from "@/content/interviews";
import { isAdministrativeSegment, segmentsOf } from "@/lib/ohms-highlights";

/* The passage strips: each recording drawn as a bar of its indexed passages,
   with the passages about Ẩn filled. Everything here is read off the baked
   OHMS index (via ohms-highlights) and the record's duration; nothing is
   curated by hand, so a re-exported index redraws itself. */

export type Passage = {
  /** Start, in seconds from the start of the recording. */
  start: number;
  /** End: the next passage's start, or the end of the recording. */
  end: number;
  /** Archival index title, English-only in every current export. */
  title: string;
  /** Ẩn is the speaker, or the title names him; never an administrative
   *  segment. */
  aboutAn: boolean;
};

/* A title is about Ẩn when it names him: "An", "Ẩn", "Pham Xuan An",
   "An's Spycraft". `\b` keeps "Angkor" and "Saigon" out, and the match is
   case-sensitive so "an" as an article never counts. */
const NAMES_AN = /\bAn\b|Ẩn/;

/* In Ẩn's own recordings he is the speaker throughout, so every passage that
   isn't administrative is his, whatever its title says ("Labor Unions"). */
export const passagesOf = (iv: Interview): Passage[] => {
  const segments = segmentsOf(iv);
  const ownWords = iv.interviewee === AN;
  const length = durationSeconds(iv.duration);
  return segments.map((s, i) => {
    const next = segments[i + 1]?.time ?? Math.max(length, s.time);
    return {
      start: s.time,
      end: next,
      title: s.title,
      aboutAn: !isAdministrativeSegment(s.title) && (ownWords || NAMES_AN.test(s.title)),
    };
  });
};

/** The longest indexed recording, rounded up to the hour: the one scale
 *  every strip on the Interviews page is drawn to, so their lengths compare. */
export const SHARED_SCALE = (() => {
  const longest = Math.max(
    ...interviews.filter((iv) => segmentsOf(iv).length > 0).map((iv) => durationSeconds(iv.duration))
  );
  return Math.ceil(longest / 3600) * 3600;
})();

/** "00:28:34" from seconds, for the readout. A machine value, set in mono. */
export const timecode = (seconds: number) =>
  [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");

/** The resting line under a strip. TODO: verify VI */
export const passageSummary = (total: number, aboutAn: number): Bilingual =>
  aboutAn === 0
    ? {
        en: `${total} indexed ${total === 1 ? "passage" : "passages"}, none titled as about Ẩn`,
        vi: `${total} đoạn được lập chỉ mục, không đoạn nào có tiêu đề về ông Ẩn`,
      }
    : {
        en: `${aboutAn} of ${total} indexed passages about Ẩn`,
        vi: `${aboutAn} trên ${total} đoạn được lập chỉ mục nói về ông Ẩn`,
      };

/** For a recording with no published index (Berman 1a and 1b). */
export const noIndexLine: Bilingual = {
  en: "No index has been published for this recording yet, so it has no passages to show. The audio is complete.",
  // TODO: verify VI
  vi: "Bản ghi này chưa có chỉ mục được công bố nên chưa có đoạn nào để hiển thị. Phần âm thanh đầy đủ.",
};

/** For an Ẩn's-own recording, every passage is about him by definition. */
export const ownWordsLine = (total: number): Bilingual => ({
  en: `${total} indexed ${total === 1 ? "passage" : "passages"}, all in Ẩn's own words`,
  // TODO: verify VI
  vi: `${total} đoạn được lập chỉ mục, tất cả là lời của chính ông Ẩn`,
});

export const stripLabel = (title: string, total: number): Bilingual => ({
  en: `Indexed passages in ${title}, ${total} in all`,
  // TODO: verify VI
  vi: `Các đoạn được lập chỉ mục trong ${title}, tổng cộng ${total} đoạn`,
});

export const stripLegend: Bilingual = {
  en: "Each bar is one recording, drawn to the same time scale and divided into its indexed passages. In Ẩn's own interviews every passage is filled; in the others, only the passages whose index title names him. Hover over a bar or tab across it to read each passage, and click or tap one to open the recording there.",
  // TODO: verify VI
  vi: "Mỗi thanh là một bản ghi, vẽ theo cùng một thang thời gian và chia thành các đoạn được lập chỉ mục. Các đoạn tô màu là lời ông Ẩn trong các cuộc phỏng vấn của chính ông, hoặc, ở những người khác, là các đoạn có tiêu đề chỉ mục nhắc tên ông. Di chuột hoặc dùng phím Tab trên thanh để đọc từng đoạn. Nhấp hoặc chạm vào một đoạn để mở bản ghi tại đó.",
};
