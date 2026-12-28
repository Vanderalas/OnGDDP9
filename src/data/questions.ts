export type TopicId = 'all' | 'economy' | 'history' | 'literature' | 'architecture';

export interface TopicInfo {
  id: Exclude<TopicId, 'all'>;
  numeral: string;
  shortTitle: string;
  fullTitle: string;
  description: string;
  questionCount: number;
}

export interface QuizQuestion {
  id: number;
  topicId: Exclude<TopicId, 'all'>;
  question: string;
  options: [string, string, string, string];
  correctIndex: number; // 0 = A, 1 = B, 2 = C, 3 = D (original PDF answer)
  keywordCue: string; // concise cue for Speed Match
  shortAnswer: string; // concise answer for Speed Match & quick scan
  tip: string; // concise memory hook ("Mẹo nhớ")
}

export const TOPICS: TopicInfo[] = [
  {
    id: 'economy',
    numeral: 'I',
    shortTitle: 'Kinh tế & Bền vững',
    fullTitle: 'Kinh tế Thành phố Hồ Chí Minh và vấn đề phát triển bền vững',
    description: 'Số liệu nông nghiệp 2022, nông nghiệp đô thị và khái niệm bền vững.',
    questionCount: 4,
  },
  {
    id: 'history',
    numeral: 'II',
    shortTitle: 'Lịch sử từ 1918',
    fullTitle: 'Lịch sử Thành phố Hồ Chí Minh từ năm 1918 đến nay',
    description: 'Bãi công Ba Son, các mốc 1945–1976, Trần Văn Ơn và đền ơn đáp nghĩa.',
    questionCount: 6,
  },
  {
    id: 'literature',
    numeral: 'III',
    shortTitle: 'Truyện thơ dân gian',
    fullTitle: 'Văn học Thành phố Hồ Chí Minh – Truyện thơ dân gian',
    description: 'Hình thức sáng tác, phong trào “nói thơ”, Thơ Sáu Trọng và truyện thơ Nôm.',
    questionCount: 4,
  },
  {
    id: 'architecture',
    numeral: 'IV',
    shortTitle: 'Kiến trúc TP.HCM',
    fullTitle: 'Đặc trưng của một số công trình kiến trúc ở Thành phố Hồ Chí Minh',
    description: '4 thể loại kiến trúc, Dinh Độc Lập, kiến trúc Đông Dương và nhà bền vững.',
    questionCount: 6,
  },
];

