// Điều khiển toàn bộ tương tác trang web bài giảng Bài 7: RAG và tra cứu tài liệu
(function () {
  const DATA = window.LESSON_DATA;
  const ENGINE = window.RagEngine;
  const STORAGE_KEY = "bai7_rag_nct_state_v1";

  const defaultState = {
    hd1Q1: "",
    hd1Q2: "",
    hd2Steps: { 1: "", 2: "", 3: "" },
    hd2Table: { knowledge: "", freshness: "", accuracy: "", tradeoff: "" },
    wsName: "",
    wsClass: "",
    wsGroup: "",
    wsP1: "",
    wsP2: "",
    wsP3: "",
    wsVerify: "",
    wsIntegrity: false,
    completed: {
      trap: false,
      hd1: false,
      hd2: false,
      lab: false,
      quiz: false
    },
    rubricGroup: "",
    rubricScores: { r1: 0, r2: 0, r3: 0 }
  };

  let state = loadState();
  let currentSlideIndex = 0;
  let labMode = "rag";
  let selectedDocIds = new Set(
    DATA.sampleDocs.filter((d) => d.defaultSelected).map((d) => d.id)
  );
  let customDocs = [];
  let viewerDocId = DATA.sampleDocs[0].id;
  let highlightedChunkId = null;
  let lastRagResult = null;
  let quizAnswers = {};

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredCloneCompat(defaultState);
      const parsed = JSON.parse(raw);
      return {
        ...structuredCloneCompat(defaultState),
        ...parsed,
        hd2Steps: { ...defaultState.hd2Steps, ...(parsed.hd2Steps || {}) },
        hd2Table: { ...defaultState.hd2Table, ...(parsed.hd2Table || {}) },
        completed: { ...defaultState.completed, ...(parsed.completed || {}) },
        rubricScores: { ...defaultState.rubricScores, ...(parsed.rubricScores || {}) }
      };
    } catch (_) {
      return structuredCloneCompat(defaultState);
    }
  }

  function structuredCloneCompat(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
    updateProgressUI();
    renderWorksheetSummary();
  }

  function markCompleted(key) {
    if (!state.completed[key]) {
      state.completed[key] = true;
      saveState();
    }
  }

  function updateProgressUI() {
    const keys = Object.keys(state.completed);
    const done = keys.filter((k) => state.completed[k]).length;
    const el = document.getElementById("progress-text");
    if (el) {
      el.textContent = `${done}/${keys.length} hoạt động`;
    }
  }

  // 1. Mobile navigation
  function initMobileMenu() {
    const btn = document.getElementById("btn-mobile-menu");
    const nav = document.getElementById("mobile-nav");
    if (!btn || !nav) return;

    btn.addEventListener("click", () => {
      const open = nav.hasAttribute("hidden");
      if (open) {
        nav.removeAttribute("hidden");
        btn.setAttribute("aria-expanded", "true");
      } else {
        nav.setAttribute("hidden", "");
        btn.setAttribute("aria-expanded", "false");
      }
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.setAttribute("hidden", "");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Hero Trap Challenge (63 vs 34)
  function initHeroChallenge() {
    const btn = document.getElementById("btn-reveal-trap");
    const box = document.getElementById("trap-comparison");
    const feedback = document.getElementById("trap-feedback");
    if (!btn || !box) return;

    btn.addEventListener("click", () => {
      const picked = document.querySelector('input[name="hero-guess"]:checked');
      box.removeAttribute("hidden");
      markCompleted("trap");

      if (!picked) {
        feedback.textContent = "Nhận xét: LLM thường bị kẹt ở mốc 63 đơn vị (năm 2023), còn LLM + RAG đọc Nghị quyết 12/6/2025 để trả lời đúng 34 đơn vị.";
      } else if (picked.value === "63") {
        feedback.textContent = "Dự đoán chuẩn xác! AI thông thường dùng dữ liệu huấn luyện 2023 nên trả lời 63 đơn vị dù thực tế từ 12/6/2025 là 34 đơn vị.";
      } else if (picked.value === "34") {
        feedback.textContent = "Cẩn thận bẫy! AI thông thường không tự cập nhật được Nghị quyết 12/6/2025 nếu chưa bật RAG hoặc Web Search.";
      } else {
        feedback.textContent = "Thực tế đáng lo hơn: LLM thường không tự nhận mình không biết mà sẽ trả lời trôi chảy theo dữ liệu cũ (63 đơn vị).";
      }
    });
  }

  // 3. Động cơ 3 bước RAG tương tác
  const STEP_DETAILS = {
    1: {
      badge: "Bước 1 · Retrieval (Truy xuất)",
      color: "var(--rag-blue)",
      title: "Rà quét và trích xuất đoạn văn bản liên quan nhất",
      points: [
        "Hệ thống biến câu hỏi của người dùng thành từ khóa hoặc vector ngữ nghĩa dò tìm.",
        "Quét qua kho dữ liệu bên ngoài (Internet, tệp PDF riêng, cơ sở dữ liệu nội bộ).",
        "Mục tiêu: Bỏ qua thông tin nhiễu, chỉ giữ lại chính xác các đoạn ngữ cảnh liên quan nhất."
      ],
      slide: 6
    },
    2: {
      badge: "Bước 2 · Augmentation (Tăng cường)",
      color: "var(--rag-amber)",
      title: "Bơm sự thật vào khung Prompt trước khi AI trả lời",
      points: [
        "Đóng gói Câu hỏi gốc [B] và Tài liệu nguồn vừa tìm được [A] thành một Prompt mới đầy đủ bối cảnh.",
        "Chèn lệnh khóa phạm vi: \"Chỉ dựa vào đoạn tài liệu [A] sau đây, hãy trả lời câu hỏi [B]. Nếu không có thông tin, hãy nói là không biết.\""
      ],
      slide: 7
    },
    3: {
      badge: "Bước 3 · Generation (Sinh câu trả lời)",
      color: "var(--rag-plum)",
      title: "Đọc hiểu, biên tập mạch lạc và gắn chú thích nguồn",
      points: [
        "Mô hình ngôn ngữ lớn (LLM) đóng vai một biên tập viên đọc hiểu Prompt đã được tăng cường.",
        "Sử dụng khả năng ngôn ngữ tự nhiên để tóm tắt, diễn đạt lại chính xác.",
        "Bắt buộc hiển thị chú thích nguồn (Footnote [1], [2] hoặc liên kết tới tệp gốc) để người dùng kiểm chứng."
      ],
      slide: 8
    }
  };

  function initPipelineShowcase() {
    const tabs = document.querySelectorAll(".pipe-card");
    const detailBox = document.getElementById("pipe-detail-box");
    if (!tabs.length || !detailBox) return;

    function renderStep(stepNum) {
      const info = STEP_DETAILS[stepNum];
      tabs.forEach((t) => {
        const active = Number(t.dataset.step) === stepNum;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });

      detailBox.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.6rem;margin-bottom:0.5rem;">
          <span style="font-weight:700;font-size:0.86rem;color:${info.color};">${info.badge}</span>
          <button type="button" class="btn-ghost-sm" data-slide-jump="${info.slide}">Xem Slide ${info.slide} minh họa</button>
        </div>
        <h4 style="margin-bottom:0.45rem;">${info.title}</h4>
        <ul style="margin:0;padding-left:1.2rem;">
          ${info.points.map((p) => `<li>${p}</li>`).join("")}
        </ul>
      `;

      detailBox.querySelector("[data-slide-jump]").addEventListener("click", (e) => {
        jumpToSlide(Number(e.currentTarget.dataset.slideJump));
      });
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => renderStep(Number(tab.dataset.step)));
    });

    renderStep(1);
  }

  // 4. Hoạt động 1
  function initActivity1() {
    const q1 = document.getElementById("hd1-q1");
    const q2 = document.getElementById("hd1-q2");
    const btnCheck = document.getElementById("btn-check-hd1");
    const hintBox = document.getElementById("hd1-hint-box");
    const status = document.getElementById("hd1-save-status");

    q1.value = state.hd1Q1;
    q2.value = state.hd1Q2;

    const onEdit = () => {
      state.hd1Q1 = q1.value;
      state.hd1Q2 = q2.value;
      if (q1.value.trim().length >= 10 && q2.value.trim().length >= 10) {
        state.completed.hd1 = true;
      }
      saveState();
      status.textContent = "Đã lưu & đồng bộ sang Phiếu học tập ✓";
    };

    q1.addEventListener("input", onEdit);
    q2.addEventListener("input", onEdit);

    btnCheck.addEventListener("click", () => {
      const hidden = hintBox.hasAttribute("hidden");
      if (hidden) {
        hintBox.removeAttribute("hidden");
        btnCheck.textContent = "Ẩn gợi ý đáp án";
        markCompleted("hd1");
      } else {
        hintBox.setAttribute("hidden", "");
        btnCheck.textContent = "Tự kiểm tra gợi ý đáp án";
      }
    });
  }

  // 5. Hoạt động 2 (Sơ đồ 3 bước & Bảng so sánh)
  function initActivity2() {
    const diagramGrid = document.getElementById("diagram-fill-grid");
    const tbody = document.getElementById("comparison-tbody");

    diagramGrid.innerHTML = DATA.activity2Steps
      .map(
        (step) => `
      <div class="step-fill-card ${step.colorClass}" id="step-fill-card-${step.stepNumber}">
        <label for="step-select-${step.stepNumber}"><strong>Bước ${step.stepNumber}:</strong></label>
        <select id="step-select-${step.stepNumber}" data-step-num="${step.stepNumber}">
          ${DATA.stepOptions
            .map(
              (opt) =>
                `<option value="${opt.value}" ${
                  state.hd2Steps[step.stepNumber] === opt.value ? "selected" : ""
                }>${opt.label}</option>`
            )
            .join("")}
        </select>
        <p class="step-fill-desc">${step.description}</p>
      </div>
    `
      )
      .join("");

    diagramGrid.querySelectorAll("select").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        state.hd2Steps[e.target.dataset.stepNum] = e.target.value;
        saveState();
      });
    });

    tbody.innerHTML = DATA.comparisonRows
      .map(
        (row) => `
      <tr id="comp-row-${row.id}">
        <td><strong>${row.criterion}</strong></td>
        <td>${row.llmNormal}</td>
        <td>
          <select aria-label="Chọn mô tả cho ${row.criterion} của LLM + RAG" data-comp-id="${row.id}">
            ${row.options
              .map(
                (opt) =>
                  `<option value="${opt.value}" ${
                    state.hd2Table[row.id] === opt.value ? "selected" : ""
                  }>${opt.label}</option>`
              )
              .join("")}
          </select>
        </td>
      </tr>
    `
      )
      .join("");

    tbody.querySelectorAll("select").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        state.hd2Table[e.target.dataset.compId] = e.target.value;
        saveState();
      });
    });

    document.getElementById("btn-check-steps").addEventListener("click", () => {
      let correctCount = 0;
      DATA.activity2Steps.forEach((step) => {
        const card = document.getElementById(`step-fill-card-${step.stepNumber}`);
        const val = state.hd2Steps[step.stepNumber];
        card.classList.remove("is-correct", "is-wrong");
        if (val === step.correctValue) {
          card.classList.add("is-correct");
          correctCount++;
        } else {
          card.classList.add("is-wrong");
        }
      });

      const fb = document.getElementById("steps-feedback");
      if (correctCount === 3) {
        fb.textContent = "Xuất sắc! Đúng cả 3 bước: Truy xuất → Tăng cường → Sinh câu trả lời.";
        fb.className = "feedback-inline ok";
        checkHd2Completion();
      } else {
        fb.textContent = `Đúng ${correctCount}/3 bước. Hãy đọc lại phần mô tả bên dưới mỗi ô để chọn lại.`;
        fb.className = "feedback-inline err";
      }
    });

    document.getElementById("btn-check-table").addEventListener("click", () => {
      let correctCount = 0;
      DATA.comparisonRows.forEach((row) => {
        const tr = document.getElementById(`comp-row-${row.id}`);
        const val = state.hd2Table[row.id];
        tr.classList.remove("row-correct", "row-wrong");
        if (val === row.correctValue) {
          tr.classList.add("row-correct");
          correctCount++;
        } else {
          tr.classList.add("row-wrong");
        }
      });

      const fb = document.getElementById("table-feedback");
      if (correctCount === DATA.comparisonRows.length) {
        fb.textContent = "Hoàn hảo! Em đã phân biệt chính xác 4/4 tiêu chí giữa LLM thường và LLM + RAG.";
        fb.className = "feedback-inline ok";
        checkHd2Completion();
      } else {
        fb.textContent = `Đúng ${correctCount}/${DATA.comparisonRows.length} tiêu chí. Các dòng màu đỏ cần xem xét lại.`;
        fb.className = "feedback-inline err";
      }
    });
  }

  function checkHd2Completion() {
    const stepsOk = DATA.activity2Steps.every((s) => state.hd2Steps[s.stepNumber] === s.correctValue);
    const tableOk = DATA.comparisonRows.every((r) => state.hd2Table[r.id] === r.correctValue);
    if (stepsOk && tableOk) {
      markCompleted("hd2");
    }
  }

  // 6. Phòng Lab RAG
  function getAllDocs() {
    return [...DATA.sampleDocs, ...customDocs];
  }

  function renderDocChecklist() {
    const list = document.getElementById("doc-checklist");
    const select = document.getElementById("viewer-doc-select");
    const docs = getAllDocs();

    list.innerHTML = docs
      .map((doc) => {
        const checked = selectedDocIds.has(doc.id);
        return `
        <label class="doc-item ${checked ? "is-selected" : ""} ${doc.isUnverified ? "is-unverified" : ""}">
          <input type="checkbox" data-doc-id="${doc.id}" ${checked ? "checked" : ""}>
          <div class="doc-item-meta">
            <strong>${ENGINE.escapeHtml(doc.title)}</strong>
            <span class="doc-badge">${ENGINE.escapeHtml(doc.badge)} · ${doc.chunks.length} đoạn</span>
          </div>
        </label>
      `;
      })
      .join("");

    list.querySelectorAll('input[type="checkbox"]').forEach((chk) => {
      chk.addEventListener("change", (e) => {
        const id = e.target.dataset.docId;
        if (e.target.checked) {
          selectedDocIds.add(id);
          viewerDocId = id;
        } else {
          selectedDocIds.delete(id);
        }
        renderDocChecklist();
        renderSourceViewer();
        updateActiveDocsCount();
      });
    });

    select.innerHTML = docs
      .map(
        (d) =>
          `<option value="${d.id}" ${d.id === viewerDocId ? "selected" : ""}>${ENGINE.escapeHtml(d.title)}</option>`
      )
      .join("");

    updateActiveDocsCount();
  }

  function updateActiveDocsCount() {
    const el = document.getElementById("active-docs-count");
    if (el) {
      el.textContent = `Đang đính kèm: ${selectedDocIds.size} tài liệu`;
    }
  }

  function renderSourceViewer() {
    const container = document.getElementById("source-chunks");
    const docs = getAllDocs();
    const doc = docs.find((d) => d.id === viewerDocId) || docs[0];
    if (!doc) return;

    document.getElementById("viewer-doc-select").value = doc.id;
    container.innerHTML = doc.chunks
      .map((ch) => {
        const isHl = highlightedChunkId === ch.id;
        return `
        <article class="chunk-card ${isHl ? "is-highlighted" : ""}" id="chunk-${ch.id}">
          <div class="chunk-meta">
            <span>Trang ${ch.page} · Đoạn ${ch.paragraph}</span>
            ${isHl ? "<span>🎯 Đang đối chiếu nguồn</span>" : ""}
          </div>
          <div class="chunk-heading">${ENGINE.escapeHtml(ch.heading)}</div>
          <p>${ENGINE.escapeHtml(ch.text)}</p>
        </article>
      `;
      })
      .join("");

    if (highlightedChunkId) {
      const target = document.getElementById(`chunk-${highlightedChunkId}`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
  }

  function initRagLab() {
    const viewerSelect = document.getElementById("viewer-doc-select");
    const uploadInput = document.getElementById("file-upload-input");
    const modeBtns = document.querySelectorAll(".mode-btn");
    const promptChips = document.getElementById("prompt-chips");
    const form = document.getElementById("rag-query-form");
    const input = document.getElementById("rag-query-input");
    const chkFact = document.getElementById("chk-factcheck-mode");

    renderDocChecklist();
    renderSourceViewer();

    viewerSelect.addEventListener("change", (e) => {
      viewerDocId = e.target.value;
      highlightedChunkId = null;
      renderSourceViewer();
    });

    uploadInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const newDoc = ENGINE.chunkUserText(file.name, String(reader.result || ""));
        customDocs.push(newDoc);
        selectedDocIds.add(newDoc.id);
        viewerDocId = newDoc.id;
        highlightedChunkId = null;
        renderDocChecklist();
        renderSourceViewer();
      };
      reader.readAsText(file, "UTF-8");
      e.target.value = "";
    });

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        labMode = btn.dataset.mode;
        modeBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        if (input.value.trim()) {
          executeLabQuery(input.value);
        }
      });
    });

    promptChips.innerHTML = DATA.quickPrompts
      .map(
        (p) =>
          `<button type="button" class="prompt-chip" data-prompt-id="${p.id}">${ENGINE.escapeHtml(p.label)}</button>`
      )
      .join("");

    promptChips.querySelectorAll(".prompt-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = DATA.quickPrompts.find((x) => x.id === btn.dataset.promptId);
        if (!p) return;
        input.value = p.text;
        chkFact.checked = Boolean(p.factCheckTrap);
        if (p.id === "prompt-hd3" || p.id === "prompt-factcheck") {
          selectedDocIds.add("doc-ktxh-2025");
          renderDocChecklist();
        }
        executeLabQuery(p.text);
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      executeLabQuery(input.value);
    });

    const btnTryGarbage = document.getElementById("btn-try-garbage");
    if (btnTryGarbage) {
      btnTryGarbage.addEventListener("click", () => {
        labMode = "rag";
        modeBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.mode === "rag"));
        selectedDocIds = new Set(["doc-garbage-trap"]);
        viewerDocId = "doc-garbage-trap";
        chkFact.checked = false;
        renderDocChecklist();
        renderSourceViewer();
        const q = "Tình hình GDP và số tỉnh thành năm 2025 theo tài liệu là bao nhiêu?";
        input.value = q;
        executeLabQuery(q);
      });
    }
  }

  function animatePipelineTrace(mode) {
    const nodes = document.querySelectorAll(".trace-node");
    nodes.forEach((n) => n.classList.remove("is-active"));
    if (mode === "llm") {
      const n3 = document.querySelector('.trace-node[data-trace="3"]');
      if (n3) n3.classList.add("is-active");
      return;
    }
    [1, 2, 3].forEach((step, i) => {
      setTimeout(() => {
        const el = document.querySelector(`.trace-node[data-trace="${step}"]`);
        if (el) el.classList.add("is-active");
      }, i * 140);
    });
  }

  function executeLabQuery(queryText) {
    const output = document.getElementById("lab-output");
    const chkFact = document.getElementById("chk-factcheck-mode");
    const activeDocs = getAllDocs().filter((d) => selectedDocIds.has(d.id));

    const result = ENGINE.runRagQuery({
      query: queryText,
      mode: labMode,
      activeDocs,
      factCheckMode: chkFact.checked
    });

    if (!result) {
      output.innerHTML = `<div class="empty-lab-state"><p>Vui lòng nhập câu hỏi vào ô bên trên trước khi nhấn Gửi truy vấn.</p></div>`;
      return;
    }

    lastRagResult = result;
    animatePipelineTrace(labMode);
    markCompleted("lab");

    const statusClass = `status-${result.status}`;
    const blocksHtml = result.answerBlocks
      .map((blk) => {
        const citeHtml = blk.citation
          ? `<button type="button" class="cite-btn" data-doc-id="${blk.citation.docId}" data-chunk-id="${blk.citation.chunkId}" title="Nhấp để đối chiếu tài liệu gốc">
              [${blk.citation.index}] ${ENGINE.escapeHtml(blk.citation.docTitle)} · Tr.${blk.citation.displayedPage}, Đ.${blk.citation.displayedParagraph}
            </button>`
          : "";

        if (blk.type === "warning") {
          return `<div class="answer-warning">${ENGINE.escapeHtml(blk.text)}</div>`;
        }
        if (blk.type === "info") {
          return `<div class="answer-info">${ENGINE.escapeHtml(blk.text)}</div>`;
        }
        if (blk.type === "bullet") {
          return `<div class="answer-bullet"><strong>• ${ENGINE.escapeHtml(blk.lead)}</strong> ${ENGINE.escapeHtml(blk.text)} ${citeHtml}</div>`;
        }
        return `<p>${ENGINE.escapeHtml(blk.text)} ${citeHtml}</p>`;
      })
      .join("");

    const retrievedHtml = result.retrieved.length
      ? `<ul style="margin:0.45rem 0;padding-left:1.2rem;">
          ${result.retrieved
            .map(
              (r, i) =>
                `<li><strong>[${i + 1}] ${ENGINE.escapeHtml(r.docTitle)}</strong> (Trang ${r.chunk.page}, Đoạn ${r.chunk.paragraph}) — Độ khớp: <strong>${r.confidence}%</strong></li>`
            )
            .join("")}
        </ul>`
      : `<p style="margin:0.4rem 0;">Không có đoạn văn bản nào được truy xuất.</p>`;

    const factCheckHtml =
      result.mode === "rag" && result.citations && result.citations.length
        ? `<div class="factcheck-bar">
            <span style="font-size:0.84rem;font-weight:700;">Kiểm chứng đối chiếu nguồn:</span>
            <button type="button" class="btn-ghost-sm" id="btn-verify-match">✅ Khớp hoàn toàn</button>
            <button type="button" class="btn-ghost-sm" id="btn-verify-mismatch">🚩 Phát hiện trích dẫn sai trang/đoạn!</button>
            <span class="feedback-inline" id="lab-verify-feedback"></span>
          </div>`
        : "";

    output.innerHTML = `
      <div class="result-status-bar ${statusClass}">${ENGINE.escapeHtml(result.statusLabel)}</div>
      <div class="answer-card">${blocksHtml}</div>
      <details class="xray-details">
        <summary>Soi X-Ray bên trong RAG (Bước 1 Truy xuất &amp; Bước 2 Augmented Prompt)</summary>
        ${retrievedHtml}
        <pre class="xray-prompt-pre">${ENGINE.escapeHtml(result.augmentedPrompt)}</pre>
      </details>
      ${factCheckHtml}
    `;

    output.querySelectorAll(".cite-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        viewerDocId = btn.dataset.docId;
        highlightedChunkId = btn.dataset.chunkId;
        renderSourceViewer();
      });
    });

    const btnMatch = document.getElementById("btn-verify-match");
    const btnMismatch = document.getElementById("btn-verify-mismatch");
    const vFb = document.getElementById("lab-verify-feedback");

    if (btnMatch && btnMismatch) {
      btnMatch.addEventListener("click", () => {
        if (result.hasIntentionalError) {
          vFb.textContent = "Khoan đã! Hãy bấm lại nút trích dẫn [2] và so số Trang ở câu trả lời với Trang thật ở cột bên trái nhé!";
          vFb.className = "feedback-inline err";
        } else {
          vFb.textContent = "Chính xác! Em đã đối chiếu khớp hoàn toàn với văn bản nguồn.";
          vFb.className = "feedback-inline ok";
        }
      });

      btnMismatch.addEventListener("click", () => {
        if (result.hasIntentionalError) {
          vFb.textContent = "Tuyệt vời! Em đã phát hiện bẫy trích dẫn sai số trang ở [2] — đây là kỹ năng Fact-checking cốt lõi!";
          vFb.className = "feedback-inline ok";
        } else {
          vFb.textContent = "Trong lượt chạy này các trích dẫn đều khớp trang/đoạn thật. Bật 'Chế độ Săn lỗi Fact-Check' để luyện tập thêm!";
          vFb.className = "feedback-inline";
        }
      });
    }
  }

  // 7. Hoạt động 3 & Phiếu học tập
  function initWorksheet() {
    const promptText = document.getElementById("hd3-prompt-text").textContent.trim();
    const btnCopy = document.getElementById("btn-copy-hd3-prompt");

    btnCopy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(promptText);
        btnCopy.textContent = "Đã sao chép ✓";
        setTimeout(() => (btnCopy.textContent = "Sao chép Prompt"), 1800);
      } catch (_) {
        btnCopy.textContent = "Hãy bôi đen để chép";
      }
    });

    const fields = [
      ["ws-name", "wsName"],
      ["ws-class", "wsClass"],
      ["ws-group", "wsGroup"],
      ["ws-p1", "wsP1"],
      ["ws-p2", "wsP2"],
      ["ws-p3", "wsP3"]
    ];

    fields.forEach(([id, key]) => {
      const el = document.getElementById(id);
      el.value = state[key] || "";
      el.addEventListener("input", () => {
        state[key] = el.value;
        saveState();
      });
    });

    document.querySelectorAll('input[name="ws-verify"]').forEach((r) => {
      r.checked = state.wsVerify === r.value;
      r.addEventListener("change", () => {
        state.wsVerify = r.value;
        saveState();
      });
    });

    const chkIntegrity = document.getElementById("ws-integrity");
    chkIntegrity.checked = Boolean(state.wsIntegrity);
    chkIntegrity.addEventListener("change", () => {
      state.wsIntegrity = chkIntegrity.checked;
      saveState();
    });

    document.getElementById("btn-fill-from-lab").addEventListener("click", () => {
      if (!lastRagResult || !lastRagResult.retrieved || !lastRagResult.retrieved.length) {
        alert("Hãy chạy một câu truy vấn ở Phòng lab RAG trước (ví dụ bấm 'Prompt chuẩn Hoạt động 3').");
        return;
      }
      const items = lastRagResult.retrieved;
      const formatItem = (it) =>
        it
          ? `${it.chunk.heading}: ${it.chunk.text} [Nguồn: ${it.docTitle}, Trang ${it.chunk.page}, Đoạn ${it.chunk.paragraph}]`
          : "";
      if (items[0]) {
        state.wsP1 = formatItem(items[0]);
        document.getElementById("ws-p1").value = state.wsP1;
      }
      if (items[1]) {
        state.wsP2 = formatItem(items[1]);
        document.getElementById("ws-p2").value = state.wsP2;
      }
      if (items[2]) {
        state.wsP3 = formatItem(items[2]);
        document.getElementById("ws-p3").value = state.wsP3;
      }
      saveState();
    });

    document.getElementById("btn-print-ws").addEventListener("click", () => window.print());
    document.getElementById("btn-export-txt").addEventListener("click", exportWorksheetTxt);

    renderWorksheetSummary();
  }

  function renderWorksheetSummary() {
    const box = document.getElementById("ws-sync-summary");
    if (!box) return;

    const getStepLabel = (val) =>
      (DATA.stepOptions.find((o) => o.value === val) || { label: "(Chưa điền)" }).label;

    box.innerHTML = `
      <p style="margin-bottom:0.45rem;"><strong>Tổng hợp tự động Hoạt động 1 &amp; 2:</strong></p>
      <ul style="margin:0;padding-left:1.2rem;">
        <li><strong>Câu 1.1 (Nguyên nhân ảo giác):</strong> ${ENGINE.escapeHtml(state.hd1Q1 || "(Chưa nhập ở Hoạt động 1)")}</li>
        <li><strong>Câu 1.2 (Dịch nghĩa &amp; cơ chế RAG):</strong> ${ENGINE.escapeHtml(state.hd1Q2 || "(Chưa nhập ở Hoạt động 1)")}</li>
        <li><strong>Sơ đồ 3 bước RAG:</strong> Bước 1: ${ENGINE.escapeHtml(getStepLabel(state.hd2Steps[1]))} → Bước 2: ${ENGINE.escapeHtml(getStepLabel(state.hd2Steps[2]))} → Bước 3: ${ENGINE.escapeHtml(getStepLabel(state.hd2Steps[3]))}</li>
      </ul>
    `;
  }

  function exportWorksheetTxt() {
    const verifyMap = {
      exact: "Hoàn toàn chính xác",
      minor: "Có sai lệch nhỏ",
      wrong: "Trích dẫn sai trang/đoạn"
    };
    const getStepLabel = (val) =>
      (DATA.stepOptions.find((o) => o.value === val) || { label: "(Chưa điền)" }).label;

    const lines = [
      "TRƯỜNG THPT NGUYỄN CÔNG TRỨ — TỔ TIN HỌC",
      "PHIẾU HỌC TẬP BÀI 7: GIỚI THIỆU VỀ RAG VÀ TRA CỨU TÀI LIỆU",
      "============================================================",
      `Họ và tên: ${state.wsName || "..."} | Lớp: ${state.wsClass || "..."} | Nhóm: ${state.wsGroup || "..."}`,
      "",
      "--- HOẠT ĐỘNG 1 ---",
      `Câu 1.1: ${state.hd1Q1 || "(Chưa trả lời)"}`,
      `Câu 1.2: ${state.hd1Q2 || "(Chưa trả lời)"}`,
      "",
      "--- HOẠT ĐỘNG 2 ---",
      `Bước 1: ${getStepLabel(state.hd2Steps[1])}`,
      `Bước 2: ${getStepLabel(state.hd2Steps[2])}`,
      `Bước 3: ${getStepLabel(state.hd2Steps[3])}`,
      "",
      "--- HOẠT ĐỘNG 3: TRA CỨU & KIỂM CHỨNG ---",
      `Luận điểm 1: ${state.wsP1 || "(Chưa ghi)"}`,
      `Luận điểm 2: ${state.wsP2 || "(Chưa ghi)"}`,
      `Luận điểm 3: ${state.wsP3 || "(Chưa ghi)"}`,
      `Kiểm chứng nguồn trích dẫn: ${verifyMap[state.wsVerify] || "(Chưa chọn)"}`,
      `Cam kết liêm chính học thuật: ${state.wsIntegrity ? "Đã xác nhận" : "Chưa xác nhận"}`
    ].join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Phieu-hoc-tap-Bai7-RAG-${(state.wsName || "HocSinh").replace(/\s+/g, "_")}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // 8. Slides & Lightbox
  function initSlides() {
    const thumbs = document.getElementById("slide-thumbs");
    const lightbox = document.getElementById("slide-lightbox");

    thumbs.innerHTML = DATA.slides
      .map(
        (s, idx) => `
      <button type="button" class="thumb-btn ${idx === 0 ? "is-active" : ""}" data-slide-idx="${idx}">
        <img src="${s.file}" alt="${ENGINE.escapeHtml(s.title)}" loading="lazy">
        <span>Slide ${s.id}</span>
      </button>
    `
      )
      .join("");

    thumbs.querySelectorAll(".thumb-btn").forEach((btn) => {
      btn.addEventListener("click", () => setSlide(Number(btn.dataset.slideIdx)));
    });

    document.getElementById("btn-slide-prev").addEventListener("click", () => setSlide(currentSlideIndex - 1));
    document.getElementById("btn-slide-next").addEventListener("click", () => setSlide(currentSlideIndex + 1));
    document.getElementById("btn-lb-prev").addEventListener("click", () => setSlide(currentSlideIndex - 1));
    document.getElementById("btn-lb-next").addEventListener("click", () => setSlide(currentSlideIndex + 1));

    document.getElementById("btn-slide-zoom").addEventListener("click", () => {
      if (typeof lightbox.showModal === "function") {
        lightbox.showModal();
      }
    });
    document.getElementById("btn-close-lightbox").addEventListener("click", () => lightbox.close());

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.close();
    });

    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement ? document.activeElement.tagName : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowLeft") setSlide(currentSlideIndex - 1);
      if (e.key === "ArrowRight") setSlide(currentSlideIndex + 1);
    });

    document.querySelectorAll("[data-slide-jump]").forEach((btn) => {
      btn.addEventListener("click", () => jumpToSlide(Number(btn.dataset.slideJump)));
    });

    setSlide(0);
  }

  function setSlide(idx) {
    const total = DATA.slides.length;
    currentSlideIndex = ((idx % total) + total) % total;
    const s = DATA.slides[currentSlideIndex];

    document.getElementById("slide-main-img").src = s.file;
    document.getElementById("slide-main-img").alt = s.title;
    document.getElementById("slide-counter").textContent = `Slide ${s.id} / ${total}`;
    document.getElementById("slide-title").textContent = s.title;
    document.getElementById("slide-caption").textContent = s.caption;

    document.getElementById("lightbox-img").src = s.file;
    document.getElementById("lightbox-title").textContent = `${s.title} (${s.id}/${total})`;
    document.getElementById("lightbox-caption").textContent = s.caption;

    document.querySelectorAll(".thumb-btn").forEach((b, i) => {
      b.classList.toggle("is-active", i === currentSlideIndex);
    });
  }

  function jumpToSlide(slideNumber) {
    setSlide(slideNumber - 1);
    document.getElementById("slides-section").scrollIntoView({ behavior: "smooth" });
  }

  // 9. Quiz củng cố
  function initQuiz() {
    const container = document.getElementById("quiz-container");
    const scoreBox = document.getElementById("quiz-score-box");

    function renderQuiz(graded) {
      container.innerHTML = DATA.quizQuestions
        .map((q, qIdx) => {
          const picked = quizAnswers[q.id];
          return `
          <article class="quiz-card">
            <h3>Câu ${qIdx + 1}: ${ENGINE.escapeHtml(q.question)}</h3>
            <div class="quiz-options">
              ${q.options
                .map((opt, optIdx) => {
                  let cls = "";
                  if (graded) {
                    if (optIdx === q.correctIndex) cls = "is-right";
                    else if (picked === optIdx) cls = "is-wrong";
                  }
                  return `
                  <label class="quiz-option ${cls}">
                    <input type="radio" name="quiz-${q.id}" value="${optIdx}" ${picked === optIdx ? "checked" : ""}>
                    <span>${ENGINE.escapeHtml(opt)}</span>
                  </label>
                `;
                })
                .join("")}
            </div>
            ${
              graded
                ? `<div class="quiz-explain"><strong>Giải thích:</strong> ${ENGINE.escapeHtml(q.explanation)}</div>`
                : ""
            }
          </article>
        `;
        })
        .join("");

      container.querySelectorAll('input[type="radio"]').forEach((r) => {
        r.addEventListener("change", (e) => {
          const qId = e.target.name.replace("quiz-", "");
          quizAnswers[qId] = Number(e.target.value);
        });
      });
    }

    document.getElementById("btn-grade-quiz").addEventListener("click", () => {
      let score = 0;
      DATA.quizQuestions.forEach((q) => {
        if (quizAnswers[q.id] === q.correctIndex) score++;
      });
      renderQuiz(true);
      scoreBox.textContent = `Kết quả: ${score}/${DATA.quizQuestions.length} câu đúng`;
      markCompleted("quiz");
    });

    document.getElementById("btn-reset-quiz").addEventListener("click", () => {
      quizAnswers = {};
      scoreBox.textContent = "";
      renderQuiz(false);
    });

    renderQuiz(false);
  }

  // 10. Chế độ Giáo viên (Teacher Mode)
  function initTeacherModal() {
    const dialog = document.getElementById("teacher-dialog");
    const btnOpen = document.getElementById("btn-open-teacher");
    const btnClose = document.getElementById("btn-close-teacher");
    const tabBtns = document.querySelectorAll("[data-teacher-tab]");
    const tabAnswers = document.getElementById("tab-answers");
    const tabRubric = document.getElementById("tab-rubric");

    tabAnswers.innerHTML = DATA.teacherData.answers
      .map(
        (sec) => `
      <div style="margin-bottom:1.1rem;">
        <h4 style="margin-bottom:0.4rem;color:var(--rag-blue);">${sec.title}</h4>
        <ul style="margin:0;padding-left:1.25rem;">
          ${sec.items.map((item) => `<li style="margin-bottom:0.35rem;">${item}</li>`).join("")}
        </ul>
      </div>
    `
      )
      .join("");

    function renderRubric() {
      const total = Object.values(state.rubricScores).reduce((a, b) => a + (b || 0), 0);
      let rank = "Chưa chấm đủ 3 tiêu chí";
      if (state.rubricScores.r1 && state.rubricScores.r2 && state.rubricScores.r3) {
        if (total >= 8) rank = "Xuất sắc";
        else if (total >= 5) rank = "Đạt YCCĐ";
        else rank = "Cần cố gắng";
      }

      tabRubric.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center;justify-content:space-between;">
          <label style="font-size:0.9rem;font-weight:700;">Nhóm được đánh giá:
            <input type="text" id="rubric-group-input" value="${ENGINE.escapeHtml(state.rubricGroup || "")}" placeholder="Ví dụ: Nhóm 2 - 11A1" style="width:220px;display:inline-block;margin-left:0.4rem;">
          </label>
          <div style="font-weight:700;color:var(--rag-plum);">Tổng điểm: ${total}/9 · Xếp loại: ${rank}</div>
        </div>
        <table class="rubric-table">
          <thead>
            <tr>
              <th>Tiêu chí đánh giá</th>
              <th>Mức 1: Cần cố gắng (1đ)</th>
              <th>Mức 2: Đạt YCCĐ (2đ)</th>
              <th>Mức 3: Xuất sắc (3đ)</th>
            </tr>
          </thead>
          <tbody>
            ${DATA.teacherData.rubric
              .map(
                (row) => `
              <tr>
                <td><strong>${ENGINE.escapeHtml(row.criterion)}</strong></td>
                ${row.levels
                  .map(
                    (lv) => `
                  <td class="rubric-choice ${state.rubricScores[row.id] === lv.score ? "is-picked" : ""}" data-rubric-id="${row.id}" data-score="${lv.score}">
                    ${ENGINE.escapeHtml(lv.desc)}
                  </td>
                `
                  )
                  .join("")}
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      `;

      const grpInput = document.getElementById("rubric-group-input");
      grpInput.addEventListener("input", () => {
        state.rubricGroup = grpInput.value;
        saveState();
      });

      tabRubric.querySelectorAll(".rubric-choice").forEach((cell) => {
        cell.addEventListener("click", () => {
          state.rubricScores[cell.dataset.rubricId] = Number(cell.dataset.score);
          saveState();
          renderRubric();
        });
      });
    }

    renderRubric();

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.teacherTab;
        tabBtns.forEach((b) => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        if (target === "answers") {
          tabAnswers.removeAttribute("hidden");
          tabRubric.setAttribute("hidden", "");
        } else {
          tabRubric.removeAttribute("hidden");
          tabAnswers.setAttribute("hidden", "");
        }
      });
    });

    btnOpen.addEventListener("click", () => {
      if (typeof dialog.showModal === "function") dialog.showModal();
    });
    btnClose.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  // Khởi chạy toàn trang
  document.addEventListener("DOMContentLoaded", () => {
    initMobileMenu();
    initHeroChallenge();
    initPipelineShowcase();
    initActivity1();
    initActivity2();
    initRagLab();
    initWorksheet();
    initSlides();
    initQuiz();
    initTeacherModal();
    updateProgressUI();
  });
})();
