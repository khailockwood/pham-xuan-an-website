import type { Bilingual, Lang } from "@/contexts/LanguageContext";

export type Interview = {
  slug: string;
  /** Display title: who is speaking, who asked, and the part when there is
   *  more than one. The OHMS exports' own titles ("Oral History Interview
   *  with ...") are generic; slugs are unchanged. */
  title: Bilingual;
  interviewee: string;
  interviewer: string;
  /** Which part of a multi-session interview, as the exports number it. */
  part?: string;
  date: string; // ISO yyyy-mm-dd, or a bare year when only the year is known
  /** The export gives only an approximate date ("2005?"). */
  dateUncertain?: boolean;
  duration: string; // hh:mm:ss
  originalLanguage: "en" | "vi" | "fr";
  summary: Bilingual;
  audio: string; // direct media URL, offered as a download on the interview page
  /** Hosted OHMS Viewer URL (…/viewer.php?cachefile=<file>.xml or an Aviary embed).
   *  Wins over `ohmsXml` when both are set. */
  ohmsUrl?: string;
  /** OHMS XML export served by this site, e.g. "/ohms/interview36980.xml".
   *  The native in-browser player renders it; the XML alone is sufficient. */
  ohmsXml?: string;
  /** The media file at `audio` is gone from its host (it returns 404). The
   *  interview page says so above the viewer (kept for its transcript) and
   *  offers no download.
   *  `npm run media:check` reports which recordings answer; clear this once
   *  the file is restored. */
  mediaMissing?: boolean;
};

/** For a recording whose media file is missing from its host (mediaMissing). */
export const mediaMissingLine: Bilingual = {
  en: "The audio file for this recording is not available at the moment.",
  // TODO: verify VI
  vi: "Tệp âm thanh của bản ghi này hiện chưa truy cập được.",
};

/** For a recording whose OHMS export carries no transcript yet. */
export const noTranscriptLine: Bilingual = {
  en: "This recording has no transcript yet. We are working on one.",
  // TODO: verify VI
  vi: "Bản ghi này chưa có bản chép lời. Chúng tôi đang thực hiện.",
};

/** The name as the site prints it. The exports spell it without diacritics. */
export const AN = "Phạm Xuân Ẩn";

/* Records generated from the project's OHMS 6.0 exports (collection "Pham Xuan An",
   repository "Dartmouth DDHI"), which live in `public/ohms/`. Notes:
   - These exports are INDEX-ONLY: they carry index segments (title, synopsis,
     keywords, subjects, partial transcript) but no full <transcript> and no <sync>,
     so the player shows a browsable index rather than a following transcript.
   - `audio` points at the same public https media the XML references.
   - Summaries are derived from the indexed segment titles.
     TODO: replace with curated bilingual summaries; VI copy needs review.
   - Berman 1a/1b have no index segments published yet (audio only).
   - Miller, McMorris 1/2 and Cloud carry <duration>00:00:00</duration> in their
     OHMS exports. Their `duration` below was read from the media files' own
     headers instead (MP3 frame/Xing headers, MP4 `mvhd`), a method verified
     against the Morrow records, where it reproduces the OHMS values exactly.
   - Swanson is the one disagreement: OHMS says 01:52:46, the published media runs
     01:58:41. OHMS's value is kept here pending a check of which cut is current. */
