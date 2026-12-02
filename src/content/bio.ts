import type { Bilingual } from "@/contexts/LanguageContext";

export const bioIntro: Bilingual = {
  en: "During the Vietnam War, Phạm Xuân Ẩn (1927–2006) worked as a journalist for US and international news agencies in South Vietnam, including Reuters and Time magazine. After the war ended in 1975, Ẩn’s friends and colleagues were stunned to learn that he had been spying for North Vietnam throughout the conflict.",
  vi: "Trong Chiến tranh Việt Nam, Phạm Xuân Ẩn (1927–2006) làm việc với vai trò nhà báo cho các hãng tin Mỹ và quốc tế tại miền Nam Việt Nam, bao gồm Reuters và tạp chí TIME. Sau khi chiến tranh kết thúc vào năm 1975, bạn bè và đồng nghiệp của ông đã vô cùng kinh ngạc khi biết rằng ông là một nhà tình báo của miền Bắc trong suốt cuộc xung đột.",
};

export const bioBody: Bilingual = {
  en: "Born in Biên Hòa in 1927, Ẩn was educated in French colonial schools before traveling to California in the 1950s to study journalism at Orange Coast College, a rare path for a Vietnamese student of his generation. He returned to Saigon and built a career covering the war for Reuters, the New York Herald Tribune, and finally Time, where he became the only Vietnamese staff correspondent on the magazine's masthead.\n\nWhat his colleagues did not know was that Ẩn was also Hai Trung, an intelligence officer whose dispatches helped shape decisions in Hanoi from the early 1960s through the fall of Saigon in 1975. After the war he remained in Vietnam and gave a small number of interviews to Western historians, including the ones in this archive.",
  vi: "Sinh tại Biên Hòa năm 1927, ông Ẩn học tại các trường thuộc địa Pháp trước khi sang California vào những năm 1950 để học báo chí tại Orange Coast College, một con đường hiếm hoi đối với sinh viên Việt Nam thời ấy. Ông trở về Sài Gòn và xây dựng sự nghiệp đưa tin về chiến tranh cho Reuters, New York Herald Tribune, và cuối cùng là Time, nơi ông trở thành phóng viên Việt Nam duy nhất trong danh sách biên tập của tạp chí.\n\nĐiều mà các đồng nghiệp của ông không biết là ông còn là Hai Trung, một sĩ quan tình báo có những bản tin đã góp phần định hình quyết định tại Hà Nội từ đầu những năm 1960 đến khi Sài Gòn sụp đổ năm 1975. Sau chiến tranh, ông ở lại Việt Nam và trả lời một số ít cuộc phỏng vấn với các nhà sử học phương Tây, trong đó có những cuộc phỏng vấn trong kho lưu trữ này.",
};

/* Birth and death, shown under the page title. */
export const lifeDates: { label: Bilingual; value: Bilingual }[] = [
  {
    label: { en: "Born:", vi: "Sinh:" },
    value: { en: "12 September 1927, Biên Hòa, French Indochina", vi: "Ngày 12 tháng 9 năm 1927, Biên Hòa, Đông Dương thuộc Pháp" },
  },
  {
    label: { en: "Died:", vi: "Mất:" },
    value: { en: "20 September 2006, Ho Chi Minh City", vi: "Ngày 20 tháng 9 năm 2006, Thành phố Hồ Chí Minh" },
  },
];

/* ---------------------------------------------------------------------------
   The double record.

   1953–1976 read as a single chronology with two sides: the career his
   colleagues in the Saigon press corps could see, and the one running underneath
   it. Every year belongs to one side or the other, except 1975, which is the
   only row with an entry on both: the pivot, and the reason the layout is a
   spine rather than two lists. TODO: have the VI strings reviewed.
--------------------------------------------------------------------------- */
export type RecordYear = {
  year: string;
  /** What the press corps knew at the time. */
  seen?: Bilingual;
  /** What was happening at the same time, and was not known until later. */
  also?: Bilingual;
  /** A sentence or two more on `seen`, shown only when a reader picks that side. */
  seenMore?: Bilingual;
  /** A sentence or two more on `also`, shown only when a reader picks that side. */
  alsoMore?: Bilingual;
};

/* The `seenMore` / `alsoMore` lines draw only on sources in the bibliography:
   the 1958 Orange Coast College profile, the Thanh Niên series "Giải mã Phạm
   Xuân Ẩn" (2008), and Larry Berman's and Thomas Bass's books. Where a line
   rests on one author's account, it names the author. TODO: have the project
   check each line against its source, and verify VI. */

