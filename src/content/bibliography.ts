import type { Bilingual } from "@/contexts/LanguageContext";
import { zoteroSources, type ZoteroSource } from "./sources.generated";

/* Placeholder copy for the bibliography page. Entries are not written yet; when
   they are, they belong in this file. TODO: verify VI. */
export const bibliographyTitle: Bilingual = { en: "Bibliography", vi: "Thư mục" };

export const bibliographyDek: Bilingual = {
  en: "Sources about and relating to Phạm Xuân Ẩn.",
  vi: "Các nguồn thông tin và liên quan đến Phạm Xuân Ẩn.",
};

export const bibliographyNote: Bilingual = {
  en: "The Dartmouth Digital History Initiative and Fulbright teams are compiling the bibliography in English and Vietnamese, so that the recordings in this archive can be read against what has been written. Each entry carries the project's own summary and context where they have been written; where they have not, the entry says so, or shows the catalogue's abstract and labels it as such.",
  // TODO: verify VI
  vi: "Nhóm Sáng kiến Lịch sử Số Dartmouth và nhóm Fulbright đang biên soạn thư mục bằng tiếng Anh và tiếng Việt, để người đọc có thể đối chiếu các bản ghi trong kho lưu trữ này với những gì đã được viết. Mỗi mục có phần tóm tắt và bối cảnh do dự án viết, nếu đã có; nếu chưa có, mục đó sẽ ghi rõ, hoặc hiển thị phần tóm lược trong danh mục và ghi chú như vậy.",
}

/* One record per source. The two books written up first are kept by hand
   below, with their Vietnamese; every other record is generated from the
   project's Zotero library (sources.generated.ts, `npm run bib:import`).
   `summary` and `context` are the project's own reading of a work, written by
   its researchers, and the entry page says so. Paragraphs are separated by a
   blank line; *asterisks* mark titles to be set in italics. The citation is
   Chicago style and stays in one form in both languages.
   TODO: verify VI for every summary and context. */
export type Source = {
  slug: string;
  /** The Zotero record this entry corresponds to. */
  zotero?: string;
  author: string;
  title: string;
  subtitle?: string;
  /** English translation of a Vietnamese title, from the record. */
  translation?: string;
  /** Four-digit year, or "" when the record has none. */
  year: string;
  /** The date as recorded, when more precise than the year. */
  date?: string;
  /** The journal, newspaper or website it appeared in. */
  container?: string;
  place?: string;
  publisher?: string;
  pages?: string;
  /** Where to find the work: a publisher, library, archive or article page. */
  url?: string;
  lang: "en" | "vi";
  kind: Bilingual;
  /** A few words that stand for the work on the homepage. */
  short: Bilingual;
  citation: string;
  /** The record had no citation, so this one was built from its fields. */
  citationBuilt?: boolean;
  summary: Bilingual;
  /** "project": the researchers' summary; "abstract": the catalogue's
   *  abstract, shown until one is written; "none": nothing yet. */
  summaryFrom: "project" | "abstract" | "none";
  context: Bilingual;
  /** Summary and context exist in English only so far. */
  viPending: boolean;
  /** People, institutions and places the notes name, for search only. */
  keywords?: string;
};

