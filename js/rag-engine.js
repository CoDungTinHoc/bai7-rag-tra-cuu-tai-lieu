// Bộ mô phỏng động cơ RAG chạy hoàn toàn phía trình duyệt (Client-side)
// Hỗ trợ tìm kiếm tiếng Việt có dấu & không dấu, chunking tài liệu .txt/.md,
// dựng Augmented Prompt thật và tạo trích dẫn tương tác [1], [2], [3].

window.RagEngine = (function () {
  const STOP_WORDS = new Set([
    "la", "va", "cua", "cac", "nhung", "trong", "cho", "voi", "ve", "duoc",
    "hay", "tu", "den", "bao", "nhieu", "co", "khong", "nhu", "the", "nao",
    "gi", "tai", "sao", "vi", "o", "tai", "mot", "nhung", "khi", "ma", "de",
    "bang", "theo", "du", "lieu", "cung", "cap", "tren", "duoi", "nay", "do",
    "em", "ban", "toi", "chinh", "tom", "tat", "dinh", "kem", "tuong", "ung",
    "so", "trang", "doan", "trich", "dan"
  ]);

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeVi(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/đ/g, "d")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function tokenize(str) {
    const norm = normalizeVi(str);
    if (!norm) return [];
    return norm
      .split(" ")
      .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  }

  function chunkUserText(filename, rawText) {
    const cleaned = String(rawText || "").replace(/\r\n/g, "\n").trim();
    const rawParas = cleaned
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    const paragraphs = rawParas.length
      ? rawParas
      : cleaned
          .split(/\n+/)
          .map((p) => p.trim())
          .filter(Boolean);

    const docId = "custom-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
    const chunks = [];
    let currentIndex = 0;

    for (let i = 0; i < paragraphs.length; i++) {
      const text = paragraphs[i];
      if (text.length > 480) {
        const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
        let buffer = "";
        for (const s of sentences) {
          if ((buffer + " " + s).trim().length > 420 && buffer) {
            currentIndex++;
            chunks.push({
              id: `${docId}-c${currentIndex}`,
              page: Math.ceil(currentIndex / 2),
              paragraph: ((currentIndex - 1) % 2) + 1,
              heading: `Đoạn trích ${currentIndex} (${filename})`,
              text: buffer.trim()
            });
            buffer = s;
          } else {
            buffer = (buffer + " " + s).trim();
          }
        }
        if (buffer) {
          currentIndex++;
          chunks.push({
            id: `${docId}-c${currentIndex}`,
            page: Math.ceil(currentIndex / 2),
            paragraph: ((currentIndex - 1) % 2) + 1,
            heading: `Đoạn trích ${currentIndex} (${filename})`,
            text: buffer.trim()
          });
        }
      } else {
        currentIndex++;
        chunks.push({
          id: `${docId}-c${currentIndex}`,
          page: Math.ceil(currentIndex / 2),
          paragraph: ((currentIndex - 1) % 2) + 1,
          heading: `Đoạn trích ${currentIndex} (${filename})`,
          text
        });
      }
    }

    return {
      id: docId,
      title: filename,
      category: "Tệp học sinh vừa tải lên",
      badge: "Tài liệu cá nhân",
      isUnverified: false,
      isCustom: true,
      chunks: chunks.length
        ? chunks
        : [
            {
              id: `${docId}-c1`,
              page: 1,
              paragraph: 1,
              heading: `Nội dung tệp ${filename}`,
              text: cleaned || "(Tệp không có nội dung văn bản)"
            }
          ]
    };
  }

  function scoreChunk(query, chunk, doc) {
    const qNorm = normalizeVi(query);
    const qTokens = tokenize(query);
    const haystackNorm = normalizeVi(`${doc.title} ${chunk.heading} ${chunk.text}`);

    let score = 0;

    // Ưu tiên khớp cụm từ đặc biệt trong bài học
    const specialPhrases = [
      { key: "tinh", bonus: 3 },
      { key: "thanh pho", bonus: 3 },
      { key: "2025", bonus: 4 },
      { key: "kinh te", bonus: 3 },
      { key: "thanh tuu", bonus: 3 },
      { key: "luan diem", bonus: 3 },
      { key: "gdp", bonus: 4 },
      { key: "xuat nhap khau", bonus: 4 },
      { key: "doi moi", bonus: 4 },
      { key: "hanh chinh", bonus: 4 },
      { key: "34", bonus: 3 },
      { key: "fdi", bonus: 4 }
    ];

    for (const sp of specialPhrases) {
      if (qNorm.includes(sp.key) && haystackNorm.includes(sp.key)) {
        score += sp.bonus;
      }
    }

    let matchedTerms = 0;
    for (const tok of qTokens) {
      if (haystackNorm.includes(tok)) {
        matchedTerms++;
        score += tok.length >= 4 ? 2.4 : 1.5;
      }
    }

    // Nếu câu hỏi yêu cầu tóm tắt 3 luận điểm chính về thành tựu kinh tế
    const isEconomicSummary =
      (qNorm.includes("3 luan diem") || qNorm.includes("3 thanh tuu") || qNorm.includes("thanh tuu") || qNorm.includes("kinh te")) &&
      (doc.id === "doc-ktxh-2025" || doc.id === "doc-lichsu-doimoi" || doc.isCustom);

    if (isEconomicSummary) {
      score += 3.5;
    }

    const ratio = qTokens.length ? matchedTerms / qTokens.length : 0;
    const confidence = Math.min(98, Math.max(22, Math.round(score * 7.5 + ratio * 25)));

    return { score, matchedTerms, confidence };
  }

  function buildLlmOnlyResponse(query) {
    const qNorm = normalizeVi(query);

    if (qNorm.includes("tinh") || qNorm.includes("thanh pho") || qNorm.includes("don vi hanh chinh")) {
      return {
        mode: "llm",
        status: "hallucination",
        statusLabel: "Cảnh báo: Dữ liệu cũ (Knowledge Cutoff 2023) · Không có trích dẫn",
        answerBlocks: [
          {
            type: "paragraph",
            text: "Việt Nam hiện có 63 đơn vị hành chính cấp tỉnh, bao gồm 58 tỉnh và 5 thành phố trực thuộc trung ương (Hà Nội, TP. Hồ Chí Minh, Hải Phòng, Đà Nẵng, Cần Thơ)."
          },
          {
            type: "warning",
            text: "Vì mô hình LLM thông thường bị 'nhốt' ở mốc dữ liệu huấn luyện cũ năm 2023 và không đọc tài liệu bên ngoài, câu trả lời nghe rất tự tin nhưng đã sai lệch so với mốc tháng 6/2025."
          }
        ],
        retrieved: [],
        augmentedPrompt: "(Không áp dụng — LLM thường chỉ nhận câu hỏi gốc và đoán câu trả lời từ bộ nhớ trọng số tĩnh.)"
      };
    }

    if (qNorm.includes("co phieu") || qNorm.includes("ngay mai")) {
      return {
        mode: "llm",
        status: "hallucination",
        statusLabel: "Rủi ro Ảo giác thông tin · Không có nguồn đối chiếu",
        answerBlocks: [
          {
            type: "paragraph",
            text: "Theo xu hướng thị trường gần đây, cổ phiếu công ty X dự kiến sẽ tăng khoảng 3,5% đến 4,2% vào phiên giao dịch ngày mai nhờ lực cầu tích cực..."
          },
          {
            type: "warning",
            text: "Khi thiếu dữ liệu thực tế và không bị ràng buộc bởi lệnh RAG, LLM thường dự đoán xác suất từ tiếp theo để 'bịa' ra số liệu nghe hợp lý."
          }
        ],
        retrieved: [],
        augmentedPrompt: "(Không áp dụng — Không có bước Truy xuất và Tăng cường ngữ cảnh.)"
      };
    }

    return {
      mode: "llm",
      status: "hallucination",
      statusLabel: "Trả lời từ bộ nhớ tĩnh · Thiếu số liệu 2025 & Không có trích dẫn [?]",
      answerBlocks: [
        {
          type: "paragraph",
          text: "Việt Nam đã đạt nhiều thành tựu phát triển kinh tế quan trọng trong giai đoạn 2020–2023, duy trì tăng trưởng ổn định, đẩy mạnh xuất khẩu nông sản và thu hút vốn đầu tư nước ngoài."
        },
        {
          type: "warning",
          text: "Nhược điểm dễ thấy: Mô hình không thể đọc tệp báo cáo năm 2025 bạn đang có, số liệu chung chung theo trí nhớ cũ và hoàn toàn không cung cấp số trang hay đoạn trích dẫn để kiểm chứng."
        }
      ],
      retrieved: [],
      augmentedPrompt: "(Không áp dụng — LLM thông thường không truy cập được tài liệu bạn đính kèm.)"
    };
  }

  function runRagQuery({ query, mode, activeDocs, factCheckMode }) {
    const trimmed = String(query || "").trim();
    if (!trimmed) {
      return null;
    }

    if (mode === "llm") {
      return buildLlmOnlyResponse(trimmed);
    }

    if (!activeDocs || activeDocs.length === 0) {
      return {
        mode: "rag",
        status: "no-docs",
        statusLabel: "Chưa đính kèm tài liệu nguồn nào",
        answerBlocks: [
          {
            type: "warning",
            text: "Bạn đang bật chế độ RAG nhưng chưa chọn tài liệu nào ở cột bên trái. Hãy tích chọn ít nhất 1 tài liệu mẫu hoặc tải tệp .txt/.md lên trước khi truy xuất!"
          }
        ],
        retrieved: [],
        augmentedPrompt: "System: Bạn chưa cung cấp ngữ cảnh tài liệu nào."
      };
    }

    // Bước 1: Truy xuất (Retrieval)
    const candidates = [];
    for (const doc of activeDocs) {
      for (const chunk of doc.chunks) {
        const res = scoreChunk(trimmed, chunk, doc);
        candidates.push({
          docId: doc.id,
          docTitle: doc.title,
          isUnverified: Boolean(doc.isUnverified),
          chunk,
          score: res.score,
          matchedTerms: res.matchedTerms,
          confidence: res.confidence
        });
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    const retrieved = candidates.filter((c) => c.score >= 3.2).slice(0, 3);

    // Trường hợp ngoài phạm vi tài liệu
    if (retrieved.length === 0) {
      const augmentedPrompt = [
        "[SYSTEM INSTRUCTION]",
        "Chỉ dựa vào các đoạn tài liệu sau đây để trả lời câu hỏi của người dùng.",
        "Nếu tài liệu không có thông tin, hãy nói rõ là KHÔNG BIẾT và không tự suy diễn.",
        "",
        "[NGỮ CẢNH TRUY XUẤT ĐƯỢC]",
        "(Không tìm thấy đoạn văn bản nào đạt ngưỡng liên quan trong các tài liệu đang đính kèm.)",
        "",
        `[CÂU HỎI GỐC]: ${trimmed}`
      ].join("\n");

      return {
        mode: "rag",
        status: "not-found",
        statusLabel: "Trung thực theo nguyên tắc RAG · Không suy diễn ngoài tài liệu",
        answerBlocks: [
          {
            type: "paragraph",
            text: "Tôi không tìm thấy thông tin về nội dung bạn hỏi trong các tài liệu đang được đính kèm."
          },
          {
            type: "info",
            text: "Đây là hành vi đúng của RAG (Slide 7): thay vì 'ảo giác' bịa đặt số liệu như LLM thông thường, hệ thống tuân thủ mệnh lệnh nói 'không biết' khi nguồn tài liệu không chứa dữ kiện."
          }
        ],
        retrieved: [],
        augmentedPrompt
      };
    }

    // Bước 2: Tăng cường (Augmentation)
    const contextLines = retrieved.map((item, idx) => {
      const tag = String.fromCharCode(65 + idx); // A, B, C
      return `[Tài liệu ${tag} | ${item.docTitle} | Trang ${item.chunk.page}, Đoạn ${item.chunk.paragraph}]:\n"${item.chunk.text}"`;
    });

    const augmentedPrompt = [
      "[SYSTEM INSTRUCTION]",
      "Chỉ dựa vào các đoạn tài liệu sau đây để trả lời câu hỏi của người dùng.",
      "Bắt buộc gắn chú thích [1], [2], [3] tương ứng trang/đoạn gốc. Nếu thiếu thông tin, hãy nói không biết.",
      "",
      "[NGỮ CẢNH ĐÃ TRUY XUẤT]",
      ...contextLines,
      "",
      `[CÂU HỎI GỐC]: ${trimmed}`
    ].join("\n");

    // Kiểm tra xem có chứa nguồn nhiễu chưa kiểm chứng không (Garbage In, Garbage Out)
    const hasUnverified = retrieved.some((r) => r.isUnverified);

    // Bước 3: Sinh câu trả lời (Generation)
    const qNorm = normalizeVi(trimmed);
    const answerBlocks = [];
    let hasIntentionalError = false;

    const citations = retrieved.map((item, idx) => {
      // Nếu bật chế độ săn lỗi Fact-Check và có >= 2 đoạn, cố ý ghi sai số trang ở trích dẫn [2]
      const spoofPage = factCheckMode && idx === 1;
      if (spoofPage) hasIntentionalError = true;
      return {
        index: idx + 1,
        docId: item.docId,
        docTitle: item.docTitle,
        chunkId: item.chunk.id,
        actualPage: item.chunk.page,
        actualParagraph: item.chunk.paragraph,
        displayedPage: spoofPage ? item.chunk.page + 7 : item.chunk.page,
        displayedParagraph: item.chunk.paragraph,
        isSpoofed: spoofPage
      };
    });

    if (hasUnverified) {
      const badItem = retrieved.find((r) => r.isUnverified);
      const badCit = citations.find((c) => c.docId === badItem.docId);
      answerBlocks.push({
        type: "warning",
        text: "Cảnh báo Garbage In, Garbage Out (Slide 10): Bạn đang bật một tài liệu chưa kiểm chứng! AI vẫn tóm tắt trôi chảy nhưng nội dung bị sai lệch theo nguồn gốc:"
      });
      answerBlocks.push({
        type: "bullet",
        lead: "Thông tin sai lệch từ nguồn trôi nổi:",
        text: badItem.chunk.text,
        citation: badCit
      });
    } else if (qNorm.includes("tinh") || qNorm.includes("thanh pho") || qNorm.includes("don vi")) {
      const cit1 = citations[0];
      answerBlocks.push({
        type: "paragraph",
        text: "Theo Nghị quyết được Quốc hội thông qua ngày 12/6/2025, tính đến tháng 6/2025 Việt Nam có 34 đơn vị hành chính cấp tỉnh, gồm 28 tỉnh và 6 thành phố trực thuộc trung ương.",
        citation: cit1
      });
      if (citations[1]) {
        answerBlocks.push({
          type: "paragraph",
          text: "Con số này thay đổi so với mốc cũ năm 2023 là 63 đơn vị hành chính cấp tỉnh (58 tỉnh và 5 thành phố).",
          citation: citations[1]
        });
      }
    } else if (qNorm.includes("3 luan diem") || qNorm.includes("luan diem") || qNorm.includes("thanh tuu") || qNorm.includes("tom tat")) {
      answerBlocks.push({
        type: "paragraph",
        text: "Dựa trên tài liệu được cung cấp, dưới đây là các luận điểm chính về thành tựu phát triển kinh tế:"
      });
      retrieved.forEach((item, idx) => {
        const cit = citations[idx];
        const summaryText =
          factCheckMode && idx === 1
            ? `${item.chunk.text} (Lưu ý: AI tự ghi chú ở Trang ${cit.displayedPage}!)`
            : item.chunk.text;
        answerBlocks.push({
          type: "bullet",
          lead: `Luận điểm ${idx + 1} (${item.chunk.heading}):`,
          text: summaryText,
          citation: cit
        });
      });
    } else {
      answerBlocks.push({
        type: "paragraph",
        text: "Dựa trên các đoạn tài liệu đã truy xuất, hệ thống tổng hợp được các thông tin liên quan sau:"
      });
      retrieved.forEach((item, idx) => {
        answerBlocks.push({
          type: "bullet",
          lead: `${item.chunk.heading}:`,
          text: item.chunk.text,
          citation: citations[idx]
        });
      });
    }

    return {
      mode: "rag",
      status: hasUnverified ? "garbage-in" : hasIntentionalError ? "fact-check-trap" : "verified",
      statusLabel: hasUnverified
        ? "Garbage In, Garbage Out — Nguồn đầu vào chưa kiểm chứng"
        : hasIntentionalError
        ? "Chế độ Săn lỗi Fact-Check: Hãy nhấp [1], [2], [3] để kiểm tra!"
        : `Đã tổng hợp từ ${retrieved.length} đoạn trích dẫn · Sẵn sàng kiểm chứng`,
      answerBlocks,
      citations,
      retrieved,
      augmentedPrompt,
      hasIntentionalError
    };
  }

  return {
    escapeHtml,
    normalizeVi,
    chunkUserText,
    runRagQuery
  };
})();
