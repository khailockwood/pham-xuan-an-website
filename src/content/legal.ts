import type { Bilingual } from "@/contexts/LanguageContext";

/* The Privacy and Terms pages. Both are DRAFTS: they describe what the code
   in this repository does, checked line by line, and say nothing the code
   does not show. They have not been read by the partner institutions, whose
   own policies may need to be cited or may take precedence.
   TODO: institutional review (Dartmouth, Fulbright University Vietnam, Texas Tech).
   TODO: verify VI for every string in this file.

   What was checked, for the privacy facts below (December 2026):
   - The site is static files. It has no server code, no accounts, no
     analytics or tracking script, and sets no cookies.
   - src/contexts/LanguageContext.tsx stores the chosen language under the
     localStorage key "pxa-lang".
   - index.html loads Newsreader, IBM Plex Sans and IBM Plex Mono from Google
     Fonts (fonts.googleapis.com, fonts.gstatic.com).
   - Recordings stream from Dartmouth's media server (rcweb.dartmouth.edu),
     the `media_url` of every OHMS export.
   - The baked OHMS viewer pages (public/ohms-viewer/) load Leaflet from
     unpkg.com, show images from upload.wikimedia.org in some index entries,
     and the viewer's own scripts (custom.js, video.js) read and write a few
     display settings in localStorage.
   - The contact form builds a mailto: link; the browser hands it to the
     reader's own email app. The site never receives it.
   - The host that serves the files may keep ordinary request logs; that is
     the host's practice, not something this code does. */

export type LegalSection = { heading: Bilingual; body: Bilingual[] };

export const draftNotice: Bilingual = {
  en: "Draft. This page describes how the site works today and is awaiting review by the partner institutions. It may change before the archive launches.",
  vi: "Bản nháp. Trang này mô tả cách trang web đang hoạt động và đang chờ các cơ quan đối tác xem xét. Nội dung có thể thay đổi trước khi kho lưu trữ chính thức ra mắt.",
};

export const privacyTitle: Bilingual = { en: "Privacy", vi: "Quyền riêng tư" };

export const privacyDek: Bilingual = {
  en: "This site collects no personal information. It has no accounts, no analytics and no cookies. It does rely on a few outside services to show its pages.",
  vi: "Trang web này không thu thập thông tin cá nhân. Không có tài khoản, không có công cụ phân tích và không dùng cookie. Một vài dịch vụ bên ngoài tham gia vào việc hiển thị trang, được liệt kê dưới đây.",
};

export const privacySections: LegalSection[] = [
  {
    heading: { en: "What the site stores on your device", vi: "Trang web lưu gì trên thiết bị của bạn" },
    body: [
      {
        en: "Your language choice (English or Vietnamese), saved in your browser's local storage so the site opens in that language next time. It never leaves your device.",
        vi: "Lựa chọn ngôn ngữ của bạn (tiếng Anh hoặc tiếng Việt), được lưu trong bộ nhớ cục bộ của trình duyệt để lần sau trang mở bằng ngôn ngữ đó. Thông tin này không rời khỏi thiết bị của bạn.",
      },
      {
        en: "The interview player keeps a few display settings the same way, such as which tab was open and caption preferences. These also stay on your device.",
        vi: "Trình phát phỏng vấn cũng lưu một vài thiết lập hiển thị theo cách tương tự, như thẻ nào đang mở và tùy chọn phụ đề. Những thiết lập này cũng chỉ nằm trên thiết bị của bạn.",
      },
      {
        en: "You can clear both at any time by clearing this site's data in your browser.",
        vi: "Bạn có thể xóa cả hai bất cứ lúc nào bằng cách xóa dữ liệu của trang này trong trình duyệt.",
      },
    ],
  },
  {
    heading: { en: "Outside services your browser contacts", vi: "Các dịch vụ bên ngoài mà trình duyệt của bạn kết nối" },
    body: [
      {
        en: "Google Fonts, for the typefaces. Your browser requests them from Google's servers, which see your IP address and browser details as with any web request.",
        vi: "Google Fonts, để tải phông chữ. Trình duyệt của bạn yêu cầu phông chữ từ máy chủ của Google, nơi nhận được địa chỉ IP và thông tin trình duyệt của bạn như với mọi yêu cầu web.",
      },
      {
        en: "Dartmouth College's media server, which streams the recordings when you play one.",
        vi: "Máy chủ đa phương tiện của Đại học Dartmouth, nơi phát các bản ghi khi bạn nghe.",
      },
      {
        en: "Inside the interview player: unpkg.com, which serves the map library the player uses, and Wikimedia Commons, which serves the images shown beside some index entries.",
        vi: "Bên trong trình phát phỏng vấn: unpkg.com, nơi cung cấp thư viện bản đồ mà trình phát sử dụng, và Wikimedia Commons, nơi cung cấp hình ảnh hiển thị bên cạnh một số mục chỉ mục.",
      },
      {
        en: "Each of these services handles requests under its own privacy policy. The host that serves this site's files may also keep ordinary request logs.",
        vi: "Mỗi dịch vụ xử lý yêu cầu theo chính sách quyền riêng tư của riêng mình. Đơn vị lưu trữ các tệp của trang này cũng có thể giữ nhật ký truy cập thông thường.",
      },
    ],
  },
  {
    heading: { en: "The contact form", vi: "Biểu mẫu liên hệ" },
    body: [
      {
        en: "The form does not send anything to this site. It opens your own email app with your message filled in, and you decide whether to send it. Once sent, your email is handled like any other email to the project.",
        vi: "Biểu mẫu không gửi gì đến trang web này. Nó mở ứng dụng thư của chính bạn với nội dung đã điền sẵn, và bạn quyết định có gửi hay không. Sau khi gửi, email của bạn được xử lý như mọi email khác gửi đến dự án.",
      },
    ],
  },
  {
    heading: { en: "Questions", vi: "Câu hỏi" },
    body: [
      {
        en: "Write to the project through the contact page.",
        vi: "Hãy viết cho dự án qua trang liên hệ.",
      },
    ],
  },
];