export const interviews: Interview[] = [
  {
    slug: "miller-pham-xuan-an",
    title: { en: "Phạm Xuân Ẩn, interviewed by Edward G. Miller", vi: "Phạm Xuân Ẩn, do Edward G. Miller phỏng vấn" },
    interviewee: AN,
    interviewer: "Edward G. Miller",
    date: "2005-01-11",
    duration: "01:28:47",
    originalLanguage: "en",
    summary: {
      en: "Ẩn talks with Edward G. Miller about the Ngô brothers and South Vietnamese politics in the 1950s and early 1960s: the supposed rivalry between Ngô Đình Nhu and Ngô Đình Cẩn, Trần Kim Tuyến's role, the 1960 coup attempt and the 1963 Buddhist crisis.",
      // TODO: verify VI
      vi: "Ông Ẩn trò chuyện với Edward G. Miller về anh em họ Ngô và chính trường miền Nam trong thập niên 1950 và đầu 1960: sự kình địch được đồn đại giữa Ngô Đình Nhu và Ngô Đình Cẩn, vai trò của Trần Kim Tuyến, cuộc đảo chính hụt năm 1960 và khủng hoảng Phật giáo năm 1963.",
    },
    audio: "https://rcweb.dartmouth.edu/DDHI/pham_xuan_an/pham_xuan_an/miller_interview/Miller.mp3",
    ohmsXml: "/ohms/interview36980.xml",
  },
  {
    slug: "mcmorris-pham-xuan-an-1",
    title: { en: "Phạm Xuân Ẩn, interviewed by Sean McMorris, part 1", vi: "Phạm Xuân Ẩn, do Sean McMorris phỏng vấn, phần 1" },
    part: "1",
    interviewee: AN,
    interviewer: "Sean McMorris",
    date: "2005",
    dateUncertain: true,
    duration: "01:02:36",
    originalLanguage: "en",
    summary: {
      en: "In the first filmed session, Ẩn talks with Sean McMorris about American ideology and intervention in Vietnam, how the war compares with other conflicts of the century, and Vietnam's turn to a state-led market economy.",
      // TODO: verify VI
      vi: "Trong buổi quay đầu tiên, ông Ẩn nói chuyện với Sean McMorris về hệ tư tưởng và sự can thiệp của Mỹ ở Việt Nam, so sánh cuộc chiến với các cuộc xung đột khác trong thế kỷ, và việc Việt Nam chuyển sang kinh tế thị trường do nhà nước dẫn dắt.",
    },
    audio: "https://rcweb.dartmouth.edu/DDHI/pham_xuan_an/pham_xuan_an/mcmorris_interviews/mcmorris_1of2.mp4",
    ohmsXml: "/ohms/interview36981.xml",
  },
  {
    slug: "mcmorris-pham-xuan-an-2",
    title: { en: "Phạm Xuân Ẩn, interviewed by Sean McMorris, part 2", vi: "Phạm Xuân Ẩn, do Sean McMorris phỏng vấn, phần 2" },
    part: "2",
    interviewee: AN,
    interviewer: "Sean McMorris",
    date: "2005",
    dateUncertain: true,
    duration: "00:55:48",
    originalLanguage: "en",
    summary: {
      en: "The second filmed session covers what Americans took from the war, Vietnamese nationalism and the memory of the war. Near the end Ẩn talks about fate and shows his library.",
      // TODO: verify VI
      vi: "Buổi quay thứ hai nói về những bài học người Mỹ rút ra từ cuộc chiến, chủ nghĩa dân tộc Việt Nam và ký ức chiến tranh. Gần cuối, ông Ẩn nói về số phận và giới thiệu tủ sách của mình.",
    },
    audio: "https://rcweb.dartmouth.edu/DDHI/pham_xuan_an/pham_xuan_an/mcmorris_interviews/mcmorris_2of2.mp4",
    ohmsXml: "/ohms/interview36982.xml",
  },
  {
    slug: "berman-pham-xuan-an-1a",
    title: { en: "Phạm Xuân Ẩn, interviewed by Larry Berman, part 1a", vi: "Phạm Xuân Ẩn, do Larry Berman phỏng vấn, phần 1a" },
    part: "1a",
    interviewee: AN,
    interviewer: "Larry Berman",
    date: "2005-08-09",
    duration: "01:37:01",
    originalLanguage: "en",
    summary: {
      en: "Ẩn in conversation with Larry Berman. No index has been published for it yet.",
      // TODO: verify VI
      vi: "Ông Ẩn trò chuyện với Larry Berman. Chỉ mục chưa được công bố.",
    },
    audio: "https://rcweb.dartmouth.edu/DDHI/pham_xuan_an/1237au4106a.wav",
    ohmsXml: "/ohms/interview41608.xml",
    mediaMissing: true, // 404 since December 2026; see docs/OHMS_STATUS.md
  },
  {
    slug: "berman-pham-xuan-an-1b",
    title: { en: "Phạm Xuân Ẩn, interviewed by Larry Berman, part 1b", vi: "Phạm Xuân Ẩn, do Larry Berman phỏng vấn, phần 1b" },
    part: "1b",
    interviewee: AN,
    interviewer: "Larry Berman",
    date: "2005-08-09",
    duration: "04:51:30",
    originalLanguage: "en",
    summary: {
      en: "Ẩn in conversation with Larry Berman. No index has been published for it yet.",
      // TODO: verify VI
      vi: "Ông Ẩn trò chuyện với Larry Berman. Chỉ mục chưa được công bố.",
    },
    audio: "https://rcweb.dartmouth.edu/DDHI/pham_xuan_an/1237au4106b.wav",
    ohmsXml: "/ohms/interview41609.xml",
    mediaMissing: true, // 404 since December 2026; see docs/OHMS_STATUS.md
  },
  {
    slug: "morrow-michael-1",
    title: { en: "Michael Morrow, interviewed by Joanna Jou, part 1", vi: "Michael Morrow, do Joanna Jou phỏng vấn, phần 1" },
    part: "1",
    interviewee: "Michael Morrow",
    interviewer: "Joanna Jou",
    date: "2025-10-28",
    duration: "01:09:34",
    originalLanguage: "en",
    summary: {
      en: "Michael Morrow on his family, his years at Dartmouth, and how studying Chinese took him to Taiwan and then to Vietnam.",
      // TODO: verify VI
      vi: "Michael Morrow kể về gia đình, những năm học ở Dartmouth, và việc học tiếng Trung đã đưa ông đến Đài Loan rồi sang Việt Nam.",
    },
    audio: "https://rcweb.dartmouth.edu/DDHI/pham_xuan_an/morrow_michael/morrow_michael1of4.m4a",
    ohmsXml: "/ohms/interview41646.xml",
  },
  {
    slug: "morrow-michael-2",
    title: { en: "Michael Morrow, interviewed by Joanna Jou, part 2", vi: "Michael Morrow, do Joanna Jou phỏng vấn, phần 2" },
    part: "2",
    interviewee: "Michael Morrow",
    interviewer: "Joanna Jou",
    date: "2025-12-04",
    duration: "02:31:49",
    originalLanguage: "en",
    summary: {
      en: "Morrow's reporting years in Vietnam: Cholon, the Mekong Delta, the Tet Offensive at Huế, publishing on My Lai, and the start of Dispatch News Service.",
      // TODO: verify VI
      vi: "Những năm Morrow làm phóng viên ở Việt Nam: Chợ Lớn, đồng bằng sông Cửu Long, Tết Mậu Thân ở Huế, việc đăng tin về Mỹ Lai, và sự ra đời của hãng Dispatch News Service.",
    },
    audio: "https://rcweb.dartmouth.edu/DDHI/pham_xuan_an/morrow_michael/morrow_michael2of4.m4a",
    ohmsXml: "/ohms/interview42105.xml",
  },
  {
    slug: "morrow-michael-3",
    title: { en: "Michael Morrow, interviewed by Joanna Jou, part 3", vi: "Michael Morrow, do Joanna Jou phỏng vấn, phần 3" },
    part: "3",
    interviewee: "Michael Morrow",
    interviewer: "Joanna Jou",
    date: "2025-12-20",
    duration: "01:52:58",
    originalLanguage: "en",
    summary: {
      en: "Morrow's capture on Highway 1 in Cambodia, his time as a prisoner, and the back channels, Phạm Xuân Ẩn among them, that he connects to his release.",
      // TODO: verify VI
      vi: "Morrow kể về việc bị bắt trên Quốc lộ 1 ở Campuchia, thời gian bị giam, và những kênh liên lạc ngầm, trong đó có Phạm Xuân Ẩn, mà ông cho là liên quan đến việc mình được thả.",
    },
    audio: "https://rcweb.dartmouth.edu/DDHI/pham_xuan_an/morrow_michael/morrow_michael3of4.m4a",
    ohmsXml: "/ohms/interview42197.xml",
  },
  {
    slug: "morrow-michael-4",
    title: { en: "Michael Morrow, interviewed by Joanna Jou, part 4", vi: "Michael Morrow, do Joanna Jou phỏng vấn, phần 4" },
    part: "4",
    interviewee: "Michael Morrow",
    interviewer: "Joanna Jou",
    date: "2025-12-30",
    duration: "03:58:11",
    originalLanguage: "en",
    summary: {
      en: "Morrow's life after Vietnam: Laos, Singapore and Hong Kong, unofficial missions to Hanoi, publishing in China, and a cheese business in Mongolia.",
      // TODO: verify VI
      vi: "Cuộc đời Morrow sau Việt Nam: Lào, Singapore và Hồng Kông, những chuyến công cán không chính thức ra Hà Nội, ngành xuất bản ở Trung Quốc, và một cơ sở làm phô mai ở Mông Cổ.",
    },
    audio: "https://rcweb.dartmouth.edu/DDHI/pham_xuan_an/morrow_michael/morrow_michael4of4.mp3",
    ohmsXml: "/ohms/interview42211.xml",
  },
  {
    slug: "swanson-germaine",
    title: { en: "Germaine Swanson, interviewed by Jack Zipper", vi: "Germaine Swanson, do Jack Zipper phỏng vấn" },
    interviewee: "Germaine Swanson",
    interviewer: "Jack Zipper",
    date: "2026-01-18",
    duration: "01:52:46",
    originalLanguage: "en",
    summary: {
      en: "Germaine Swanson on growing up under the Japanese occupation, her move to Reuters and her years working beside Ẩn. She also talks about the suspicions about him, his spycraft, and his life after the war.",
      // TODO: verify VI
      vi: "Germaine Swanson kể về tuổi thơ dưới thời Nhật chiếm đóng, việc chuyển sang Reuters và những năm làm việc bên cạnh ông Ẩn. Bà cũng nói về những nghi ngờ quanh ông, nghề tình báo của ông, và cuộc sống của ông sau chiến tranh.",
    },
    audio: "https://rcweb.dartmouth.edu/DDHI/pham_xuan_an/swanson_germaine/swanson_germaine.mp3",
    ohmsXml: "/ohms/interview42374.xml",
  },
  {
    slug: "cloud-stanley",
    title: { en: "Stanley Cloud, interviewed by Jack Zipper", vi: "Stanley Cloud, do Jack Zipper phỏng vấn" },
    interviewee: "Stanley Cloud",
    interviewer: "Jack Zipper",
    date: "2026-04-04",
    duration: "01:34:56",
    originalLanguage: "en",
    summary: {
      en: "Stanley Cloud on his career at Time, meeting Ẩn and working with him in Saigon, and how he took the news that Ẩn had been a spy. He also talks about his later visits to Vietnam.",
      // TODO: verify VI
      vi: "Stanley Cloud kể về sự nghiệp ở Time, lần gặp và những năm làm việc cùng ông Ẩn ở Sài Gòn, và cảm nhận khi biết ông Ẩn là điệp viên. Ông cũng kể về những chuyến trở lại Việt Nam.",
    },
    audio: "https://rcweb.dartmouth.edu/DDHI/pham_xuan_an/cloud_stanley/cloud_stanley_edited.mp3",
    ohmsXml: "/ohms/interview42707.xml",
  },
];