export const recordHeads = {
  seen: { en: "What his colleagues saw", vi: "Điều các đồng nghiệp nhìn thấy" },
  also: { en: "What was also true", vi: "Điều cũng là sự thật" },
} satisfies Record<"seen" | "also", Bilingual>;

export const doubleRecord: RecordYear[] = [
  {
    year: "1953",
    also: {
      en: "Joins the Việt Minh, and is later recruited into strategic intelligence.",
      vi: "Gia nhập Việt Minh, sau đó được tuyển vào ngành tình báo chiến lược.",
    },
    alsoMore: {
      en: "His superiors in strategic intelligence, Mười Hương among them, chose journalism as his cover. The course in California was part of that plan.",
      vi: "Cấp trên của ông trong ngành tình báo chiến lược, trong đó có ông Mười Hương, chọn nghề báo làm vỏ bọc cho ông. Chuyến đi học ở California nằm trong kế hoạch đó.",
    },
  },
  {
    year: "1957",
    seen: {
      en: "Sails to California to study journalism at Orange Coast College.",
      vi: "Sang California học báo chí tại Orange Coast College.",
    },
    seenMore: {
      en: "In 1958 a local newspaper profiled him as a 30-year-old journalism student who hoped the training would pay off when he went home.",
      vi: "Năm 1958, một tờ báo địa phương viết về ông như một sinh viên báo chí 30 tuổi, mong việc học sẽ có ích khi trở về nước.",
    },
  },
  {
    year: "1959",
    seen: {
      en: "Returns to Saigon and begins filing for Reuters.",
      vi: "Trở về Sài Gòn và bắt đầu viết bài cho Reuters.",
    },
    seenMore: {
      en: "He landed in Saigon on 10 October 1959 and also took a post at Vietnam Press, the South Vietnamese government's news agency.",
      vi: "Ông về đến Sài Gòn ngày 10 tháng 10 năm 1959 và nhận thêm một vị trí ở Việt Tấn Xã, hãng thông tấn của chính quyền Việt Nam Cộng hòa.",
    },
  },
  {
    year: "1960s",
    also: {
      en: "Begins sending intelligence north to Hanoi under the name Hai Trung.",
      vi: "Bắt đầu gửi tin tình báo ra Hà Nội dưới bí danh Hai Trung.",
    },
    alsoMore: {
      en: "Thanh Niên's 2008 series says he photographed a U.S. counter-insurgency plan onto 24 rolls of film, and passed on the Staley-Taylor Plan and the Strategic Hamlet plan before either took effect.",
      vi: "Loạt bài năm 2008 của báo Thanh Niên kể rằng ông đã chụp một kế hoạch chống nổi dậy của Mỹ vào 24 cuộn phim, và chuyển đi Kế hoạch Staley-Taylor cùng kế hoạch Ấp chiến lược trước khi chúng được thực hiện.",
    },
  },
  {
    year: "1965",
    seen: {
      en: "Hired by Time, the magazine's only Vietnamese staff correspondent.",
      vi: "Được Time tuyển dụng, phóng viên chính thức người Việt duy nhất của tạp chí.",
    },
    seenMore: {
      en: "He also wrote for the New York Herald Tribune with the American reporter Beverly Deepe, until that paper closed in 1966.",
      vi: "Ông cũng viết cho New York Herald Tribune cùng nữ phóng viên Mỹ Beverly Deepe, cho đến khi tờ báo này đóng cửa năm 1966.",
    },
  },
  {
    year: "1975",
    seen: {
      en: "Covers the fall of Saigon for Time.",
      vi: "Đưa tin về sự kiện 30 tháng 4 cho Time.",
    },
    seenMore: {
      en: "Larry Berman writes that Ẩn sent his wife and four children out of the country that April, with Time's help. They came back the following year.",
      vi: "Larry Berman viết rằng tháng 4 năm đó ông Ẩn đã đưa vợ và bốn con ra nước ngoài, với sự giúp đỡ của Time. Gia đình trở về vào năm sau.",
    },
    also: {
      en: "Stays behind when the American correspondents fly out.",
      vi: "Ở lại khi các phóng viên Mỹ rời đi.",
    },
    alsoMore: {
      en: "In the last days of April he helped Trần Kim Tuyến, once head of Ngô Đình Diệm's secret police, get out of Saigon. Thanh Niên's 2008 series says he never reported that rescue to his superiors.",
      vi: "Trong những ngày cuối tháng 4, ông giúp Trần Kim Tuyến, người từng đứng đầu cơ quan mật vụ của Ngô Đình Diệm, rời khỏi Sài Gòn. Loạt bài năm 2008 của báo Thanh Niên cho biết ông không hề báo cáo việc giải cứu này với cấp trên.",
    },
  },
  {
    year: "1976",
    also: {
      en: "Publicly named a colonel in the People's Army of Vietnam.",
      vi: "Được công khai phong hàm Đại tá Quân đội Nhân dân Việt Nam.",
    },
    alsoMore: {
      en: "He was later named a Hero of the People's Armed Forces and promoted to major general. Thomas Bass writes that the government also kept him at a distance after the war and watched him.",
      vi: "Về sau ông được phong danh hiệu Anh hùng Lực lượng Vũ trang Nhân dân và thăng hàm Thiếu tướng. Thomas Bass viết rằng sau chiến tranh, chính quyền cũng giữ khoảng cách với ông và theo dõi ông.",
    },
  },
];

