/* =========================================================
   履修ナビ プロトタイプ
   依存なし（PDF解析のみ pdf.js を CDN から任意で利用）
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const state = {
    transcript: [],
    selected: new Set(),
    enrolled: new Set(),
    filter: "all",
    term: "all",
    source: "sample",
    pdfNote: null,
    pdfEarned: null,
    /* プラン：無料版は手動入力のみ、プレミアム版はPDF読み取りと科目群判定が使える */
    plan: new URLSearchParams(location.search).get("plan") === "pro" ? "pro" : "free",
    manual: {},
    openCats: new Set(),
    openGroups: new Set(),
    user: ""
  };

  const isPro = () => state.plan === "pro";

  const CAT = {};
  DATA.categories.forEach((c) => (CAT[c.id] = c));

  const GRP = {};
  DATA.groups.forEach((g) => (GRP[g.id] = g));

  const byCode = (code) => DATA.courses.find((c) => c.code === code);

  /* 科目の評価を1行で（一覧用） */
  function revLine(c) {
    if (!isPro()) return ' ・ <span class="cc-lock">評価はプレミアム版</span>';
    return "";
  }

  /* ---------------- screen ---------------- */
  function show(name) {
    $$(".screen").forEach((el) => el.classList.toggle("is-active", el.id === "screen-" + name));
    const sw = $("#plan-switch");
    if (sw) sw.hidden = name !== "landing";
    window.scrollTo(0, 0);
  }

  /* ---------------- ログイン（見た目だけ） ---------------- */
  function savedUser() {
    try {
      return localStorage.getItem("rishi-navi-user") || "";
    } catch (e) {
      return null; /* localStorage が使えない環境ではログイン画面を出さない */
    }
  }

  function applyUser(name) {
    state.user = name || "";
    try {
      if (state.user) localStorage.setItem("rishi-navi-user", state.user);
    } catch (e) {}
    const line = $("#user-line");
    if (line) {
      line.hidden = !state.user;
      line.textContent = state.user ? "こんにちは、" + state.user + "さん" : "";
    }
  }

  /* ---------------- data ---------------- */
  /* プレミアム版の初期状態：0単位から始める（サンプルデータは使わない） */
  function startBlank() {
    state.transcript = [];
    state.source = "blank";
    state.pdfEarned = null;
    state.pdfNote = null;
    state.selected.clear();
    state.enrolled.clear();
  }

  function computeStats() {
    const earned = {};
    DATA.categories.forEach((c) => (earned[c.id] = 0));
    if (!isPro()) {
      DATA.categories.forEach((c) => (earned[c.id] = state.manual[c.id] || 0));
      state.transcript.forEach((c) => {
        if (earned[c.category] !== undefined) earned[c.category] += c.credits;
      });
      earned.sentaku += sentakuOverflow();
      const total = state.transcript.reduce((s, c) => s + c.credits, 0) +
        Object.keys(state.manual).reduce((s, k) => s + (state.manual[k] || 0), 0);
      return { earned, total };
    }
    if (state.pdfEarned) {
      Object.keys(state.pdfEarned.cats).forEach((k) => {
        if (earned[k] !== undefined) earned[k] = state.pdfEarned.cats[k];
      });
      earned.sentaku += sentakuOverflow();
      return { earned, total: state.pdfEarned.total };
    }
    state.transcript.forEach((c) => {
      if (earned[c.category] !== undefined) earned[c.category] += c.credits;
    });
    earned.sentaku += sentakuOverflow();
    const total = state.transcript.reduce((s, c) => s + c.credits, 0);
    return { earned, total };
  }

  /* 選必（▲■□）の超過分は「選択（職業専門）」へ回せる（便覧のルール）。
     ◆の超過は基礎20の中の選択2に、◎★☆の超過は展開20に枠が無いので総計どまり。 */
  function sentakuOverflow() {
    const ge = computeGroupStats();
    let sum = 0;
    ["▲", "■", "□"].forEach((id) => {
      const g = DATA.groups.find((x) => x.id === id);
      if (g) sum += Math.max(0, (ge[id] || 0) - g.required);
    });
    return sum;
  }

  function remainingOf(catId, earned) {
    return Math.max(0, CAT[catId].required - (earned[catId] || 0));
  }

  /* 選択必修の科目群（◆▲■□◎★☆）ごとの修得単位 */
  function computeGroupStats() {
    const earned = {};
    DATA.groups.forEach((g) => (earned[g.id] = 0));
    if (state.pdfEarned) {
      Object.keys(state.pdfEarned.groups).forEach((k) => {
        if (earned[k] !== undefined) earned[k] = state.pdfEarned.groups[k];
      });
      return earned;
    }
    state.transcript.forEach((c) => {
      if (c.group && earned[c.group] !== undefined) earned[c.group] += c.credits;
    });
    return earned;
  }

  function groupShortfalls() {
    const e = computeGroupStats();
    return DATA.groups.filter((g) => (e[g.id] || 0) < g.required);
  }

  function enrolledGroupUnits() {
    const m = {};
    state.enrolled.forEach((code) => {
      const c = byCode(code);
      if (c && c.group) m[c.group] = (m[c.group] || 0) + c.credits;
    });
    return m;
  }

  /* ---------------- plan（無料版／プレミアム版） ---------------- */
  function applyPlanUI() {
    const pro = isPro();
    const sw = $("#plan-switch");
    sw.textContent = pro ? "プレミアム版" : "無料版";
    sw.classList.toggle("is-pro", pro);
    document.body && document.body.classList.toggle("is-pro", pro);
    $("#btn-sample").hidden = false;
    $("#btn-manual").hidden = pro;
    $("#pdf-label").hidden = !pro;
    $("#manual-card").hidden = pro;
    $("#card-groups").hidden = false;
    $("#planbar").hidden = false;
    $("#plan-note").hidden = pro;
  }

  function renderManual() {
    const box = $("#manual-fields");
    if (!box.children.length) {
      DATA.categories.forEach((c) => {
        const row = document.createElement("label");
        row.className = "manual-field";
        row.innerHTML =
          '<span class="mf-name">' + c.name + "</span>" +
          '<span class="mf-count"><input type="number" min="0" max="200" step="1" inputmode="numeric" value="' +
          (state.manual[c.id] || 0) + '" data-mf="' + c.id + '"><em>/ ' + c.required + "単位</em></span>";
        box.appendChild(row);
      });
      box.addEventListener("input", (e) => {
        const id = e.target.dataset.mf;
        if (!id) return;
        const v = Math.max(0, Math.min(200, parseInt(e.target.value, 10) || 0));
        state.manual[id] = v;
        renderDashboard();
      });
    }
  }

  function startManual() {
    state.source = "manual";
    state.transcript = [];
    state.pdfEarned = null;
    state.pdfNote = null;
    state.selected.clear();
    state.enrolled.clear();
    renderDashboard();
    show("dashboard");
  }

  function togglePlan() {
    state.plan = isPro() ? "free" : "pro";
    if (isPro() && !state.transcript.length) startBlank();
    const params = new URLSearchParams(location.search);
    if (isPro()) params.set("plan", "pro");
    else params.delete("plan");
    const qs = params.toString();
    history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
    if ($("#screen-dashboard").classList.contains("is-active")) renderDashboard();
    else applyPlanUI();
  }

  /* ---------------- render ---------------- */
  function renderDashboard() {
    const { earned, total } = computeStats();
    const required = DATA.categories.reduce((s, c) => s + c.required, 0);
    const pct = Math.min(100, (total / required) * 100);

    $("#total-earned").textContent = total;
    $("#total-required").textContent = required;
    $("#total-pct").textContent = pct.toFixed(1) + "%";
    $("#total-note").textContent =
      total >= required ? "卒業要件を満たしています" : "卒業まであと" + (required - total) + "単位";
    $("#source-badge").textContent = !isPro()
      ? state.source === "manual"
        ? "手動入力"
        : "0単位から"
      : state.source === "pdf"
        ? "PDFから" + state.transcript.length + "科目" + (state.pdfEarned ? "・" + state.pdfEarned.total + "単位" : "")
        : "未読み込み";
    const note = $("#pdf-note");
    note.hidden = !state.pdfNote;
    note.textContent = state.pdfNote || "";


    const bar = $("#total-bar");
    bar.style.width = "0%";
    requestAnimationFrame(() => requestAnimationFrame(() => (bar.style.width = pct + "%")));

    applyPlanUI();
    renderAlert();
    renderGroups();
    updatePlanBar();
    if (!isPro()) renderManual();
    renderCategories(earned);
  }

  function renderAlert() {
    const box = $("#alert-box");
    /* まだ何も読み込んでいない 0 単位の状態では警告を出さない */
    if (!state.transcript.length && !state.pdfEarned) {
      box.hidden = true;
      return;
    }
    const taken = new Set(state.transcript.map((c) => c.code));
    const gs = groupShortfalls();
    const missing = state.pdfEarned
      ? []
      : DATA.courses.filter((c) => c.required && !taken.has(c.code));
    if (!missing.length && !gs.length) {
      box.hidden = true;
      return;
    }
    const units = missing.reduce((s, c) => s + c.credits, 0);
    const names =
      missing.slice(0, 3).map((c) => c.name).join("、") +
      (missing.length > 3 ? " ほか" + (missing.length - 3) + "科目" : "");
    let head;
    if (state.pdfEarned) {
      head = "<strong>選択必修の科目群があと" + gs.length + "群 未充足です</strong>";
    } else if (missing.length) {
      head =
        "<strong>必修科目があと" + missing.length + "科目・" + units + "単位 未修得です</strong>" +
        "<p>" + names + "</p>";
    } else {
      head = "<strong>必修科目はすべて修得済みです</strong>";
    }
    const groupLine =
      !state.pdfEarned && gs.length
        ? "<p>選択必修の科目群があと" + gs.length + "群 未充足（" + gs.map((g) => g.id).join(" ") + "）</p>"
        : "";
    box.hidden = false;
    box.innerHTML = '<div class="alert-ico">!</div><div>' + head + groupLine + "</div>";
  }

  function renderCategories(earned) {
    const wrap = $("#category-list");
    const taken = new Set(state.transcript.map((c) => c.code));
    wrap.innerHTML = DATA.categories
      .map((cat) => {
        const e = earned[cat.id] || 0;
        const pct = Math.min(100, (e / cat.required) * 100);
        const rem = Math.max(0, cat.required - e);
        const done = rem === 0;
        const open = state.openCats.has(cat.id);
        const count = DATA.courses.filter(
          (c) => c.category === cat.id && !c.required && !c.group && !taken.has(c.code)
        ).length;
        const hint =
          count && rem > 0
            ? '<span class="cat-open-hint">' + (open ? "閉じる" : "科目を選ぶ") + "</span>"
            : "";
        return (
          '<div class="cat' + (open ? " is-open" : "") + '">' +
          '<button class="cat-head" type="button" data-cat="' + cat.id + '">' +
          '<span class="cat-name"><i style="background:' + cat.color + '"></i>' + cat.name + "</span>" +
          '<span class="cat-num"><b>' + e + "</b> / " + cat.required + "</span>" +
          '<span class="cat-arrow" aria-hidden="true">▾</span>' +
          "</button>" +
          '<div class="bar"><div class="bar-fill" data-w="' + pct + '" style="width:0%;background:' + cat.color + '"></div></div>' +
          '<div class="cat-foot ' + (done ? "is-done" : "") + '">' + (done ? "充足済み" : "あと" + rem + "単位") + hint + "</div>" +
          '<div class="cat-courses" data-cat-body="' + cat.id + '" hidden></div>' +
          "</div>"
        );
      })
      .join("");
    requestAnimationFrame(() => {
      $$("#category-list .bar-fill").forEach((el) => (el.style.width = el.dataset.w + "%"));
    });
    $$("#category-list .cat-head").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.cat;
        if (state.openCats.has(id)) state.openCats.delete(id);
        else state.openCats.add(id);
        renderCategories(earned);
      });
    });
    state.openCats.forEach((id) => fillCatCourses(id, earned));
  }

  /* 区分の行を開いたときに、必修＋その区分で選べる科目を出す */
  function fillCatCourses(id, earned) {
    const box = document.querySelector('[data-cat-body="' + id + '"]');
    if (!box) return;
    box.hidden = false;
    const taken = new Set(state.transcript.map((c) => c.code));
    const takenNames = new Set(state.transcript.map((c) => normalize(c.name)));
    const termOrder = { "前期": 0, "後期": 1, "通年": 2, "集中": 3 };
    const sortFn = (a, b) =>
      a.year - b.year ||
      (termOrder[a.term] || 9) - (termOrder[b.term] || 9) ||
      a.code.localeCompare(b.code);

    /* PDFを読み込んだときは必修は自動登録（PDFから判定）。それ以外は手動でチェック */
    const autoReq = isPro() && state.source === "pdf";
    const reqs = DATA.courses.filter((c) => c.category === id && c.required).sort(sortFn);
    const reqHtml = reqs.length
      ? '<p class="cc-sub">' + (autoReq ? "必修（PDFから自動登録）" : "必修（取得したものにチェック）") + "</p>" +
        reqs
          .map((c) => {
            const done = taken.has(c.code);
            const en = state.enrolled.has(c.code);
            /* PDFモード：修得済みは自動。未修得のものは「履修中」だけ手動で付けられる */
            const right = autoReq
              ? '<div class="req-btns">' +
                (done
                  ? '<span class="req-state is-ok">✓ 修得済み</span>'
                  : '<button class="req-btn req-en' + (en ? " is-on" : "") + '" type="button" data-enroll3="' + c.code + '">' + (en ? "履修中" : "履修中にする") + "</button>") +
                "</div>"
              : '<div class="req-btns">' +
                '<button class="req-btn req-earn' + (done ? " is-on" : "") + '" type="button" data-earned2="' + c.code + '">取得済み</button>' +
                '<button class="req-btn req-en' + (en ? " is-on" : "") + '" type="button" data-enroll3="' + c.code + '">履修中</button>' +
                "</div>";
            return (
              '<div class="cc-row cc-req' + (done ? " is-done" : "") + (en ? " is-enrolled" : "") + '">' +
              '<div class="cc-main">' +
              '<span class="cc-name">' + c.name + "</span>" +
              '<span class="cc-line">' + c.credits + "単位 ・ " + c.year + "年" + c.term + "</span>" +
              "</div>" +
              right +
              "</div>"
            );
          })
          .join("")
      : "";

    const rem = remainingOf(id, earned);

    /* 必修の「取得済み／履修中」ボタンは、下に選択科目が無くても押せるように毎回バインドする */
    const bindReq = () => {
      $$('[data-cat-body="' + id + '"] .req-earn').forEach((el) => {
        el.addEventListener("click", () => {
          toggleEarned(el.dataset.earned2);
          renderDashboard();
        });
      });
      $$('[data-cat-body="' + id + '"] .req-en').forEach((el) => {
        el.addEventListener("click", () => {
          toggleEnrolled(el.dataset.enroll3, computeStats().earned);
          renderDashboard();
        });
      });
    };

    if (rem <= 0) {
      box.innerHTML = reqHtml + '<p class="empty">この区分は充足済みです</p>';
      bindReq();
      return;
    }
    /* 選必（科目群）は下の「選択必修の科目群」から選ぶので、ここでは扱わない */
    const list = DATA.courses
      .filter(
        (c) =>
          c.category === id &&
          !c.required &&
          !c.group &&
          !taken.has(c.code) &&
          !takenNames.has(normalize(c.name))
      )
      .sort(sortFn);
    if (!list.length) {
      box.innerHTML =
        reqHtml +
        '<p class="empty">この区分に選べる選択科目はありません（選択必修は下の科目群から選べます）</p>';
      bindReq();
      return;
    }
    box.innerHTML =
      reqHtml +
      (reqs.length ? '<p class="cc-sub">この区分の選択科目</p>' : "") +
      list
        .map((c) => {
          const on = state.selected.has(c.code);
          const en = state.enrolled.has(c.code);
          const tag =
            c.group && GRP[c.group]
              ? '<span class="cc-tag">' + c.group + " " + GRP[c.group].name + "</span>"
              : "";
          return (
            '<div class="cc-row' + (on ? " is-on" : "") + (en ? " is-enrolled" : "") + '">' +
            '<button class="cc-pick cc-open" type="button" data-rev="' + c.code + '" aria-label="科目の詳細と評価を見る">' +
            '<span class="cc-name">' + c.name + "</span>" +
            '<span class="cc-line">' + c.credits + "単位 ・ " + c.year + "年" + c.term + revLine(c) + "</span>" +
            tag +
            "</button>" +
            '<button class="cc-enroll" type="button" data-enroll2="' + c.code + '">' + (en ? "履修中" : "履修中にする") + "</button>" +
            '<button class="cc-mark" type="button" data-pick="' + c.code + '" aria-label="計画に追加">' +
            (en ? "—" : on ? "✓" : "＋") +
            "</button>" +
            "</div>"
          );
        })
        .join("");
    $$('[data-cat-body="' + id + '"] .cc-mark').forEach((el) => {
      el.addEventListener("click", () => {
        toggleCourse(el.dataset.pick, earned);
        renderCategories(earned);
      });
    });
    $$('[data-cat-body="' + id + '"] .cc-enroll').forEach((el) => {
      el.addEventListener("click", () => {
        toggleEnrolled(el.dataset.enroll2, earned);
        renderCategories(earned);
      });
    });
    bindReq();
  }

  function renderGroups() {
    const earned = computeGroupStats();
    const en = enrolledGroupUnits();
    const wrap = $("#group-list");
    wrap.innerHTML = DATA.groups
      .map((g) => {
        const e = earned[g.id] || 0;
        const eg = en[g.id] || 0;
        const pct = Math.min(100, (e / g.required) * 100);
        const rem = Math.max(0, g.required - e);
        const color = (CAT[g.category] || {}).color || "#1d4ed8";
        const status =
          rem === 0
            ? '<span class="g-state g-ok">充足</span>'
            : e === 0
            ? '<span class="g-state g-none">未着手</span>'
            : '<span class="g-state g-rem">あと' + rem + "単位</span>";
        const enLine = eg
          ? '<span class="g-enrolled">履修中' + eg + "単位を含めると " +
            Math.min(g.required, e + eg) + " / " + g.required + "単位" +
            (e + eg >= g.required ? "（充足見込み）" : "（あと" + (g.required - e - eg) + "単位）") +
            "</span>"
          : "";
        const ov = ["▲", "■", "□"].indexOf(g.id) >= 0 ? Math.max(0, e - g.required) : 0;
        const ovNote = ov ? '<span class="g-over">超過' + ov + "単位は選択へ</span>" : "";
        const open = state.openGroups.has(g.id);
        return (
          '<div class="group ' + (rem === 0 ? "is-done" : "") + (open ? " is-open" : "") + '">' +
          '<button class="group-head" type="button" data-group="' + g.id + '">' +
          '<span class="group-sym">' + g.id + "</span>" +
          '<span class="group-name">' + g.name + "</span>" +
          status +
          '<span class="group-arrow" aria-hidden="true">' + (open ? "▾" : "▸") + "</span>" +
          "</button>" +
          '<div class="bar bar-sm"><div class="bar-fill" data-w="' + pct + '" style="width:0%;background:' + color + '"></div></div>' +
          '<div class="group-meta">' + e + " / " + g.required + "単位 ・ " + g.rule + enLine + ovNote + "</div>" +
          '<div class="group-courses" data-group-body="' + g.id + '" hidden></div>' +
          "</div>"
        );
      })
      .join("");
    requestAnimationFrame(() => {
      $$("#group-list .bar-fill").forEach((el) => (el.style.width = el.dataset.w + "%"));
    });
    $$("#group-list .group-head").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.group;
        if (state.openGroups.has(id)) state.openGroups.delete(id);
        else state.openGroups.add(id);
        renderGroups();
      });
    });
    state.openGroups.forEach((id) => fillGroupCourses(id));
  }

  /* 科目群の中から選べる科目（選必）を出す */
  function fillGroupCourses(gid) {
    const box = document.querySelector('[data-group-body="' + gid + '"]');
    if (!box) return;
    box.hidden = false;
    const earned = computeStats().earned;
    const taken = new Set(state.transcript.map((c) => c.code));
    const takenNames = new Set(state.transcript.map((c) => normalize(c.name)));
    const termOrder = { "前期": 0, "後期": 1, "通年": 2, "集中": 3 };
    const list = DATA.courses
      .filter(
        (c) =>
          c.group === gid &&
          !taken.has(c.code) &&
          !takenNames.has(normalize(c.name))
      )
      .sort(
        (a, b) =>
          a.year - b.year ||
          (termOrder[a.term] || 9) - (termOrder[b.term] || 9) ||
          a.code.localeCompare(b.code)
      );
    if (!list.length) {
      box.innerHTML = '<p class="empty">この群の科目はすべて修得済みです</p>';
      return;
    }
    const matchedUnits = DATA.courses
      .filter((c) => c.group === gid && taken.has(c.code))
      .reduce((s, c) => s + c.credits, 0);
    const pdfUnits = state.pdfEarned ? state.pdfEarned.groups[gid] || 0 : 0;
    const gapNote =
      pdfUnits > matchedUnits
        ? '<p class="group-warn">PDF上は ' + pdfUnits + "単位 修得済みですが、科目名が一致せず " +
          (pdfUnits - matchedUnits) + "単位 分は一覧に残っています。</p>"
        : "";
    box.innerHTML =
      gapNote +
      list
      .map((c) => {
        const on = state.selected.has(c.code);
        const en = state.enrolled.has(c.code);
        return (
          '<div class="cc-row' + (on ? " is-on" : "") + (en ? " is-enrolled" : "") + '">' +
          '<button class="cc-pick cc-open" type="button" data-rev="' + c.code + '" aria-label="科目の詳細と評価を見る">' +
          '<span class="cc-name">' + c.name + "</span>" +
          '<span class="cc-line">' + c.credits + "単位 ・ " + c.year + "年" + c.term + revLine(c) + "</span>" +
          "</button>" +
          '<button class="cc-enroll" type="button" data-enroll2="' + c.code + '">' + (en ? "履修中" : "履修中にする") + "</button>" +
          '<button class="cc-mark" type="button" data-pick="' + c.code + '" aria-label="計画に追加">' + (en ? "—" : on ? "✓" : "＋") + "</button>" +
          "</div>"
        );
      })
      .join("");
    $$('[data-group-body="' + gid + '"] .cc-mark').forEach((el) => {
      el.addEventListener("click", () => {
        toggleCourse(el.dataset.pick, earned);
        renderGroups();
      });
    });
    $$('[data-group-body="' + gid + '"] .cc-enroll').forEach((el) => {
      el.addEventListener("click", () => {
        toggleEnrolled(el.dataset.enroll2, earned);
        renderGroups();
      });
    });
  }

  function toggleCourse(code, earned) {
    if (state.enrolled.has(code)) return;
    if (state.selected.has(code)) state.selected.delete(code);
    else state.selected.add(code);
    renderCategories(earned);
    updatePlanBar();
  }

  function toggleEnrolled(code, earned) {
    if (state.enrolled.has(code)) state.enrolled.delete(code);
    else {
      state.enrolled.add(code);
      state.selected.delete(code);
    }
    renderCategories(earned);
    updatePlanBar();
  }

  /* 必修を「取得済み」にする（PDFが無いときの手動計算用） */
  function toggleEarned(code) {
    const i = state.transcript.findIndex((c) => c.code === code);
    if (i >= 0) {
      state.transcript.splice(i, 1);
    } else {
      const c = byCode(code);
      if (c) {
        state.transcript.push({
          code: c.code,
          name: c.name,
          credits: c.credits,
          category: c.category,
          group: c.group,
          required: c.required
        });
      }
      state.enrolled.delete(code);
      state.selected.delete(code);
    }
  }

  function enrolledCredits() {
    return Array.from(state.enrolled).map(byCode).filter(Boolean).reduce((s, c) => s + c.credits, 0);
  }

  function updatePlanBar() {
    const sel = Array.from(state.selected).map(byCode).filter(Boolean);
    const credits = sel.reduce((s, c) => s + c.credits, 0);
    const total = credits + enrolledCredits();
    const en = state.enrolled.size;
    $("#plan-count").textContent = sel.length + "科目";
    $("#plan-credits").textContent = credits + "単位" + (en ? "（履修中" + en + "科目を含めず）" : "");
    $("#btn-plan").disabled = sel.length === 0 && state.enrolled.size === 0;
    $("#planbar").classList.toggle("is-warn", total > 42);
  }

  /* ---------------- modal ---------------- */
  /* ---------------- 科目の評価 ---------------- */

  function openUpsell() {
    $("#modal-title").textContent = "プレミアム版の機能";
    $("#modal-body").innerHTML =
      '<p class="rev-note">科目の評価・コメントはプレミアム版で見られます。</p>' +
      '<div class="rev-actions"><button class="btn btn-primary btn-sm" id="upgrade-btn" type="button">プレミアム版に切り替える</button></div>';
    $("#modal").hidden = false;
    document.body.classList.add("no-scroll");
    const b = $("#upgrade-btn");
    if (b)
      b.addEventListener("click", () => {
        closeModal();
        togglePlan();
      });
  }

  function openReview(code) {
    if (!isPro()) {
      openUpsell();
      return;
    }
    const c = byCode(code);
    const r = DATA.reviews && DATA.reviews[code];
    if (!c || !r) return;
    const diff = ["", "やさしい", "ふつう", "やや難", "難しい", "かなり難しい"][r.difficulty] || "ふつう";
    const att = ["", "ほぼ不要", "ゆるい", "ふつう", "厳しい", "かなり厳しい"][r.attendance] || "ふつう";
    const tags = r.tags.map((t) => '<span class="rev-tag">' + t + "</span>").join("");
    const comments = r.comments
      .map(
        (cm) =>
          '<li class="rev-comment"><p>' + cm.text + '</p><span class="rev-by">' + cm.year + "年生</span></li>"
      )
      .join("");
    $("#modal-title").textContent = "科目の評価";
    $("#modal-body").innerHTML =
      '<div class="rev-head">' +
      '<p class="rev-meta">' + c.code + " ・ " + c.credits + "単位 ・ " + c.year + "年" + c.term + "</p>" +
      '<h4 class="rev-name">' + c.name + "</h4>" +
      "</div>" +
      '<div class="rev-metrics">' +
      '<div><span>難易度</span><strong>' + diff + "</strong></div>" +
      '<div><span>出席</span><strong>' + att + "</strong></div>" +
      '<div><span>試験</span><strong>' + r.exam + "</strong></div>" +
      "</div>" +
      (tags ? '<div class="rev-tags">' + tags + "</div>" : "") +
      '<p class="rev-sub">コメント</p><ul class="rev-list">' + comments + "</ul>" +
      '<div class="rev-actions">' +
      (state.selected.has(code)
        ? '<span class="rev-state">✓ 計画に追加済み</span>'
        : '<button class="btn btn-primary btn-sm" id="rev-add" type="button">この科目を計画に追加</button>') +
      (state.enrolled.has(code)
        ? '<span class="rev-state is-en">履修中</span>'
        : '<button class="btn btn-ghost btn-sm" id="rev-en" type="button">履修中にする</button>') +
      "</div>" +
      '<p class="rev-note">※ プロトタイプ用のサンプルです。実際の受講者の声ではありません。</p>';
    $("#modal").hidden = false;
    document.body.classList.add("no-scroll");
    const addBtn = $("#rev-add");
    if (addBtn)
      addBtn.addEventListener("click", () => {
        toggleCourse(code, computeStats().earned);
        closeModal();
        renderDashboard();
      });
    const enBtn = $("#rev-en");
    if (enBtn)
      enBtn.addEventListener("click", () => {
        toggleEnrolled(code, computeStats().earned);
        closeModal();
        renderDashboard();
      });
  }

  function openPlan() {
    const sel = Array.from(state.selected).map(byCode).filter(Boolean);
    const credits = sel.reduce((s, c) => s + c.credits, 0);
    const enCredits = enrolledCredits();
    const over = credits + enCredits > 42;

    const gEarned = computeGroupStats();
    const gEnrolled = enrolledGroupUnits();
    const gSel = {};
    sel.forEach((c) => {
      if (c.group) gSel[c.group] = (gSel[c.group] || 0) + c.credits;
    });

    const planGroups = DATA.groups.map((g) => {
      const e = gEarned[g.id] || 0;
      const en = gEnrolled[g.id] || 0;
      const se = gSel[g.id] || 0;
      return { g: g, e: e, en: en, se: se, rem: g.required - e - en - se };
    });
    const pending = planGroups.filter((p) => p.e < p.g.required);
    const planOver = ["▲", "■", "□"].reduce((s, id) => {
      const p = planGroups.find((x) => x.g.id === id);
      if (!p) return s;
      return s + Math.max(0, p.e + p.en + p.se - p.g.required);
    }, 0);
    const overNote = planOver
      ? '<p class="plan-over">超過' + planOver + "単位は選択科目として加算されます。</p>"
      : "";
    const groupBlock = pending.length
      ? '<div class="plan-groups">' +
        '<p class="plan-groups-title">科目群チェック（この計画を含む）</p>' +
        pending
          .map((p) => {
            const parts = ["修得" + p.e];
            if (p.en) parts.push("履修中" + p.en);
            if (p.se) parts.push("選択中" + p.se);
            const ok = p.rem <= 0;
            return (
              '<div class="plan-group ' + (ok ? "is-ok" : "") + '">' +
              '<span class="plan-group-sym">' + p.g.id + "</span>" +
              "<span>" + p.g.name + "</span>" +
              "<b>" + (ok ? "✓ 充足" : "あと" + p.rem + "単位") +
              "<small>" + parts.join("＋") + "＝" + (p.e + p.en + p.se) + " / " + p.g.required + "単位</small></b></div>"
            );
          })
          .join("") +
        overNote +
        "</div>"
      : '<div class="plan-groups is-ok"><p class="plan-groups-title">選択必修の科目群はすべて充足しています</p></div>';

    const enList = Array.from(state.enrolled).map(byCode).filter(Boolean);
    $("#modal-title").textContent = "履修計画（案）";
    $("#modal-body").innerHTML =
      '<div class="plan-summary ' + (over ? "is-over" : "") + '">' +
      "<div><span>選必・選択（予定）</span><strong>" + sel.length + "科目</strong></div>" +
      "<div><span>合計単位数</span><strong>" + credits + "単位</strong></div>" +
      (enCredits ? "<div><span>履修中</span><strong>" + state.enrolled.size + "科目・" + enCredits + "単位</strong></div>" : "") +
      "</div>" +
      (over ? '<p class="plan-warn">履修中と選必・選択の合計が42単位を超えています（CAP制）。</p>' : "") +
      (sel.length
        ? '<ul class="plan-list">' +
          sel
            .map(
              (c) =>
                "<li><div>" +
                '<p class="plan-name">' + c.name + "</p>" +
                '<p class="plan-meta">' + CAT[c.category].name + " ・ " + c.credits + "単位 ・ " + c.year + "年" + c.term + "</p>" +
                "</div>" +
                '<button class="rm-btn" data-rm="' + c.code + '" aria-label="削除">×</button></li>'
            )
            .join("") +
          "</ul>"
        : '<p class="empty">選必・選択の予定はまだありません。科目の「＋」で計画に追加できます。</p>') +
      (enList.length
        ? '<p class="plan-sub">履修中（登録済み）</p><ul class="plan-list">' +
          enList
            .map(
              (c) =>
                "<li><div>" +
                '<p class="plan-name">' + c.name + "</p>" +
                '<p class="plan-meta">' + CAT[c.category].name + " ・ " + c.credits + "単位 ・ " + c.year + "年" + c.term + "</p>" +
                "</div>" +
                '<span class="req-state is-en">履修中</span></li>'
            )
            .join("") +
          "</ul>"
        : "") +
      groupBlock +
      (function () {
        const reqTotal = Object.keys(CAT).reduce((s, k) => s + CAT[k].required, 0);
        const earnedTotal = computeStats().total;
        const planTotal = earnedTotal + enCredits + credits;
        const leftTotal = Math.max(0, reqTotal - planTotal);
        return (
          '<div class="plan-total">' +
          '<p class="plan-total-title">卒業までの残り単位</p>' +
          '<div class="pt-row"><span>卒業要件</span><strong>' + reqTotal + "単位</strong></div>" +
          '<div class="pt-row"><span>修得済み</span><strong>' + earnedTotal + "単位</strong></div>" +
          (enCredits ? '<div class="pt-row"><span>履修中</span><strong>＋' + enCredits + "単位</strong></div>" : "") +
          (credits ? '<div class="pt-row"><span>この計画</span><strong>＋' + credits + "単位</strong></div>" : "") +
          '<div class="pt-row is-left"><span>卒業まであと</span><strong>' + leftTotal + "単位</strong></div>" +
          '<p class="pt-meta">修得済み ' + earnedTotal + " ＋ 履修中 " + enCredits + " ＋ 計画 " + credits + " ＝ " + planTotal + " / " + reqTotal + "単位</p>" +
          "</div>"
        );
      })() +
      '<p class="plan-note">必修科目は自動登録されるため、この合計には含まれていません。「履修中にする」を付けた科目は登録済みとして扱い、この計画からは除外しています（履修中だけでも計画を確認できます）。この計画をもとに、履修登録期間にUNIPAで登録します。選択必修・選択科目は抽選のため、申込期間（2026年度後期は9/15〜9/18）に忘れず申し込んでください。</p>';

    $("#modal").hidden = false;
    document.body.classList.add("no-scroll");

    $$("#modal-body [data-rm]").forEach((b) => {
      b.addEventListener("click", () => {
        state.selected.delete(b.dataset.rm);
        renderCategories(computeStats().earned);
        updatePlanBar();
        if (state.selected.size === 0 && state.enrolled.size === 0) closeModal();
        else openPlan();
      });
    });
  }

  function closeModal() {
    $("#modal").hidden = true;
    document.body.classList.remove("no-scroll");
  }

  /* ---------------- loading ---------------- */
  const STEPS = ["成績データを読み込んでいます…", "科目コードを照合しています…", "卒業要件と比較しています…"];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  async function loadingSequence() {
    show("loading");
    const el = $("#loading-text");
    el.textContent = STEPS[0];
    await wait(500);
    el.textContent = STEPS[1];
    await wait(500);
    el.textContent = STEPS[2];
    await wait(500);
  }

  /* ---------------- PDF ---------------- */
  const HALF_KANA =
    "ｦｧｨｩｪｫｬｭｮｯｰｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ";
  const FULL_KANA =
    "ヲァィゥェォャュョッーアイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン";
  const VOICED = {
    カ: "ガ", キ: "ギ", ク: "グ", ケ: "ゲ", コ: "ゴ",
    サ: "ザ", シ: "ジ", ス: "ズ", セ: "ゼ", ソ: "ゾ",
    タ: "ダ", チ: "ヂ", ツ: "ヅ", テ: "デ", ト: "ド",
    ハ: "バ", ヒ: "ビ", フ: "ブ", ヘ: "ベ", ホ: "ボ", ウ: "ヴ"
  };
  const SEMI = { ハ: "パ", ヒ: "ピ", フ: "プ", ヘ: "ペ", ホ: "ポ" };

  function toFullKana(s) {
    let out = "";
    for (let i = 0; i < s.length; i++) {
      const k = HALF_KANA.indexOf(s[i]);
      if (k < 0) {
        out += s[i];
        continue;
      }
      const base = FULL_KANA[k];
      const next = s[i + 1];
      if (next === "ﾞ" && VOICED[base]) {
        out += VOICED[base];
        i++;
      } else if (next === "ﾟ" && SEMI[base]) {
        out += SEMI[base];
        i++;
      } else {
        out += base;
      }
    }
    return out;
  }

  function normalize(s) {
    return toFullKana(s)
      .replace(/[※\s　]/g, "")
      .replace(/[・･·]/g, "")
      .replace(/[！-～]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
      .toLowerCase();
  }

  /* 「単位修得状況表」の行を拾う（数値3つ＋ラベル、2つの行もある） */
  function parseCreditRows(text) {
    const lines = text.split(/\n/).map((l) => l.trim()).filter(Boolean);
    const rows = [];
    let vals = [];
    for (const ln of lines) {
      if (/^[-+]?\d+(\.\d+)?$/.test(ln)) {
        vals.push(parseFloat(ln));
        continue;
      }
      if (vals.length) {
        rows.push({ label: ln, vals: vals.length > 3 ? vals.slice(-3) : vals.slice() });
        vals = [];
      }
    }
    return rows;
  }

  function earnedFromRows(rows) {
    if (!rows || !rows.length) return null;
    const first = (label) => {
      const r = rows.find((x) => x.label === label && x.vals.length >= 2);
      return r ? r.vals[0] : null;
    };
    const cats = {
      basic: first("基礎科目"),
      keiei: first("経営"),
      ict: first("ICT"),
      ryoiki: first("領域共通"),
      sentaku: first("選択合計"),
      kokusai: first("国際"),
      sogo: first("総合")
    };
    const groups = {
      "◆": first("選必◆"),
      "▲": first("選必▲"),
      "■": first("選必■"),
      "□": first("選必□"),
      "◎": first("選必◎"),
      "★": first("選必★"),
      "☆": first("選必☆")
    };
    const known = Object.keys(cats).filter((k) => cats[k] !== null);
    if (known.length < 6) return null;
    Object.keys(cats).forEach((k) => {
      if (cats[k] === null) cats[k] = 0;
    });
    Object.keys(groups).forEach((k) => {
      if (groups[k] === null) groups[k] = 0;
    });
    const total = first("総計");
    const sum = Object.keys(cats).reduce((s, k) => s + cats[k], 0);
    return { cats, groups, total: total !== null ? total : sum };
  }

  async function extractPdf(file) {
    if (!window.pdfjsLib) return null;
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    const buf = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
    let text = "";
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      text += content.items.map((i) => i.str).join("\n") + "\n";
    }
    const t = normalize(text);
    const matched = DATA.courses.filter((c) => {
      const n = normalize(c.name);
      if (n.length < 3 || !t.includes(n)) return false;
      // 必修は「数学基礎」のような短い名前が別の語に紛れやすいので、4文字未満は照合しない
      if (c.required && n.length < 4) return false;
      return true;
    });
    const earned = earnedFromRows(parseCreditRows(text));
    return { matched, earned, pages: pdf.numPages };
  }

  /* ---------------- flows ---------------- */
  async function startSample() {
    startBlank();
    await loadingSequence();
    renderDashboard();
    show("dashboard");
  }

  async function startPdf(file) {
    if (!isPro()) return;
    state.selected.clear();
    state.enrolled.clear();
    let res = null;
    try {
      res = await extractPdf(file);
    } catch (e) {
      res = null;
    }
    await loadingSequence();
    if (res && res.matched.length >= 5) {
      state.transcript = res.matched;
      state.source = "pdf";
      state.pdfEarned = res.earned;
      state.pdfNote = res.earned
        ? "PDFから " + res.matched.length + "科目・修得" + res.earned.total + "単位 を読み取りました。修得済みの科目は選択肢から外しています。"
        : "PDFから " + res.matched.length + "科目 を読み取りました。修得済みの科目は選択肢から外しています。";
    } else {
      startBlank();
      state.pdfNote = res && res.matched
        ? "PDFからは " + res.matched.length + "科目 しか読み取れませんでした。0単位の状態で表示しています。"
        : "PDFの文字を読み取れませんでした（画像PDFか、科目名がデータと一致しない可能性）。0単位の状態で表示しています。";
    }
    renderDashboard();
    show("dashboard");
  }

  function reset() {
    state.transcript = [];
    state.selected.clear();
    state.enrolled.clear();
    state.filter = "all";
    state.term = "all";
    state.source = "sample";
    state.pdfNote = null;
    state.pdfEarned = null;
    show("landing");
  }

  /* ---------------- init ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    $("#btn-sample").addEventListener("click", startSample);
    $("#btn-manual").addEventListener("click", startManual);
    $("#plan-switch").addEventListener("click", togglePlan);

    $("#pdf-input").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) startPdf(file);
      e.target.value = "";
    });

    $("#btn-reset").addEventListener("click", reset);
    $("#btn-plan").addEventListener("click", openPlan);
    $("#modal-close").addEventListener("click", closeModal);
    $("#modal-ok").addEventListener("click", closeModal);

    $("#modal").addEventListener("click", (e) => {
      if (e.target.id === "modal") closeModal();
    });
    document.addEventListener("click", (e) => {
      const el = e.target && e.target.closest ? e.target.closest("[data-rev]") : null;
      if (el) openReview(el.dataset.rev);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !$("#modal").hidden) closeModal();
    });

    const form = $("#login-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const v = ($("#login-name").value || "").trim();
        if (!v) return;
        applyUser(v);
        show("landing");
      });
    }

    /* 名前は毎回入力してもらう（前回の名前は初期値として入れておく） */
    const saved = savedUser();
    if (saved) $("#login-name").value = saved;
    applyUser(saved || "");
    show("login");
    applyPlanUI();

    /* ?demo=1 でダッシュボードを直接開く（発表・スクショ用） */
    if (new URLSearchParams(location.search).has("demo")) {
      if (isPro()) startSample();
      else startManual();
    }
  });

  /* ---------------- PWA ---------------- */
  /* オフライン動作用の service worker。file:// では登録できないので失敗は無視する。 */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
})();