/* One entry per voice in the archive, in catalogue order. Ẩn's own recordings
   are split by who interviewed him: three separate projects, years apart in
   method if not in date, and everyone else is grouped under their own name.
   `name` is therefore the person who is not Ẩn in either case. */
export type Voice = {
  name: string;
  /** True when the recordings are of Ẩn himself. */
  withAn: boolean;
  recordings: Interview[];
};

export const voices: Voice[] = interviews.reduce<Voice[]>((acc, iv) => {
  const withAn = iv.interviewee === AN;
  const name = withAn ? iv.interviewer : iv.interviewee;
  const found = acc.find((v) => v.name === name);
  if (found) found.recordings.push(iv);
  else acc.push({ name, withAn, recordings: [iv] });
  return acc;
}, []);

/* What each voice is to Ẩn, and where to start listening. Keyed by
   `Voice.name`. The homepage reads `subject` and `start`.

   `relation` is not rendered at the moment. It is kept on purpose: it is the
   project's sourced record of who each person was to Ẩn; drop it only once the
   project decides that record is not wanted on the site.

   `relation` is drawn from the OHMS index of the voice's own recordings where
   they say it (Morrow, Swanson, Cloud), and from the interviewer's published
   work otherwise. Every line is a fact about a real person and should be read
   by the project before launch. TODO: verify each relation against the
   project's own records.

   `subject` is one broad line on what the recordings cover as a whole, read
   from the full OHMS index (Berman's publish none, so his line says only what
   is known of them). It leads each voice on the homepage, ahead of the
   speaker. TODO: have the project check each line.

   `start` points at the first indexed passage in which Ẩn comes up, so a tile
   opens on him rather than on the narrator's childhood. A voice without one
   starts at the beginning of its first recording: Ẩn's own interviews are
   about him from the first minute, and Berman's publish no index. */