export const QUESTIONS: QuizQuestion[] = [
  // I. KINH TẾ THÀNH PHỐ HỒ CHÍ MINH VÀ VẤN ĐỀ PHÁT TRIỂN BỀN VỮNG
  {
    id: 1,
    topicId: 'economy',
    question:
      'Năm 2022, khu vực nông nghiệp, lâm nghiệp, thuỷ sản chiếm bao nhiêu phần trăm trong GRDP của Thành phố Hồ Chí Minh?',
    options: ['0,6%.', '6,0%.', '16,0%.', '60,0%.'],
    correctIndex: 0,
    keywordCue: 'Tỉ trọng nông – lâm – ngư trong GRDP (2022)',
    shortAnswer: '0,6%',
    tip: 'TP.HCM là đô thị công nghiệp – dịch vụ lớn nên tỉ trọng nông nghiệp rất nhỏ: chưa tới 1%, chỉ 0,6%.',
  },
  {
    id: 2,
    topicId: 'economy',
    question:
      'Năm 2022, ngành nông nghiệp, lâm nghiệp, thuỷ sản giải quyết việc làm cho gần bao nhiêu người ở Thành phố Hồ Chí Minh?',
    options: ['510 nghìn người.', '5,1 triệu người.', '9,3 triệu người.', '51 nghìn người.'],
    correctIndex: 3,
    keywordCue: 'Lao động nông – lâm – ngư TP.HCM (2022)',
    shortAnswer: '51 nghìn người',
    tip: 'Nhớ cặp số nhỏ nhất hợp lý: GRDP 0,6% → lao động 51 nghìn người (không phải 510 nghìn hay hàng triệu).',
  },
  {
    id: 3,
    topicId: 'economy',
    question:
      'Việc làm nào sau đây thể hiện định hướng phát triển bền vững trong nông nghiệp ở Thành phố Hồ Chí Minh?',
    options: [
      'Sử dụng nhiều phân bón, thuốc trừ sâu để tăng nhanh sản lượng rau.',
      'Phát triển nông nghiệp đô thị, ứng dụng công nghệ cao, sản xuất rau an toàn.',
      'Mở rộng diện tích trồng lúa, mía trên những vùng đất cho hiệu quả thấp.',
      'Tăng khai thác gỗ rừng ngập mặn để nâng giá trị sản xuất lâm nghiệp.',
    ],
    correctIndex: 1,
    keywordCue: 'Định hướng nông nghiệp bền vững TP.HCM',
    shortAnswer: 'Nông nghiệp đô thị, công nghệ cao, rau an toàn',
    tip: 'Từ khoá bền vững ở TP.HCM: “đô thị + công nghệ cao + rau an toàn”.',
  },
  {
    id: 4,
    topicId: 'economy',
    question: 'Nhận định nào sau đây đúng về phát triển bền vững?',
    options: [
      'Là sự phát triển khai thác tối đa tài nguyên thiên nhiên để phục vụ nhu cầu hiện tại.',
      'Là sự phát triển chỉ tập trung bảo vệ môi trường, tạm dừng các hoạt động kinh tế.',
      'Là sự phát triển đáp ứng nhu cầu hiện tại mà không làm tổn hại đến khả năng đáp ứng nhu cầu của các thế hệ tương lai.',
      'Là sự phát triển chỉ chú trọng tốc độ tăng trưởng kinh tế, chưa cần quan tâm đến môi trường.',
    ],
    correctIndex: 2,
    keywordCue: 'Khái niệm phát triển bền vững',
    shortAnswer: 'Đáp ứng hiện tại, không hại thế hệ tương lai',
    tip: 'Nhớ câu chuẩn quốc tế: vừa đủ cho “hiện tại”, không làm tổn hại “thế hệ tương lai”.',
  },

  // II. LỊCH SỬ THÀNH PHỐ HỒ CHÍ MINH TỪ NĂM 1918 ĐẾN NAY
  {
    id: 5,
    topicId: 'history',
    question:
      'Cuộc bãi công của gần 1 000 công nhân xưởng Ba Son (Sài Gòn) tháng 8/1925 gắn liền với vai trò tổ chức của',
    options: ['Nguyễn Hữu Cảnh.', 'Lê Văn Trọng.', 'Tôn Đức Thắng.', 'Trần Văn Ơn.'],
    correctIndex: 2,
    keywordCue: 'Tổ chức bãi công Ba Son (8/1925)',
    shortAnswer: 'Tôn Đức Thắng',
    tip: 'Ba Son 1925 → Bác Tôn (Tôn Đức Thắng), người lãnh đạo công đoàn đầu tiên ở Sài Gòn.',
  },
  {
    id: 6,
    topicId: 'history',
    question:
      'Nhân dân Sài Gòn – Chợ Lớn – Gia Định nổi dậy khởi nghĩa giành chính quyền thắng lợi vào ngày',
    options: ['19/8/1945.', '02/9/1945.', '23/9/1945.', '25/8/1945.'],
    correctIndex: 3,
    keywordCue: 'Sài Gòn giành chính quyền thắng lợi',
    shortAnswer: '25/8/1945',
    tip: 'Thứ tự 3 thành phố lớn năm 1945: Hà Nội 19/8 → Huế 23/8 → Sài Gòn 25/8 (cách nhau dần 4 và 2 ngày).',
  },
  {
    id: 7,
    topicId: 'history',
    question: 'Ngày 23/9/1945 gắn với sự kiện lịch sử nào ở Sài Gòn – Gia Định?',
    options: [
      'Thành phố chính thức mang tên Bác.',
      'Nam Bộ kháng chiến bùng nổ.',
      'Khởi nghĩa giành chính quyền thắng lợi.',
      'Giải phóng hoàn toàn Sài Gòn.',
    ],
    correctIndex: 1,
    keywordCue: 'Sự kiện ngày 23/9/1945',
    shortAnswer: 'Nam Bộ kháng chiến bùng nổ',
    tip: 'Gần 1 tháng sau 25/8/1945 là 23/9/1945: Ngày Nam Bộ kháng chiến.',
  },
  {
    id: 8,
    topicId: 'history',
    question:
      'Quốc hội khoá VI quyết nghị đặt tên thành phố Sài Gòn – Gia Định là Thành phố Hồ Chí Minh vào ngày',
    options: ['02/7/1976.', '30/4/1975.', '25/4/1976.', '02/9/1976.'],
    correctIndex: 0,
    keywordCue: 'Ngày đổi tên thành Thành phố Hồ Chí Minh',
    shortAnswer: '02/7/1976',
    tip: 'Dễ nhớ: 02/7/1976 = ngày Quốc hội khoá VI họp và chính thức đặt tên TP.HCM.',
  },
  {
    id: 9,
    topicId: 'history',
    question:
      'Việc làm nào sau đây phù hợp nhất để học sinh tham gia công tác đền ơn đáp nghĩa tại địa phương?',
    options: [
      'Chờ nhà trường phân công rồi mới tìm hiểu về các anh hùng liệt sĩ.',
      'Cho rằng đền ơn đáp nghĩa là việc riêng của cơ quan nhà nước.',
      'Thăm hỏi, giúp đỡ gia đình chính sách; chăm sóc nghĩa trang liệt sĩ.',
      'Chỉ chia sẻ hình ảnh ngày lễ lên mạng xã hội để mọi người biết.',
    ],
    correctIndex: 2,
    keywordCue: 'Việc làm đền ơn đáp nghĩa của học sinh',
    shortAnswer: 'Thăm gia đình chính sách, chăm sóc nghĩa trang',
    tip: 'Chọn hành động cụ thể, thiết thực, tự giác: thăm hỏi gia đình chính sách & chăm sóc nghĩa trang liệt sĩ.',
  },
  {
    id: 10,
    topicId: 'history',
    question:
      'Tấm gương anh hùng liệt sĩ Trần Văn Ơn trong cuộc đấu tranh của học sinh, sinh viên Sài Gòn – Chợ Lớn ngày 9/1/1950 nhắc nhở học sinh ngày nay điều gì?',
    options: [
      'Chỉ cần chăm lo học tập cho bản thân, không quan tâm việc chung.',
      'Lịch sử đã qua nên không cần tìm hiểu, ghi nhớ.',
      'Chỉ người lớn mới có trách nhiệm xây dựng và bảo vệ Tổ quốc.',
      'Phát huy tinh thần yêu nước, trách nhiệm của tuổi trẻ đối với quê hương, đất nước.',
    ],
    correctIndex: 3,
    keywordCue: 'Bài học từ gương Trần Văn Ơn (9/1/1950)',
    shortAnswer: 'Tinh thần yêu nước, trách nhiệm tuổi trẻ',
    tip: 'Trần Văn Ơn → ngày truyền thống học sinh, sinh viên (9/1) → bài học yêu nước và trách nhiệm tuổi trẻ.',
  },

  // III. VĂN HỌC THÀNH PHỐ HỒ CHÍ MINH – TRUYỆN THƠ DÂN GIAN
  {
    id: 11,
    topicId: 'literature',
    question: 'Truyện thơ dân gian được sáng tác dưới hình thức',
    options: [
      'Văn vần, chỉ dùng phương thức biểu cảm trực tiếp.',
      'Văn vần, kết hợp phương thức tự sự với trữ tình.',
      'Văn xuôi, kết hợp phương thức tự sự với nghị luận.',
      'kịch bản sân khấu, chủ yếu dùng lời thoại nhân vật.',
    ],
    correctIndex: 1,
    keywordCue: 'Hình thức truyện thơ dân gian',
    shortAnswer: 'Văn vần + tự sự + trữ tình',
    tip: '“Truyện” = tự sự (kể chuyện); “Thơ” = văn vần + trữ tình (cảm xúc). Ghép lại là nhớ ngay!',
  },
  {
    id: 12,
    topicId: 'literature',
    question:
      'Trong giai đoạn cuối thế kỉ XIX – đầu thế kỉ XX, các truyện thơ dân gian ở Nam Bộ ra đời và gắn liền với phong trào nào?',
    options: [
      'Phong trào hát bội.',
      'Phong trào viết tiểu thuyết.',
      'Phong trào “nói thơ”.',
      'Phong trào Thơ mới.',
    ],
    correctIndex: 2,
    keywordCue: 'Phong trào gắn với truyện thơ Nam Bộ',
    shortAnswer: 'Phong trào “nói thơ”',
    tip: 'Đặc sản văn hoá Nam Bộ cuối TK XIX – đầu XX là lối diễn xướng “nói thơ” (như nói thơ Vân Tiên, Sáu Trọng).',
  },
  {
    id: 13,
    topicId: 'literature',
    question:
      'Vì sao Thơ Sáu Trọng vẫn được nhân dân Sài Gòn đón nhận dù bị chính quyền thực dân Pháp cấm đoán?',
    options: [
      'Vì tác phẩm ca ngợi tinh thần nghĩa khí, anh hùng của người dám chống lại quan Tây.',
      'Vì tác phẩm được viết bằng tiếng Pháp nên dễ được lưu hành rộng rãi.',
      'Vì tác phẩm kể về mối tình ngang trái của những nhân vật quý tộc.',
      'Vì tác phẩm do chính quyền thực dân cho in và phát hành miễn phí.',
    ],
    correctIndex: 0,
    keywordCue: 'Vì sao Thơ Sáu Trọng được đón nhận?',
    shortAnswer: 'Ca ngợi nghĩa khí, dám chống quan Tây',
    tip: 'Pháp càng cấm vì Sáu Trọng dám chống quan Tây; dân càng thích vì tinh thần nghĩa khí, anh hùng.',
  },
  {
    id: 14,
    topicId: 'literature',
    question:
      'Vì sao các truyện thơ Nôm như Thạch Sanh, Tống Trân – Cúc Hoa từ lâu đã quen thuộc với người dân Thành phố Hồ Chí Minh?',
    options: [
      'Vì các tác phẩm này chỉ được lưu hành bằng chữ Nôm, không có bản Quốc ngữ.',
      'Vì nội dung, tư tưởng gần gũi với người bình dân; bài học nhân nghĩa tương đồng với lối sống nghĩa tình.',
      'Vì đây là những tác phẩm do các nhà in nước ngoài phát hành độc quyền.',
      'Vì đây là truyện thơ thời sự kể về các nhân vật có thật ở Sài Gòn.',
    ],
    correctIndex: 1,
    keywordCue: 'Sức sống của Thạch Sanh, Tống Trân – Cúc Hoa',
    shortAnswer: 'Gần gũi bình dân, tương đồng lối sống nghĩa tình',
    tip: 'Từ khoá người dân TP.HCM/Nam Bộ: “gần gũi người bình dân” + “lối sống nghĩa tình”.',
  },

  // IV. ĐẶC TRƯNG CỦA MỘT SỐ CÔNG TRÌNH KIẾN TRÚC Ở THÀNH PHỐ HỒ CHÍ MINH
  {
    id: 15,
    topicId: 'architecture',
    question:
      'Dựa trên bối cảnh lịch sử, kiến trúc Thành phố Hồ Chí Minh có thể phân chia thành mấy thể loại?',
    options: ['6 thể loại.', '4 thể loại.', '3 thể loại.', '5 thể loại.'],
    correctIndex: 1,
    keywordCue: 'Số thể loại kiến trúc TP.HCM',
    shortAnswer: '4 thể loại',
    tip: 'Nhớ con số gọn: kiến trúc TP.HCM chia thành 4 thể loại theo bối cảnh lịch sử.',
  },
  {
    id: 16,
    topicId: 'architecture',
    question:
      'Công trình nào sau đây là minh chứng đặc sắc cho kiến trúc hiện đại Sài Gòn với chi tiết trang trí cách điệu trên mặt đứng?',
    options: ['Chùa Bà của người Hoa.', 'Lăng Ông Bà Chiểu.', 'Chùa Giác Lâm.', 'Dinh Độc Lập.'],
    correctIndex: 3,
    keywordCue: 'Minh chứng kiến trúc hiện đại Sài Gòn',
    shortAnswer: 'Dinh Độc Lập',
    tip: 'Ba đáp án kia đều là chùa/lăng cổ truyền thống; chỉ Dinh Độc Lập là kiến trúc hiện đại (rèm hoa đá hình đốt trúc).',
  },
  {
    id: 17,
    topicId: 'architecture',
    question:
      'Kiến trúc Đông Dương xuất hiện ở Sài Gòn từ những năm 1920, khi người Pháp thực thi chính sách nào?',
    options: [
      'Chính sách “hoà nhập”.',
      'Chính sách “đồng hoá”.',
      'Chính sách “khai hoang”.',
      'Chính sách “mở cửa”.',
    ],
    correctIndex: 1,
    keywordCue: 'Chính sách Pháp tạo kiến trúc Đông Dương',
    shortAnswer: 'Chính sách “đồng hoá”',
    tip: 'Kiến trúc Đông Dương (từ thập niên 1920) gắn với chính sách “đồng hoá” của thực dân Pháp.',
  },
  {
    id: 18,
    topicId: 'architecture',
    question: 'Nhà ở Chú Hoả – công trình tiêu biểu của kiến trúc Đông Dương – nay là',
    options: [
      'Trường THPT chuyên Lê Hồng Phong.',
      'Nhà hát Thành phố.',
      'Bảo tàng Mĩ thuật Thành phố Hồ Chí Minh.',
      'Bảo tàng Lịch sử Thành phố Hồ Chí Minh.',
    ],
    correctIndex: 2,
    keywordCue: 'Nhà ở Chú Hoả nay là công trình gì?',
    shortAnswer: 'Bảo tàng Mĩ thuật TP.HCM',
    tip: 'Biệt thự vàng 99 cửa của Chú Hoả (đường Phó Đức Chính) nay là Bảo tàng Mĩ thuật TP.HCM.',
  },
  {
    id: 19,
    topicId: 'architecture',
    question:
      'Khi tham quan các công trình kiến trúc cổ như Bưu điện Thành phố, Nhà hát Thành phố, học sinh nên làm gì để góp phần giữ gìn giá trị của công trình?',
    options: [
      'Leo lên các chi tiết trang trí để chụp ảnh cho đẹp.',
      'Đề nghị phá bỏ để xây dựng công trình mới hiện đại hơn.',
      'Tìm hiểu, giới thiệu công trình; giữ vệ sinh, không viết, vẽ lên công trình.',
      'Khắc tên lên tường để lưu lại kỉ niệm chuyến tham quan.',
    ],
    correctIndex: 2,
    keywordCue: 'Hành vi đúng khi tham quan di tích cổ',
    shortAnswer: 'Tìm hiểu, giới thiệu; giữ vệ sinh, không vẽ bậy',
    tip: 'Nguyên tắc bảo tồn: tìm hiểu + quảng bá + giữ vệ sinh + không viết/vẽ/leo trèo.',
  },
  {
    id: 20,
    topicId: 'architecture',
    question:
      'Nếu thiết kế một ngôi nhà ở Thành phố Hồ Chí Minh theo hướng kiến trúc bền vững, giải pháp nào sau đây là phù hợp?',
    options: [
      'Bao kín toàn bộ mặt nhà bằng kính, dùng điều hoà suốt ngày đêm.',
      'Bỏ hết cửa sổ để chống nóng và chống bụi tuyệt đối.',
      'Sao chép nguyên mẫu nhà ở xứ lạnh để tạo nét hiện đại.',
      'Bố trí giếng trời, cây xanh, mái che nắng để thông gió, làm mát tự nhiên.',
    ],
    correctIndex: 3,
    keywordCue: 'Giải pháp nhà ở bền vững tại TP.HCM',
    shortAnswer: 'Giếng trời, cây xanh, mái che nắng tự nhiên',
    tip: 'TP.HCM khí hậu nhiệt đới nóng ẩm → ưu tiên giếng trời, cây xanh, mái che để thông gió và làm mát tự nhiên.',
  },
];

export const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

export function getTopicById(id: Exclude<TopicId, 'all'>): TopicInfo {
  return TOPICS.find((t) => t.id === id) ?? TOPICS[0];
}

export function getQuestionsByTopic(topicId: TopicId): QuizQuestion[] {
  if (topicId === 'all') return QUESTIONS;
  return QUESTIONS.filter((q) => q.topicId === topicId);
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
