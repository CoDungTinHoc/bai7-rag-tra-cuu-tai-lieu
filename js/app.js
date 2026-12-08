// Điều khiển toàn bộ trang web học tập, ôn tập 4 hoạt động, thực hành RAG & nộp bài
// Trường THPT Nguyễn Công Trứ — Tổ Tin học (Không sử dụng tệp ảnh)
(function () {
  const DATA = window.LESSON_DATA;
  const ENGINE = window.RagEngine;
  const STORAGE_KEY = "bai7_rag_nct_v3";

  const defaultState = {
    activeView: "start",
    activePracticeTab: "lab",
    stuName: "",
    stuClass: "",
    stuId: "",
    quizAnswers: {},
    quizGraded: false,
    cwGrid: {}, // { "1-0": "T", ... }
    cwGraded: false,
    matchPairs: {}, // { m1: "4", ... }
    matchGraded: false,
    hd2Steps: { 1: "", 2: "", 3: "" },
    classifyAnswers: {}, // { cl1: "llm", ... }
    classifyGraded: false,
    labRan: false,
    wsP1Text: "",
    wsP1Doc: "",
    wsP1Ref: "",
    wsP2Text: "",
    wsP2Doc: "",
    wsP2Ref: "",
    wsP3Text: "",
    wsP3Doc: "",
    wsP3Ref: "",
    wsVerify: "",
    wsIntegrity: false,
    rubricGroup: "",
    rubricScores: { r1: 0, r2: 0, r3: 0 }
  };

  let state = loadState();
  let currentSlideIndex = 0;
  let activeCwRow = 1;
  let selectedMatchLeft = null;
  let labMode = "rag";
  let selectedDocIds = new Set(DATA.sampleDocs.filter((d) => d.defaultSelected).map((d) => d.id));
  let customDocs = [];
  let viewerDocId = DATA.sampleDocs[0].id;
  let highlightedChunkId = null;
  let lastRagResult = null;
  let loadedSubmissions = [];

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(defaultState);
      const parsed = JSON.parse(raw);
      return {
        ...clone(defaultState),
        ...parsed,
        quizAnswers: { ...(parsed.quizAnswers || {}) },
        cwGrid: { ...(parsed.cwGrid || {}) },
        matchPairs: { ...(parsed.matchPairs || {}) },
        hd2Steps: { ...defaultState.hd2Steps, ...(parsed.hd2Steps || {}) },
        classifyAnswers: { ...(parsed.classifyAnswers || {}) },
        rubricScores: { ...defaultState.rubricScores, ...(parsed.rubricScores || {}) }
      };
    } catch (_) {
      return clone(defaultState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
    updateScoreSummary();
  }

  function formatDec(num) {
    return Number(num || 0).toFixed(1).replace(".", ",");
  }

  // ==================== TÍNH ĐIỂM TỔNG HỢP ====================
  function computeScores() {
    let quizCorrect = 0;
    DATA.quizQuestions.forEach((q) => {
      if (state.quizAnswers[q.id] === q.correctIndex) quizCorrect++;
    });
    const quizPts = state.quizGraded ? (quizCorrect / DATA.quizQuestions.length) * 3.0 : 0;

    let cwCorrect = 0;
    DATA.crossword.rows.forEach((row) => {
      let word = "";
      for (let i = 0; i < row.answer.length; i++) {
        word += state.cwGrid[`${row.num}-${i}`] || "";
      }
      if (word === row.answer) cwCorrect++;
    });
    const cwPts = state.cwGraded ? (cwCorrect / DATA.crossword.rows.length) * 2.0 : 0;

    let matchCorrect = 0;
    DATA.matchingPairs.forEach((p) => {
      if (state.matchPairs[p.id] === p.rightCode) matchCorrect++;
    });
    const matchPts = state.matchGraded ? (matchCorrect / DATA.matchingPairs.length) * 2.0 : 0;

    let clsCorrect = 0;
    DATA.activity2Steps.forEach((s) => {
      if (state.hd2Steps[s.stepNumber] === s.correctValue) clsCorrect++;
    });
    DATA.classifyItems.forEach((c) => {
      if (state.classifyAnswers[c.id] === c.correct) clsCorrect++;
    });
    const clsTotal = DATA.activity2Steps.length + DATA.classifyItems.length;
    const clsPts = state.classifyGraded ? (clsCorrect / clsTotal) * 1.5 : 0;

    const hasThreePoints =
      state.wsP1Text.trim().length >= 5 &&
      state.wsP2Text.trim().length >= 5 &&
      state.wsP3Text.trim().length >= 5 &&
      state.wsP1Doc.trim().length >= 2 &&
      state.wsP2Doc.trim().length >= 2 &&
      state.wsP3Doc.trim().length >= 2 &&
      state.wsP1Ref.trim().length >= 2 &&
      state.wsP2Ref.trim().length >= 2 &&
      state.wsP3Ref.trim().length >= 2;
    let pracPts = 0;
    if (hasThreePoints) pracPts += 0.5;
    if (state.wsVerify) pracPts += 0.5;
    if (state.wsIntegrity) pracPts += 0.5;

    const total = Math.round((quizPts + cwPts + matchPts + clsPts + pracPts) * 10) / 10;

    return {
      quizCorrect,
      quizPts: Math.round(quizPts * 10) / 10,
      cwCorrect,
      cwPts: Math.round(cwPts * 10) / 10,
      matchCorrect,
      matchPts: Math.round(matchPts * 10) / 10,
      clsCorrect,
      clsTotal,
      clsPts: Math.round(clsPts * 10) / 10,
      pracPts: Math.round(pracPts * 10) / 10,
      hasThreePoints,
      total
    };
  }

  function updateScoreSummary() {
    const s = computeScores();

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setText("badge-score-quiz", `${state.quizGraded ? s.quizCorrect : 0}/${DATA.quizQuestions.length}`);
    setText("badge-score-crossword", `${state.cwGraded ? s.cwCorrect : 0}/${DATA.crossword.rows.length}`);
    setText("badge-score-matching", `${state.matchGraded ? s.matchCorrect : 0}/${DATA.matchingPairs.length}`);
    setText("badge-score-classify", `${state.classifyGraded ? s.clsCorrect : 0}/${s.clsTotal}`);

    const tbody = document.getElementById("score-breakdown-body");
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td>1. Trắc nghiệm kiến thức (${DATA.quizQuestions.length} câu)</td>
          <td>${state.quizGraded ? `${s.quizCorrect}/${DATA.quizQuestions.length} câu đúng` : "Chưa chấm điểm"}</td>
          <td>3,0</td>
          <td><strong>${formatDec(s.quizPts)}</strong></td>
        </tr>
        <tr>
          <td>2. Ô chữ bí mật (${DATA.crossword.rows.length} hàng + Từ khóa)</td>
          <td>${state.cwGraded ? `${s.cwCorrect}/${DATA.crossword.rows.length} hàng đúng` : "Chưa kiểm tra"}</td>
          <td>2,0</td>
          <td><strong>${formatDec(s.cwPts)}</strong></td>
        </tr>
        <tr>
          <td>3. Nối cột khái niệm (${DATA.matchingPairs.length} cặp)</td>
          <td>${state.matchGraded ? `${s.matchCorrect}/${DATA.matchingPairs.length} cặp đúng` : "Chưa kiểm tra"}</td>
          <td>2,0</td>
          <td><strong>${formatDec(s.matchPts)}</strong></td>
        </tr>
        <tr>
          <td>4. Sơ đồ 3 bước &amp; Phân loại LLM vs RAG (${s.clsTotal} ý)</td>
          <td>${state.classifyGraded ? `${s.clsCorrect}/${s.clsTotal} ý đúng` : "Chưa kiểm tra"}</td>
          <td>1,5</td>
          <td><strong>${formatDec(s.clsPts)}</strong></td>
        </tr>
        <tr>
          <td>5. Thực hành RAG (3 luận điểm + Kiểm chứng + Liêm chính)</td>
          <td>${s.hasThreePoints ? "Đã ghi 3 luận điểm" : "Chưa đủ 3 luận điểm"} · ${state.wsVerify ? "Đã kiểm chứng" : "Chưa chọn kiểm chứng"}</td>
          <td>1,5</td>
          <td><strong>${formatDec(s.pracPts)}</strong></td>
        </tr>
      `;
    }

    setText("total-score-cell", formatDec(s.total));
    setText("header-score-pill", `${formatDec(s.total)}/10đ`);

    const rankEl = document.getElementById("submit-rank-banner");
    if (rankEl) {
      const rank = s.total >= 8 ? "Xuất sắc" : s.total >= 5 ? "Đạt YCCĐ" : "Cần cố gắng thêm";
      rankEl.textContent = `Tổng điểm hiện tại: ${formatDec(s.total)} / 10,0 · Mức đạt: ${rank}`;
    }

    renderSubmitStudentBanner();
  }

  // ==================== HỒ SƠ HỌC SINH (ĐỒNG BỘ 2 CHIỀU) ====================
  function initStudentProfile() {
    const form = document.getElementById("student-profile-form");
    const nameIn = document.getElementById("stu-name");
    const classIn = document.getElementById("stu-class");
    const idIn = document.getElementById("stu-id");
    const subNameIn = document.getElementById("submit-stu-name");
    const subClassIn = document.getElementById("submit-stu-class");
    const subIdIn = document.getElementById("submit-stu-id");
    const btnReset = document.getElementById("btn-reset-student");

    function fillStudentInputs() {
      nameIn.value = state.stuName || "";
      classIn.value = state.stuClass || "";
      idIn.value = state.stuId || "";
      subNameIn.value = state.stuName || "";
      subClassIn.value = state.stuClass || "";
      subIdIn.value = state.stuId || "";
    }
    fillStudentInputs();

    const syncFromTop = () => {
      state.stuName = nameIn.value.trim();
      state.stuClass = classIn.value.trim();
      state.stuId = idIn.value.trim();
      subNameIn.value = nameIn.value;
      subClassIn.value = classIn.value;
      subIdIn.value = idIn.value;
      updateStudentBadges();
      saveState();
    };

    const syncFromSubmit = () => {
      state.stuName = subNameIn.value.trim();
      state.stuClass = subClassIn.value.trim();
      state.stuId = subIdIn.value.trim();
      nameIn.value = subNameIn.value;
      classIn.value = subClassIn.value;
      idIn.value = subIdIn.value;
      updateStudentBadges();
      saveState();
    };

    [nameIn, classIn, idIn].forEach((inp) => inp.addEventListener("input", syncFromTop));
    [subNameIn, subClassIn, subIdIn].forEach((inp) => inp.addEventListener("input", syncFromSubmit));

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      syncFromTop();
      if (!state.stuName || !state.stuClass || !state.stuId) {
        alert("Vui lòng nhập đầy đủ Họ và tên, Lớp và Số hiệu!");
        return;
      }
      const st = document.getElementById("student-save-status");
      st.textContent = "Đã lưu hồ sơ học sinh ✓";
      st.classList.add("is-saved");
      switchView("knowledge");
    });

    if (btnReset) {
      btnReset.addEventListener("click", () => {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch (_) {}
        state = clone(defaultState);
        window.location.reload();
      });
    }

    updateStudentBadges();
  }

  function updateStudentBadges() {
    const badge = document.getElementById("header-student-badge");
    const status = document.getElementById("student-save-status");
    const complete = Boolean(state.stuName && state.stuClass && state.stuId);

    if (badge) {
      if (complete) {
        badge.textContent = `${state.stuName} · ${state.stuClass} · SH ${state.stuId}`;
        badge.classList.add("is-ready");
      } else {
        badge.textContent = "Chưa nhập hồ sơ";
        badge.classList.remove("is-ready");
      }
    }

    if (status) {
      if (complete) {
        status.textContent = "Đã lưu hồ sơ học sinh ✓";
        status.classList.add("is-saved");
      } else {
        status.textContent = "Bắt buộc trước khi nộp bài";
        status.classList.remove("is-saved");
      }
    }
    renderSubmitStudentBanner();
  }

  function renderSubmitStudentBanner() {
    const banner = document.getElementById("submit-student-banner");
    if (!banner) return;
    if (state.stuName && state.stuClass && state.stuId) {
      banner.textContent = `Đã xác nhận thông tin: ${state.stuName} · Lớp ${state.stuClass} · Số hiệu ${state.stuId}.`;
      banner.style.color = "var(--ok-green)";
    } else {
      banner.textContent = "Vui lòng tự điền đầy đủ Họ tên, Lớp, Số hiệu vào 3 ô bên trên trước khi tải hoặc nộp kết quả.";
      banner.style.color = "var(--rag-amber)";
    }
  }

  // ==================== ĐIỀU HƯỚNG NGANG 6 CHẶNG & SUB-TAB THỰC HÀNH ====================
  function switchView(viewKey) {
    const valid = ["start", "knowledge", "slides", "review", "practice", "submit"];
    const target = valid.includes(viewKey) ? viewKey : "start";
    state.activeView = target;
    saveState();

    valid.forEach((key) => {
      const sec = document.getElementById(`view-${key}`);
      if (!sec) return;
      if (key === target) sec.removeAttribute("hidden");
      else sec.setAttribute("hidden", "");
    });

    document.querySelectorAll(".rail-tab").forEach((btn) => {
      const active = btn.dataset.view === target;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function switchPracticeTab(tabKey) {
    const target = tabKey === "log" ? "log" : "lab";
    state.activePracticeTab = target;
    saveState();

    document.querySelectorAll("[data-practice-tab]").forEach((btn) => {
      const active = btn.dataset.practiceTab === target;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    const labPanel = document.getElementById("practice-panel-lab");
    const logPanel = document.getElementById("practice-panel-log");
    if (target === "lab") {
      labPanel.removeAttribute("hidden");
      logPanel.setAttribute("hidden", "");
    } else {
      logPanel.removeAttribute("hidden");
      labPanel.setAttribute("hidden", "");
    }
  }

  function initNavigation() {
    document.querySelectorAll(".rail-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    document.querySelectorAll("[data-go-view]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.goView));
    });

    document.querySelectorAll("[data-practice-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchPracticeTab(btn.dataset.practiceTab));
    });

    switchView(state.activeView || "start");
    switchPracticeTab(state.activePracticeTab || "lab");
  }

  function initHeroChallenge() {
    const btn = document.getElementById("btn-reveal-trap");
    const box = document.getElementById("trap-comparison");
    const fb = document.getElementById("trap-feedback");

    btn.addEventListener("click", () => {
      const picked = document.querySelector('input[name="hero-guess"]:checked');
      box.removeAttribute("hidden");
      if (!picked) {
        fb.textContent = "LLM thường bị kẹt ở mốc 63 đơn vị (2023), còn LLM + RAG đọc Nghị quyết 12/6/2025 để trả lời đúng 34 đơn vị.";
      } else if (picked.value === "63") {
        fb.textContent = "Dự đoán chính xác! AI thông thường dùng dữ liệu huấn luyện 2023 nên trả lời 63 đơn vị dù thực tế từ 12/6/2025 là 34 đơn vị.";
      } else if (picked.value === "34") {
        fb.textContent = "Cẩn thận bẫy! AI thông thường không thể tự biết Nghị quyết 12/6/2025 nếu chưa bật RAG hoặc tìm kiếm tài liệu.";
      } else {
        fb.textContent = "Thực tế LLM thường không tự nhận mình không biết mà vẫn trả lời trôi chảy theo dữ liệu cũ (63 đơn vị).";
      }
    });
  }

  // ==================== KIẾN THỨC & ĐỘNG CƠ 3 BƯỚC ====================
  function initKnowledge() {
    const grid = document.getElementById("knowledge-grid");
    grid.innerHTML = DATA.knowledgeUnits
      .map(
        (u) => `
      <article class="ku-card tone-${u.tone}">
        <span class="ku-tag">${ENGINE.escapeHtml(u.tag)}</span>
        <h3>${ENGINE.escapeHtml(u.title)}</h3>
        <p>${ENGINE.escapeHtml(u.summary)}</p>
      </article>
    `
      )
      .join("");

    const STEP_DETAILS = {
      1: {
        badge: "Bước 1 · Retrieval (Truy xuất)",
        color: "var(--rag-blue)",
        title: "Rà quét kho dữ liệu và trích xuất đoạn liên quan nhất",
        points: [
          "Chuyển câu hỏi người dùng thành từ khóa hoặc đặc trưng ngữ nghĩa dò tìm.",
          "Quét qua kho dữ liệu ngoài (Internet, tệp PDF/Docx riêng, cơ sở dữ liệu nội bộ).",
          "Loại bỏ thông tin rác, giữ lại các đoạn văn bản sát câu hỏi nhất."
        ],
        slide: 6
      },
      2: {
        badge: "Bước 2 · Augmentation (Tăng cường)",
        color: "var(--rag-amber)",
        title: "Bơm sự thật vào khung Prompt gốc",
        points: [
          "Ghép Tài liệu nguồn [A] và Câu hỏi gốc [B] thành Prompt tăng cường.",
          "Khóa phạm vi trả lời bằng chỉ thị: 'Chỉ dựa vào đoạn [A] sau đây; nếu không có thông tin, hãy nói là không biết.'"
        ],
        slide: 7
      },
      3: {
        badge: "Bước 3 · Generation (Sinh câu trả lời)",
        color: "var(--rag-plum)",
        title: "Biên tập câu trả lời mạch lạc & Gắn trích dẫn nguồn",
        points: [
          "LLM đóng vai biên tập viên đọc hiểu Prompt tăng cường và tóm tắt rõ ràng.",
          "Bắt buộc đính kèm chú thích [1], [2] trỏ về trang/liên kết nguồn để kiểm chứng."
        ],
        slide: 8
      }
    };

    const tabs = document.querySelectorAll(".pipe-card");
    const box = document.getElementById("pipe-detail-box");

    const showStep = (num) => {
      const info = STEP_DETAILS[num];
      tabs.forEach((t) => {
        const active = Number(t.dataset.step) === num;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      box.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.6rem;margin-bottom:0.45rem;">
          <strong style="font-size:0.86rem;color:${info.color};">${info.badge}</strong>
          <button type="button" class="btn-ghost-sm" data-slide-jump="${info.slide}">Xem Slide ${info.slide}</button>
        </div>
        <h4 style="margin-bottom:0.4rem;">${info.title}</h4>
        <ul style="margin:0;padding-left:1.2rem;">${info.points.map((p) => `<li>${p}</li>`).join("")}</ul>
      `;
      box.querySelector("[data-slide-jump]").addEventListener("click", (e) => {
        setSlide(Number(e.currentTarget.dataset.slideJump) - 1);
        switchView("slides");
      });
    };

    tabs.forEach((t) => t.addEventListener("click", () => showStep(Number(t.dataset.step))));
    showStep(1);
  }

  // ==================== BỘ 12 SLIDE MỚI (HTML/CSS/SVG) ====================
  function renderSlideMarkup(s) {
    let bodyHtml = "";
    if (s.layout === "cover") {
      bodyHtml = `
        <div class="sl-grid-3">
          ${s.pillars
            .map(
              (p) => `
            <div class="sl-box border-${p.color}">
              <div style="font-size:1.5rem;font-weight:800;margin-bottom:0.25rem;">${p.code} · ${ENGINE.escapeHtml(p.name)}</div>
              <p style="margin:0;font-size:0.9rem;">${ENGINE.escapeHtml(p.desc)}</p>
            </div>
          `
            )
            .join("")}
        </div>
      `;
    } else if (s.layout === "challenge") {
      bodyHtml = `
        <div class="sl-box border-blue">
          <div style="font-size:1.2rem;font-weight:800;color:var(--rag-blue);margin-bottom:0.45rem;">“${ENGINE.escapeHtml(s.question)}”</div>
          <p style="margin:0;font-weight:600;">${ENGINE.escapeHtml(s.subPrompt)}</p>
        </div>
        <div class="sl-grid-2">
          ${s.notes.map((n) => `<div class="sl-box border-amber"><p style="margin:0;font-size:0.92rem;">• ${ENGINE.escapeHtml(n)}</p></div>`).join("")}
        </div>
      `;
    } else if (s.layout === "compare-cards") {
      bodyHtml = `
        <div class="sl-grid-2">
          <div class="sl-box border-red">
            <strong style="color:var(--err-red);display:block;margin-bottom:0.4rem;">${ENGINE.escapeHtml(s.leftCard.badge)}</strong>
            <p style="font-weight:700;margin-bottom:0.4rem;">${ENGINE.escapeHtml(s.leftCard.main)}</p>
            <small>${ENGINE.escapeHtml(s.leftCard.detail)}</small>
          </div>
          <div class="sl-box border-green">
            <strong style="color:var(--ok-green);display:block;margin-bottom:0.4rem;">${ENGINE.escapeHtml(s.rightCard.badge)}</strong>
            <p style="font-weight:700;margin-bottom:0.4rem;">${ENGINE.escapeHtml(s.rightCard.main)}</p>
            <small>${ENGINE.escapeHtml(s.rightCard.detail)}</small>
          </div>
        </div>
      `;
    } else if (s.layout === "rag-letters") {
      bodyHtml = `
        <div class="sl-grid-3">
          ${s.letters
            .map(
              (l) => `
            <div class="sl-box border-${l.color}">
              <div style="font-size:1.8rem;font-weight:800;margin-bottom:0.2rem;">${l.ch} — ${ENGINE.escapeHtml(l.eng)}</div>
              <div style="font-weight:700;margin-bottom:0.35rem;">(${ENGINE.escapeHtml(l.vi)})</div>
              <p style="margin:0;font-size:0.9rem;">${ENGINE.escapeHtml(l.desc)}</p>
            </div>
          `
            )
            .join("")}
        </div>
      `;
    } else if (s.layout === "pipeline") {
      bodyHtml = `
        <div class="sl-grid-3">
          ${s.steps
            .map(
              (st) => `
            <div class="sl-box border-${st.color}">
              <strong style="display:block;margin-bottom:0.35rem;">Bước ${st.num}: ${ENGINE.escapeHtml(st.title)}</strong>
              <p style="margin:0;font-size:0.9rem;">${ENGINE.escapeHtml(st.desc)}</p>
            </div>
          `
            )
            .join("")}
        </div>
      `;
    } else if (s.layout === "step-detail") {
      bodyHtml = `
        <div class="sl-box border-${s.color}">
          <span style="font-family:var(--font-mono);font-weight:700;font-size:0.82rem;display:block;margin-bottom:0.5rem;">${ENGINE.escapeHtml(s.stepTag)}</span>
          <ul style="margin:0;padding-left:1.2rem;">
            ${s.bullets.map((b) => `<li style="margin-bottom:0.45rem;">${ENGINE.escapeHtml(b)}</li>`).join("")}
          </ul>
        </div>
      `;
    } else if (s.layout === "augmentation") {
      bodyHtml = `
        <div class="sl-grid-3">
          <div class="sl-box border-blue"><strong>[A] Tài liệu nguồn</strong><p style="margin:0.3rem 0 0;font-size:0.88rem;">Đoạn trích vừa tìm ở Bước 1</p></div>
          <div class="sl-box border-amber"><strong>+ [B] Câu hỏi gốc</strong><p style="margin:0.3rem 0 0;font-size:0.88rem;">Yêu cầu của học sinh</p></div>
          <div class="sl-box border-plum"><strong>= Prompt tăng cường</strong><p style="margin:0.3rem 0 0;font-size:0.88rem;">Đầy đủ bối cảnh thực tế</p></div>
        </div>
        <div class="sl-quote">${ENGINE.escapeHtml(s.command)}</div>
      `;
    } else if (s.layout === "table") {
      bodyHtml = `
        <table class="sl-table">
          <thead><tr><th>Tiêu chí</th><th>LLM thông thường</th><th>LLM + RAG</th></tr></thead>
          <tbody>
            ${s.rows.map((r) => `<tr><td><strong>${ENGINE.escapeHtml(r[0])}</strong></td><td>${ENGINE.escapeHtml(r[1])}</td><td>${ENGINE.escapeHtml(r[2])}</td></tr>`).join("")}
          </tbody>
        </table>
      `;
    } else if (s.layout === "flaws") {
      bodyHtml = `
        <div class="sl-grid-2">
          ${s.flaws.map((f) => `<div class="sl-box border-amber"><strong style="color:#FCD34D;display:block;margin-bottom:0.4rem;">${ENGINE.escapeHtml(f.title)}</strong><p style="margin:0;font-size:0.9rem;">${ENGINE.escapeHtml(f.desc)}</p></div>`).join("")}
        </div>
      `;
    } else if (s.layout === "steps-list") {
      bodyHtml = `
        <div class="sl-grid-3">
          ${s.items.map((it) => `<div class="sl-box border-blue"><strong>${it.num}. ${ENGINE.escapeHtml(it.title)}</strong><p style="margin:0.35rem 0 0;font-size:0.9rem;">${ENGINE.escapeHtml(it.desc)}</p></div>`).join("")}
        </div>
      `;
    } else if (s.layout === "takeaway") {
      bodyHtml = `
        <div class="sl-box">
          <ul style="margin:0;padding-left:1.2rem;">
            ${s.bullets.map((b) => `<li style="margin-bottom:0.4rem;">${ENGINE.escapeHtml(b)}</li>`).join("")}
          </ul>
        </div>
        <div class="sl-quote">${ENGINE.escapeHtml(s.quote)}</div>
      `;
    }

    return `
      <div>
        <span class="sl-kicker">${ENGINE.escapeHtml(s.kicker)}</span>
        <h4 class="sl-title">Slide ${s.id}: ${ENGINE.escapeHtml(s.title)}</h4>
        <p class="sl-subtitle">${ENGINE.escapeHtml(s.subtitle)}</p>
      </div>
      <div class="sl-body">${bodyHtml}</div>
    `;
  }

  function initSlides() {
    const pills = document.getElementById("slide-pills");
    const lightbox = document.getElementById("slide-lightbox");

    pills.innerHTML = DATA.slides
      .map(
        (s, i) => `
      <button type="button" class="slide-pill-btn ${i === 0 ? "is-active" : ""}" data-slide-idx="${i}" title="${ENGINE.escapeHtml(s.title)}">
        ${s.id}. ${ENGINE.escapeHtml(s.title)}
      </button>
    `
      )
      .join("");

    pills.querySelectorAll(".slide-pill-btn").forEach((b) => {
      b.addEventListener("click", () => setSlide(Number(b.dataset.slideIdx)));
    });

    document.getElementById("btn-slide-prev").addEventListener("click", () => setSlide(currentSlideIndex - 1));
    document.getElementById("btn-slide-next").addEventListener("click", () => setSlide(currentSlideIndex + 1));
    document.getElementById("btn-lb-prev").addEventListener("click", () => setSlide(currentSlideIndex - 1));
    document.getElementById("btn-lb-next").addEventListener("click", () => setSlide(currentSlideIndex + 1));

    document.getElementById("btn-slide-zoom").addEventListener("click", () => {
      if (typeof lightbox.showModal === "function") lightbox.showModal();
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

    setSlide(0);
  }

  function setSlide(idx) {
    const total = DATA.slides.length;
    currentSlideIndex = ((idx % total) + total) % total;
    const s = DATA.slides[currentSlideIndex];

    const stage = document.getElementById("slide-stage-canvas");
    const lbCanvas = document.getElementById("lightbox-canvas");
    const markup = renderSlideMarkup(s);

    stage.className = `slide-canvas ${s.theme === "dark" ? "is-dark" : ""}`;
    stage.innerHTML = markup;

    lbCanvas.className = `slide-canvas lightbox-canvas ${s.theme === "dark" ? "is-dark" : ""}`;
    lbCanvas.innerHTML = markup;

    document.getElementById("slide-counter").textContent = `Slide ${s.id} / ${total}`;
    document.getElementById("slide-takeaway-inline").textContent = s.takeaway;
    document.getElementById("lightbox-title").textContent = `Slide ${s.id} / ${total}: ${s.title}`;
    document.getElementById("lightbox-caption").textContent = s.takeaway;

    document.querySelectorAll(".slide-pill-btn").forEach((b, i) => {
      b.classList.toggle("is-active", i === currentSlideIndex);
    });
  }

  // ==================== ÔN TẬP: TABS & 4 HOẠT ĐỘNG ====================
  function initReviewTabs() {
    const tabs = document.querySelectorAll("[data-review-tab]");
    const panels = {
      quiz: document.getElementById("panel-quiz"),
      crossword: document.getElementById("panel-crossword"),
      matching: document.getElementById("panel-matching"),
      classify: document.getElementById("panel-classify")
    };

    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.reviewTab;
        tabs.forEach((t) => {
          const active = t === btn;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", active ? "true" : "false");
        });
        Object.keys(panels).forEach((k) => {
          if (k === key) panels[k].removeAttribute("hidden");
          else panels[k].setAttribute("hidden", "");
        });
      });
    });
  }

  // Hoạt động ôn tập 1: Trắc nghiệm (8 câu)
  function initQuiz() {
    const container = document.getElementById("quiz-container");
    const scoreBox = document.getElementById("quiz-score-box");

    function renderQuiz() {
      container.innerHTML = DATA.quizQuestions
        .map((q, idx) => {
          const picked = state.quizAnswers[q.id];
          return `
          <article class="quiz-card">
            <h3>Câu ${idx + 1}: ${ENGINE.escapeHtml(q.question)}</h3>
            <div class="quiz-options">
              ${q.options
                .map((opt, oIdx) => {
                  let cls = "";
                  if (state.quizGraded) {
                    if (oIdx === q.correctIndex) cls = "is-right";
                    else if (picked === oIdx) cls = "is-wrong";
                  }
                  return `
                  <label class="quiz-option ${cls}">
                    <input type="radio" name="quiz-${q.id}" value="${oIdx}" ${picked === oIdx ? "checked" : ""}>
                    <span>${ENGINE.escapeHtml(opt)}</span>
                  </label>
                `;
                })
                .join("")}
            </div>
            ${state.quizGraded ? `<div class="quiz-explain"><strong>Giải thích:</strong> ${ENGINE.escapeHtml(q.explanation)}</div>` : ""}
          </article>
        `;
        })
        .join("");

      container.querySelectorAll('input[type="radio"]').forEach((r) => {
        r.addEventListener("change", (e) => {
          const qId = e.target.name.replace("quiz-", "");
          state.quizAnswers[qId] = Number(e.target.value);
          saveState();
        });
      });

      if (state.quizGraded) {
        const s = computeScores();
        scoreBox.textContent = `Đúng ${s.quizCorrect}/${DATA.quizQuestions.length} câu (${formatDec(s.quizPts)}/3,0 điểm)`;
        scoreBox.className = "feedback-inline ok";
      } else {
        scoreBox.textContent = "";
      }
    }

    document.getElementById("btn-grade-quiz").addEventListener("click", () => {
      state.quizGraded = true;
      saveState();
      renderQuiz();
    });

    document.getElementById("btn-reset-quiz").addEventListener("click", () => {
      state.quizAnswers = {};
      state.quizGraded = false;
      saveState();
      renderQuiz();
    });

    renderQuiz();
  }

  // Hoạt động ôn tập 2: Ô chữ bí mật
  function initCrossword() {
    const gridEl = document.getElementById("crossword-grid");
    const cluesEl = document.getElementById("crossword-clues");
    const fbEl = document.getElementById("cw-feedback");
    const kwEl = document.getElementById("cw-keyword-status");

    function renderCrossword() {
      gridEl.innerHTML = DATA.crossword.rows
        .map((row) => {
          const cells = [];
          for (let col = 0; col < DATA.crossword.totalCols; col++) {
            const idx = col - row.startCol;
            if (idx >= 0 && idx < row.answer.length) {
              const val = state.cwGrid[`${row.num}-${idx}`] || "";
              const isKey = col === DATA.crossword.keyCol;
              let statusCls = "";
              if (state.cwGraded) {
                statusCls = val === row.answer[idx] ? "is-correct" : "is-wrong";
              }
              cells.push(
                `<input type="text" maxlength="2" class="cw-cell ${isKey ? "is-keycol" : ""} ${statusCls}" data-cw-row="${row.num}" data-cw-idx="${idx}" value="${ENGINE.escapeHtml(val)}" aria-label="Hàng ${row.num} ô ${idx + 1}">`
              );
            } else {
              cells.push(`<span class="cw-spacer" aria-hidden="true"></span>`);
            }
          }
          return `<div class="cw-row"><span class="cw-row-num">${row.num}.</span>${cells.join("")}</div>`;
        })
        .join("");

      cluesEl.innerHTML = DATA.crossword.rows
        .map(
          (row) => `
        <button type="button" class="clue-item ${activeCwRow === row.num ? "is-active" : ""}" data-clue-row="${row.num}">
          <strong>Hàng ${row.num}:</strong> ${ENGINE.escapeHtml(row.clue)}
        </button>
      `
        )
        .join("");

      cluesEl.querySelectorAll(".clue-item").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCwRow = Number(btn.dataset.clueRow);
          renderCrossword();
          const firstCell = gridEl.querySelector(`.cw-cell[data-cw-row="${activeCwRow}"][data-cw-idx="0"]`);
          if (firstCell) firstCell.focus();
        });
      });

      gridEl.querySelectorAll(".cw-cell").forEach((inp) => {
        inp.addEventListener("focus", () => {
          activeCwRow = Number(inp.dataset.cwRow);
          cluesEl.querySelectorAll(".clue-item").forEach((c) => {
            c.classList.toggle("is-active", Number(c.dataset.clueRow) === activeCwRow);
          });
        });

        inp.addEventListener("input", (e) => {
          const r = Number(inp.dataset.cwRow);
          const idx = Number(inp.dataset.cwIdx);
          const clean = ENGINE.normalizeVi(e.target.value).replace(/[^a-z]/g, "").toUpperCase();
          const ch = clean ? clean.slice(-1) : "";
          e.target.value = ch;
          state.cwGrid[`${r}-${idx}`] = ch;
          state.cwGraded = false;
          saveState();
          if (ch) {
            const next = gridEl.querySelector(`.cw-cell[data-cw-row="${r}"][data-cw-idx="${idx + 1}"]`);
            if (next) next.focus();
          }
        });

        inp.addEventListener("keydown", (e) => {
          if (e.key === "Backspace" && !inp.value) {
            const r = Number(inp.dataset.cwRow);
            const idx = Number(inp.dataset.cwIdx);
            const prev = gridEl.querySelector(`.cw-cell[data-cw-row="${r}"][data-cw-idx="${idx - 1}"]`);
            if (prev) prev.focus();
          }
        });
      });

      if (state.cwGraded) {
        const s = computeScores();
        fbEl.textContent = `Đúng ${s.cwCorrect}/${DATA.crossword.rows.length} hàng ngang (${formatDec(s.cwPts)}/2,0 điểm).`;
        fbEl.className = s.cwCorrect === DATA.crossword.rows.length ? "feedback-inline ok" : "feedback-inline err";
        kwEl.textContent =
          s.cwCorrect === DATA.crossword.rows.length
            ? `${DATA.crossword.keywordDisplay} — Đã giải mã thành công!`
            : "Hoàn thành đủ 7 hàng để mở khóa";
      } else {
        fbEl.textContent = "";
      }
    }

    document.getElementById("btn-cw-hint").addEventListener("click", () => {
      const row = DATA.crossword.rows.find((r) => r.num === activeCwRow) || DATA.crossword.rows[0];
      for (let i = 0; i < row.answer.length; i++) {
        const key = `${row.num}-${i}`;
        if (state.cwGrid[key] !== row.answer[i]) {
          state.cwGrid[key] = row.answer[i];
          state.cwGraded = false;
          saveState();
          renderCrossword();
          return;
        }
      }
    });

    document.getElementById("btn-cw-clear").addEventListener("click", () => {
      state.cwGrid = {};
      state.cwGraded = false;
      saveState();
      renderCrossword();
    });

    document.getElementById("btn-check-cw").addEventListener("click", () => {
      state.cwGraded = true;
      saveState();
      renderCrossword();
    });

    renderCrossword();
  }

  // Hoạt động ôn tập 3: Nối cột (6 cặp)
  function initMatching() {
    const leftEl = document.getElementById("match-left-list");
    const rightEl = document.getElementById("match-right-list");
    const fbEl = document.getElementById("match-feedback");

    const rightItems = [...DATA.matchingPairs].sort((a, b) => Number(a.rightCode) - Number(b.rightCode));

    function renderMatching() {
      leftEl.innerHTML = DATA.matchingPairs
        .map((p) => {
          const pairedRight = state.matchPairs[p.id];
          let cls = "";
          if (selectedMatchLeft === p.id) cls = "is-selected";
          else if (state.matchGraded) {
            cls = pairedRight === p.rightCode ? "is-right" : "is-wrong";
          } else if (pairedRight) {
            cls = "is-paired";
          }
          return `
          <button type="button" class="match-btn ${cls}" data-left-id="${p.id}">
            <span><strong>${p.leftCode}.</strong> ${ENGINE.escapeHtml(p.left)}</span>
            ${pairedRight ? `<span class="match-pill">↔ ${pairedRight}</span>` : ""}
          </button>
        `;
        })
        .join("");

      rightEl.innerHTML = rightItems
        .map((r) => {
          const pairedEntry = Object.entries(state.matchPairs).find(([, val]) => val === r.rightCode);
          const pairedLeftObj = pairedEntry ? DATA.matchingPairs.find((x) => x.id === pairedEntry[0]) : null;
          let cls = pairedLeftObj ? "is-paired" : "";
          if (state.matchGraded && pairedLeftObj) {
            cls = pairedLeftObj.rightCode === r.rightCode ? "is-right" : "is-wrong";
          }
          return `
          <button type="button" class="match-btn ${cls}" data-right-code="${r.rightCode}">
            <span><strong>${r.rightCode}.</strong> ${ENGINE.escapeHtml(r.right)}</span>
            ${pairedLeftObj ? `<span class="match-pill">${pairedLeftObj.leftCode}</span>` : ""}
          </button>
        `;
        })
        .join("");

      leftEl.querySelectorAll(".match-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedMatchLeft = selectedMatchLeft === btn.dataset.leftId ? null : btn.dataset.leftId;
          renderMatching();
        });
      });

      rightEl.querySelectorAll(".match-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (!selectedMatchLeft) {
            fbEl.textContent = "Hãy chọn 1 mục ở Cột A trước rồi mới chọn ở Cột B!";
            fbEl.className = "feedback-inline err";
            return;
          }
          const code = btn.dataset.rightCode;
          // Gỡ ghép cũ nếu ô B đã nối với mục khác
          Object.keys(state.matchPairs).forEach((k) => {
            if (state.matchPairs[k] === code) delete state.matchPairs[k];
          });
          state.matchPairs[selectedMatchLeft] = code;
          state.matchGraded = false;
          selectedMatchLeft = null;
          saveState();
          renderMatching();
        });
      });

      if (state.matchGraded) {
        const s = computeScores();
        fbEl.textContent = `Đúng ${s.matchCorrect}/${DATA.matchingPairs.length} cặp (${formatDec(s.matchPts)}/2,0 điểm).`;
        fbEl.className = s.matchCorrect === DATA.matchingPairs.length ? "feedback-inline ok" : "feedback-inline err";
      } else if (!selectedMatchLeft) {
        fbEl.textContent = "";
      }
    }

    document.getElementById("btn-check-match").addEventListener("click", () => {
      state.matchGraded = true;
      selectedMatchLeft = null;
      saveState();
      renderMatching();
    });

    document.getElementById("btn-reset-match").addEventListener("click", () => {
      state.matchPairs = {};
      state.matchGraded = false;
      selectedMatchLeft = null;
      saveState();
      renderMatching();
    });

    renderMatching();
  }

  // Hoạt động ôn tập 4: Sơ đồ 3 bước & Phân loại
  function initClassify() {
    const diagramGrid = document.getElementById("diagram-fill-grid");
    const classifyGrid = document.getElementById("classify-grid");
    const fbEl = document.getElementById("classify-feedback");

    function renderClassify() {
      diagramGrid.innerHTML = DATA.activity2Steps
        .map((step) => {
          const val = state.hd2Steps[step.stepNumber] || "";
          let cls = "";
          if (state.classifyGraded) {
            cls = val === step.correctValue ? "is-correct" : "is-wrong";
          }
          return `
          <div class="step-fill-card ${step.colorClass} ${cls}">
            <label for="step-select-${step.stepNumber}"><strong>Bước ${step.stepNumber}:</strong></label>
            <select id="step-select-${step.stepNumber}" data-step-num="${step.stepNumber}">
              ${DATA.stepOptions
                .map((opt) => `<option value="${opt.value}" ${val === opt.value ? "selected" : ""}>${opt.label}</option>`)
                .join("")}
            </select>
            <p class="step-fill-desc">${step.description}</p>
          </div>
        `;
        })
        .join("");

      diagramGrid.querySelectorAll("select").forEach((sel) => {
        sel.addEventListener("change", (e) => {
          state.hd2Steps[e.target.dataset.stepNum] = e.target.value;
          state.classifyGraded = false;
          saveState();
        });
      });

      classifyGrid.innerHTML = DATA.classifyItems
        .map((item) => {
          const picked = state.classifyAnswers[item.id];
          let cls = "";
          if (state.classifyGraded) {
            cls = picked === item.correct ? "is-correct" : "is-wrong";
          }
          return `
          <div class="classify-card ${cls}">
            <p style="margin:0;font-size:0.9rem;">${ENGINE.escapeHtml(item.text)}</p>
            <div class="classify-btns">
              <button type="button" class="cls-pick ${picked === "llm" ? "is-picked" : ""}" data-cls-id="${item.id}" data-val="llm">LLM thường</button>
              <button type="button" class="cls-pick ${picked === "rag" ? "is-picked" : ""}" data-cls-id="${item.id}" data-val="rag">LLM + RAG</button>
            </div>
          </div>
        `;
        })
        .join("");

      classifyGrid.querySelectorAll(".cls-pick").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.classifyAnswers[btn.dataset.clsId] = btn.dataset.val;
          state.classifyGraded = false;
          saveState();
          renderClassify();
        });
      });

      if (state.classifyGraded) {
        const s = computeScores();
        fbEl.textContent = `Đúng ${s.clsCorrect}/${s.clsTotal} ý (${formatDec(s.clsPts)}/1,5 điểm).`;
        fbEl.className = s.clsCorrect === s.clsTotal ? "feedback-inline ok" : "feedback-inline err";
      } else {
        fbEl.textContent = "";
      }
    }

    document.getElementById("btn-check-classify").addEventListener("click", () => {
      state.classifyGraded = true;
      saveState();
      renderClassify();
    });

    renderClassify();
  }

  // ==================== PHÒNG LAB THỰC HÀNH RAG ====================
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
      .map((d) => `<option value="${d.id}" ${d.id === viewerDocId ? "selected" : ""}>${ENGINE.escapeHtml(d.title)}</option>`)
      .join("");
    updateActiveDocsCount();
  }

  function updateActiveDocsCount() {
    const el = document.getElementById("active-docs-count");
    if (el) el.textContent = `Đang đính kèm: ${selectedDocIds.size} tài liệu`;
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
      if (target) target.scrollIntoView({ behavior: "smooth", block: "nearest" });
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
        if (input.value.trim()) executeLabQuery(input.value);
      });
    });

    promptChips.innerHTML = DATA.quickPrompts
      .map((p) => `<button type="button" class="prompt-chip" data-prompt-id="${p.id}">${ENGINE.escapeHtml(p.label)}</button>`)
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
      }, i * 120);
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

    if (!result) return;
    lastRagResult = result;
    state.labRan = true;
    saveState();
    animatePipelineTrace(labMode);

    const blocksHtml = result.answerBlocks
      .map((blk) => {
        const citeHtml = blk.citation
          ? `<button type="button" class="cite-btn" data-doc-id="${blk.citation.docId}" data-chunk-id="${blk.citation.chunkId}">[${blk.citation.index}] ${ENGINE.escapeHtml(blk.citation.docTitle)} · Tr.${blk.citation.displayedPage}, Đ.${blk.citation.displayedParagraph}</button>`
          : "";
        if (blk.type === "warning") return `<div class="answer-warning">${ENGINE.escapeHtml(blk.text)}</div>`;
        if (blk.type === "info") return `<div class="answer-info">${ENGINE.escapeHtml(blk.text)}</div>`;
        if (blk.type === "bullet") return `<div class="answer-bullet"><strong>• ${ENGINE.escapeHtml(blk.lead)}</strong> ${ENGINE.escapeHtml(blk.text)} ${citeHtml}</div>`;
        return `<p>${ENGINE.escapeHtml(blk.text)} ${citeHtml}</p>`;
      })
      .join("");

    const retrievedHtml = result.retrieved.length
      ? `<ul style="margin:0.4rem 0;padding-left:1.2rem;">${result.retrieved.map((r, i) => `<li><strong>[${i + 1}] ${ENGINE.escapeHtml(r.docTitle)}</strong> (Trang ${r.chunk.page}, Đoạn ${r.chunk.paragraph}) — Khớp ${r.confidence}%</li>`).join("")}</ul>`
      : `<p style="margin:0.4rem 0;">Không có đoạn văn bản nào được truy xuất.</p>`;

    const factCheckHtml =
      result.mode === "rag" && result.citations && result.citations.length
        ? `<div class="factcheck-bar">
            <span style="font-size:0.84rem;font-weight:700;">Kiểm chứng nguồn:</span>
            <button type="button" class="btn-ghost-sm" id="btn-verify-match">✅ Khớp hoàn toàn</button>
            <button type="button" class="btn-ghost-sm" id="btn-verify-mismatch">🚩 Phát hiện trích dẫn sai!</button>
            <span class="feedback-inline" id="lab-verify-feedback"></span>
          </div>`
        : "";

    output.innerHTML = `
      <div class="result-status-bar status-${result.status}">${ENGINE.escapeHtml(result.statusLabel)}</div>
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
        vFb.textContent = result.hasIntentionalError
          ? "Hãy bấm nút [2] và so số Trang ở câu trả lời với Trang thật bên cột trái nhé!"
          : "Chính xác! Em đã đối chiếu khớp với văn bản nguồn.";
        vFb.className = result.hasIntentionalError ? "feedback-inline err" : "feedback-inline ok";
      });
      btnMismatch.addEventListener("click", () => {
        vFb.textContent = result.hasIntentionalError
          ? "Tuyệt vời! Em đã phát hiện bẫy sai số trang ở [2]!"
          : "Lượt chạy này các trích dẫn khớp thật. Bật 'Săn lỗi Fact-Check' để luyện tập thêm!";
        vFb.className = result.hasIntentionalError ? "feedback-inline ok" : "feedback-inline";
      });
    }
  }

  // ==================== PHIẾU THỰC HÀNH & NỘP BÀI ====================
  function formatPracticePoint(text, doc, ref) {
    const t = (text || "").trim();
    const d = (doc || "").trim();
    const r = (ref || "").trim();
    if (!t && !d && !r) return "";
    return `${t} [Tài liệu: ${d || "..."} | Vị trí: ${r || "..."}]`;
  }

  function initPracticeAndSubmit() {
    const practiceFieldMap = [
      ["ws-p1-text", "wsP1Text"],
      ["ws-p1-doc", "wsP1Doc"],
      ["ws-p1-ref", "wsP1Ref"],
      ["ws-p2-text", "wsP2Text"],
      ["ws-p2-doc", "wsP2Doc"],
      ["ws-p2-ref", "wsP2Ref"],
      ["ws-p3-text", "wsP3Text"],
      ["ws-p3-doc", "wsP3Doc"],
      ["ws-p3-ref", "wsP3Ref"]
    ];

    practiceFieldMap.forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (!el) return;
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

    const requireStudentInfo = () => {
      if (!state.stuName || !state.stuClass || !state.stuId) {
        alert("Vui lòng điền đầy đủ Họ tên, Lớp và Số hiệu vào 3 ô thông tin trước khi nộp bài!");
        const subName = document.getElementById("submit-stu-name");
        if (subName) subName.focus();
        return false;
      }
      return true;
    };

    const setSubmitFb = (msg) => {
      document.getElementById("submit-feedback").textContent = msg;
    };

    document.getElementById("btn-download-json").addEventListener("click", () => {
      if (!requireStudentInfo()) return;
      const scores = computeScores();
      const payload = {
        lesson: "Bai 7 (Tiet 7): Gioi thieu ve RAG va tra cuu tai lieu",
        submittedAt: new Date().toISOString(),
        student: {
          name: state.stuName,
          className: state.stuClass,
          studentId: state.stuId
        },
        scores: {
          quizCorrect: scores.quizCorrect,
          quizPoints: scores.quizPts,
          crosswordCorrect: scores.cwCorrect,
          crosswordPoints: scores.cwPts,
          matchingCorrect: scores.matchCorrect,
          matchingPoints: scores.matchPts,
          classifyCorrect: scores.clsCorrect,
          classifyTotal: scores.clsTotal,
          classifyPoints: scores.clsPts,
          practicePoints: scores.pracPts,
          totalScore: scores.total
        },
        practice: {
          point1: formatPracticePoint(state.wsP1Text, state.wsP1Doc, state.wsP1Ref),
          point2: formatPracticePoint(state.wsP2Text, state.wsP2Doc, state.wsP2Ref),
          point3: formatPracticePoint(state.wsP3Text, state.wsP3Doc, state.wsP3Ref),
          details: {
            p1: { text: state.wsP1Text, doc: state.wsP1Doc, ref: state.wsP1Ref },
            p2: { text: state.wsP2Text, doc: state.wsP2Doc, ref: state.wsP2Ref },
            p3: { text: state.wsP3Text, doc: state.wsP3Doc, ref: state.wsP3Ref }
          },
          verifyStatus: state.wsVerify,
          integrityConfirmed: state.wsIntegrity
        }
      };

      const safeName = ENGINE.normalizeVi(state.stuName).replace(/\s+/g, "_") || "HocSinh";
      const safeClass = ENGINE.normalizeVi(state.stuClass).replace(/\s+/g, "") || "Lop";
      const safeId = ENGINE.normalizeVi(state.stuId).replace(/\s+/g, "") || "00";

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Bai7_RAG_${safeClass}_SH${safeId}_${safeName}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setSubmitFb(`Đã tải file bài nộp .json của ${state.stuName} (${state.stuClass} - SH ${state.stuId}) ✓`);
    });

    document.getElementById("btn-export-txt").addEventListener("click", () => {
      if (!requireStudentInfo()) return;
      const s = computeScores();
      const verifyMap = { exact: "Hoàn toàn chính xác", minor: "Có sai lệch nhỏ", wrong: "Trích dẫn sai trang/đoạn" };
      const lines = [
        "TRƯỜNG THPT NGUYỄN CÔNG TRỨ — TỔ TIN HỌC",
        "KẾT QUẢ HỌC TẬP & THỰC HÀNH BÀI 7: RAG VÀ TRA CỨU TÀI LIỆU",
        "=============================================================",
        `Họ và tên: ${state.stuName} | Lớp: ${state.stuClass} | Số hiệu: ${state.stuId}`,
        `Thời gian xuất: ${new Date().toLocaleString("vi-VN")}`,
        "",
        `1. Trắc nghiệm: ${s.quizCorrect}/${DATA.quizQuestions.length} (${formatDec(s.quizPts)}/3,0đ)`,
        `2. Ô chữ bí mật: ${s.cwCorrect}/${DATA.crossword.rows.length} (${formatDec(s.cwPts)}/2,0đ)`,
        `3. Nối cột: ${s.matchCorrect}/${DATA.matchingPairs.length} (${formatDec(s.matchPts)}/2,0đ)`,
        `4. Sơ đồ & Phân loại: ${s.clsCorrect}/${s.clsTotal} (${formatDec(s.clsPts)}/1,5đ)`,
        `5. Thực hành RAG: ${formatDec(s.pracPts)}/1,5đ`,
        `=> TỔNG ĐIỂM: ${formatDec(s.total)} / 10,0`,
        "",
        "--- KẾT QUẢ THỰC HÀNH TRA CỨU ---",
        `Luận điểm 1: ${formatPracticePoint(state.wsP1Text, state.wsP1Doc, state.wsP1Ref) || "(Chưa ghi)"}`,
        `Luận điểm 2: ${formatPracticePoint(state.wsP2Text, state.wsP2Doc, state.wsP2Ref) || "(Chưa ghi)"}`,
        `Luận điểm 3: ${formatPracticePoint(state.wsP3Text, state.wsP3Doc, state.wsP3Ref) || "(Chưa ghi)"}`,
        `Kiểm chứng trích dẫn: ${verifyMap[state.wsVerify] || "(Chưa chọn)"}`,
        `Cam kết liêm chính học thuật: ${state.wsIntegrity ? "Đã xác nhận" : "Chưa xác nhận"}`
      ].join("\n");

      const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Bai7_RAG_${state.stuClass}_SH${state.stuId}.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setSubmitFb("Đã tải báo cáo .txt ✓");
    });

    document.getElementById("btn-print-ws").addEventListener("click", () => {
      if (!requireStudentInfo()) return;
      window.print();
    });

    document.getElementById("btn-copy-summary").addEventListener("click", async () => {
      if (!requireStudentInfo()) return;
      const s = computeScores();
      const summary = `[Bài 7 RAG] HS: ${state.stuName} | Lớp: ${state.stuClass} | Số hiệu: ${state.stuId} | Điểm: ${formatDec(s.total)}/10 (TN ${formatDec(s.quizPts)} + Ô chữ ${formatDec(s.cwPts)} + Nối cột ${formatDec(s.matchPts)} + Sơ đồ/PL ${formatDec(s.clsPts)} + Thực hành ${formatDec(s.pracPts)})`;
      try {
        await navigator.clipboard.writeText(summary);
        setSubmitFb("Đã sao chép kết quả nộp nhanh vào bộ nhớ tạm ✓");
      } catch (_) {
        setSubmitFb(summary);
      }
    });
  }

  // ==================== GÓC GIÁO VIÊN ====================
  function initTeacherModal() {
    const dialog = document.getElementById("teacher-dialog");
    const btnOpen = document.getElementById("btn-open-teacher");
    const btnClose = document.getElementById("btn-close-teacher");
    const tabBtns = document.querySelectorAll("[data-teacher-tab]");
    const panels = {
      grading: document.getElementById("tab-grading"),
      answers: document.getElementById("tab-answers"),
      rubric: document.getElementById("tab-rubric")
    };

    // Tab 1: Chấm bài lớp (.json -> .csv)
    const filesInput = document.getElementById("teacher-files-input");
    const gradesBody = document.getElementById("teacher-grades-body");
    const detailBox = document.getElementById("teacher-student-detail");

    function renderGradesTable() {
      if (!loadedSubmissions.length) {
        gradesBody.innerHTML = `<tr><td colspan="10" style="text-align:center;color:var(--text-muted);">Chưa nạp file bài nộp nào.</td></tr>`;
        return;
      }
      gradesBody.innerHTML = loadedSubmissions
        .map(
          (sub, idx) => `
        <tr>
          <td><strong>${ENGINE.escapeHtml(sub.student.name)}</strong></td>
          <td>${ENGINE.escapeHtml(sub.student.className)}</td>
          <td>${ENGINE.escapeHtml(sub.student.studentId)}</td>
          <td>${formatDec(sub.scores.quizPoints)}</td>
          <td>${formatDec(sub.scores.crosswordPoints)}</td>
          <td>${formatDec(sub.scores.matchingPoints)}</td>
          <td>${formatDec(sub.scores.classifyPoints)}</td>
          <td>${formatDec(sub.scores.practicePoints)}</td>
          <td><strong>${formatDec(sub.scores.totalScore)}</strong></td>
          <td><button type="button" class="btn-ghost-sm" data-sub-idx="${idx}">Xem</button></td>
        </tr>
      `
        )
        .join("");

      gradesBody.querySelectorAll("[data-sub-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const sub = loadedSubmissions[Number(btn.dataset.subIdx)];
          detailBox.removeAttribute("hidden");
          detailBox.style.marginTop = "1rem";
          detailBox.style.padding = "1rem";
          detailBox.style.border = "1px solid var(--border-strong)";
          detailBox.style.borderRadius = "8px";
          detailBox.style.background = "var(--bg-page)";
          detailBox.innerHTML = `
            <h4 style="margin-bottom:0.45rem;">Chi tiết thực hành: ${ENGINE.escapeHtml(sub.student.name)} (${ENGINE.escapeHtml(sub.student.className)} · SH ${ENGINE.escapeHtml(sub.student.studentId)})</h4>
            <p><strong>Luận điểm 1:</strong> ${ENGINE.escapeHtml(sub.practice.point1 || "(Trống)")}</p>
            <p><strong>Luận điểm 2:</strong> ${ENGINE.escapeHtml(sub.practice.point2 || "(Trống)")}</p>
            <p><strong>Luận điểm 3:</strong> ${ENGINE.escapeHtml(sub.practice.point3 || "(Trống)")}</p>
            <p style="margin:0;"><strong>Kiểm chứng:</strong> ${ENGINE.escapeHtml(sub.practice.verifyStatus || "(Chưa chọn)")} &nbsp;|&nbsp; <strong>Liêm chính học thuật:</strong> ${sub.practice.integrityConfirmed ? "Đã xác nhận" : "Chưa xác nhận"}</p>
          `;
        });
      });
    }

    filesInput.addEventListener("change", async (e) => {
      const files = Array.from(e.target.files || []);
      for (const file of files) {
        try {
          const txt = await file.text();
          const data = JSON.parse(txt);
          if (data && data.student && data.scores) {
            loadedSubmissions.push(data);
          }
        } catch (_) {}
      }
      renderGradesTable();
      e.target.value = "";
    });

    document.getElementById("teacher-export-csv").addEventListener("click", () => {
      if (!loadedSubmissions.length) {
        alert("Hãy nạp ít nhất 1 file .json bài nộp của học sinh trước!");
        return;
      }
      const header = ["Họ tên", "Lớp", "Số hiệu", "Trắc nghiệm (3đ)", "Ô chữ (2đ)", "Nối cột (2đ)", "Sơ đồ/PL (1.5đ)", "Thực hành (1.5đ)", "Tổng điểm"];
      const rows = loadedSubmissions.map((s) => [
        `"${(s.student.name || "").replace(/"/g, '""')}"`,
        `"${(s.student.className || "").replace(/"/g, '""')}"`,
        `"${(s.student.studentId || "").replace(/"/g, '""')}"`,
        s.scores.quizPoints,
        s.scores.crosswordPoints,
        s.scores.matchingPoints,
        s.scores.classifyPoints,
        s.scores.practicePoints,
        s.scores.totalScore
      ]);
      const csv = "\uFEFF" + [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Bang_diem_Bai7_RAG.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });

    // Tab 2: Slide .pptx & Đáp án chuẩn
    panels.answers.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.75rem;padding:0.85rem;background:var(--rag-blue-soft);border-radius:8px;margin-bottom:1rem;">
        <div>
          <strong>Bộ 12 Slide bài giảng mới (PowerPoint 16:9)</strong>
          <p style="margin:0.15rem 0 0;font-size:0.86rem;color:var(--text-muted);">Đã biên soạn mới sạch đẹp, đầy đủ 12 slide theo nội dung bài học.</p>
        </div>
        <a href="${DATA.meta.pptxPath}" download class="btn btn-primary">⬇ Tải Slide (.pptx)</a>
      </div>
      <h4 style="margin-bottom:0.4rem;">1. Đáp án Trắc nghiệm (8 câu):</h4>
      <p style="font-size:0.9rem;">${DATA.quizQuestions.map((q, i) => `Câu ${i + 1}: <strong>${String.fromCharCode(65 + q.correctIndex)}</strong>`).join(" &nbsp;|&nbsp; ")}</p>
      <h4 style="margin-bottom:0.4rem;">2. Đáp án Ô chữ bí mật (Từ khóa hàng dọc: THƯ VIỆN):</h4>
      <ul style="font-size:0.9rem;margin-top:0;">${DATA.crossword.rows.map((r) => `<li>Hàng ${r.num}: <strong>${r.display}</strong> (${r.answer})</li>`).join("")}</ul>
      <h4 style="margin-bottom:0.4rem;">3. Đáp án Nối cột (6 cặp):</h4>
      <p style="font-size:0.9rem;">${DATA.matchingPairs.map((p) => `<strong>${p.leftCode} ↔ ${p.rightCode}</strong>`).join(" &nbsp;|&nbsp; ")}</p>
      <h4 style="margin-bottom:0.4rem;">4. Đáp án Sơ đồ 3 bước &amp; Phân loại:</h4>
      <p style="font-size:0.9rem;">Bước 1: <strong>Truy xuất</strong> → Bước 2: <strong>Tăng cường</strong> → Bước 3: <strong>Sinh câu trả lời</strong>. Phân loại: Ý 1, 3, 5 thuộc <strong>LLM thường</strong>; Ý 2, 4, 6 thuộc <strong>LLM + RAG</strong>.</p>
    `;

    // Tab 3: Rubric 3x3
    function renderRubric() {
      const total = Object.values(state.rubricScores).reduce((a, b) => a + (b || 0), 0);
      let rank = "Chưa chấm đủ 3 tiêu chí";
      if (state.rubricScores.r1 && state.rubricScores.r2 && state.rubricScores.r3) {
        rank = total >= 8 ? "Xuất sắc" : total >= 5 ? "Đạt YCCĐ" : "Cần cố gắng";
      }
      panels.rubric.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center;justify-content:space-between;">
          <label style="font-size:0.9rem;font-weight:700;">Nhóm / Học sinh:
            <input type="text" id="rubric-group-input" value="${ENGINE.escapeHtml(state.rubricGroup || "")}" placeholder="Ví dụ: Nhóm 2 - 11A1" style="width:220px;display:inline-block;margin-left:0.4rem;">
          </label>
          <div style="font-weight:700;color:var(--rag-plum);">Tổng điểm Rubric: ${total}/9 · ${rank}</div>
        </div>
        <table class="rubric-table">
          <thead><tr><th>Tiêu chí</th><th>Mức 1 (1đ)</th><th>Mức 2 (2đ)</th><th>Mức 3 (3đ)</th></tr></thead>
          <tbody>
            ${DATA.teacherData.rubric
              .map(
                (row) => `
              <tr>
                <td><strong>${ENGINE.escapeHtml(row.criterion)}</strong></td>
                ${row.levels
                  .map(
                    (lv) => `<td class="rubric-choice ${state.rubricScores[row.id] === lv.score ? "is-picked" : ""}" data-rubric-id="${row.id}" data-score="${lv.score}">${ENGINE.escapeHtml(lv.desc)}</td>`
                  )
                  .join("")}
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      `;
      document.getElementById("rubric-group-input").addEventListener("input", (e) => {
        state.rubricGroup = e.target.value;
        saveState();
      });
      panels.rubric.querySelectorAll(".rubric-choice").forEach((cell) => {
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
        const key = btn.dataset.teacherTab;
        tabBtns.forEach((b) => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        Object.keys(panels).forEach((k) => {
          if (k === key) panels[k].removeAttribute("hidden");
          else panels[k].setAttribute("hidden", "");
        });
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

  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initStudentProfile();
    initHeroChallenge();
    initKnowledge();
    initSlides();
    initReviewTabs();
    initQuiz();
    initCrossword();
    initMatching();
    initClassify();
    initRagLab();
    initPracticeAndSubmit();
    initTeacherModal();
    updateScoreSummary();
  });
})();