/* `short` is the few words that stand for a voice on the homepage, where the
   full `subject` line ran too long. TODO: verify VI. */
export const voiceNotes: Record<
  string,
  { relation: Bilingual; subject: Bilingual; short: Bilingual; start?: { slug: string; time: number } }
> = {
  "Larry Berman": {
    short: { en: "Conversations for his biography of Ẩn", vi: "Trò chuyện cho cuốn tiểu sử về ông Ẩn" },
    subject: {
      en: "Long conversations with Ẩn, recorded while Berman was writing his biography of him.",
      // TODO: verify VI
      vi: "Những cuộc trò chuyện dài với ông Ẩn, được ghi khi Berman đang viết cuốn tiểu sử về ông.",
    },
    relation: {
      en: "Historian, author of the biography Perfect Spy. Interviewed Ẩn.",
      // TODO: verify VI
      vi: "Nhà sử học, tác giả cuốn tiểu sử Perfect Spy. Đã phỏng vấn ông Ẩn.",
    },
  },
  "Stanley Cloud": {
    short: { en: "His Time bureau chief in Saigon", vi: "Trưởng văn phòng Time của ông ở Sài Gòn" },
    subject: {
      en: "A Time bureau chief remembers working with Ẩn in Saigon, and hearing after the war that he had been a spy.",
      // TODO: verify VI
      vi: "Một trưởng văn phòng của Time nhớ lại thời làm việc cùng ông Ẩn ở Sài Gòn, và lúc biết tin sau chiến tranh rằng ông là một điệp viên.",
    },
    relation: {
      en: "Time correspondent and bureau chief who worked alongside Ẩn in Saigon.",
      // TODO: verify VI
      vi: "Phóng viên và trưởng văn phòng của Time, từng làm việc cùng ông Ẩn tại Sài Gòn.",
    },
    start: { slug: "cloud-stanley", time: 1576 },
  },
  "Sean McMorris": {
    short: { en: "Filmed, on the war and the years after", vi: "Phim ghi hình, về cuộc chiến và những năm sau đó" },
    subject: {
      en: "Ẩn reflects on the war, American foreign policy, and Vietnam since 1975.",
      // TODO: verify VI
      vi: "Ông Ẩn suy ngẫm về cuộc chiến, chính sách đối ngoại của Mỹ, và Việt Nam từ sau năm 1975.",
    },
    relation: {
      en: "Filmed a series of interviews with Ẩn.",
      // TODO: verify VI
      vi: "Đã quay phim một loạt cuộc phỏng vấn với ông Ẩn.",
    },
  },
  "Edward G. Miller": {
    short: { en: "On the Ngô family and the 1950s", vi: "Về gia đình họ Ngô và thập niên 1950" },
    subject: {
      en: "Ẩn on the Ngô family and South Vietnamese politics in the 1950s and early 1960s.",
      // TODO: verify VI
      vi: "Ông Ẩn nói về gia đình họ Ngô và chính trường miền Nam Việt Nam trong thập niên 1950 và đầu thập niên 1960.",
    },
    relation: {
      en: "Historian of South Vietnam. Interviewed Ẩn.",
      // TODO: verify VI
      vi: "Nhà sử học về miền Nam Việt Nam. Đã phỏng vấn ông Ẩn.",
    },
  },
  "Michael Morrow": {
    short: { en: "Captive in Cambodia, and Ẩn's part in his release", vi: "Bị giam ở Campuchia, và vai trò của ông Ẩn trong việc ông được thả" },
    subject: {
      en: "A reporter's life across Asia, including his capture in Cambodia and the part he believes Ẩn played in his release.",
      // TODO: verify VI
      vi: "Cuộc đời một phóng viên khắp châu Á, trong đó có lần ông bị bắt ở Campuchia và vai trò mà ông tin rằng ông Ẩn đã có trong việc ông được thả.",
    },
    relation: {
      en: "Journalist held captive in Cambodia, who links his release to Ẩn.",
      // TODO: verify VI
      vi: "Nhà báo từng bị giam giữ ở Campuchia, người cho rằng việc mình được thả có liên quan đến ông Ẩn.",
    },
    start: { slug: "morrow-michael-3", time: 4009 },
  },
  "Germaine Swanson": {
    short: { en: "A Reuters colleague and friend", vi: "Đồng nghiệp ở Reuters và là bạn" },
    subject: {
      en: "A Reuters colleague and friend on working beside Ẩn, and on the years after the war.",
      // TODO: verify VI
      vi: "Một đồng nghiệp ở Reuters, cũng là bạn của ông Ẩn, kể về thời làm việc bên cạnh ông và về những năm sau chiến tranh.",
    },
    relation: {
      en: "Colleague of Ẩn's at Reuters, and a friend after the war.",
      // TODO: verify VI
      vi: "Đồng nghiệp của ông Ẩn tại Reuters, và là bạn của ông sau chiến tranh.",
    },
    start: { slug: "swanson-germaine", time: 1459 },
  },
};

