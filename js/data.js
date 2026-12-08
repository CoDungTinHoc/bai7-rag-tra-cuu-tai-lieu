// Dữ liệu chuẩn Bài 7 (Tiết 7): Giới thiệu về RAG và tra cứu tài liệu
// Trường THPT Nguyễn Công Trứ — Tổ Tin học (Chỉ báo 11.C3.MR4a & 11.C3.MR4b)

window.LESSON_DATA = {
  meta: {
    school: "Trường THPT Nguyễn Công Trứ — Tổ Tin học",
    subject: "Trí tuệ nhân tạo Lớp 11 · Chủ đề 2, Bài 4",
    lessonTitle: "Bài 7 (Tiết 7): §7. Giới thiệu về RAG và tra cứu tài liệu",
    subtitle: "Từ Căn phòng Khóa kín đến Thư viện Mở: Khắc phục Ảo giác thông tin của Mô hình ngôn ngữ lớn.",
    indicators: [
      {
        code: "11.C3.MR4a",
        label: "Hiểu bản chất & 3 bước RAG",
        desc: "Giải thích được khái niệm RAG, sơ đồ 3 bước (Truy xuất – Tăng cường – Sinh câu trả lời) và lý do RAG triệt tiêu ảo giác thông tin."
      },
      {
        code: "11.C3.MR4b",
        label: "Tra cứu & Kiểm chứng tài liệu",
        desc: "Thao tác tải tài liệu lên công cụ RAG, viết prompt truy xuất, tóm tắt luận điểm và kiểm chứng nguồn trích dẫn."
      }
    ]
  },

  slides: [
    {
      id: 1,
      file: "assets/slides/slide-01.jpg",
      title: "Slide 1: Giới thiệu về RAG và tra cứu tài liệu",
      caption: "Chủ đề 2, Bài 4: Từ Căn phòng Khóa kín đến Thư viện Mở — Khắc phục Ảo giác thông tin của Mô hình ngôn ngữ lớn.",
      keyTakeaway: "Đặt mục tiêu chuyển đổi AI từ 'đoán theo trí nhớ cũ' sang 'tra cứu tài liệu mở'."
    },
    {
      id: 2,
      file: "assets/slides/slide-02.jpg",
      title: "Slide 2: Thử thách kiểm chứng trực tiếp (Mốc 6/2025)",
      caption: "Tính đến tháng 6 năm 2025, Việt Nam có bao nhiêu tỉnh và thành phố trực thuộc trung ương? AI thông thường sẽ trả lời thế nào?",
      keyTakeaway: "Câu hỏi có mốc thời gian mới sau ngày huấn luyện là phép thử bộc lộ giới hạn của LLM thường."
    },
    {
      id: 3,
      file: "assets/slides/slide-03.jpg",
      title: "Slide 3: Cạm bẫy của dữ liệu tĩnh (Ảo giác AI)",
      caption: "LLM thường kẹt ở mốc dữ liệu cũ năm 2023 (63 đơn vị) trong khi thực tế theo Nghị quyết Quốc hội 12/6/2025 là 34 đơn vị (28 tỉnh, 6 thành phố).",
      keyTakeaway: "AI tự tin nói sai vì bị nhốt trong quá khứ tại thời điểm huấn luyện (Knowledge Cutoff)."
    },
    {
      id: 4,
      file: "assets/slides/slide-04.jpg",
      title: "Slide 4: Giải pháp — Kỹ thuật R.A.G là gì?",
      caption: "RAG (Sinh câu trả lời tăng cường bằng truy xuất) giống như cấp cho AI một chiếc thẻ thư viện để đọc tài liệu đáng tin cậy trước khi trả lời.",
      keyTakeaway: "R = Retrieval (Truy xuất), A = Augmented (Tăng cường), G = Generation (Sinh câu trả lời)."
    },
    {
      id: 5,
      file: "assets/slides/slide-05.jpg",
      title: "Slide 5: Sơ đồ động cơ — 3 bước hoạt động của RAG",
      caption: "Luồng xử lý từ Câu hỏi người dùng -> 1. Truy xuất -> 2. Tăng cường -> 3. Sinh câu trả lời -> Kết quả chính xác đính kèm nguồn.",
      keyTakeaway: "Ba mắt xích liên hoàn giúp kết nối kho tri thức ngoài với khả năng ngôn ngữ của LLM."
    },
    {
      id: 6,
      file: "assets/slides/slide-06.jpg",
      title: "Slide 6: Bước 1 — Truy xuất (Retrieval)",
      caption: "Hệ thống biến câu hỏi thành từ khóa/ngữ nghĩa dò tìm, quét kho dữ liệu bên ngoài và chỉ trích lấy các đoạn văn bản liên quan nhất.",
      keyTakeaway: "Mục tiêu: Bỏ qua nhiễu, chọn đúng ngữ cảnh chuẩn xác nhất."
    },
    {
      id: 7,
      file: "assets/slides/slide-07.jpg",
      title: "Slide 7: Bước 2 — Tăng cường (Augmentation)",
      caption: "Đóng gói Câu hỏi gốc và Tài liệu nguồn vào một Prompt mới kèm chỉ thị: 'Chỉ dựa vào đoạn tài liệu sau... Nếu không có thông tin, hãy nói không biết.'",
      keyTakeaway: "Đây là bước 'bơm sự thật vào Prompt' để khóa chặt phạm vi suy diễn của AI."
    },
    {
      id: 8,
      file: "assets/slides/slide-08.jpg",
      title: "Slide 8: Bước 3 — Sinh câu trả lời (Generation)",
      caption: "LLM đóng vai biên tập viên, đọc hiểu Prompt đã tăng cường và trình bày lại mạch lạc kèm chú thích nguồn (Footnote [1], [2]).",
      keyTakeaway: "Câu trả lời vừa tự nhiên, vừa bắt buộc minh bạch nguồn gốc đối chiếu."
    },
    {
      id: 9,
      file: "assets/slides/slide-09.jpg",
      title: "Slide 9: Trận chiến khái niệm — LLM Thường vs. LLM + RAG",
      caption: "So sánh trực diện 3 trụ cột: Tính cập nhật, Độ tin cậy và Tính minh bạch nguồn giữa mô hình tĩnh và mô hình tích hợp RAG.",
      keyTakeaway: "LLM thường là 'hộp đen' dễ ảo giác; LLM + RAG minh bạch URL và tệp trích dẫn."
    },
    {
      id: 10,
      file: "assets/slides/slide-10.jpg",
      title: "Slide 10: Hai mặt của đồng xu — Nhược điểm của RAG",
      caption: "RAG không hoàn hảo: Phụ thuộc chất lượng dữ liệu nguồn (Garbage In, Garbage Out) và Rủi ro lỗi truy xuất (Retrieval Error).",
      keyTakeaway: "Nếu tài liệu đầu vào sai hoặc tìm trượt đoạn văn, AI vẫn trả lời sai một cách trôi chảy."
    },
    {
      id: 11,
      file: "assets/slides/slide-11.jpg",
      title: "Slide 11: Hướng dẫn thao tác cơ bản trên giao diện",
      caption: "3 bước thực hành trên công cụ AI: 1. Kích hoạt Web Search / Đính kèm tệp; 2. Nhập Prompt cụ thể; 3. Bắt buộc click vào [1], [2] để kiểm chứng.",
      keyTakeaway: "Tuyệt đối không sao chép mù quáng mà không bấm kiểm tra siêu liên kết trích dẫn."
    },
    {
      id: 12,
      file: "assets/slides/slide-12.jpg",
      title: "Slide 12: Ghi nhớ cốt lõi (Takeaways)",
      caption: "RAG là cây cầu nối bộ não ngôn ngữ với tri thức thực tế. Sự thật cuối cùng luôn nằm ở kỹ năng kiểm chứng nguồn (Fact-checking) của con người.",
      keyTakeaway: "Trí tuệ nhân tạo không thể thay thế Trí tuệ con người."
    }
  ],

  sampleDocs: [
    {
      id: "doc-ktxh-2025",
      title: "Báo cáo Kinh tế - Xã hội Việt Nam 2025 (Trích lược)",
      category: "Tài liệu thực hành · Hoạt động 1 & 3",
      badge: "Đáng tin cậy",
      isUnverified: false,
      defaultSelected: true,
      chunks: [
        {
          id: "ktxh-p1-d1",
          page: 1,
          paragraph: 1,
          heading: "Tăng trưởng GDP và ổn định kinh tế vĩ mô năm 2025",
          text: "Trong năm 2025, kinh tế Việt Nam duy trì đà phục hồi và tăng trưởng tích cực. Tổng sản phẩm trong nước (GDP) cả năm tăng 7,09% so với năm trước, lạm phát được kiểm soát dưới ngưỡng 3,8%, tạo nền tảng vững chắc cho ổn định vĩ mô và thu ngân sách nhà nước vượt dự toán."
        },
        {
          id: "ktxh-p1-d2",
          page: 1,
          paragraph: 2,
          heading: "Xuất nhập khẩu và thu hút đầu tư nước ngoài (FDI)",
          text: "Tổng kim ngạch xuất nhập khẩu hàng hóa năm 2025 đạt mức kỷ lục mới trên 810 tỷ USD, tiếp tục xuất siêu năm thứ 10 liên tiếp. Vốn đầu tư trực tiếp nước ngoài (FDI) thực hiện đạt khoảng 26,4 tỷ USD, tập trung mạnh vào công nghiệp chế biến chế tạo, bán dẫn và năng lượng tái tạo."
        },
        {
          id: "ktxh-p2-d1",
          page: 2,
          paragraph: 1,
          heading: "Chuyển đổi số, kinh tế xanh và hạ tầng chiến lược",
          text: "Kinh tế số đóng góp xấp xỉ 19,2% GDP trong năm 2025 nhờ mở rộng thanh toán không dùng tiền mặt và thương mại điện tử. Về hạ tầng, hệ thống đường bộ cao tốc Bắc – Nam hoàn thành thêm nhiều đoạn tuyến quan trọng, nâng tổng chiều dài cao tốc cả nước vượt mốc 3.000 km."
        },
        {
          id: "ktxh-p2-d2",
          page: 2,
          paragraph: 2,
          heading: "An sinh xã hội và nâng cao chất lượng nguồn nhân lực",
          text: "Tỷ lệ hộ nghèo đa chiều tiếp tục giảm xuống dưới 1,8%. Chỉ số đổi mới sáng tạo và tỷ lệ lao động qua đào tạo có bằng cấp, chứng chỉ đều tăng, góp phần nâng cao năng suất lao động xã hội và đời sống nhân dân tại cả khu vực đô thị lẫn nông thôn."
        }
      ]
    },
    {
      id: "doc-hanhchinh-2025",
      title: "Nghị quyết Quốc hội 12/6/2025 về Đơn vị Hành chính cấp tỉnh",
      category: "Tài liệu đối chiếu · Bẫy thời gian",
      badge: "Văn bản pháp quy",
      isUnverified: false,
      defaultSelected: true,
      chunks: [
        {
          id: "hc-p1-d1",
          page: 1,
          paragraph: 1,
          heading: "Số lượng đơn vị hành chính cấp tỉnh từ tháng 6/2025",
          text: "Theo Nghị quyết được Quốc hội thông qua ngày 12/6/2025 về sắp xếp đơn vị hành chính cấp tỉnh, nước Cộng hòa xã hội chủ nghĩa Việt Nam hiện có 34 đơn vị hành chính cấp tỉnh, bao gồm 28 tỉnh và 6 thành phố trực thuộc trung ương."
        },
        {
          id: "hc-p1-d2",
          page: 1,
          paragraph: 2,
          heading: "Bối cảnh thay đổi so với mốc dữ liệu cũ năm 2023",
          text: "Trước thời điểm sắp xếp tháng 6/2025, Việt Nam có 63 đơn vị hành chính cấp tỉnh (58 tỉnh và 5 thành phố trực thuộc trung ương). Do đó, các mô hình AI chỉ sử dụng dữ liệu huấn luyện năm 2023 nếu không bật RAG sẽ tiếp tục trả về con số 63 đã lỗi thời."
        }
      ]
    },
    {
      id: "doc-lichsu-doimoi",
      title: "Tài liệu Lịch sử & Địa lý 11: Thành tựu Đổi mới Kinh tế",
      category: "Tài liệu môn học · Hoạt động 3",
      badge: "Tư liệu học tập",
      isUnverified: false,
      defaultSelected: false,
      chunks: [
        {
          id: "ls-p1-d1",
          page: 1,
          paragraph: 1,
          heading: "Luận điểm 1: Chuyển dịch cơ cấu kinh tế theo hướng công nghiệp hóa",
          text: "Qua gần 40 năm Đổi mới (từ 1986), Việt Nam chuyển dịch mạnh mẽ từ nền kinh tế nông nghiệp lạc hậu sang kinh tế thị trường định hướng xã hội chủ nghĩa. Tỷ trọng khu vực công nghiệp – xây dựng và dịch vụ tăng nhanh, chiếm trên 85% cơ cấu GDP."
        },
        {
          id: "ls-p2-d1",
          page: 2,
          paragraph: 1,
          heading: "Luận điểm 2: Đảm bảo an ninh lương thực và vươn lên xuất khẩu hàng đầu",
          text: "Từ một nước thiếu lương thực trong thập niên 1980, Việt Nam đã bảo đảm vững chắc an ninh lương thực quốc gia và trở thành một trong những quốc gia xuất khẩu gạo, cà phê, hồ tiêu, thủy sản và đồ gỗ hàng đầu thế giới."
        },
        {
          id: "ls-p3-d1",
          page: 3,
          paragraph: 1,
          heading: "Luận điểm 3: Hội nhập kinh tế quốc tế sâu rộng và thu hút vốn FDI",
          text: "Việt Nam đã ký kết và thực thi 16 hiệp định thương mại tự do (FTA) thế hệ mới như CPTPP, EVFTA, RCEP; mở rộng quan hệ thương mại với hơn 230 quốc gia và vùng lãnh thổ, đưa quy mô nền kinh tế nằm trong nhóm 35 nền kinh tế lớn nhất thế giới."
        }
      ]
    },
    {
      id: "doc-garbage-trap",
      title: "Bài đăng mạng xã hội chưa kiểm chứng (Thử nghiệm Garbage In)",
      category: "Nguồn nhiễu · Minh họa Slide 10",
      badge: "Chưa kiểm chứng",
      isUnverified: true,
      defaultSelected: false,
      chunks: [
        {
          id: "gb-p1-d1",
          page: 1,
          paragraph: 1,
          heading: "Tin đồn trôi nổi không có cơ quan phát hành",
          text: "Theo một bài viết ẩn danh lan truyền trên mạng, GDP năm 2025 tăng tận 22,5% và cả nước chỉ còn 15 tỉnh thành sau sáp nhập, đồng thời mọi người dân đều được miễn 100% thuế thu nhập cá nhân từ tháng 7."
        }
      ]
    }
  ],

  quickPrompts: [
    {
      id: "prompt-hd3",
      label: "Prompt chuẩn Hoạt động 3 (Tóm tắt 3 luận điểm)",
      text: "Dựa vào tài liệu được cung cấp, hãy tóm tắt 3 luận điểm chính về thành tựu phát triển kinh tế và đính kèm số trang/đoạn trích dẫn tương ứng.",
      tag: "Hoạt động 3"
    },
    {
      id: "prompt-2025",
      label: "Thử thách Bẫy thời gian (Tháng 6/2025)",
      text: "Tính đến tháng 6 năm 2025, Việt Nam có bao nhiêu tỉnh và thành phố trực thuộc trung ương?",
      tag: "Khởi động"
    },
    {
      id: "prompt-unknown",
      label: "Kiểm tra nguyên tắc trung thực (Ngoài tài liệu)",
      text: "Giá cổ phiếu công ty X ngày mai sẽ tăng bao nhiêu phần trăm?",
      tag: "Chống bịa đặt"
    },
    {
      id: "prompt-factcheck",
      label: "Thử thách săn lỗi trích dẫn (Fact-Check)",
      text: "Tóm tắt 3 thành tựu nổi bật về kinh tế - xã hội năm 2025 và ghi rõ số trang trích dẫn để em kiểm chứng.",
      tag: "Săn lỗi AI",
      factCheckTrap: true
    }
  ],

  activity2Steps: [
    {
      stepNumber: 1,
      correctValue: "retrieval",
      colorClass: "step-blue",
      description: "Hệ thống tìm kiếm các đoạn văn bản/thông tin liên quan nhất từ kho dữ liệu bên ngoài dựa trên câu hỏi người dùng."
    },
    {
      stepNumber: 2,
      correctValue: "augmentation",
      colorClass: "step-amber",
      description: "Các đoạn thông tin truy xuất được sẽ được ghép trực tiếp vào Prompt ban đầu để bổ sung ngữ cảnh cho LLM."
    },
    {
      stepNumber: 3,
      correctValue: "generation",
      colorClass: "step-plum",
      description: "LLM tổng hợp dữ liệu từ Prompt đã tăng cường để tạo câu trả lời chính xác, mạch lạc kèm trích dẫn nguồn."
    }
  ],

  stepOptions: [
    { value: "", label: "-- Chọn tên bước chính xác --" },
    { value: "retrieval", label: "Truy xuất (Retrieval)" },
    { value: "augmentation", label: "Tăng cường (Augmentation)" },
    { value: "generation", label: "Sinh câu trả lời (Generation)" }
  ],

  comparisonRows: [
    {
      id: "knowledge",
      criterion: "Nguồn tri thức",
      llmNormal: "Chỉ dựa vào tập dữ liệu huấn luyện tĩnh cũ",
      correctValue: "rag-source",
      options: [
        { value: "", label: "-- Chọn đáp án đúng cho LLM + RAG --" },
        { value: "rag-source", label: "Kết hợp tri thức nền của LLM với kho dữ liệu ngoài (Internet, PDF/Docx, CSDL nội bộ)" },
        { value: "rag-same", label: "Vẫn chỉ dùng dữ liệu huấn luyện cũ, không đọc thêm tệp ngoài" },
        { value: "rag-human", label: "Chỉ lấy câu trả lời có sẵn do giáo viên gõ thủ công" }
      ]
    },
    {
      id: "freshness",
      criterion: "Khả năng cập nhật",
      llmNormal: "Không cập nhật sự kiện thời gian thực",
      correctValue: "rag-realtime",
      options: [
        { value: "", label: "-- Chọn đáp án đúng cho LLM + RAG --" },
        { value: "rag-old", label: "Phải huấn luyện lại toàn bộ mô hình mới có kiến thức mới" },
        { value: "rag-realtime", label: "Cập nhật liên tục theo thời gian thực khi thay hoặc bổ sung tài liệu mới" },
        { value: "rag-yearly", label: "Chỉ cập nhật một lần vào cuối mỗi năm" }
      ]
    },
    {
      id: "accuracy",
      criterion: "Độ chính xác & Trích dẫn",
      llmNormal: "Dễ gặp ảo giác, không có link trích dẫn nguồn",
      correctValue: "rag-citation",
      options: [
        { value: "", label: "-- Chọn đáp án đúng cho LLM + RAG --" },
        { value: "rag-guess", label: "Vẫn đoán mò và giấu nguồn gốc thông tin" },
        { value: "rag-citation", label: "Độ chính xác cao nhờ căn cứ thực tế; cung cấp rõ liên kết/số trang trích dẫn" },
        { value: "rag-perfect", label: "Đúng tuyệt đối 100% trong mọi trường hợp, không cần kiểm chứng" }
      ]
    },
    {
      id: "tradeoff",
      criterion: "Ưu & Nhược điểm chính",
      llmNormal: "Nhanh nhưng rủi ro sai lệch dữ liệu mới",
      correctValue: "rag-tradeoff",
      options: [
        { value: "", label: "-- Chọn đáp án đúng cho LLM + RAG --" },
        { value: "rag-tradeoff", label: "Giảm ảo giác & minh bạch nguồn; nhưng phụ thuộc chất lượng tài liệu đầu vào và khâu truy xuất" },
        { value: "rag-nolimit", label: "Không có bất kỳ nhược điểm nào" },
        { value: "rag-offline", label: "Chỉ hoạt động khi ngắt hoàn toàn khỏi tài liệu nguồn" }
      ]
    }
  ],

  quizQuestions: [
    {
      id: "q1",
      question: "Vì sao một mô hình ngôn ngữ lớn (LLM) thông thường dễ bị 'ảo giác thông tin' khi được hỏi về sự kiện mới sau thời điểm huấn luyện?",
      options: [
        "Vì mô hình cố tình nói dối người dùng để tiết kiệm băng thông.",
        "Vì tập dữ liệu huấn luyện có điểm dừng (Knowledge Cutoff) và LLM dự đoán xác suất từ tiếp theo khi thiếu dữ liệu thực tế.",
        "Vì máy tính người dùng bị thiếu dung lượng RAM.",
        "Vì LLM chỉ đọc được file ảnh mà không đọc được chữ."
      ],
      correctIndex: 1,
      explanation: "LLM thường không có khả năng tự nhìn ra thế giới hiện tại sau mốc huấn luyện. Khi thiếu dữ liệu, cơ chế dự đoán xác suất token tiếp theo khiến nó tạo ra câu trả lời nghe trôi chảy nhưng sai sự thật."
    },
    {
      id: "q2",
      question: "Thuật ngữ RAG (Retrieval-Augmented Generation) được dịch chính xác sang tiếng Việt là gì?",
      options: [
        "Tự động tạo lập dữ liệu ngẫu nhiên",
        "Sinh câu trả lời tăng cường bằng truy xuất",
        "Truy cập mạng toàn cầu tốc độ cao",
        "Mã hóa văn bản bằng trí tuệ nhân tạo"
      ],
      correctIndex: 1,
      explanation: "Retrieval (Truy xuất) + Augmented (Tăng cường) + Generation (Sinh câu trả lời) = Sinh câu trả lời tăng cường bằng truy xuất."
    },
    {
      id: "q3",
      question: "Trình tự 3 bước hoạt động của kỹ thuật RAG theo đúng quy trình là gì?",
      options: [
        "Sinh câu trả lời -> Truy xuất -> Tăng cường",
        "Tăng cường -> Sinh câu trả lời -> Truy xuất",
        "Truy xuất (Retrieval) -> Tăng cường (Augmentation) -> Sinh câu trả lời (Generation)",
        "Lưu trữ -> Dịch thuật -> Kiểm duyệt"
      ],
      correctIndex: 2,
      explanation: "Bước 1 tìm kiếm đoạn tài liệu liên quan (Truy xuất), Bước 2 ghép đoạn đó vào Prompt gốc (Tăng cường), Bước 3 LLM đọc ngữ cảnh đã ghép để tạo câu trả lời có trích dẫn (Sinh câu trả lời)."
    },
    {
      id: "q4",
      question: "Trong bước Tăng cường (Augmentation), hệ thống thường chèn chỉ thị nào vào Prompt để hạn chế AI bịa đặt thông tin?",
      options: [
        "Hãy sáng tạo thêm thật nhiều số liệu cho bài viết hấp dẫn.",
        "Chỉ dựa vào đoạn tài liệu được cung cấp; nếu tài liệu không có thông tin, hãy nói là không biết.",
        "Bỏ qua tài liệu đính kèm và trả lời theo trí nhớ năm 2023.",
        "Không cần ghi chú thích hay liên kết nguồn."
      ],
      correctIndex: 1,
      explanation: "Khóa phạm vi vào ngữ cảnh được cung cấp và cho phép AI thừa nhận 'không biết' khi thiếu dữ liệu là chìa khóa triệt tiêu ảo giác."
    },
    {
      id: "q5",
      question: "Hiện tượng 'Garbage In, Garbage Out' trong RAG cảnh báo điều gì?",
      options: [
        "AI tự động sửa mọi lỗi sai trong tài liệu PDF gốc.",
        "Nếu tài liệu nguồn chứa thông tin sai, thiên vị hoặc lỗi thời, AI vẫn tóm tắt lại thông tin sai đó một cách trôi chảy.",
        "RAG chỉ hoạt động với tài liệu tiếng Anh.",
        "Không thể tải nhiều hơn một tệp PDF."
      ],
      correctIndex: 1,
      explanation: "RAG chỉ trung thực với nguồn dữ liệu bạn đưa vào. Nguồn đầu vào kém chất lượng sẽ cho ra câu trả lời sai lệch (rác vào thì rác ra)."
    },
    {
      id: "q6",
      question: "Khi sử dụng công cụ RAG (như NotebookLM, Google AI Studio, ChatGPT Search), thao tác BẮT BUỘC cuối cùng để bảo đảm liêm chính học thuật là gì?",
      options: [
        "Sao chép ngay toàn bộ câu trả lời dán vào bài làm.",
        "Xóa hết các con số chú thích [1], [2] cho gọn.",
        "Nhấp vào liên kết hoặc số trang trích dẫn [1], [2] để kiểm chứng đối chiếu với tài liệu gốc.",
        "Tắt kết nối Internet trước khi đọc kết quả."
      ],
      correctIndex: 2,
      explanation: "Luôn phải kiểm chứng chéo (Fact-checking) từng chú thích trích dẫn để phát hiện lỗi truy xuất hoặc trích dẫn sai trang/đoạn."
    }
  ],

  teacherData: {
    answers: [
      {
        title: "Hoạt động 1: Thử thách 'Bẫy thời gian' & Bản chất RAG (8 phút)",
        items: [
          "<strong>Câu hỏi 1.1:</strong> LLM bị ảo giác vì tập dữ liệu huấn luyện có điểm dừng (Knowledge cutoff). LLM không hiểu thực tế mà chỉ dự đoán xác suất token tiếp theo nên sẽ bịa ra câu trả lời có vẻ trôi chảy khi thiếu dữ liệu.",
          "<strong>Câu hỏi 1.2:</strong> RAG là <em>Sinh câu trả lời tăng cường bằng truy xuất</em>. RAG triệt tiêu ảo giác bằng cách chèn trực tiếp dữ liệu chính xác truy xuất từ bên ngoài vào ngữ cảnh (Prompt) trước khi sinh văn bản."
        ]
      },
      {
        title: "Hoạt động 2: Sơ đồ 3 bước & Bảng so sánh LLM vs RAG (10 phút)",
        items: [
          "<strong>3 Bước RAG (Hình 4.2 SGK tr.33):</strong> Bước 1: <em>Truy xuất (Retrieval)</em> — Bước 2: <em>Tăng cường (Augmentation)</em> — Bước 3: <em>Sinh câu trả lời (Generation)</em>.",
          "<strong>Bảng so sánh LLM + RAG (Bảng 4.1 SGK tr.35):</strong> Nguồn tri thức bổ sung từ tệp ngoài/web; Cập nhật thời gian thực; Độ chính xác cao & cung cấp liên kết/trích dẫn minh bạch nguồn gốc; Ưu điểm giảm ảo giác nhưng nhược điểm phụ thuộc nguồn đầu vào & khâu truy xuất."
        ]
      }
    ],
    rubric: [
      {
        id: "r1",
        criterion: "Giải thích cơ chế RAG (11.C3.MR4a)",
        levels: [
          { score: 1, label: "Mức 1: Cần cố gắng", desc: "Chưa phân biệt được LLM thường và RAG, chưa nêu đúng 3 bước RAG." },
          { score: 2, label: "Mức 2: Đạt YCCĐ", desc: "Trình bày đúng định nghĩa RAG và 3 bước: Truy xuất – Tăng cường – Sinh câu trả lời." },
          { score: 3, label: "Mức 3: Xuất sắc", desc: "Giải thích sâu sắc lý do RAG triệt tiêu ảo giác thông tin và phân tích ưu/nhược điểm." }
        ]
      },
      {
        id: "r2",
        criterion: "Thao tác tra cứu RAG (11.C3.MR4b)",
        levels: [
          { score: 1, label: "Mức 1: Cần cố gắng", desc: "Chưa biết cách tải tệp PDF lên công cụ RAG hoặc không biết trích dẫn nguồn." },
          { score: 2, label: "Mức 2: Đạt YCCĐ", desc: "Tải tệp tài liệu thành công, viết Prompt tóm tắt và ghi đúng liên kết trích dẫn." },
          { score: 3, label: "Mức 3: Xuất sắc", desc: "Khai thác RAG thành thục, kiểm chứng chéo trích dẫn và phát hiện được lỗi nếu có." }
        ]
      },
      {
        id: "r3",
        criterion: "Thái độ & Liêm chính học thuật",
        levels: [
          { score: 1, label: "Mức 1: Cần cố gắng", desc: "Chép đè kết quả AI không đối chiếu nguồn." },
          { score: 2, label: "Mức 2: Đạt YCCĐ", desc: "Tuân thủ quy trình kiểm chứng nguồn tin." },
          { score: 3, label: "Mức 3: Xuất sắc", desc: "Minh bạch tuyệt đối, có Tuyên bố đính kèm AI và trích dẫn chuẩn xác." }
        ]
      }
    ]
  }
};