/* ---------------------------------------------------------------------------
   Reading the double record from one side.

   The biography page lets a reader pick a side of the chronology. Picking
   one adds the `seenMore` or `alsoMore` lines under that side's entries;
   "Both sides" shows the short lines only. Nothing is hidden in any mode.
   TODO: verify VI.
--------------------------------------------------------------------------- */
export type RecordSide = "seen" | "both" | "also";

export const recordModes: { side: RecordSide; label: Bilingual; note: Bilingual }[] = [
  {
    side: "seen",
    label: recordHeads.seen,
    note: {
      en: "What the Saigon press corps could see at the time, in more detail.",
      vi: "Những gì giới báo chí Sài Gòn thấy được khi đó, chi tiết hơn.",
    },
  },
  {
    side: "both",
    label: { en: "Both sides", vi: "Cả hai mặt" },
    note: {
      en: "Read as one chronology. Only 1975 has an entry on both sides.",
      vi: "Đọc như một biên niên. Chỉ năm 1975 có sự kiện ở cả hai bên.",
    },
  },
  {
    side: "also",
    label: recordHeads.also,
    note: {
      en: "What his colleagues learned only after the war, in more detail.",
      vi: "Những gì các đồng nghiệp chỉ biết sau chiến tranh, chi tiết hơn.",
    },
  },
];

/* ---------------------------------------------------------------------------
   Both sides, in the recordings.

   Indexed passages in which the people who worked with Ẩn speak to one side
   or the other: working beside him, and learning or weighing what else was
   true. The grouping is the project's; the titles come from each recording's
   own OHMS index and are looked up by time, so a re-exported index cannot
   leave a stale title here. TODO: have the project review the grouping.
--------------------------------------------------------------------------- */
export type PassageRef = { slug: string; time: number };

export const sidePassages: Record<"seen" | "also", { heading: Bilingual; refs: PassageRef[] }> = {
  seen: {
    heading: { en: "Working beside him", vi: "Làm việc bên cạnh ông" },
    refs: [
      { slug: "swanson-germaine", time: 2096 },
      { slug: "swanson-germaine", time: 3043 },
      { slug: "cloud-stanley", time: 1576 },
      { slug: "cloud-stanley", time: 2067 },
      { slug: "cloud-stanley", time: 2977 },
    ],
  },
  also: {
    heading: { en: "Learning what else was true", vi: "Biết thêm điều cũng là sự thật" },
    refs: [
      { slug: "swanson-germaine", time: 2573 },
      { slug: "swanson-germaine", time: 5969 },
      { slug: "cloud-stanley", time: 3524 },
      { slug: "morrow-michael-3", time: 4009 },
      { slug: "swanson-germaine", time: 5412 },
    ],
  },
};

/* His two names, beside the biography: the name he filed under and the one
   he reported under. Facts already in `bioBody`; nothing new. TODO: verify VI. */
export const twoNames: { name: string; role: Bilingual; for: Bilingual }[] = [
  {
    name: "Phạm Xuân Ẩn",
    role: { en: "Correspondent", vi: "Phóng viên" },
    for: { en: "Reuters, the New York Herald Tribune, Time", vi: "Reuters, New York Herald Tribune, Time" },
  },
  {
    name: "Hai Trung",
    role: { en: "Intelligence officer", vi: "Sĩ quan tình báo" },
    for: { en: "Hanoi, from the early 1960s to 1975", vi: "Hà Nội, từ đầu thập niên 1960 đến năm 1975" },
  },
];