const curated: Source[] = [
  {
    slug: "berman-perfect-spy",
    zotero: "urn:isbn:978-0-06-088838-1",
    summaryFrom: "project",
    viPending: false,
    author: "Larry Berman",
    title: "Perfect Spy",
    subtitle: "The Incredible Double Life of Pham Xuan An, Time Magazine Reporter and Vietnamese Communist Agent",
    year: "2007",
    place: "New York",
    publisher: "Smithsonian Books/Collins",
    lang: "en",
    kind: { en: "Biography", vi: "Tiểu sử" },
    // TODO: verify VI
    short: { en: "A biography from conversations begun in 2001", vi: "Cuốn tiểu sử từ những cuộc trò chuyện bắt đầu năm 2001" },
    citation:
      "Berman, Larry. *Perfect Spy: The Incredible Double Life of Pham Xuan An, Time Magazine Reporter and Vietnamese Communist Agent*. New York: Smithsonian Books/Collins, 2007.",
    summary: {
      en: "*Perfect Spy* is Larry Berman’s biography of Phạm Xuân Ẩn, based on interviews with Ẩn in Ho Chi Minh City beginning in 2001, which grew into a warm, collaborative friendship. Berman pairs these conversations with research in U.S. government archives and personal papers, plus interviews with Vietnamese and Americans who knew Ẩn, including his former press colleagues. He traces Ẩn’s path from the Viet Minh, through journalism school in California, to Reuters and Time in Saigon, all while secretly reporting to Communist intelligence. Berman credits Ẩn with key roles at Ap Bac (1963) and in choosing Saigon targets for the 1968 Tet Offensive, and acknowledges this cost American and South Vietnamese lives. Ẩn died in 2006 as the two countries were growing closer, and Berman casts his affection for America as a symbol of U.S.–Vietnam reconciliation.",
      vi: "*Perfect Spy* là cuốn tiểu sử Phạm Xuân Ẩn của Larry Berman, dựa trên các cuộc phỏng vấn với ông Ẩn tại Thành phố Hồ Chí Minh bắt đầu từ năm 2001, về sau trở thành một tình bạn thân thiết và gắn bó cộng tác. Berman kết hợp những cuộc trò chuyện này với nghiên cứu trong các kho lưu trữ của chính phủ Mỹ và tư liệu cá nhân, cùng các cuộc phỏng vấn với những người Việt và người Mỹ từng quen biết ông Ẩn, trong đó có các đồng nghiệp báo chí cũ của ông. Tác giả lần theo con đường của ông Ẩn từ Việt Minh, qua trường báo chí ở California, đến Reuters và Time tại Sài Gòn, trong khi bí mật báo cáo cho tình báo cộng sản. Berman cho rằng ông Ẩn giữ vai trò then chốt trong trận Ấp Bắc (1963) và trong việc chọn các mục tiêu ở Sài Gòn cho cuộc Tổng tiến công Tết Mậu Thân 1968, và thừa nhận điều đó đã khiến nhiều người Mỹ và người miền Nam Việt Nam thiệt mạng. Ông Ẩn qua đời năm 2006, khi hai nước đang xích lại gần nhau, và Berman xem tình cảm của ông dành cho nước Mỹ như một biểu tượng của sự hòa giải Mỹ–Việt.",
    },
    context: {
      en: "Larry Berman is a political scientist and Vietnam War historian at the University of California Davis. Before *Perfect Spy*, he wrote three books on U.S. decision-making in Vietnam, including *No Peace, No Honor* (2001). He met Ẩn in 2001, and Ẩn came to regard him as his official American biographer. The book came out in 2007, months after Ẩn’s death, as U.S.–Vietnam ties were warming. Vietnam joined the World Trade Organization that year, and its president made the first White House visit since the war. The book was later translated into Vietnamese and became a bestseller there.",
      vi: "Larry Berman là nhà khoa học chính trị và sử gia về Chiến tranh Việt Nam tại Đại học California, Davis. Trước *Perfect Spy*, ông đã viết ba cuốn sách về quá trình ra quyết định của Mỹ tại Việt Nam, trong đó có *No Peace, No Honor* (2001). Ông gặp ông Ẩn năm 2001, và ông Ẩn dần xem ông là người viết tiểu sử chính thức người Mỹ của mình. Cuốn sách ra mắt năm 2007, vài tháng sau khi ông Ẩn qua đời, giữa lúc quan hệ Mỹ–Việt đang ấm lên. Cũng trong năm đó, Việt Nam gia nhập Tổ chức Thương mại Thế giới, và Chủ tịch nước Việt Nam có chuyến thăm Nhà Trắng đầu tiên kể từ sau chiến tranh. Cuốn sách sau đó được dịch sang tiếng Việt và trở thành sách bán chạy tại Việt Nam.",
    },
  },
  {
    slug: "bass-spy-who-loved-us",
    zotero: "#item_285",
    summaryFrom: "project",
    viPending: false,
    author: "Thomas A. Bass",
    title: "The Spy Who Loved Us",
    subtitle: "The Vietnam War and Pham Xuan An’s Dangerous Game",
    year: "2009",
    place: "New York",
    publisher: "PublicAffairs",
    lang: "en",
    kind: { en: "Book", vi: "Sách" },
    // TODO: verify VI
    short: { en: "His loyalties, divided between two sides", vi: "Lòng trung thành của ông, chia đôi giữa hai phía" },
    citation:
      "Bass, Thomas A. *The Spy Who Loved Us: The Vietnam War and Pham Xuan An’s Dangerous Game*. New York: PublicAffairs, 2009.",
    summary: {
      en: "The book follows Phạm Xuân Ẩn from his childhood home in southern Vietnam and early work with the Viet Minh to his studies in California and his years as a Saigon correspondent for Reuters and *Time*, all while secretly passing information to Hanoi. Bass connects Ẩn to key moments in the war, such as the Battle of Ap Bac and the Tet Offensive, and describes how he helped South Vietnamese intelligence chief Tran Kim Tuyen escape in 1975. Later chapters are dedicated to postwar years, when the communist government kept Ẩn at a distance and monitored him. Bass’s central claim is that Ẩn’s loyalties were divided. He worked for the revolution but was also devoted to American journalism and his American colleagues, and at times he shielded the people he was supposed to be spying on. Ẩn is portrayed as someone who truly loved multiple sides, torn between allegiances to both.",
      vi: "Cuốn sách theo chân Phạm Xuân Ẩn từ ngôi nhà thời thơ ấu ở miền Nam Việt Nam và những công việc đầu tiên cho Việt Minh, đến thời gian học ở California và những năm làm phóng viên tại Sài Gòn cho Reuters và *Time*, trong khi bí mật chuyển thông tin về Hà Nội. Bass gắn ông Ẩn với những thời điểm then chốt của cuộc chiến, như trận Ấp Bắc và cuộc Tổng tiến công Tết Mậu Thân, và kể lại việc ông giúp người đứng đầu ngành tình báo miền Nam là Trần Kim Tuyến thoát đi năm 1975. Các chương sau dành cho những năm hậu chiến, khi chính quyền cộng sản giữ khoảng cách với ông Ẩn và theo dõi ông. Luận điểm trung tâm của Bass là lòng trung thành của ông Ẩn bị chia đôi. Ông làm việc cho cách mạng nhưng cũng gắn bó với nghề báo Mỹ và các đồng nghiệp người Mỹ, và có lúc che chở chính những người mà lẽ ra ông phải do thám. Ông Ẩn được khắc họa như một người thực lòng yêu mến nhiều phía, giằng xé giữa lòng trung thành với cả hai bên.",
    },
    context: {
      en: "Bass is an American writer who teaches at SUNY Albany and is a scholar of history and journalism. He has a personal relationship with Ẩn and interviewed him repeatedly until Ẩn died in 2006. As a result, much of the book draws on Ẩn’s own version of events. It expands on an article Bass published in *The New Yorker* in 2005 under the same title. Bass treats Ẩn with sympathy and presents him not as a straightforward double agent but as a man with complex allegiances.",
      vi: "Bass là một nhà văn người Mỹ, giảng dạy tại SUNY Albany và nghiên cứu về lịch sử và báo chí. Ông có quan hệ riêng với ông Ẩn và đã nhiều lần phỏng vấn ông cho đến khi ông Ẩn qua đời năm 2006. Vì vậy, phần lớn cuốn sách dựa trên cách chính ông Ẩn kể lại các sự kiện. Cuốn sách mở rộng từ bài viết cùng tên mà Bass đăng trên *The New Yorker* năm 2005. Bass viết về ông Ẩn với sự cảm thông, và trình bày ông không đơn thuần là một điệp viên hai mang mà là một con người với những lòng trung thành phức tạp.",
    },
  },
];

