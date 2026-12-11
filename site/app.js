(function () {
  const DATA = window.COURSE_DATA;
  if (!DATA) {
    document.body.innerHTML = "<p style='padding:24px;color:#f87171'>Missing site/data.js manifest.</p>";
    return;
  }

  const state = {
    activeTab: "overview",
    classFilter: "all",
    videoFilter: "all",
    searchQuery: "",
    notesSelection: { type: "class", id: "class-1", docKey: "notes" },
    notebookIndex: 0,
    animatorIndex: 0,
    codeSelection: { type: "program", index: 0, subTab: "readme" },
  };

  const toUrl = (relPath) =>
    String(relPath)
      .split("/")
      .map((seg) => encodeURIComponent(seg))
      .join("/");

  const esc = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const fmtBytes = (bytes) => {
    if (!bytes && bytes !== 0) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(2)} MB`;
  };

  const fmtDuration = (sec) => {
    if (!sec && sec !== 0) return "";
    const m = Math.floor(sec / 60);
    const s = Math.round(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  // Preserve TeX math blocks before marked parses underscores/asterisks inside $...$ or $$...$$
  function renderMarkdown(container, mdText, baseDir) {
    const mathBlocks = [];
    let safe = mdText.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => {
      mathBlocks.push({ display: true, expr });
      return `@@MATH_BLOCK_${mathBlocks.length - 1}@@`;
    });
    safe = safe.replace(/(?<!\\)\$(?!\s)([^\n$]+?)(?<!\s)\$/g, (_, expr) => {
      mathBlocks.push({ display: false, expr });
      return `@@MATH_INLINE_${mathBlocks.length - 1}@@`;
    });

    let html = window.marked ? window.marked.parse(safe) : `<pre>${esc(mdText)}</pre>`;
    html = html.replace(/@@MATH_BLOCK_(\d+)@@/g, (_, idx) => `$$${mathBlocks[Number(idx)].expr}$$`);
    html = html.replace(/@@MATH_INLINE_(\d+)@@/g, (_, idx) => `$${mathBlocks[Number(idx)].expr}$`);

    container.innerHTML = html;

    // Resolve relative images & links inside rendered markdown
    container.querySelectorAll("img").forEach((img) => {
      const rawSrc = img.getAttribute("src") || "";
      if (!rawSrc.startsWith("http") && !rawSrc.startsWith("data:")) {
        const resolved = resolveRelative(baseDir, rawSrc);
        img.src = toUrl(resolved);
      }
    });

    container.querySelectorAll("a").forEach((a) => {
      const href = a.getAttribute("href") || "";
      if (!href || href.startsWith("http://") || href.startsWith("https://") || href.startsWith("#")) return;
      const resolved = resolveRelative(baseDir, href);
      a.href = toUrl(resolved);

      // Route links to programs/* or python/* directly to Code Lab
      const progIdx = DATA.programs.findIndex((p) => resolved === p.slug || resolved === `programs/${p.slug}` || resolved === p.pyPath);
      if (progIdx !== -1) {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          state.codeSelection = { type: "program", index: progIdx, subTab: "readme" };
          switchTab("codelab");
          renderCodeLab();
        });
        return;
      }
      const pyIdx = DATA.pythonSuite.scripts.findIndex((s) => resolved === s.path);
      if (pyIdx !== -1) {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          const progMatch = DATA.programs.findIndex((p) => p.pyFilename === DATA.pythonSuite.scripts[pyIdx].filename);
          if (progMatch !== -1) {
            state.codeSelection = { type: "program", index: progMatch, subTab: "code" };
          } else {
            state.codeSelection = { type: "utility", index: pyIdx, subTab: "code" };
          }
          switchTab("codelab");
          renderCodeLab();
        });
        return;
      }
      if (resolved.endsWith(".png") || resolved.endsWith(".jpg")) {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          openImageModal(resolved, resolved.split("/").pop(), resolved);
        });
      }
    });

    // Mermaid blocks (render only when visible to avoid zero-size SVG layout errors)
    const mermaidBlocks = container.querySelectorAll("pre code.language-mermaid");
    if (mermaidBlocks.length) {
      mermaidBlocks.forEach((codeEl) => {
        const div = document.createElement("div");
        div.className = "mermaid mermaid-pending";
        div.dataset.mermaidCode = codeEl.textContent;
        div.textContent = codeEl.textContent;
        codeEl.parentElement.replaceWith(div);
      });
      renderPendingMermaid(container);
    }

    // Syntax highlighting
    if (window.hljs) {
      container.querySelectorAll("pre code").forEach((block) => {
        if (!block.closest(".mermaid")) window.hljs.highlightElement(block);
      });
    }

    // KaTeX math rendering
    if (window.renderMathInElement) {
      try {
        window.renderMathInElement(container, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false },
          ],
          throwOnError: false,
        });
      } catch (e) {
        console.warn("KaTeX warning:", e);
      }
    }
  }

  function resolveRelative(baseDir, rel) {
    const cleanRel = decodeURIComponent(rel.split("#")[0].replace(/\/+$/, ""));
    const parts = baseDir ? baseDir.split("/").filter(Boolean) : [];
    for (const seg of cleanRel.split("/")) {
      if (!seg || seg === ".") continue;
      if (seg === "..") parts.pop();
      else parts.push(seg);
    }
    return parts.join("/");
  }

  let mermaidInitialized = false;
  let mermaidCounter = 0;

  async function renderPendingMermaid(scope) {
    if (!window.mermaid) return;
    const panel = scope.closest(".tab-panel");
    if (panel && !panel.classList.contains("active")) return;

    if (!mermaidInitialized) {
      const isDark = document.documentElement.classList.contains("dark");
      window.mermaid.initialize({ startOnLoad: false, theme: isDark ? "dark" : "default" });
      mermaidInitialized = true;
    }

    const nodes = scope.querySelectorAll(".mermaid-pending");
    for (const div of nodes) {
      const code = div.dataset.mermaidCode || div.textContent;
      div.classList.remove("mermaid-pending");
      try {
        const { svg } = await window.mermaid.render(`mmd-${++mermaidCounter}`, code);
        div.innerHTML = svg;
      } catch (e) {
        div.innerHTML = `<pre><code>${esc(code)}</code></pre>`;
      }
    }
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tabName);
    });
    document.querySelectorAll(".tab-panel").forEach((p) => {
      const isActive = p.id === `tab-${tabName}`;
      p.classList.toggle("active", isActive);
      if (isActive) renderPendingMermaid(p);
    });
  }

  // Modal helpers
  const modal = {
    overlay: document.getElementById("modalOverlay"),
    title: document.getElementById("modalTitle"),
    subtitle: document.getElementById("modalSubtitle"),
    external: document.getElementById("modalOpenExternal"),
    body: document.getElementById("modalBody"),
  };

  function closeModal() {
    const activeVideo = modal.body.querySelector("video");
    if (activeVideo) {
      activeVideo.pause();
      activeVideo.removeAttribute("src");
      activeVideo.load();
    }
    modal.overlay.classList.add("hidden");
    modal.body.innerHTML = "";
  }

  function openPdfModal(path, title) {
    const url = toUrl(path);
    modal.title.textContent = title;
    modal.subtitle.textContent = path;
    modal.external.textContent = "Open File ↗";
    modal.external.href = url;
    modal.external.classList.remove("hidden");
    modal.body.innerHTML = `
      <iframe class="pdf-frame" src="${url}" title="${esc(title)}"></iframe>
      <p class="muted" style="margin-top:10px">If the inline viewer doesn't display on your browser/device, use <strong>Open File ↗</strong> above.</p>
    `;
    modal.overlay.classList.remove("hidden");
  }

  function openImageModal(path, title, caption = "") {
    const url = toUrl(path);
    modal.title.textContent = title;
    modal.subtitle.textContent = caption || path;
    modal.external.textContent = "Open File ↗";
    modal.external.href = url;
    modal.external.classList.remove("hidden");
    modal.body.innerHTML = `<img class="lightbox-img" src="${url}" alt="${esc(title)}" />`;
    modal.overlay.classList.remove("hidden");
  }

  const VIDEO_BASE_STORAGE_KEY = "maths_ds_video_base_url";

  function parseTimestampSeconds(timeStr) {
    if (!timeStr) return 0;
    const parts = String(timeStr).trim().split(":").map(Number);
    if (parts.some(Number.isNaN)) return 0;
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return 0;
  }

  function resolveVideoSrc(v) {
    const customBase = (localStorage.getItem(VIDEO_BASE_STORAGE_KEY) || "").trim().replace(/\/+$/, "");
    if (customBase) {
      return `${customBase}/${encodeURIComponent(v.slug)}/video.mp4`;
    }
    const isLocalHost = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:";
    if (isLocalHost && v.localVideoPath) {
      return toUrl(v.localVideoPath);
    }
    return toUrl(v.videoPath || `videos/${v.slug}/video_web.mp4`);
  }

  function openVideoExplainerModal(slug, opts = {}) {
    const v = DATA.videos.find((x) => x.slug === slug);
    if (!v) return;
    const playMode = Boolean(opts.play);

    modal.title.textContent = v.title;
    modal.subtitle.textContent = `${v.category} · ${fmtDuration(v.durationSec)} · ${v.resolution || "1080p"} (${v.slug})`;
    if (v.reportPath) {
      modal.external.href = toUrl(v.reportPath);
      modal.external.textContent = "report.json ↗";
      modal.external.classList.remove("hidden");
    } else {
      modal.external.classList.add("hidden");
    }

    const chaptersHtml = v.chapters.length
      ? `<h4>Chapters <span class="muted">(click to jump in video)</span></h4><div class="chapters-list">${v.chapters
          .map(
            (c) =>
              `<button type="button" class="chapter-pill" data-seek-time="${parseTimestampSeconds(c.time)}"><code>${esc(c.time)}</code>${esc(c.title)}</button>`
          )
          .join("")}</div>`
      : "";

    const sheetHtml = v.sheetPath
      ? `<h4>Storyboard Contact Sheet</h4><img class="lightbox-img" style="max-height:420px;margin-bottom:16px" src="${toUrl(v.sheetPath)}" alt="${esc(v.title)} sheet" />`
      : "";

    const stillsHtml = v.stills.length
      ? `<h4>Keyframes (${v.stills.length})</h4><div class="stills-grid">${v.stills
          .map((s) => `<div class="still-item"><img src="${toUrl(s.path)}" alt="${esc(s.name)}" loading="lazy" /><span>${esc(s.name)}</span></div>`)
          .join("")}</div>`
      : "";

    const subtitleLinks = [
      v.srtPath ? `<a class="btn btn-sm btn-outline" href="${toUrl(v.srtPath)}" target="_blank" rel="noopener">Download .SRT</a>` : "",
      v.vttPath ? `<a class="btn btn-sm btn-outline" href="${toUrl(v.vttPath)}" target="_blank" rel="noopener">Download .VTT</a>` : "",
    ]
      .filter(Boolean)
      .join(" ");

    const savedBase = localStorage.getItem(VIDEO_BASE_STORAGE_KEY) || "";

    modal.body.innerHTML = `
      <div class="video-source-bar">
        <button type="button" class="pill ${playMode ? "active" : ""}" id="modePlayBtn">▶ Play Video</button>
        <button type="button" class="pill ${!playMode ? "active" : ""}" id="modeCoverBtn">🖼 Cover Preview</button>
        ${subtitleLinks}
        <button type="button" class="btn btn-sm btn-outline" id="toggleVideoHostBtn">⚙ Video Source</button>
      </div>
      <div id="videoHostConfig" class="video-source-config hidden">
        <input id="videoBaseInput" type="url" value="${esc(savedBase)}" placeholder="Optional CDN / Release base URL (e.g. https://.../videos)" />
        <button type="button" class="btn btn-sm btn-primary" id="saveVideoHostBtn">Save &amp; Reload Video</button>
        <button type="button" class="btn btn-sm btn-outline" id="clearVideoHostBtn">Reset Local</button>
      </div>
      <div id="videoPlayerSlot"></div>
      ${chaptersHtml}
      <h4>Full Speech Transcript</h4>
      <div class="transcript-box">${esc(v.transcript || "Transcript unavailable.")}</div>
      ${sheetHtml}
      ${stillsHtml}
    `;

    const slot = document.getElementById("videoPlayerSlot");
    const modePlayBtn = document.getElementById("modePlayBtn");
    const modeCoverBtn = document.getElementById("modeCoverBtn");
    const hostConfig = document.getElementById("videoHostConfig");

    function showCover() {
      modePlayBtn.classList.remove("active");
      modeCoverBtn.classList.add("active");
      slot.innerHTML = v.coverPath
        ? `<img class="lightbox-img" style="max-height:360px;margin-bottom:14px" src="${toUrl(v.coverPath)}" alt="${esc(v.title)} cover" />`
        : "";
    }

    function showPlayer(seekSec = null, shouldAutoplay = true) {
      modePlayBtn.classList.add("active");
      modeCoverBtn.classList.remove("active");
      const src = resolveVideoSrc(v);

      slot.innerHTML = `
        <div class="modal-video-stage"></div>
        <div id="videoFallbackNotice" class="video-fallback-notice hidden"></div>
      `;

      const stageEl = slot.querySelector(".modal-video-stage");
      const fallbackEl = document.getElementById("videoFallbackNotice");
      const videoEl = document.createElement("video");
      videoEl.id = "explainerVideoEl";
      videoEl.controls = true;
      videoEl.playsInline = true;
      videoEl.preload = "metadata";
      if (v.coverPath) videoEl.poster = toUrl(v.coverPath);

      const showPlaybackNotice = async (errCode) => {
        fallbackEl.classList.remove("hidden");
        let fileReachable = false;
        try {
          const res = await fetch(src, { method: "HEAD" });
          fileReachable = res.ok;
        } catch (_) {
          fileReachable = false;
        }

        if (fileReachable) {
          fallbackEl.innerHTML = `
            <strong>Embedded browser cannot decode this MP4 (H.264/AAC):</strong>
            Your current preview pane lacks H.264 video codec support (MediaError code ${errCode || "unsupported"}).
            Open <a href="${esc(window.location.href)}" target="_blank" rel="noopener">${esc(window.location.href)}</a>
            in <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong>, or
            <a href="${src}" target="_blank" rel="noopener" download="${esc(v.slug)}.mp4">open/download ${esc(v.slug)}.mp4 ↗</a> directly.
          `;
        } else {
          fallbackEl.innerHTML = `
            <strong>Video file unavailable on this host:</strong>
            <code>${esc(v.videoPath || `videos/${v.slug}/video_web.mp4`)}</code>.
            Run locally via <code>python site/serve.py</code> or set an external video host URL via <strong>⚙ Video Source</strong> above.
          `;
        }
      };

      const webFallbackUrl = toUrl(v.videoPath || `videos/${v.slug}/video_web.mp4`);
      let triedWebFallback = false;

      videoEl.addEventListener("error", () => {
        if (!triedWebFallback && videoEl.getAttribute("src") !== webFallbackUrl) {
          triedWebFallback = true;
          videoEl.src = webFallbackUrl;
          videoEl.load();
          if (seekSec === null && shouldAutoplay) videoEl.play().catch(() => {});
          return;
        }
        showPlaybackNotice(videoEl.error ? videoEl.error.code : 0);
      });

      if (v.vttPath) {
        const trackEl = document.createElement("track");
        trackEl.kind = "subtitles";
        trackEl.srclang = "en";
        trackEl.label = "English";
        trackEl.src = toUrl(v.vttPath);
        trackEl.default = true;
        videoEl.appendChild(trackEl);
      }

      if (seekSec !== null) {
        videoEl.addEventListener(
          "loadedmetadata",
          () => {
            videoEl.currentTime = seekSec;
            if (shouldAutoplay) videoEl.play().catch(() => {});
          },
          { once: true }
        );
      }

      // Attach listeners before setting src so early decode/network errors are never missed
      videoEl.src = src;
      stageEl.appendChild(videoEl);

      if (videoEl.canPlayType('video/mp4; codecs="avc1.42E01E"') === "") {
        showPlaybackNotice("codec-unsupported");
      } else if (seekSec === null && shouldAutoplay) {
        videoEl.play().catch(() => {});
      }
      return videoEl;
    }

    modePlayBtn.onclick = () => showPlayer(null, true);
    modeCoverBtn.onclick = () => showCover();
    document.getElementById("toggleVideoHostBtn").onclick = () => hostConfig.classList.toggle("hidden");
    document.getElementById("saveVideoHostBtn").onclick = () => {
      localStorage.setItem(VIDEO_BASE_STORAGE_KEY, document.getElementById("videoBaseInput").value.trim());
      showPlayer(null, true);
    };
    document.getElementById("clearVideoHostBtn").onclick = () => {
      localStorage.removeItem(VIDEO_BASE_STORAGE_KEY);
      document.getElementById("videoBaseInput").value = "";
      showPlayer(null, true);
    };

    modal.body.querySelectorAll("[data-seek-time]").forEach((btn) => {
      btn.onclick = () => {
        const sec = Number(btn.dataset.seekTime || 0);
        modal.body.querySelectorAll("[data-seek-time]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const existing = document.getElementById("explainerVideoEl");
        if (existing && existing.readyState >= 1) {
          existing.currentTime = sec;
          existing.play().catch(() => {});
        } else {
          showPlayer(sec, true);
        }
      };
    });

    if (playMode) {
      showPlayer(null, Boolean(opts.autoplay));
    } else {
      showCover();
    }

    modal.overlay.classList.remove("hidden");
  }

  // Render Overview
  function renderOverview() {
    const availClasses = DATA.classes.filter((c) => c.status === "available").length;
    const totalPdfs =
      DATA.classes.reduce((acc, c) => acc + c.pdfs.length, 0) +
      DATA.labs.reduce((acc, l) => acc + l.pdfs.length, 0);
    const totalNotebooks =
      DATA.notebooks.length +
      DATA.labs.reduce((acc, l) => acc + l.notebooks.length, 0) +
      DATA.assignments.filter((a) => a.notebook).length;

    document.getElementById("statsGrid").innerHTML = `
      <div class="stat-box"><div class="stat-val">${availClasses}/${DATA.classes.length}</div><div class="stat-label">Classes Published</div></div>
      <div class="stat-box"><div class="stat-val">${totalPdfs}</div><div class="stat-label">Lecture &amp; Lab PDFs</div></div>
      <div class="stat-box"><div class="stat-val">${totalNotebooks}</div><div class="stat-label">Jupyter Notebooks</div></div>
      <div class="stat-box"><div class="stat-val">${DATA.videos.length}</div><div class="stat-label">Visual Explainers</div></div>
    `;

    const classesGrid = document.getElementById("classesGrid");
    const filteredClasses = DATA.classes.filter(
      (c) => state.classFilter === "all" || c.status === state.classFilter
    );

    classesGrid.innerHTML = filteredClasses
      .map((c) => {
        const badge =
          c.status === "available"
            ? `<span class="badge badge-available">Available</span>`
            : `<span class="badge badge-upcoming">Upcoming</span>`;

        const pdfButtons = c.pdfs
          .map(
            (p) =>
              `<button class="btn btn-sm btn-secondary" data-open-pdf="${esc(p.path)}" data-pdf-title="${esc(p.name)}">📄 ${esc(p.name)} (${fmtBytes(p.sizeBytes)})</button>`
          )
          .join("");

        const notesBtn = c.docs.length
          ? `<button class="btn btn-sm btn-primary" data-open-class-notes="${c.id}">📖 Study Pack (${c.docs.length} docs)</button>`
          : "";

        const animBtns = (c.htmlDemos || [])
          .map(
            (demo, idx) =>
              `<button class="btn btn-sm btn-secondary" data-open-animator-id="${esc(demo.id)}">🎞 ${esc(demo.name.replace(".html", "").replace(/_/g, " "))}</button>`
          )
          .join("");

        const simBtn =
          c.number === 1
            ? `<a class="btn btn-sm btn-outline" href="https://vector-ops-simulator.higgsfield.app/" target="_blank" rel="noopener noreferrer">Vector Ops Simulator ↗</a>`
            : "";

        const assignBtn = c.assignment
          ? `<button class="btn btn-sm btn-primary" data-open-assignment-q="01">✨ Assignment Lab (${c.assignment.solvedCount}/${c.assignment.totalQuestions})</button>`
          : "";

        return `
          <article class="card ${c.status === "upcoming" ? "upcoming" : ""}">
            <div class="card-top">
              <div>
                <div class="card-meta">Class ${c.number} · ${esc(c.date)}</div>
                <h4 class="card-title">${esc(c.title)}</h4>
              </div>
              ${badge}
            </div>
            <div class="card-actions">
              ${assignBtn}
              ${notesBtn}
              ${animBtns}
              ${simBtn}
              ${pdfButtons || `<span class="muted">Materials will appear here after the session.</span>`}
            </div>
          </article>
        `;
      })
      .join("");

    const labsGrid = document.getElementById("labsGrid");
    const labCards = DATA.labs.map((l) => {
      const badge =
        l.status === "available"
          ? `<span class="badge badge-available">Available</span>`
          : `<span class="badge badge-upcoming">Upcoming</span>`;
      const pdfBtns = l.pdfs
        .map(
          (p) =>
            `<button class="btn btn-sm btn-secondary" data-open-pdf="${esc(p.path)}" data-pdf-title="${esc(p.name)}">📄 ${esc(p.name)}</button>`
        )
        .join("");
      const nbBtns = l.notebooks
        .map(
          (nb) =>
            `<button class="btn btn-sm btn-primary" data-open-notebook-path="${esc(nb.path)}">📓 Open ${esc(nb.name)}</button>`
        )
        .join("");

      const labStudioBtn =
        l.number === 1 || l.number === 2
          ? `<button class="btn btn-sm btn-primary" data-open-lab="lab${l.number}">✨ Interactive Lab + Videos</button>`
          : "";

      return `
        <article class="card ${l.status === "upcoming" ? "upcoming" : ""}">
          <div class="card-top">
            <div>
              <div class="card-meta">LAB ${l.number} · ${esc(l.date)}</div>
              <h4 class="card-title">${esc(l.title)}</h4>
            </div>
            ${badge}
          </div>
          <div class="card-actions">
            ${labStudioBtn}
            ${nbBtns}
            ${pdfBtns || `<span class="muted">Upcoming lab placeholder.</span>`}
          </div>
        </article>
      `;
    });

    const classAssignCards = (DATA.classAssignments || []).map(
      (ca) => `
        <article class="card">
          <div class="card-top">
            <div>
              <div class="card-meta">Class ${ca.classNumber} Interactive Assignment · ${esc(ca.date)}</div>
              <h4 class="card-title">${esc(ca.classTitle)} (${ca.totalQuestions} Questions)</h4>
            </div>
            <span class="badge badge-available">${ca.solvedCount}/${ca.totalQuestions} Solved</span>
          </div>
          <p class="muted">Step-by-step interactive concept labs, self-check MCQs, visual proofs, and reference images.</p>
          <div class="card-actions">
            <button class="btn btn-sm btn-primary" data-open-assignment-q="01">✨ Open Assignments Lab</button>
          </div>
        </article>
      `
    );

    const gradedAssignCard = window.GradedAssign1
      ? `
        <article class="card">
          <div class="card-top">
            <div>
              <div class="card-meta">Graded Assignment 1 · Sessions 1–3</div>
              <h4 class="card-title">Graded Assignment 1 (Part A + Roll-Dynamic Parts B &amp; C)</h4>
            </div>
            <span class="badge badge-available">14/14 Live</span>
          </div>
          <p class="muted">Part A (A1–A8) is common for all students; Parts B &amp; C dynamically compute your Roll Number dataset, LaTeX working, SVG visuals &amp; NumPy code.</p>
          <div class="card-actions">
            <button class="btn btn-sm btn-primary" data-open-graded-assign="A1">✨ Open Graded Assign 1</button>
            <button class="btn btn-sm btn-secondary" data-open-pdf="ASSIGNMENTS/graded/LA PART 1.pdf" data-pdf-title="LA PART 1.pdf">📄 Part 1 PDF</button>
            <button class="btn btn-sm btn-outline" data-open-notebook-path="ASSIGNMENTS/graded/LA_ASSIGN1_student_template (1).ipynb">📓 Template .ipynb</button>
          </div>
        </article>
      `
      : "";

    const assignCards = DATA.assignments.map((a) => {
      const isPdf = a.name.toLowerCase().endsWith(".pdf");
      const metaLabel = a.isGraded ? "Graded Assignment File · Term 2" : "Assignment · Term 2";
      const primaryBtn = isPdf
        ? `<button class="btn btn-sm btn-primary" data-open-pdf="${esc(a.path)}" data-pdf-title="${esc(a.name)}">📄 View PDF</button>`
        : `<button class="btn btn-sm btn-primary" data-open-notebook-path="${esc(a.path)}">📓 View Notebook</button>`;
      const downloadLbl = isPdf ? "⬇ Download .pdf" : "⬇ Download .ipynb";
      return `
        <article class="card">
          <div class="card-top">
            <div>
              <div class="card-meta">${metaLabel}</div>
              <h4 class="card-title">${esc(a.name)}</h4>
            </div>
            <span class="badge badge-info">${fmtBytes(a.sizeBytes)}</span>
          </div>
          <div class="card-actions">
            ${primaryBtn}
            <a class="btn btn-sm btn-outline" href="${toUrl(a.path)}" download>${downloadLbl}</a>
          </div>
        </article>
      `;
    });

    const practiceCard = DATA.practiceSet
      ? `
        <article class="card">
          <div class="card-meta">PRACTICE SET · SESSIONS 1–7 · ${DATA.practiceSet.solvedCount}/${DATA.practiceSet.totalQuestions} VERIFIED</div>
          <h3>${esc(DATA.practiceSet.title)}</h3>
          <p>${esc(DATA.practiceSet.subtitle)}</p>
          <div class="card-actions">
            <button class="btn btn-sm btn-primary" data-jump-tab="practice">Open Practice (33 Qs)</button>
            ${
              DATA.practiceSet.pdfPath
                ? `<button class="btn btn-sm btn-secondary" data-open-practice-pdf="1">Preview PDF</button>`
                : ""
            }
          </div>
        </article>
      `
      : "";

    labsGrid.innerHTML = classAssignCards.join("") + gradedAssignCard + practiceCard + labCards.join("") + assignCards.join("");
  }

  // Render Notes & Study Docs
  function renderNotes() {
    const classesWithDocs = DATA.classes.filter((c) => c.docs.length > 0);
    const topicList = document.getElementById("notesTopicList");
    topicList.innerHTML = classesWithDocs
      .map(
        (c) => `
        <button class="nav-item ${state.notesSelection.type === "class" && state.notesSelection.id === c.id ? "active" : ""}" data-select-notes-class="${c.id}">
          <strong>Class ${c.number}: ${esc(c.title)}</strong>
          <span>${c.docs.length} study docs · ${esc(c.date)}</span>
        </button>
      `
      )
      .join("");

    const guides = [
      { id: "repo-readme", title: "Repository Overview", sub: "README.md", path: "README.md" },
      { id: "python-readme", title: "Python Suite & Benchmarks", sub: "python/README.md", path: "python/README.md" },
    ];

    document.getElementById("notesGuideList").innerHTML = guides
      .map(
        (g) => `
        <button class="nav-item ${state.notesSelection.type === "guide" && state.notesSelection.id === g.id ? "active" : ""}" data-select-guide="${g.id}">
          <strong>${esc(g.title)}</strong>
          <span>${esc(g.sub)}</span>
        </button>
      `
      )
      .join("");

    const headerEl = document.getElementById("notesDocHeader");
    const tabsEl = document.getElementById("notesDocTabs");
    const videoEl = document.getElementById("notesVideoBox");
    const bodyEl = document.getElementById("notesContent");

    if (state.notesSelection.type === "class") {
      const cls = DATA.classes.find((c) => c.id === state.notesSelection.id) || classesWithDocs[0];
      if (!cls) return;
      const activeDoc = cls.docs.find((d) => d.key === state.notesSelection.docKey) || cls.docs[0];

      const clsAnimBtns = (cls.htmlDemos || [])
        .map(
          (demo) =>
            `<button class="btn btn-sm btn-primary" data-open-animator-id="${esc(demo.id)}">🎞 ${esc(demo.name)}</button>`
        )
        .join("");

      headerEl.innerHTML = `
        <div>
          <h2>Class ${cls.number}: ${esc(cls.title)}</h2>
          <p class="muted">${esc(cls.date)} · ${esc(activeDoc.path)}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${clsAnimBtns}
          ${cls.number === 1 ? `<a class="btn btn-sm btn-outline" href="https://vector-ops-simulator.higgsfield.app/" target="_blank" rel="noopener noreferrer">Vector Ops Simulator ↗</a>` : ""}
          ${cls.pdfs.map((p) => `<button class="btn btn-sm btn-secondary" data-open-pdf="${esc(p.path)}" data-pdf-title="${esc(p.name)}">📄 ${esc(p.name)}</button>`).join("")}
        </div>
      `;

      tabsEl.innerHTML = cls.docs
        .map(
          (d) =>
            `<button class="pill ${d.key === activeDoc.key ? "active" : ""}" data-select-doc-key="${d.key}">${esc(d.label)}</button>`
        )
        .join("");

      if (cls.summaryVideo && activeDoc.key === "explainer") {
        videoEl.classList.remove("hidden");
        videoEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px">
            <strong>Summary Clip: ${esc(cls.summaryVideo.filename)}</strong>
            <span class="muted">${fmtBytes(cls.summaryVideo.sizeBytes)}</span>
          </div>
          <video controls preload="metadata" src="${toUrl(cls.summaryVideo.path)}"></video>
        `;
      } else {
        videoEl.classList.add("hidden");
        videoEl.innerHTML = "";
      }

      renderMarkdown(bodyEl, activeDoc.content, cls.folderPath);
    } else {
      tabsEl.innerHTML = "";
      videoEl.classList.add("hidden");
      videoEl.innerHTML = "";
      if (state.notesSelection.id === "python-readme") {
        headerEl.innerHTML = `<div><h2>Python Code Suite &amp; Verified Outputs</h2><p class="muted">python/README.md</p></div>`;
        renderMarkdown(bodyEl, DATA.pythonSuite.readmeContent, "python");
      } else {
        headerEl.innerHTML = `<div><h2>Repository Structure Guide</h2><p class="muted">README.md</p></div>`;
        const summaryMd = [
          "# Mathematics for Data Science — Term 2",
          "",
          `This course portal is served directly from the **${DATA.repo.name}** repository.`,
          "",
          `- **Classes:** ${DATA.classes.length} sessions (${DATA.classes.filter((c) => c.status === "available").length} with materials)`,
          `- **Labs & Assignments:** ${DATA.labs.length} labs + ${DATA.assignments.length} assignment template`,
          `- **Study Notebooks:** ${DATA.notebooks.length} notebooks in \`notebooks/\``,
          `- **Python Suites:** ${DATA.programs.length} documented modules in \`programs/\` + standalone scripts in \`python/\``,
          `- **Topic Explainers:** ${DATA.videos.length} visual explainers in \`videos/\``,
        ].join("\n");
        renderMarkdown(bodyEl, summaryMd, "");
      }
    }
  }

  // Collect all notebooks
  function getAllNotebooks() {
    const list = [];
    DATA.labs.forEach((l) => {
      l.notebooks.forEach((nb) => {
        list.push({
          title: `LAB ${l.number}: ${nb.name}`,
          sub: l.title,
          path: nb.path,
          sizeBytes: nb.sizeBytes,
          notebook: nb.notebook,
        });
      });
    });
    DATA.assignments.forEach((a) => {
      if (a.notebook) {
        list.push({
          title: `Assignment: ${a.name}`,
          sub: "Student Template",
          path: a.path,
          sizeBytes: a.sizeBytes,
          notebook: a.notebook,
        });
      }
    });
    DATA.notebooks.forEach((nb) => {
      list.push({
        title: nb.title,
        sub: `notebooks/${nb.filename}`,
        path: nb.path,
        sizeBytes: nb.sizeBytes,
        notebook: nb.notebook,
      });
    });
    return list;
  }

  function renderNotebooks() {
    const all = getAllNotebooks();
    const listEl = document.getElementById("notebookList");
    listEl.innerHTML = all
      .map(
        (item, idx) => `
        <button class="nav-item ${state.notebookIndex === idx ? "active" : ""}" data-select-notebook="${idx}">
          <strong>${esc(item.title)}</strong>
          <span>${esc(item.sub)} · ${fmtBytes(item.sizeBytes)}</span>
        </button>
      `
      )
      .join("");

    const active = all[state.notebookIndex] || all[0];
    if (!active) return;

    document.getElementById("notebookHeader").innerHTML = `
      <div>
        <h2>${esc(active.title)}</h2>
        <p class="muted">${esc(active.path)} · ${active.notebook.cells.length} cells</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <a class="btn btn-sm btn-primary" href="${toUrl(active.path)}" download>⬇ Download .ipynb</a>
        <a class="btn btn-sm btn-outline" href="${DATA.repo.githubUrl}/blob/main/${toUrl(active.path)}" target="_blank" rel="noopener">View on GitHub ↗</a>
      </div>
    `;

    const cellsEl = document.getElementById("notebookCells");
    cellsEl.innerHTML = "";
    active.notebook.cells.forEach((cell, idx) => {
      const wrap = document.createElement("div");
      if (cell.cell_type === "markdown") {
        wrap.className = "nb-cell nb-markdown markdown-body";
        renderMarkdown(wrap, cell.source, active.path.split("/").slice(0, -1).join("/"));
      } else {
        wrap.className = "nb-cell";
        const outHtml = (cell.outputs || [])
          .map((o) => {
            if (o.type === "image/png") {
              return `<div class="nb-output"><img src="data:image/png;base64,${o.data}" alt="Cell output plot" /></div>`;
            }
            return `<div class="nb-output"><pre>${esc(o.text)}</pre></div>`;
          })
          .join("");
        wrap.innerHTML = `
          <div class="nb-cell-head"><span>In [${idx + 1}] · ${esc(cell.cell_type)}</span></div>
          <pre><code class="language-python">${esc(cell.source)}</code></pre>
          ${outHtml}
        `;
        if (window.hljs) {
          wrap.querySelectorAll("pre code").forEach((b) => window.hljs.highlightElement(b));
        }
      }
      cellsEl.appendChild(wrap);
    });
  }

  // Render Python Code Lab
  function renderCodeLab() {
    document.getElementById("programList").innerHTML = DATA.programs
      .map(
        (p, idx) => `
        <button class="nav-item ${state.codeSelection.type === "program" && state.codeSelection.index === idx ? "active" : ""}" data-select-program="${idx}">
          <strong>${esc(p.title)}</strong>
          <span>${esc(p.pyFilename || p.slug)}</span>
        </button>
      `
      )
      .join("");

    const utilItems = [
      ...DATA.pythonSuite.scripts
        .filter((s) => s.filename === "generate_all_visualizations.py")
        .map((s) => ({ kind: "py", title: s.filename, sub: s.path, data: s })),
      ...DATA.vectorScratch.map((v) => ({ kind: "vec", title: v.filename, sub: v.path, data: v })),
    ];

    document.getElementById("utilityScriptList").innerHTML = utilItems
      .map(
        (u, idx) => `
        <button class="nav-item ${state.codeSelection.type === "utility" && state.codeSelection.index === idx ? "active" : ""}" data-select-utility="${idx}">
          <strong>${esc(u.title)}</strong>
          <span>${esc(u.sub)}</span>
        </button>
      `
      )
      .join("");

    const headerEl = document.getElementById("codeHeader");
    const subTabsEl = document.getElementById("codeSubTabs");
    const bodyEl = document.getElementById("codeContent");

    if (state.codeSelection.type === "program") {
      const p = DATA.programs[state.codeSelection.index] || DATA.programs[0];
      headerEl.innerHTML = `
        <div>
          <h2>${esc(p.title)}</h2>
          <p class="muted">${esc(p.pyPath || p.slug)}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-sm btn-secondary" id="copyCodeBtn">📋 Copy Code</button>
          ${p.pyPath ? `<a class="btn btn-sm btn-outline" href="${toUrl(p.pyPath)}" download>⬇ Download .py</a>` : ""}
        </div>
      `;

      subTabsEl.innerHTML = `
        <button class="pill ${state.codeSelection.subTab === "readme" ? "active" : ""}" data-code-subtab="readme">📖 Explanation &amp; Flow</button>
        <button class="pill ${state.codeSelection.subTab === "code" ? "active" : ""}" data-code-subtab="code">💻 Python Source</button>
        ${p.flowImagePath ? `<button class="pill ${state.codeSelection.subTab === "diagram" ? "active" : ""}" data-code-subtab="diagram">📊 Execution Diagram</button>` : ""}
      `;

      if (state.codeSelection.subTab === "code") {
        bodyEl.innerHTML = `<pre><code class="language-python">${esc(p.codeContent)}</code></pre>`;
        if (window.hljs) window.hljs.highlightElement(bodyEl.querySelector("code"));
      } else if (state.codeSelection.subTab === "diagram" && p.flowImagePath) {
        bodyEl.innerHTML = `<img class="lightbox-img" src="${toUrl(p.flowImagePath)}" alt="${esc(p.title)} execution diagram" />`;
      } else {
        const mdWrap = document.createElement("div");
        mdWrap.className = "markdown-body";
        bodyEl.innerHTML = "";
        bodyEl.appendChild(mdWrap);
        renderMarkdown(mdWrap, p.readmeContent, `programs/${p.slug}`);
      }

      const copyBtn = document.getElementById("copyCodeBtn");
      if (copyBtn) {
        copyBtn.onclick = () => copyToClipboard(p.codeContent, copyBtn);
      }
    } else {
      const u = utilItems[state.codeSelection.index] || utilItems[0];
      if (!u) return;
      headerEl.innerHTML = `
        <div>
          <h2>${esc(u.title)}</h2>
          <p class="muted">${esc(u.sub)}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-sm btn-secondary" id="copyCodeBtn">📋 Copy Code</button>
          <a class="btn btn-sm btn-outline" href="${toUrl(u.sub)}" download>⬇ Download .py</a>
        </div>
      `;
      subTabsEl.innerHTML = "";
      bodyEl.innerHTML = `<pre><code class="language-python">${esc(u.data.content)}</code></pre>`;
      if (window.hljs) window.hljs.highlightElement(bodyEl.querySelector("code"));
      const copyBtn = document.getElementById("copyCodeBtn");
      if (copyBtn) copyBtn.onclick = () => copyToClipboard(u.data.content, copyBtn);
    }
  }

  function copyToClipboard(text, btn) {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(() => {
      const orig = btn.textContent;
      btn.textContent = "✓ Copied";
      setTimeout(() => (btn.textContent = orig), 1400);
    });
  }

  // Render Gallery
  function renderGallery() {
    document.getElementById("galleryAnalytical").innerHTML = DATA.gallery.analytical
      .map(
        (img) => `
        <article class="figure-card" data-lightbox-src="${esc(img.path)}" data-lightbox-title="${esc(img.title)}" data-lightbox-caption="${esc(img.caption)}">
          <img src="${toUrl(img.path)}" alt="${esc(img.title)}" loading="lazy" />
          <div class="figure-body">
            <h4>${esc(img.title)}</h4>
            <p class="muted">${esc(img.caption)}</p>
          </div>
        </article>
      `
      )
      .join("");

    const extras = [
      ...DATA.gallery.frames.map((f) => ({ ...f, caption: `Gram matrix step frame (${f.filename})` })),
      ...(DATA.gallery.vectorDiagram ? [{ ...DATA.gallery.vectorDiagram, caption: "Neural network affine transformation diagram" }] : []),
    ];

    document.getElementById("galleryFrames").innerHTML = extras
      .map(
        (img) => `
        <article class="figure-card" data-lightbox-src="${esc(img.path)}" data-lightbox-title="${esc(img.title)}" data-lightbox-caption="${esc(img.caption)}">
          <img src="${toUrl(img.path)}" alt="${esc(img.title)}" loading="lazy" />
          <div class="figure-body">
            <h4>${esc(img.title)}</h4>
            <p class="muted">${esc(img.caption)}</p>
          </div>
        </article>
      `
      )
      .join("");
  }

  // Render 47 Topic Explainers
  function renderVideos() {
    const navBtn = document.getElementById("explainersNavBtn");
    const headCount = document.getElementById("explainersHeadingCount");
    if (navBtn) navBtn.textContent = `Explainers (${DATA.videos.length})`;
    if (headCount) headCount.textContent = String(DATA.videos.length);
    const filtered = DATA.videos.filter(
      (v) => state.videoFilter === "all" || v.category === state.videoFilter
    );
    document.getElementById("videosGrid").innerHTML = filtered
      .map(
        (v) => `
        <article class="video-card">
          <div class="video-thumb" data-play-video="${esc(v.slug)}" role="button" tabindex="0" aria-label="Play ${esc(v.title)}">
            ${v.coverPath ? `<img src="${toUrl(v.coverPath)}" alt="${esc(v.title)}" loading="lazy" />` : ""}
            <div class="video-play-overlay"><span class="play-circle">▶</span></div>
            ${v.durationSec ? `<span class="duration-chip">${fmtDuration(v.durationSec)}</span>` : ""}
          </div>
          <div class="video-body">
            <div class="card-meta">${esc(v.category)} · ${v.chapters.length} chapters · ${v.stills.length} stills</div>
            <h4>${esc(v.title)}</h4>
            <p class="muted">${esc((v.transcript || "").slice(0, 115))}...</p>
            <div class="card-actions">
              <button class="btn btn-sm btn-primary" data-play-video="${esc(v.slug)}">▶ Play Video</button>
              <button class="btn btn-sm btn-secondary" data-open-video="${esc(v.slug)}">Stills &amp; Transcript</button>
            </div>
          </div>
        </article>
      `
      )
      .join("");
  }

  // Global Search
  function renderSearch() {
    const q = state.searchQuery.trim().toLowerCase();
    const banner = document.getElementById("searchBanner");
    if (!q) {
      banner.classList.add("hidden");
      banner.innerHTML = "";
      return;
    }

    const hits = [];
    DATA.classes.forEach((c) => {
      const hay = `${c.title} ${c.date} ${c.pdfs.map((p) => p.name).join(" ")} ${c.docs.map((d) => d.content).join(" ")}`.toLowerCase();
      if (hay.includes(q)) {
        hits.push({
          kind: c.docs.length ? "Class Notes" : "Class PDF",
          title: `Class ${c.number}: ${c.title}`,
          action: () => {
            if (c.docs.length) {
              state.notesSelection = { type: "class", id: c.id, docKey: "notes" };
              switchTab("notes");
              renderNotes();
            } else {
              switchTab("overview");
            }
          },
        });
      }
    });

    (DATA.classAssignments || []).forEach((ca) => {
      (ca.questions || []).forEach((aq) => {
        const hay = `q${aq.number} ${aq.title} ${aq.problemStatement} ${aq.options.map((o) => o.text).join(" ")}`.toLowerCase();
        if (hay.includes(q)) {
          hits.push({
            kind: `Class ${ca.classNumber} Assignment`,
            title: `Q${aq.number}: ${aq.title}`,
            action: () => {
              switchTab("assignments");
              if (window.AssignmentLab) window.AssignmentLab.selectQuestion(aq.number);
            },
          });
        }
      });
    });

    if (DATA.practiceSet && Array.isArray(DATA.practiceSet.questions)) {
      DATA.practiceSet.questions.forEach((pq) => {
        const hay = `practice q${pq.number} ${pq.title} ${pq.session} ${pq.group} ${pq.problemStatement} ${pq.options.map((o) => o.text).join(" ")}`.toLowerCase();
        if (hay.includes(q)) {
          hits.push({
            kind: `Practice (${pq.session || "S1–7"})`,
            title: `Q${pq.number}: ${pq.title.replace(/^Q\d+:\s*/, "")}`,
            action: () => {
              switchTab("practice");
              if (window.PracticeLab) window.PracticeLab.selectQuestion(pq.number);
            },
          });
        }
      });
    }

    if (window.GradedAssign1) {
      (window.GradedAssign1.PART_A || []).forEach((gq) => {
        const hay = `graded assignment 1 part a ${gq.id} ${gq.title} ${gq.prompt} ${gq.options.map((o) => o.text).join(" ")}`.toLowerCase();
        if (hay.includes(q)) {
          hits.push({
            kind: "Graded Assign 1 (Part A)",
            title: `${gq.id}: ${gq.title}`,
            action: () => {
              switchTab("assignments");
              if (window.AssignmentLab) window.AssignmentLab.selectGradedQuestion(gq.id);
            },
          });
        }
      });
      [
        { id: "B1", title: "Angle, Orthogonal Projection & Distance", keys: "b1 part b roll projection cos theta dot" },
        { id: "B2", title: "Hyperplane, Signed Distance & Half-Space", keys: "b2 part b roll hyperplane distance half-space w c" },
        { id: "B3", title: "Linear Transformation, Columns & Determinant", keys: "b3 part b roll determinant matrix transform column view" },
        { id: "C1", title: "Cosine Similarity Recommender (NumPy)", keys: "c1 part c roll cosine recommender argmax ratings" },
        { id: "C2", title: "2D Rotation, Shear & Triangle Area (NumPy)", keys: "c2 part c roll triangle rotation det area" },
        { id: "C3", title: "Two-Layer ReLU Network Forward Pass (NumPy)", keys: "c3 part c roll relu neural network W1 W2 b1 b2" },
      ].forEach((bq) => {
        if (`graded assignment 1 ${bq.id} ${bq.title} ${bq.keys}`.toLowerCase().includes(q)) {
          hits.push({
            kind: `Graded Assign 1 (Part ${bq.id[0]})`,
            title: `${bq.id}: ${bq.title}`,
            action: () => {
              switchTab("assignments");
              if (window.AssignmentLab) window.AssignmentLab.selectGradedQuestion(bq.id);
            },
          });
        }
      });
    }

    Object.entries(window.LABS_CURRICULUM || {}).forEach(([labId, labObj]) => {
      (labObj.exercises || []).forEach((ex) => {
        const hay = `${labObj.title} ex ${ex.id} ${ex.title} ${ex.prompt} ${ex.part}`.toLowerCase();
        if (hay.includes(q)) {
          hits.push({
            kind: `Lab ${labObj.number} Exercise`,
            title: `Ex ${ex.id}: ${ex.title}`,
            action: () => {
              switchTab("labs");
              if (window.LabsStudio) window.LabsStudio.selectExercise(labId, ex.id);
            },
          });
        }
      });
    });

    DATA.programs.forEach((p, idx) => {
      if (`${p.title} ${p.slug} ${p.readmeContent}`.toLowerCase().includes(q)) {
        hits.push({
          kind: "Python Program",
          title: p.title,
          action: () => {
            state.codeSelection = { type: "program", index: idx, subTab: "readme" };
            switchTab("codelab");
            renderCodeLab();
          },
        });
      }
    });

    getAllNotebooks().forEach((nb, idx) => {
      if (`${nb.title} ${nb.path}`.toLowerCase().includes(q)) {
        hits.push({
          kind: "Notebook",
          title: nb.title,
          action: () => {
            state.notebookIndex = idx;
            switchTab("notebooks");
            renderNotebooks();
          },
        });
      }
    });

    (DATA.animations || []).forEach((anim, idx) => {
      if (`${anim.title} ${anim.name} ${anim.path} vector addition scalar multiplication interactive`.toLowerCase().includes(q)) {
        hits.push({
          kind: `Class ${anim.classNumber} Animation`,
          title: `${anim.title} (${anim.name})`,
          action: () => {
            state.animatorIndex = idx;
            switchTab("animator");
            renderAnimator();
          },
        });
      }
    });

    if (
      "vector operations ops simulator higgsfield akanksha gaur scaler academy priyanshi sinha credits".includes(q)
    ) {
      hits.push({
        kind: "Simulator & Credits",
        title: "Vector Operations Simulator & Instructors Credits",
        action: () => {
          switchTab("overview");
          const el = document.getElementById("creditsSection");
          if (el) el.scrollIntoView({ behavior: "smooth" });
        },
      });
    }

    DATA.videos.forEach((v) => {
      if (`${v.title} ${v.slug} ${v.transcript}`.toLowerCase().includes(q)) {
        hits.push({
          kind: "Topic Explainer",
          title: v.title,
          action: () => openVideoExplainerModal(v.slug),
        });
      }
    });

    banner.classList.remove("hidden");
    banner.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <strong>Search results for "${esc(state.searchQuery)}" (${hits.length})</strong>
        <button class="btn btn-sm btn-outline" id="clearSearchBtn">Clear</button>
      </div>
      <div class="search-results-grid">
        ${
          hits.length
            ? hits
                .slice(0, 12)
                .map((h, i) => `<button class="search-hit" data-hit-idx="${i}"><div class="card-meta">${esc(h.kind)}</div><strong>${esc(h.title)}</strong></button>`)
                .join("")
            : `<p class="muted">No matching classes, notebooks, programs, or video transcripts found.</p>`
        }
      </div>
    `;

    banner.querySelectorAll("[data-hit-idx]").forEach((btn) => {
      btn.onclick = () => hits[Number(btn.dataset.hitIdx)].action();
    });
    const clearBtn = document.getElementById("clearSearchBtn");
    if (clearBtn) {
      clearBtn.onclick = () => {
        state.searchQuery = "";
        document.getElementById("globalSearch").value = "";
        renderSearch();
      };
    }
  }

  // Event Delegation
  document.addEventListener("click", (e) => {
    const tabBtn = e.target.closest(".tab-btn");
    if (tabBtn) {
      switchTab(tabBtn.dataset.tab);
      return;
    }

    const jumpBtn = e.target.closest("[data-jump-tab]");
    if (jumpBtn) {
      switchTab(jumpBtn.dataset.jumpTab);
      return;
    }

    const classFilter = e.target.closest("[data-class-filter]");
    if (classFilter) {
      state.classFilter = classFilter.dataset.classFilter;
      document.querySelectorAll("[data-class-filter]").forEach((p) => p.classList.toggle("active", p === classFilter));
      renderOverview();
      return;
    }

    const videoFilter = e.target.closest("[data-video-filter]");
    if (videoFilter) {
      state.videoFilter = videoFilter.dataset.videoFilter;
      document.querySelectorAll("[data-video-filter]").forEach((p) => p.classList.toggle("active", p === videoFilter));
      renderVideos();
      return;
    }

    const pdfBtn = e.target.closest("[data-open-pdf]");
    if (pdfBtn) {
      openPdfModal(pdfBtn.dataset.openPdf, pdfBtn.dataset.pdfTitle || "PDF Preview");
      return;
    }

    const classNotesBtn = e.target.closest("[data-open-class-notes]");
    if (classNotesBtn) {
      state.notesSelection = { type: "class", id: classNotesBtn.dataset.openClassNotes, docKey: "notes" };
      switchTab("notes");
      renderNotes();
      return;
    }

    const selNotesClass = e.target.closest("[data-select-notes-class]");
    if (selNotesClass) {
      state.notesSelection = { type: "class", id: selNotesClass.dataset.selectNotesClass, docKey: state.notesSelection.docKey || "notes" };
      renderNotes();
      return;
    }

    const selGuide = e.target.closest("[data-select-guide]");
    if (selGuide) {
      state.notesSelection = { type: "guide", id: selGuide.dataset.selectGuide };
      renderNotes();
      return;
    }

    const docKeyBtn = e.target.closest("[data-select-doc-key]");
    if (docKeyBtn) {
      state.notesSelection.docKey = docKeyBtn.dataset.selectDocKey;
      renderNotes();
      return;
    }

    const openNbPath = e.target.closest("[data-open-notebook-path]");
    if (openNbPath) {
      const idx = getAllNotebooks().findIndex((n) => n.path === openNbPath.dataset.openNotebookPath);
      if (idx !== -1) state.notebookIndex = idx;
      switchTab("notebooks");
      renderNotebooks();
      return;
    }

    const selNb = e.target.closest("[data-select-notebook]");
    if (selNb) {
      state.notebookIndex = Number(selNb.dataset.selectNotebook);
      renderNotebooks();
      return;
    }

    const selProg = e.target.closest("[data-select-program]");
    if (selProg) {
      state.codeSelection = { type: "program", index: Number(selProg.dataset.selectProgram), subTab: "readme" };
      renderCodeLab();
      return;
    }

    const selUtil = e.target.closest("[data-select-utility]");
    if (selUtil) {
      state.codeSelection = { type: "utility", index: Number(selUtil.dataset.selectUtility), subTab: "code" };
      renderCodeLab();
      return;
    }

    const codeSub = e.target.closest("[data-code-subtab]");
    if (codeSub) {
      state.codeSelection.subTab = codeSub.dataset.codeSubtab;
      renderCodeLab();
      return;
    }

    const lbCard = e.target.closest("[data-lightbox-src]");
    if (lbCard) {
      openImageModal(lbCard.dataset.lightboxSrc, lbCard.dataset.lightboxTitle, lbCard.dataset.lightboxCaption);
      return;
    }

    const openAnimBtn = e.target.closest("[data-open-animator-id]");
    if (openAnimBtn) {
      const idx = (DATA.animations || []).findIndex((a) => a.id === openAnimBtn.dataset.openAnimatorId);
      if (idx !== -1) state.animatorIndex = idx;
      switchTab("animator");
      renderAnimator();
      return;
    }

    const selAnimBtn = e.target.closest("[data-select-animator]");
    if (selAnimBtn) {
      state.animatorIndex = Number(selAnimBtn.dataset.selectAnimator);
      renderAnimator();
      return;
    }

    const playVidBtn = e.target.closest("[data-play-video]");
    if (playVidBtn) {
      openVideoExplainerModal(playVidBtn.dataset.playVideo, { play: true, autoplay: true });
      return;
    }

    const vidBtn = e.target.closest("[data-open-video]");
    if (vidBtn) {
      openVideoExplainerModal(vidBtn.dataset.openVideo, { play: false });
      return;
    }
  });

  document.getElementById("modalClose").addEventListener("click", closeModal);
  modal.overlay.addEventListener("click", (e) => {
    if (e.target === modal.overlay) closeModal();
  });

  const searchInput = document.getElementById("globalSearch");
  searchInput.addEventListener("input", () => {
    state.searchQuery = searchInput.value;
    renderSearch();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
    if ((e.key === "Enter" || e.key === " ") && document.activeElement?.matches("[data-play-video]")) {
      e.preventDefault();
      openVideoExplainerModal(document.activeElement.dataset.playVideo, { play: true, autoplay: true });
    }
    if (e.key === "/" && document.activeElement !== searchInput) {
      e.preventDefault();
      searchInput.focus();
    }
  });

  function renderAnimator() {
    const anims = DATA.animations || [];
    const switcher = document.getElementById("animatorSwitcher");
    const frame = document.getElementById("animatorFrame");
    const standalone = document.getElementById("animatorOpenStandalone");
    const subtitle = document.getElementById("animatorSubtitle");
    if (!anims.length || !switcher || !frame) return;

    const active = anims[state.animatorIndex] || anims[0];
    switcher.innerHTML = anims
      .map(
        (a, idx) =>
          `<button class="pill ${idx === state.animatorIndex ? "active" : ""}" data-select-animator="${idx}">${esc(a.title)} (<code>${esc(a.name)}</code>)</button>`
      )
      .join("");

    const url = toUrl(active.path);
    if (frame.getAttribute("src") !== url) {
      frame.setAttribute("src", url);
    }
    if (standalone) standalone.href = url;
    if (subtitle) {
      subtitle.innerHTML = `Playing <code>${esc(active.path)}</code> (${fmtBytes(active.sizeBytes)}) — switch cases, scrub timeline, or adjust speed.`;
    }
  }

  const THEME_STORAGE_KEY = "maths_ds_theme_v1";

  function applyTheme(theme) {
    const isDark = theme === "dark";
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.classList.toggle("light", !isDark);
    const icon = document.getElementById("themeToggleIcon");
    const lbl = document.getElementById("themeToggleLabel");
    if (icon) icon.textContent = isDark ? "☀️" : "🌙";
    if (lbl) lbl.textContent = isDark ? "Light" : "Dark";
    const hljsLink = document.getElementById("hljsThemeLink");
    if (hljsLink) {
      hljsLink.href = isDark
        ? "https://cdn.jsdelivr.net/npm/highlight.js@11.10.0/styles/github-dark.min.css"
        : "https://cdn.jsdelivr.net/npm/highlight.js@11.10.0/styles/github.min.css";
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
    } catch (_) {}
  }

  function initTheme() {
    let saved = "light";
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY) || "light";
    } catch (_) {}
    applyTheme(saved);
    const btn = document.getElementById("themeToggleBtn");
    if (btn) {
      btn.addEventListener("click", () => {
        const next = document.documentElement.classList.contains("dark") ? "light" : "dark";
        applyTheme(next);
      });
    }
  }

  initTheme();

  // Initial render
  renderOverview();
  if (window.AssignmentLab) {
    window.AssignmentLab.init({
      DATA,
      esc,
      toUrl,
      renderMarkdown,
      openImageModal,
      copyToClipboard,
      switchTab,
    });
  }
  if (window.LabsStudio) {
    window.LabsStudio.init({
      DATA,
      esc,
      toUrl,
      openImageModal,
      copyToClipboard,
      switchTab,
    });
  }
  if (window.PracticeLab) {
    window.PracticeLab.init({
      DATA,
      esc,
      toUrl,
      renderMarkdown,
      openImageModal,
      openPdfModal,
      copyToClipboard,
      switchTab,
    });
  }
  renderNotes();
  renderNotebooks();
  renderCodeLab();
  renderGallery();
  renderAnimator();
  renderVideos();
})();
