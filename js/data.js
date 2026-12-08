// Dữ liệu bài học & ôn tập: Bài 7 (Tiết 7): Giới thiệu về RAG và tra cứu tài liệu
// Trường THPT Nguyễn Công Trứ — Tổ Tin học (Không sử dụng tệp ảnh, trình bày hoàn toàn bằng HTML/CSS/SVG)

window.LESSON_DATA = {
  meta: {
    school: "Trường THPT Nguyễn Công Trứ — Tổ Tin học",
    subject: "Trí tuệ nhân tạo Lớp 11 · Chủ đề 2, Bài 4",
    lessonTitle: "Bài 7 (Tiết 7): Giới thiệu về RAG và tra cứu tài liệu",
    subtitle: "Từ Căn phòng Khóa kín đến Thư viện Mở: Khắc phục Ảo giác thông tin của Mô hình ngôn ngữ lớn.",
    pptxPath: "assets/Bai7_Gioi_thieu_ve_RAG_va_tra_cuu_tai_lieu.pptx",
    indicators: [
      {
        code: "11.C3.MR4a",
        label: "Hiểu bản chất & 3 bước RAG",
        desc: "Giải thích khái niệm RAG, quy trình 3 bước (Truy xuất – Tăng cường – Sinh câu trả lời) và lý do RAG triệt tiêu ảo giác thông tin."
      },
      {
        code: "11.C3.MR4b",
        label: "Tra cứu & Kiểm chứng tài liệu",
        desc: "Thực hành cung cấp tài liệu cho RAG, đặt prompt truy xuất, tóm tắt luận điểm và đối chiếu nguồn trích dẫn."
      }
    ]
  },

  // 6 mạch kiến thức tự học tổng hợp từ nội dung 12 slide bài giảng
  knowledgeUnits: [
    {
      id: "ku-1",
      tag: "Kiến thức 1 · Bẫy thời gian",
      tone: "red",
      title: "Vì sao LLM thông thường mắc lỗi 'Ảo giác thông tin'?",
      summary: "LLM thường bị nhốt trong 'căn phòng khóa kín' ở thời điểm dữ liệu huấn luyện (Knowledge Cutoff). Khi gặp sự kiện mới (ví dụ mốc 12/6/2025 Việt Nam còn 34 đơn vị hành chính cấp tỉnh gồm 28 tỉnh và 6 thành phố), LLM vẫn tự tin trả lời số liệu cũ năm 2023 (63 đơn vị) hoặc dự đoán xác suất từ tiếp theo để bịa thông tin nghe trôi chảy."
    },
    {
      id: "ku-2",
      tag: "Kiến thức 2 · Bản chất RAG",
      tone: "blue",
      title: "RAG là gì? — Chiếc thẻ thư viện cho AI",
      summary: "RAG (Retrieval-Augmented Generation — Sinh câu trả lời tăng cường bằng truy xuất) kết hợp khả năng ngôn ngữ của LLM với việc tìm đọc tài liệu đáng tin cậy bên ngoài (Internet, PDF/Docx, CSDL nội bộ) trước khi trả lời. Nhờ dựa vào chứng cứ thực tế, RAG triệt tiêu hiện tượng ảo giác."
    },
    {
      id: "ku-3",
      tag: "Kiến thức 3 · Quy trình 3 bước",
      tone: "plum",
      title: "Động cơ 3 nhịp của kỹ thuật RAG",
      summary: "Bước 1 — Truy xuất (Retrieval): chuyển câu hỏi thành từ khóa dò tìm, quét kho dữ liệu ngoài để lấy đúng đoạn văn bản liên quan. Bước 2 — Tăng cường (Augmentation): ghép đoạn tài liệu vào Prompt gốc kèm lệnh khóa 'nếu không có thông tin, hãy nói không biết'. Bước 3 — Sinh câu trả lời (Generation): LLM biên tập mạch lạc và bắt buộc gắn chú thích nguồn [1], [2]."
    },
    {
      id: "ku-4",
      tag: "Kiến thức 4 · So sánh",
      tone: "green",
      title: "LLM thường vs. LLM kết hợp RAG",
      summary: "LLM thường chỉ dùng dữ liệu tĩnh cũ, không cập nhật thời gian thực, dễ ảo giác và hoạt động như 'hộp đen' không rõ nguồn. LLM + RAG bổ sung tri thức từ tệp ngoài/web theo thời gian thực, độ tin cậy cao và luôn minh bạch liên kết hoặc số trang trích dẫn."
    },
    {
      id: "ku-5",
      tag: "Kiến thức 5 · Hai mặt đồng xu",
      tone: "amber",
      title: "Hai nhược điểm cần cảnh giác khi dùng RAG",
      summary: "1) Garbage In, Garbage Out: nếu tài liệu nguồn sai, thiên vị hoặc lỗi thời, AI sẽ tóm tắt lại lời nói sai một cách trôi chảy. 2) Retrieval Error (Lỗi truy xuất): hệ thống có thể tìm trượt hoặc lấy nhầm đoạn không liên quan gây nhiễu câu trả lời."
    },
    {
      id: "ku-6",
      tag: "Kiến thức 6 · Thực hành chuẩn",
      tone: "navy",
      title: "3 thao tác chuẩn & Liêm chính học thuật",
      summary: "1) Kích hoạt Web Search hoặc Đính kèm tệp trước khi hỏi; 2) Nhập Prompt cụ thể yêu cầu tóm tắt và ghi rõ trang/đoạn trích dẫn; 3) Bắt buộc nhấp vào các chú thích [1], [2] để kiểm chứng chéo với tài liệu gốc. AI không thể thay thế tư duy kiểm chứng của con người."
    }
  ],

  // 12 Slide bài giảng mới (render HTML/CSS/SVG trực tiếp, không dùng ảnh)
  slides: [
    {
      id: 1,
      theme: "dark",
      kicker: "Trí tuệ nhân tạo Lớp 11 · Chủ đề 2, Bài 4",
      title: "Giới thiệu về RAG và tra cứu tài liệu",
      subtitle: "Từ Căn phòng Khóa kín đến Thư viện Mở: Khắc phục Ảo giác thông tin của Mô hình ngôn ngữ lớn.",
      layout: "cover",
      pillars: [
        { code: "R", name: "Retrieval (Truy xuất)", desc: "Tìm kiếm đoạn văn bản chính xác từ dữ liệu ngoài", color: "blue" },
        { code: "A", name: "Augmentation (Tăng cường)", desc: "Bơm ngữ cảnh thật vào Prompt gốc", color: "amber" },
        { code: "G", name: "Generation (Sinh câu trả lời)", desc: "Biên tập mạch lạc kèm chú thích trích dẫn", color: "plum" }
      ],
      takeaway: "Trường THPT Nguyễn Công Trứ — Tổ Tin học | Chỉ báo 11.C3.MR4a & 11.C3.MR4b"
    },
    {
      id: 2,
      theme: "light",
      kicker: "Hoạt động khởi động · Bẫy thời gian",
      title: "Thử thách kiểm chứng trực tiếp (Mốc 6/2025)",
      subtitle: "Đặt AI trước một sự kiện mới xảy ra sau thời điểm huấn luyện.",
      layout: "challenge",
      question: "Tính đến tháng 6 năm 2025, Việt Nam có bao nhiêu tỉnh và thành phố trực thuộc trung ương?",
      subPrompt: "Theo em, một AI thông thường (LLM chưa bật RAG) sẽ trả lời như thế nào? Chú ý mốc thời gian Năm 2025!",
      notes: [
        "Nhiều LLM được huấn luyện trên dữ liệu cũ năm 2023 (Knowledge Cutoff).",
        "Tình huống bạn Lan: Khi lập báo cáo kinh tế - xã hội 2025, LLM thường cũng trả số liệu cũ 2023 và dễ bịa thông tin."
      ],
      takeaway: "Câu hỏi thời gian thực là phép thử phơi bày giới hạn dữ liệu tĩnh của LLM."
    },
    {
      id: 3,
      theme: "light",
      kicker: "Vấn đề cốt lõi · Ảo giác AI",
      title: "Cạm bẫy của dữ liệu tĩnh",
      subtitle: "So sánh phản hồi giữa mô hình khép kín và mô hình tra cứu tài liệu.",
      layout: "compare-cards",
      leftCard: {
        badge: "❌ LLM thông thường (Dữ liệu 2023)",
        main: "Việt Nam có 63 đơn vị hành chính cấp tỉnh bao gồm 58 tỉnh và 5 thành phố trực thuộc trung ương...",
        detail: "Bị nhốt trong quá khứ tại thời điểm được huấn luyện, không thể tự nhìn ra thế giới hiện tại."
      },
      rightCard: {
        badge: "✅ LLM + RAG (Nghị quyết 12/6/2025)",
        main: "Theo Nghị quyết Quốc hội thông qua ngày 12/6/2025, Việt Nam có 34 đơn vị hành chính cấp tỉnh, gồm 28 tỉnh và 6 thành phố.",
        detail: "Đọc văn bản thực tế bên ngoài nên cập nhật chuẩn xác và có nguồn đối chiếu."
      },
      takeaway: "AI tự tin nói sai vì nó dự đoán xác suất từ tiếp theo khi thiếu dữ liệu mới."
    },
    {
      id: 4,
      theme: "light",
      kicker: "Giải pháp kỹ thuật · Chỉ báo 11.C3.MR4a",
      title: "Kỹ thuật R.A.G là gì?",
      subtitle: "Cấp cho AI một chiếc thẻ thư viện để tự đọc tài liệu đáng tin cậy trước khi trả lời.",
      layout: "rag-letters",
      letters: [
        { ch: "R", eng: "Retrieval", vi: "Truy xuất", desc: "Tìm đọc tài liệu liên quan từ kho dữ liệu bên ngoài (Internet, PDF/Docx, CSDL).", color: "blue" },
        { ch: "A", eng: "Augmented", vi: "Tăng cường", desc: "Ghép thông tin vừa truy xuất được vào khung ngữ cảnh (Prompt).", color: "amber" },
        { ch: "G", eng: "Generation", vi: "Sinh câu trả lời", desc: "Tạo câu trả lời tự nhiên dựa trên chứng cứ thực tế kèm trích dẫn.", color: "plum" }
      ],
      takeaway: "RAG = Sinh câu trả lời tăng cường bằng truy xuất — triệt tiêu hiện tượng ảo giác."
    },
    {
      id: 5,
      theme: "light",
      kicker: "Hình 4.2 SGK trang 33",
      title: "Sơ đồ động cơ: 3 bước hoạt động của RAG",
      subtitle: "Chuỗi xử lý liên hoàn từ Câu hỏi người dùng đến Kết quả có trích dẫn nguồn.",
      layout: "pipeline",
      steps: [
        { num: 1, title: "Truy xuất (Retrieval)", desc: "Tìm kiếm thông tin liên quan từ dữ liệu bên ngoài (Internet, tệp PDF).", color: "blue" },
        { num: 2, title: "Tăng cường (Augmentation)", desc: "Gộp thông tin vừa tìm được vào cùng với câu hỏi gốc.", color: "amber" },
        { num: 3, title: "Sinh câu trả lời (Generation)", desc: "Dựa trên dữ liệu đã gộp để tạo câu trả lời chính xác & đính kèm nguồn.", color: "plum" }
      ],
      takeaway: "Người dùng đặt câu hỏi → 1. Truy xuất → 2. Tăng cường → 3. Sinh câu trả lời → Kết quả minh bạch."
    },
    {
      id: 6,
      theme: "light",
      kicker: "Chi tiết Bước 1/3",
      title: "Bước 1: Truy xuất (Retrieval) — Rà quét và Trích xuất",
      subtitle: "Tìm đúng đoạn văn bản chứa thông tin cần thiết trong kho dữ liệu lớn.",
      layout: "step-detail",
      color: "blue",
      stepTag: "BƯỚC 1 · RETRIEVAL",
      bullets: [
        "Hệ thống biến câu hỏi của bạn thành các từ khóa hoặc đặc trưng ngữ nghĩa dò tìm.",
        "Quét qua hàng nghìn tài liệu từ dữ liệu bên ngoài (Internet, tệp PDF riêng, cơ sở dữ liệu nội bộ).",
        "Mục tiêu: Bỏ qua rác, chỉ lấy ra chính xác những đoạn văn bản (ngữ cảnh) liên quan nhất đến câu hỏi."
      ],
      takeaway: "Chất lượng tìm kiếm ở Bước 1 quyết định phần lớn độ chính xác của câu trả lời."
    },
    {
      id: 7,
      theme: "light",
      kicker: "Chi tiết Bước 2/3",
      title: "Bước 2: Tăng cường (Augmentation) — Bơm sự thật vào Prompt",
      subtitle: "Đóng gói Câu hỏi gốc và Tài liệu nguồn thành một Prompt đầy đủ bối cảnh.",
      layout: "augmentation",
      formula: [
        "[A] Tài liệu nguồn vừa truy xuất",
        "+",
        "[B] Câu hỏi gốc của bạn",
        "=",
        "Prompt mới đầy đủ bối cảnh"
      ],
      command: "Hệ thống tự động ra lệnh cho AI: Chỉ dựa vào đoạn tài liệu [A] sau đây, hãy trả lời câu hỏi [B] của người dùng. Nếu tài liệu không có thông tin, hãy nói là không biết.",
      takeaway: "Lệnh khóa phạm vi giúp ngăn LLM tự suy diễn ngoài dữ liệu cung cấp."
    },
    {
      id: 8,
      theme: "light",
      kicker: "Chi tiết Bước 3/3",
      title: "Bước 3: Sinh câu trả lời (Generation) — Đọc hiểu và Trình bày",
      subtitle: "LLM đóng vai trò biên tập viên chuyển hóa dữ liệu thành câu trả lời có chú thích.",
      layout: "step-detail",
      color: "plum",
      stepTag: "BƯỚC 3 · GENERATION",
      bullets: [
        "Mô hình ngôn ngữ lớn (LLM) đọc hiểu Prompt đã được tăng cường sự thật.",
        "Sử dụng khả năng ngôn ngữ tự nhiên để tóm tắt, diễn đạt lại thông tin mạch lạc.",
        "Kết quả: Câu trả lời không chỉ chính xác mà còn BẮT BUỘC minh bạch nguồn gốc (Footnote [1], [2] trích dẫn link hoặc số trang tài liệu)."
      ],
      takeaway: "Mỗi luận điểm sinh ra đều phải đi kèm dấu vết nguồn để người học kiểm tra."
    },
    {
      id: 9,
      theme: "light",
      kicker: "Bảng 4.1 SGK trang 35",
      title: "Trận chiến khái niệm: LLM thường vs. LLM + RAG",
      subtitle: "Đối chiếu sự khác biệt cốt lõi trên 4 tiêu chí đánh giá.",
      layout: "table",
      rows: [
        ["Nguồn tri thức", "Chỉ dựa vào tập dữ liệu huấn luyện tĩnh cũ", "Kết hợp LLM với tệp ngoài (PDF/Docx), Web, CSDL"],
        ["Tính cập nhật", "Lạc hậu (kẹt ở năm huấn luyện cuối cùng)", "Cập nhật thời gian thực theo tài liệu mới nhất"],
        ["Độ tin cậy & Trích dẫn", "Dễ bị ảo giác, 'hộp đen' không rõ nguồn", "Chính xác cao, rõ ràng trích dẫn URL / số trang"],
        ["Ưu & Nhược điểm", "Nhanh nhưng rủi ro sai lệch dữ liệu mới", "Giảm ảo giác; phụ thuộc nguồn đầu vào & truy xuất"]
      ],
      takeaway: "RAG khắc phục điểm yếu dữ liệu cũ và hộp đen của LLM thông thường."
    },
    {
      id: 10,
      theme: "dark",
      kicker: "Tư duy phản biện · Giới hạn kỹ thuật",
      title: "Hai mặt của đồng xu: Nhược điểm của RAG",
      subtitle: "RAG không hoàn hảo tuyệt đối — luôn tồn tại hai rủi ro kỹ thuật lớn.",
      layout: "flaws",
      flaws: [
        {
          title: "⚠️ Phụ thuộc chất lượng dữ liệu nguồn (Garbage In, Garbage Out)",
          desc: "Nếu tài liệu RAG tra cứu chứa thông tin sai, thiên vị hoặc lỗi thời, AI sẽ tóm tắt lại một lời nói sai rất trôi chảy."
        },
        {
          title: "⚠️ Rủi ro lỗi truy xuất (Retrieval Error)",
          desc: "Hệ thống có thể tìm trượt (không thấy nội dung dù tài liệu có) hoặc lấy nhầm đoạn không liên quan, gây nhiễu loạn câu trả lời."
        }
      ],
      takeaway: "Chọn nguồn tin cậy và kiểm chứng kết quả là trách nhiệm không thể bỏ qua."
    },
    {
      id: 11,
      theme: "light",
      kicker: "Chỉ báo 11.C3.MR4b · Thao tác thực tế",
      title: "Hướng dẫn thao tác cơ bản trên giao diện RAG",
      subtitle: "Ba bước thực hành trên NotebookLM, Google AI Studio hoặc ChatGPT Search.",
      layout: "steps-list",
      items: [
        { num: 1, title: "Kích hoạt RAG (🌐 / 📎)", desc: "Nhấn vào biểu tượng Web Search (🌐) hoặc nút Đính kèm tệp (📎) trước khi chat." },
        { num: 2, title: "Nhập Prompt cụ thể", desc: "Yêu cầu tóm tắt 3 luận điểm chính và bắt buộc đính kèm số trang / đoạn trích dẫn tương ứng." },
        { num: 3, title: "Kiểm chứng (Quan trọng nhất)", desc: "Tuyệt đối không copy mù quáng. BẮT BUỘC click vào các con số chú thích [1], [2] để đối chiếu tài liệu gốc!" }
      ],
      takeaway: "Luôn thực hiện bước 3 để bảo đảm liêm chính học thuật."
    },
    {
      id: 12,
      theme: "dark",
      kicker: "Tổng kết bài học",
      title: "Ghi nhớ cốt lõi (Takeaways)",
      subtitle: "Trí tuệ nhân tạo hỗ trợ tra cứu, nhưng con người giữ quyền kiểm chứng sự thật.",
      layout: "takeaway",
      bullets: [
        "RAG là Cây cầu: Kết nối bộ não ngôn ngữ của AI với kho tàng tri thức cập nhật của thế giới thực.",
        "Quy trình 3 nhịp: Truy xuất (Tìm kiếm) → Tăng cường (Gộp ngữ cảnh) → Sinh (Trả lời có trích dẫn)."
      ],
      quote: "RAG triệt tiêu ảo giác công nghệ, nhưng nó phụ thuộc vào dữ liệu đầu vào. Sự thật cuối cùng luôn nằm ở kỹ năng kiểm chứng nguồn (Fact-checking) của chính bạn! Trí tuệ nhân tạo không thể thay thế Trí tuệ con người.",
      takeaway: "Hoàn thành các bài tập ôn tập & thực hành bên dưới để nộp kết quả cho cô!"
    }
  ],

  // HOẠT ĐỘNG ÔN TẬP 1: 8 CÂU TRẮC NGHIỆM
  quizQuestions: [
    {
      id: "q1",
      question: "Vì sao một mô hình ngôn ngữ lớn (LLM) thông thường dễ bị 'ảo giác thông tin' khi trả lời về sự kiện năm 2025?",
      options: [
        "Vì LLM chỉ đọc được định dạng ảnh chứ không đọc được văn bản.",
        "Vì dữ liệu huấn luyện có điểm dừng (Knowledge Cutoff) và LLM dự đoán xác suất từ tiếp theo khi thiếu dữ liệu mới.",
        "Vì người dùng đặt câu hỏi bằng tiếng Việt có dấu.",
        "Vì tốc độ mạng Internet tại phòng máy chưa đủ nhanh."
      ],
      correctIndex: 1,
      explanation: "LLM thông thường bị khóa ở thời điểm dữ liệu huấn luyện cũ (ví dụ năm 2023). Khi thiếu dữ liệu mới, cơ chế dự đoán xác suất token khiến nó tạo ra câu trả lời trôi chảy nhưng sai sự thật."
    },
    {
      id: "q2",
      question: "Trong ví dụ 'Bẫy thời gian' tháng 6/2025, sự khác biệt giữa LLM thường và LLM + RAG khi hỏi về số đơn vị hành chính cấp tỉnh của Việt Nam là gì?",
      options: [
        "Cả hai đều trả lời 63 tỉnh thành vì không đọc văn bản mới.",
        "LLM thường trả lời 63 đơn vị (dữ liệu cũ 2023), còn LLM + RAG tra cứu Nghị quyết 12/6/2025 để trả lời đúng 34 đơn vị (28 tỉnh, 6 thành phố).",
        "LLM thường trả lời 'không biết', còn RAG tự đoán một con số ngẫu nhiên.",
        "LLM + RAG xóa toàn bộ dữ liệu cũ của LLM để cài lại từ đầu."
      ],
      correctIndex: 1,
      explanation: "Slide 3 chỉ rõ: LLM thường kẹt ở mốc 63 đơn vị (2023), trong khi LLM + RAG tra cứu Nghị quyết Quốc hội 12/6/2025 để đưa ra con số chuẩn xác 34 đơn vị."
    },
    {
      id: "q3",
      question: "Thuật ngữ RAG (Retrieval-Augmented Generation) được dịch chính xác sang tiếng Việt là gì?",
      options: [
        "Sinh câu trả lời tăng cường bằng truy xuất",
        "Tự động sao chép dữ liệu từ mạng xã hội",
        "Huấn luyện lại toàn bộ mô hình ngôn ngữ lớn",
        "Phân loại hình ảnh bằng trí tuệ nhân tạo"
      ],
      correctIndex: 0,
      explanation: "Retrieval (Truy xuất) + Augmented (Tăng cường) + Generation (Sinh câu trả lời) = Sinh câu trả lời tăng cường bằng truy xuất."
    },
    {
      id: "q4",
      question: "Trình tự 3 bước hoạt động đúng của kỹ thuật RAG là gì?",
      options: [
        "Sinh câu trả lời → Tăng cường → Truy xuất",
        "Tăng cường → Truy xuất → Sinh câu trả lời",
        "Truy xuất (Retrieval) → Tăng cường (Augmentation) → Sinh câu trả lời (Generation)",
        "Nhập câu hỏi → Bỏ qua tài liệu → Đoán câu trả lời"
      ],
      correctIndex: 2,
      explanation: "Động cơ RAG gồm 3 nhịp nối tiếp: 1. Truy xuất đoạn liên quan → 2. Tăng cường (bơm vào Prompt) → 3. Sinh câu trả lời kèm trích dẫn."
    },
    {
      id: "q5",
      question: "Trong Bước 2 (Tăng cường / Augmentation), hệ thống chèn chỉ thị nào vào Prompt để hạn chế AI bịa đặt thông tin?",
      options: [
        "Hãy bịa thêm số liệu nếu trong tài liệu chưa có.",
        "Chỉ dựa vào đoạn tài liệu [A] sau đây để trả lời; nếu tài liệu không có thông tin, hãy nói là không biết.",
        "Ẩn toàn bộ liên kết nguồn để câu trả lời ngắn gọn hơn.",
        "Chỉ dùng trí nhớ năm 2023, bỏ qua tệp PDF đính kèm."
      ],
      correctIndex: 1,
      explanation: "Slide 7 nhấn mạnh: hệ thống đóng gói tài liệu [A] + câu hỏi [B] kèm lệnh chỉ dựa vào [A] và phải thừa nhận 'không biết' nếu thiếu dữ kiện."
    },
    {
      id: "q6",
      question: "Vì sao LLM thông thường hay được ví là một 'hộp đen' (Black box) so với LLM + RAG?",
      options: [
        "Vì giao diện của LLM luôn có màu đen.",
        "Vì người dùng không biết mô hình lấy thông tin từ tài liệu hay nguồn gốc nào.",
        "Vì LLM thường không thể chạy trên máy tính cá nhân.",
        "Vì LLM thường chỉ hoạt động vào ban đêm."
      ],
      correctIndex: 1,
      explanation: "Slide 9 đối chiếu: LLM thường là 'hộp đen' không minh bạch nguồn gốc, còn LLM + RAG cung cấp rõ trích dẫn URL hoặc tệp/trang tài liệu."
    },
    {
      id: "q7",
      question: "Cặp nhược điểm lớn nhất của kỹ thuật RAG được nêu trong phần 'Hai mặt của đồng xu' là gì?",
      options: [
        "Chỉ chạy được trên điện thoại và không hỗ trợ tiếng Việt.",
        "Phụ thuộc chất lượng dữ liệu nguồn (Garbage In, Garbage Out) và Rủi ro lỗi truy xuất (Retrieval Error).",
        "Không thể đọc tệp PDF và luôn chạy chậm gấp 100 lần.",
        "Không có khả năng tóm tắt văn bản."
      ],
      correctIndex: 1,
      explanation: "Slide 10 phân tích rõ hai nhược điểm của RAG: nguồn đầu vào sai thì đầu ra sai (Garbage In, Garbage Out) và tìm trượt/lấy nhầm đoạn (Retrieval Error)."
    },
    {
      id: "q8",
      question: "Thao tác nào được xem là 'quan trọng nhất' ở Bước 3 khi sử dụng giao diện công cụ RAG?",
      options: [
        "Sao chép ngay toàn bộ đoạn văn AI vừa tạo mà không cần đọc lại.",
        "Tắt kết nối Internet sau khi AI trả lời.",
        "Bắt buộc nhấp vào các con số chú thích siêu liên kết [1], [2] để kiểm chứng tài liệu gốc.",
        "Đổi phông chữ câu trả lời sang cỡ chữ nhỏ hơn."
      ],
      correctIndex: 2,
      explanation: "Slide 11 & 12 khẳng định: Sự thật cuối cùng nằm ở kỹ năng kiểm chứng nguồn (Fact-checking) bằng cách nhấp đối chiếu trực tiếp chú thích [1], [2]."
    }
  ],

  // HOẠT ĐỘNG ÔN TẬP 2: Ô CHỮ BÍ MẬT (7 HÀNG NGANG + TỪ KHÓA HÀNG DỌC "THUVIEN" TẠI CỘT 7)
  crossword: {
    totalCols: 14,
    keyCol: 7,
    keywordDisplay: "THƯ VIỆN",
    keywordMeaning: "RAG cấp cho AI một chiếc thẻ THƯ VIỆN để chuyển từ 'Căn phòng Khóa kín' sang 'Thư viện Mở'.",
    rows: [
      {
        num: 1,
        answer: "TRUYXUAT",
        display: "TRUY XUẤT",
        startCol: 0,
        keyIndex: 7,
        clue: "Bước 1 của RAG: rà quét kho dữ liệu bên ngoài để trích lấy các đoạn thông tin liên quan nhất (8 chữ cái, 2 tiếng)."
      },
      {
        num: 2,
        answer: "THUCTE",
        display: "THỰC TẾ",
        startCol: 6,
        keyIndex: 1,
        clue: "RAG triệt tiêu hiện tượng ảo giác nhờ trả lời dựa trên chứng cứ ... thay vì đoán mò (6 chữ cái, 2 tiếng)."
      },
      {
        num: 3,
        answer: "TANGCUONG",
        display: "TĂNG CƯỜNG",
        startCol: 2,
        keyIndex: 5,
        clue: "Bước 2 của RAG: bơm thông tin nguồn vừa tìm được vào Prompt gốc để bổ sung ngữ cảnh (9 chữ cái, 2 tiếng)."
      },
      {
        num: 4,
        answer: "VANBAN",
        display: "VĂN BẢN",
        startCol: 7,
        keyIndex: 0,
        clue: "Hệ thống lọc rác để chỉ giữ lại những đoạn ... phù hợp nhất với câu hỏi người dùng (6 chữ cái, 2 tiếng)."
      },
      {
        num: 5,
        answer: "TRICHDAN",
        display: "TRÍCH DẪN",
        startCol: 5,
        keyIndex: 2,
        clue: "Các chú thích [1], [2] hoặc siêu liên kết nguồn đi kèm câu trả lời của RAG để đối chiếu (8 chữ cái, 2 tiếng)."
      },
      {
        num: 6,
        answer: "KIEMCHUNG",
        display: "KIỂM CHỨNG",
        startCol: 5,
        keyIndex: 2,
        clue: "Kỹ năng quan trọng nhất của con người (Fact-checking) khi đọc kết quả từ AI (9 chữ cái, 2 tiếng)."
      },
      {
        num: 7,
        answer: "HOPDEN",
        display: "HỘP ĐEN",
        startCol: 2,
        keyIndex: 5,
        clue: "Ví von dành cho LLM thông thường vì người dùng không biết AI lấy thông tin từ nguồn nào (6 chữ cái, 2 tiếng)."
      }
    ]
  },

  // HOẠT ĐỘNG ÔN TẬP 3: NỐI CỘT KHÁI NIỆM (6 CẶP)
  matchingPairs: [
    {
      id: "m1",
      leftCode: "A",
      left: "Knowledge Cutoff (Điểm dừng tri thức)",
      rightCode: "4",
      right: "Mốc thời gian dữ liệu huấn luyện cuối cùng khiến LLM thường bị lạc hậu trước sự kiện mới."
    },
    {
      id: "m2",
      leftCode: "B",
      left: "Bước 1: Truy xuất (Retrieval)",
      rightCode: "2",
      right: "Biến câu hỏi thành từ khóa dò tìm, quét tệp PDF/Web để lấy đúng đoạn văn bản liên quan."
    },
    {
      id: "m3",
      leftCode: "C",
      left: "Bước 2: Tăng cường (Augmentation)",
      rightCode: "6",
      right: "Gộp đoạn tài liệu nguồn và câu hỏi gốc thành Prompt mới kèm lệnh không suy diễn."
    },
    {
      id: "m4",
      leftCode: "D",
      left: "Bước 3: Sinh câu trả lời (Generation)",
      rightCode: "1",
      right: "LLM đóng vai biên tập viên đọc Prompt tăng cường và viết câu trả lời có chú thích [1], [2]."
    },
    {
      id: "m5",
      leftCode: "E",
      left: "Garbage In, Garbage Out",
      rightCode: "3",
      right: "Tài liệu đầu vào sai lệch hoặc lỗi thời khiến AI tóm tắt lại thông tin sai một cách trôi chảy."
    },
    {
      id: "m6",
      leftCode: "F",
      left: "Retrieval Error (Lỗi truy xuất)",
      rightCode: "5",
      right: "Hệ thống tìm trượt đoạn đúng hoặc lấy nhầm đoạn không liên quan gây nhiễu câu trả lời."
    }
  ],

  // HOẠT ĐỘNG ÔN TẬP 4: SƠ ĐỒ 3 BƯỚC & PHÂN LOẠI LLM THƯỜNG VS LLM + RAG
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

  classifyItems: [
    {
      id: "cl1",
      text: "Chỉ dựa vào tập dữ liệu huấn luyện tĩnh cũ, kẹt ở năm huấn luyện cuối cùng.",
      correct: "llm"
    },
    {
      id: "cl2",
      text: "Cập nhật thông tin thời gian thực bằng cách đọc tin tức hoặc tệp PDF mới nhất.",
      correct: "rag"
    },
    {
      id: "cl3",
      text: "Dễ gặp ảo giác (tự tin bịa đặt khi thiếu dữ liệu) và hoạt động như 'hộp đen'.",
      correct: "llm"
    },
    {
      id: "cl4",
      text: "Độ chính xác cao dựa trên ngữ cảnh thực tế, kèm link hoặc số trang trích dẫn [1], [2].",
      correct: "rag"
    },
    {
      id: "cl5",
      text: "Phản hồi nhanh nhưng rủi ro sai lệch cao đối với sự kiện sau ngày huấn luyện.",
      correct: "llm"
    },
    {
      id: "cl6",
      text: "Giảm ảo giác mạnh mẽ nhưng phụ thuộc chất lượng tài liệu đầu vào và khâu truy xuất.",
      correct: "rag"
    }
  ],

  // DỮ LIỆU PHÒNG LAB THỰC HÀNH RAG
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
          text: "Việt Nam đã ký kết và thực thi 16 hiệp định thương mại tự do (FTA) thế hệ mới như CPTPP, EVFTA, RCEP; mở rộng quan hệ thương mại với hơn 230 quốc gia và vùng lãnh thổ."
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
      text: "Dựa vào tài liệu được cung cấp, hãy tóm tắt 3 luận điểm chính về thành tựu phát triển kinh tế và đính kèm số trang/đoạn trích dẫn tương ứng."
    },
    {
      id: "prompt-2025",
      label: "Thử thách Bẫy thời gian (Tháng 6/2025)",
      text: "Tính đến tháng 6 năm 2025, Việt Nam có bao nhiêu tỉnh và thành phố trực thuộc trung ương?"
    },
    {
      id: "prompt-unknown",
      label: "Kiểm tra nguyên tắc trung thực (Ngoài tài liệu)",
      text: "Giá cổ phiếu công ty X ngày mai sẽ tăng bao nhiêu phần trăm?"
    },
    {
      id: "prompt-factcheck",
      label: "Thử thách săn lỗi trích dẫn (Fact-Check)",
      text: "Tóm tắt 3 thành tựu nổi bật về kinh tế - xã hội năm 2025 và ghi rõ số trang trích dẫn để em kiểm chứng.",
      factCheckTrap: true
    }
  ],

  teacherData: {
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
          { score: 1, label: "Mức 1: Cần cố gắng", desc: "Chưa biết cách tải/chọn tài liệu trên công cụ RAG hoặc không biết trích dẫn nguồn." },
          { score: 2, label: "Mức 2: Đạt YCCĐ", desc: "Truy xuất tài liệu thành công, viết Prompt tóm tắt và ghi đúng liên kết/trang trích dẫn." },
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