/** A generated record, in the shape the pages read. Summary and context are
 *  English-only until translated, and flagged so. */
const fromZotero = (z: ZoteroSource): Source => ({
  slug: z.slug,
  zotero: z.zotero,
  author: z.author,
  title: z.title,
  translation: z.translation,
  year: z.year,
  date: z.date,
  container: z.container,
  place: z.place,
  publisher: z.publisher,
  pages: z.pages,
  url: z.url,
  lang: z.lang,
  kind: z.kind,
  short: {
    en: z.container ? `${z.kind.en}, ${z.container}` : z.kind.en,
    vi: z.container ? `${z.kind.vi}, ${z.container}` : z.kind.vi,
  },
  citation: z.citation,
  citationBuilt: z.citationBuilt,
  summary: { en: z.summary, vi: z.summary },
  summaryFrom: z.summaryFrom,
  context: { en: z.context, vi: z.context },
  viPending: true,
  keywords: z.keywords,
});

const curatedKeys = new Set(curated.map((c) => c.zotero));

/** Every source: the hand-kept entries, then the rest of the Zotero library. */
export const sources: Source[] = [...curated, ...zoteroSources.filter((z) => !curatedKeys.has(z.zotero)).map(fromZotero)];

/* ------------------------------------------------------------------------- *
 * The written record against his life
 * ------------------------------------------------------------------------- */

/** Birth and death years, as in `bio.ts` lifeDates. */
export const LIFE = { born: 1927, died: 2006 };

export const chartHeading: Bilingual = {
  en: "When each source was published, against his life",
  // TODO: verify VI
  vi: "Thời điểm mỗi nguồn được xuất bản, so với cuộc đời ông",
};

export const chartNote: Bilingual = {
  en: "The rule at the top is his life, 1927 to 2006, with the years of the double record marked. Each square below is one source, stacked over the year it appeared. Choose a decade to list only its sources.",
  // TODO: verify VI
  vi: "Đường kẻ phía trên là cuộc đời ông, từ 1927 đến 2006, có đánh dấu những năm của hai mặt cuộc đời. Mỗi ô vuông bên dưới là một nguồn, xếp chồng trên năm nó ra đời. Chọn một thập niên để chỉ liệt kê các nguồn của thập niên đó.",
};

/** Where a publication year sits relative to his death. Arithmetic only. */
export const afterDeath = (year: number): Bilingual => {
  const n = year - LIFE.died;
  if (n < 0)
    return {
      en: `Published in his lifetime, ${-n} ${n === -1 ? "year" : "years"} before his death`,
      // TODO: verify VI
      vi: `Xuất bản khi ông còn sống, ${-n} năm trước khi ông mất`,
    };
  if (n === 0) return { en: "Published the year he died", vi: "Xuất bản năm ông mất" };
  return {
    en: `Published ${n} ${n === 1 ? "year" : "years"} after his death`,
    // TODO: verify VI
    vi: `Xuất bản ${n} năm sau khi ông mất`,
  };
};