/* ------------------------------------------------------------------------- *
 * Dates and lengths as a person reads them
 * ------------------------------------------------------------------------- */

const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** The day an interview was recorded, in either language. Read straight off
 *  the ISO string rather than through `new Date()`, which parses a bare
 *  yyyy-mm-dd as UTC midnight and then prints the previous day to anyone west
 *  of Greenwich. A bare year prints as the year. */
export const recordedOn = (iv: Pick<Interview, "date" | "dateUncertain">): Bilingual => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iv.date);
  if (!m) {
    return iv.dateUncertain
      ? // TODO: verify VI
        { en: `${iv.date} (date uncertain)`, vi: `${iv.date} (chưa rõ ngày)` }
      : { en: iv.date, vi: iv.date };
  }
  const [, y, mo, d] = m;
  const day = Number(d);
  const month = Number(mo);
  return {
    en: `${day} ${MONTHS_EN[month - 1]} ${y}`,
    vi: `${day} tháng ${month} năm ${y}`,
  };
};

/** "01:28:47" to seconds; 0 when the value isn't a timecode. */
export const durationSeconds = (hhmmss: string) => {
  const parts = hhmmss.split(":").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 0;
  return parts[0] * 3600 + parts[1] * 60 + parts[2];
};

/** A length in words, truncated to the minute: "1 hr 28 min". */
export const lengthInWords = (seconds: number): Bilingual => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return {
    en: h === 0 ? `${m} min` : `${h} hr ${m} min`,
    vi: h === 0 ? `${m} phút` : `${h} giờ ${m} phút`,
  };
};

/** The citation the site recommends, filled in for one recording. The form
 *  is the one in `project.ts` (`cite`). */
export const citationFor = (iv: Interview, lang: Lang): string => {
  const date = recordedOn(iv)[lang];
  return lang === "vi"
    ? `${iv.interviewee}, phỏng vấn bởi ${iv.interviewer}, ${date}, Dự án Phạm Xuân Ẩn.`
    : `${iv.interviewee}, interviewed by ${iv.interviewer}, ${date}, The Pham Xuan An Project.`;
};