export const termsTitle: Bilingual = { en: "Terms of use", vi: "Điều khoản sử dụng" };

export const termsDek: Bilingual = {
  en: "The recordings are published for research, teaching and personal study. Please cite them, and ask before republishing them.",
  vi: "Các bản ghi được công bố phục vụ nghiên cứu, giảng dạy và tự học. Xin hãy trích dẫn nguồn, và hỏi ý kiến trước khi đăng tải lại.",
};

export const termsSections: LegalSection[] = [
  {
    heading: { en: "Using the recordings", vi: "Sử dụng các bản ghi" },
    body: [
      {
        en: "You may listen to, quote from and cite the recordings and their indexes for research, education and private study.",
        vi: "Bạn có thể nghe, trích dẫn và dẫn nguồn các bản ghi cùng chỉ mục của chúng cho mục đích nghiên cứu, giáo dục và tự học.",
      },
      {
        en: "To republish a recording, or a substantial part of one, in any medium, contact the project first.",
        vi: "Để đăng tải lại một bản ghi, hoặc một phần đáng kể của bản ghi, trên bất kỳ phương tiện nào, hãy liên hệ với dự án trước.",
      },
    ],
  },
  {
    heading: { en: "Citing", vi: "Trích dẫn" },
    body: [
      {
        en: "Cite an interview by the person speaking: [Interviewee], interviewed by [Interviewer], [Date], The Pham Xuan An Project. Each interview page gives the citation filled in.",
        vi: "Trích dẫn một cuộc phỏng vấn theo tên người kể: [Người được phỏng vấn], phỏng vấn bởi [Người phỏng vấn], [Ngày], Dự án Phạm Xuân Ẩn. Mỗi trang phỏng vấn có sẵn trích dẫn đã điền đầy đủ.",
      },
    ],
  },
  {
    heading: { en: "Who holds the rights", vi: "Ai nắm giữ quyền" },
    body: [
      {
        en: "Rights in each recording rest with the people interviewed and with the institutions that recorded and hold them. The OHMS records for these interviews list the Dartmouth Digital History Initiative as the repository; they do not yet carry a rights or usage statement, and this page will cite one when they do.",
        vi: "Quyền đối với mỗi bản ghi thuộc về những người được phỏng vấn và các cơ quan đã ghi âm và lưu giữ chúng. Hồ sơ OHMS của các cuộc phỏng vấn này ghi Sáng kiến Lịch sử Số Dartmouth là nơi lưu giữ; các hồ sơ chưa có tuyên bố về quyền hay điều kiện sử dụng, và trang này sẽ dẫn tuyên bố đó khi có.",
      },
      {
        en: "The views in each recording are the speaker's own. The project publishes them side by side and does not endorse any one account.",
        vi: "Quan điểm trong mỗi bản ghi là của chính người kể. Dự án công bố chúng cạnh nhau và không tán thành riêng một lời kể nào.",
      },
    ],
  },
  {
    heading: { en: "Accuracy", vi: "Độ chính xác" },
    body: [
      {
        en: "Indexes, summaries and translations are working aids prepared by the project and may contain errors. The recording is the source. If you find a mistake, please tell us through the contact page.",
        vi: "Chỉ mục, tóm tắt và bản dịch là công cụ hỗ trợ do dự án biên soạn và có thể có sai sót. Bản ghi mới là nguồn gốc. Nếu bạn phát hiện lỗi, xin báo cho chúng tôi qua trang liên hệ.",
      },
    ],
  },
];
