import type { Bilingual } from "@/contexts/LanguageContext";

export const siteName: Bilingual = {
  en: "The Pham Xuan An Project",
  vi: "Dự án Phạm Xuân Ẩn",
};

export const nav: { to: string; label: Bilingual }[] = [
  { to: "/about-pxa", label: { en: "Phạm Xuân Ẩn", vi: "Phạm Xuân Ẩn" } },
  { to: "/interviews", label: { en: "Interviews", vi: "Phỏng vấn" } },
  { to: "/bibliography", label: { en: "Bibliography", vi: "Thư mục" } },
  { to: "/exhibits", label: { en: "Exhibits", vi: "Triển lãm" } },
  { to: "/about-project", label: { en: "About the project", vi: "Về dự án" } },
  { to: "/contact", label: { en: "Contact", vi: "Liên hệ" } },
];

/** Footer-only links: the site's policies. */
export const legalNav: { to: string; label: Bilingual }[] = [
  { to: "/privacy", label: { en: "Privacy", vi: "Quyền riêng tư" } },
  { to: "/terms", label: { en: "Terms of use", vi: "Điều khoản sử dụng" } },
];

export const ui = {
  readMore: { en: "Read more", vi: "Đọc thêm" },
  listen: { en: "Listen", vi: "Nghe" },
  download: { en: "Download the recording", vi: "Tải bản ghi về" },
  duration: { en: "Duration", vi: "Thời lượng" },
  date: { en: "Date recorded", vi: "Ngày ghi" },
  interviewer: { en: "Interviewer", vi: "Người phỏng vấn" },
  interviewee: { en: "Interviewee", vi: "Người được phỏng vấn" },
  language: { en: "Language", vi: "Ngôn ngữ" },
  search: { en: "A name, a place, a word someone said", vi: "Một cái tên, một địa danh, một lời đã nói" },
  // TODO: verify VI
  searchScope: {
    en: "Searches what is said in every indexed passage: its partial transcript, synopsis and keywords, as well as names and titles. Full transcripts are not published yet.",
    vi: "Tìm trong những gì được nói ở mỗi đoạn đã lập chỉ mục: bản ghi lời một phần, tóm tắt và từ khóa, cùng với tên và tiêu đề. Bản ghi lời đầy đủ chưa được công bố.",
  },
  // TODO: verify VI
  searchLoading: { en: "Loading the passage text", vi: "Đang tải nội dung các đoạn" },
  // TODO: verify VI
  searchFailed: {
    en: "The passage text could not be loaded, so this search covers names and titles only. Reload the page to try again.",
    vi: "Không tải được nội dung các đoạn, nên tìm kiếm này chỉ gồm tên và tiêu đề. Hãy tải lại trang để thử lại.",
  },
  searchLabel: { en: "Search the interviews", vi: "Tìm trong các cuộc phỏng vấn" },
  noResults: {
    en: "No recording matches that search. Try a surname, or a topic such as Reuters or Time.",
    // TODO: verify VI
    vi: "Không có bản ghi nào khớp với từ khóa này. Hãy thử một họ, hoặc một chủ đề như Reuters hay Time.",
  },
  loading: { en: "Loading the page", vi: "Đang tải trang" },
  backTo: { en: "Back to", vi: "Quay lại" },
  send: { en: "Open in your email app", vi: "Mở trong ứng dụng thư" },
  name: { en: "Name", vi: "Họ tên" },
  email: { en: "Email", vi: "Email" },
  subject: { en: "Subject", vi: "Chủ đề" },
  message: { en: "Message", vi: "Tin nhắn" },
  sent: {
    en: "Your email app should now be open with the message ready to send. Nothing has been sent yet.",
    // TODO: verify VI
    vi: "Ứng dụng thư của bạn sẽ mở với tin nhắn đã soạn sẵn. Tin nhắn chưa được gửi đi.",
  },
  footerRights: {
    en: "An oral history and digital humanities project.",
    vi: "Một dự án lịch sử truyền miệng và nhân văn số.",
  },
  footerCopyright: {
    en: "The Pham Xuan An Project",
    vi: "Dự án Phạm Xuân Ẩn",
  },
};

export const contactIntro: Bilingual = {
  en: "We welcome inquiries from researchers, journalists, family members, and anyone with material to contribute. The form opens your own email app with the message filled in; this site does not send or store it.",
  // TODO: verify VI
  vi: "Chúng tôi hoan nghênh thư từ các nhà nghiên cứu, nhà báo, gia đình và bất kỳ ai có tư liệu muốn đóng góp. Biểu mẫu sẽ mở ứng dụng thư của chính bạn với nội dung đã điền sẵn; trang web này không gửi hay lưu tin nhắn.",
};

/* Contact form errors, keyed by what each check in
   Contact.tsx returns. Each says what is wrong and what to do. TODO: verify VI */
export const contactErrors = {
  nameMissing: { en: "Enter your name.", vi: "Vui lòng nhập họ tên." },
  nameLong: { en: "Keep your name under 100 characters.", vi: "Họ tên cần ngắn hơn 100 ký tự." },
  emailMissing: { en: "Enter your email address so we can reply.", vi: "Vui lòng nhập email để chúng tôi có thể trả lời." },
  emailInvalid: {
    en: "That email address looks incomplete. Check it has an @ and a domain, like name@example.org.",
    vi: "Địa chỉ email này có vẻ chưa đầy đủ. Hãy kiểm tra có ký tự @ và tên miền, ví dụ name@example.org.",
  },
  emailLong: { en: "Keep the email address under 255 characters.", vi: "Địa chỉ email cần ngắn hơn 255 ký tự." },
  subjectMissing: { en: "Add a subject, a few words is enough.", vi: "Vui lòng thêm chủ đề, vài chữ là đủ." },
  subjectLong: { en: "Keep the subject under 150 characters.", vi: "Chủ đề cần ngắn hơn 150 ký tự." },
  messageMissing: { en: "Write your message before sending.", vi: "Vui lòng viết tin nhắn trước khi gửi." },
  messageLong: {
    en: "Keep the message under 2,000 characters, or send the rest in a second email.",
    vi: "Tin nhắn cần ngắn hơn 2.000 ký tự, hoặc gửi phần còn lại trong một email khác.",
  },
} satisfies Record<string, Bilingual>;

/** Under a recording that a search matched: how many of its passages do. */
export const matchingPassages = (n: number): Bilingual => ({
  en: n === 1 ? "1 passage mentions this" : `${n} passages mention this`,
  // TODO: verify VI
  vi: `${n} đoạn có nhắc đến nội dung này`,
});

/** Which part of a passage a search snippet was taken from. TODO: verify VI */
export const snippetSource = {
  p: { en: "Transcript", vi: "Bản ghi lời" },
  s: { en: "Synopsis", vi: "Tóm tắt" },
  k: { en: "Keywords", vi: "Từ khóa" },
  h: { en: "Title", vi: "Tiêu đề" },
} satisfies Record<"p" | "s" | "k" | "h", Bilingual>;

