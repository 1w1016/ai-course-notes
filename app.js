const notes = [
  {
    id: "overview",
    number: "学习总览",
    title: "从会用工具到解决问题",
    file: "00-学习总览.md",
    summary: "课程知识地图、两个实践项目与自主探索方向。",
    keywords: "课程总览 项目 人工智能 API GitHub Skills"
  },
  {
    id: "api",
    number: "第 1 讲",
    title: "API Key 与 AI 应用接入",
    file: "02-API-Key与安全调用.md",
    summary: "密钥、请求链路、环境变量、安全边界与 SoilN Lab 实践。",
    keywords: "API Key 环境变量 密钥 请求 响应 安全 成本 SoilN"
  },
  {
    id: "github",
    number: "第 2 讲",
    title: "GitHub 与 Pages 发布",
    file: "01-GitHub使用教学.md",
    summary: "Git 版本控制、GitHub 协作、静态网站与 GitHub Pages。",
    keywords: "Git GitHub commit branch Pages 部署 网站 版本控制"
  },
  {
    id: "skills",
    number: "第 3 讲",
    title: "Skills：把经验封装成流程",
    file: "03-Skills与任务编排.md",
    summary: "SKILL.md、触发条件、资源组织、验证与安全边界。",
    keywords: "Skills SKILL.md 智能体 Agent 流程 编排 验证 提示词"
  },
  {
    id: "projects",
    number: "实践档案",
    title: "两个项目，两种问题",
    file: "04-项目复盘.md",
    summary: "邓紫棋作品档案馆与土壤固氮数据工作台的完整复盘。",
    keywords: "项目 G.E.M. 邓紫棋 声音宇宙 SoilN Lab 土壤固氮 作品集"
  }
];

const elements = {
  content: document.querySelector("#note-content"),
  list: document.querySelector("#note-list"),
  noteNumber: document.querySelector("#note-number"),
  toc: document.querySelector("#toc-list"),
  search: document.querySelector("#search-input"),
  searchStatus: document.querySelector("#search-status"),
  navHeading: document.querySelector("#nav-heading"),
  emptySearch: document.querySelector("#empty-search"),
  progress: document.querySelector("#reading-progress-bar"),
  themeButton: document.querySelector("#theme-button"),
  themeIcon: document.querySelector(".theme-icon"),
  menuButton: document.querySelector("#menu-button"),
  sidebar: document.querySelector("#sidebar"),
  overlay: document.querySelector("#sidebar-overlay"),
  previous: document.querySelector("#previous-note"),
  next: document.querySelector("#next-note"),
  toast: document.querySelector("#toast")
};

const noteTextCache = new Map();
let activeIndex = 0;
let currentNoteId = "";
let searchTimer = 0;

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function slugify(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}\u4e00-\u9fff]+/gu, "-")
    .replace(/^-+|-+$/g, "") || "section";
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    elements.toast.classList.remove("visible");
  }, 1800);
}

function closeSidebar() {
  elements.sidebar.classList.remove("open");
  elements.overlay.hidden = true;
  elements.menuButton.setAttribute("aria-expanded", "false");
}

function openSidebar() {
  elements.sidebar.classList.add("open");
  elements.overlay.hidden = false;
  elements.menuButton.setAttribute("aria-expanded", "true");
}

function plainTextFromMarkdown(markdown) {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`|~-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function searchableText(note) {
  const body = note.searchText || "";
  return `${note.number} ${note.title} ${note.summary} ${note.keywords} ${body}`.toLocaleLowerCase("zh-CN");
}

function findSnippet(note, query, maxLength = 98) {
  const source = note.searchText || `${note.summary} ${note.keywords}`;
  const normalized = source.toLocaleLowerCase("zh-CN");
  const position = normalized.indexOf(query);

  if (position < 0) {
    return source.slice(0, maxLength) + (source.length > maxLength ? "…" : "");
  }

  const start = Math.max(0, position - 28);
  const end = Math.min(source.length, start + maxLength);
  return `${start > 0 ? "…" : ""}${source.slice(start, end).trim()}${end < source.length ? "…" : ""}`;
}

function renderNoteNavigation(query = "") {
  const normalizedQuery = query.toLocaleLowerCase("zh-CN");
  const visibleNotes = notes
    .map((note, index) => ({ note, index }))
    .filter(({ note }) => !normalizedQuery || searchableText(note).includes(normalizedQuery));

  elements.list.innerHTML = visibleNotes.map(({ note, index }) => {
    const description = normalizedQuery
      ? findSnippet(note, normalizedQuery)
      : note.summary;
    const descriptionClass = normalizedQuery ? "search-snippet" : "note-summary";

    return `
      <button class="note-link${index === activeIndex ? " active" : ""}" type="button" data-index="${index}">
        <span class="note-index">${escapeHtml(note.number)}</span>
        <span class="note-title">${escapeHtml(note.title)}</span>
        <span class="${descriptionClass}">${escapeHtml(description)}</span>
      </button>
    `;
  }).join("");

  elements.navHeading.textContent = normalizedQuery
    ? `搜索结果 · ${visibleNotes.length}`
    : "学习路线";
  elements.emptySearch.hidden = visibleNotes.length !== 0;
}

function updateActiveNavigation() {
  document.querySelectorAll(".note-link").forEach((link) => {
    link.classList.toggle("active", Number(link.dataset.index) === activeIndex);
  });
}

function buildToc() {
  const headings = [...elements.content.querySelectorAll("h2, h3")];
  const seen = new Map();
  elements.toc.innerHTML = "";

  headings.forEach((heading) => {
    const baseId = slugify(heading.textContent);
    const count = seen.get(baseId) || 0;
    seen.set(baseId, count + 1);
    heading.id = count ? `${baseId}-${count + 1}` : baseId;

    const link = document.createElement("a");
    link.href = `#${heading.id}`;
    link.textContent = heading.textContent;
    link.className = heading.tagName === "H3" ? "toc-level-3" : "toc-level-2";
    elements.toc.append(link);
  });
}

function addCopyButtons() {
  elements.content.querySelectorAll("pre").forEach((pre) => {
    const button = document.createElement("button");
    button.className = "copy-code";
    button.type = "button";
    button.textContent = "复制";
    button.addEventListener("click", async () => {
      const code = pre.querySelector("code")?.textContent || "";
      try {
        await navigator.clipboard.writeText(code);
        button.textContent = "已复制";
        showToast("代码已复制");
      } catch {
        button.textContent = "复制失败";
        showToast("请手动选择代码");
      }
      window.setTimeout(() => {
        button.textContent = "复制";
      }, 1500);
    });
    pre.append(button);
  });
}

function updatePager() {
  const previous = notes[activeIndex - 1];
  const next = notes[activeIndex + 1];
  elements.previous.hidden = !previous;
  elements.next.hidden = !next;
  if (previous) elements.previous.querySelector("strong").textContent = previous.title;
  if (next) elements.next.querySelector("strong").textContent = next.title;
}

function highlightFirstMatch(query) {
  const needle = query.trim().toLocaleLowerCase("zh-CN");
  if (!needle) return;

  const walker = document.createTreeWalker(elements.content, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!node.nodeValue.trim() || !parent) return NodeFilter.FILTER_REJECT;
      if (parent.closest("script, style, button, mark")) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });

  let node = walker.nextNode();
  while (node) {
    const text = node.nodeValue;
    const position = text.toLocaleLowerCase("zh-CN").indexOf(needle);
    if (position >= 0) {
      const mark = document.createElement("mark");
      mark.className = "search-hit";
      mark.textContent = text.slice(position, position + needle.length);
      const fragment = document.createDocumentFragment();
      fragment.append(
        document.createTextNode(text.slice(0, position)),
        mark,
        document.createTextNode(text.slice(position + needle.length))
      );
      node.parentNode.replaceChild(fragment, node);
      window.setTimeout(() => mark.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
      return;
    }
    node = walker.nextNode();
  }
}

function renderMarkdown(markdown, highlightQuery = "") {
  if (!window.marked || !window.DOMPurify) {
    throw new Error("Markdown 渲染组件未能加载");
  }

  const rendered = window.marked.parse(markdown, {
    gfm: true,
    breaks: false
  });
  elements.content.innerHTML = window.DOMPurify.sanitize(rendered, {
    ADD_ATTR: ["target", "loading"]
  });

  elements.content.querySelectorAll('a[href^="http"]').forEach((link) => {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });
  elements.content.querySelectorAll("img").forEach((image) => {
    image.loading = "lazy";
  });

  buildToc();
  addCopyButtons();
  if (highlightQuery) highlightFirstMatch(highlightQuery);
}

async function fetchNote(note) {
  if (noteTextCache.has(note.id)) return noteTextCache.get(note.id);
  const response = await fetch(encodeURI(note.file), { cache: "no-cache" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const markdown = await response.text();
  noteTextCache.set(note.id, markdown);
  return markdown;
}

async function loadNote(index, highlightQuery = "") {
  const normalizedIndex = Math.max(0, Math.min(index, notes.length - 1));
  const note = notes[normalizedIndex];
  if (!note) return;

  activeIndex = normalizedIndex;
  updateActiveNavigation();
  updatePager();
  elements.noteNumber.textContent = note.number;

  if (currentNoteId === note.id) {
    if (highlightQuery) highlightFirstMatch(highlightQuery);
    closeSidebar();
    return;
  }

  currentNoteId = note.id;
  elements.content.innerHTML = `
    <div class="loading-card">
      <span class="loading-orbit" aria-hidden="true"></span>
      <p>正在打开课堂笔记…</p>
    </div>
  `;
  elements.toc.innerHTML = "";

  const requestedId = note.id;
  try {
    const markdown = await fetchNote(note);
    if (currentNoteId !== requestedId) return;
    renderMarkdown(markdown, highlightQuery);
    document.title = `${note.title} · AI 应用学习档案`;
    window.scrollTo({ top: 0, behavior: "auto" });
    window.history.replaceState(null, "", `#${note.id}`);
  } catch (error) {
    elements.content.innerHTML = `
      <div class="load-error">
        <h2>笔记暂时无法打开</h2>
        <p>网页没有成功读取 Markdown 文件，请刷新页面或直接打开源文件。</p>
        <p><a href="${escapeHtml(encodeURI(note.file))}" target="_blank" rel="noopener">打开 ${escapeHtml(note.title)} 源文件</a></p>
      </div>
    `;
    console.error(error);
  }
}

async function buildSearchIndex() {
  const results = await Promise.allSettled(notes.map(async (note) => {
    const markdown = await fetchNote(note);
    return { id: note.id, text: plainTextFromMarkdown(markdown) };
  }));

  results.forEach((result) => {
    if (result.status !== "fulfilled") return;
    const note = notes.find((item) => item.id === result.value.id);
    if (!note) return;
    note.searchText = result.value.text;
  });

  const indexedCount = notes.filter((note) => Boolean(note.searchText)).length;
  elements.searchStatus.textContent = indexedCount === notes.length
    ? `${notes.length} 篇已索引 · 支持全文检索`
    : `已索引 ${indexedCount}/${notes.length} 篇`;

  const query = elements.search.value.trim();
  if (query) renderNoteNavigation(query);
}

function setupSearch() {
  elements.search.addEventListener("input", () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => {
      renderNoteNavigation(elements.search.value.trim());
    }, 80);
  });
}

function setupTheme() {
  const syncThemeButton = () => {
    const isDark = document.documentElement.dataset.theme === "dark";
    elements.themeIcon.textContent = isDark ? "☀" : "◐";
    elements.themeButton.setAttribute("aria-label", isDark ? "切换浅色模式" : "切换深色模式");
  };

  syncThemeButton();
  elements.themeButton.addEventListener("click", () => {
    const isDark = document.documentElement.dataset.theme === "dark";
    const theme = isDark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("notes-theme", theme);
    } catch {}
    syncThemeButton();
    showToast(isDark ? "已切换到浅色模式" : "已切换到深色模式");
  });
}

function setupReadingProgress() {
  const update = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
    elements.progress.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

function setupActiveHeading() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      document.querySelectorAll(".toc a").forEach((link) => {
        link.classList.toggle("active", link.hash === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: "-15% 0px -75% 0px" });

  const observeHeadings = () => {
    elements.content.querySelectorAll("h2, h3").forEach((heading) => observer.observe(heading));
  };

  new MutationObserver(observeHeadings).observe(elements.content, { childList: true });
}

function setupInteractions() {
  document.querySelector("#home-link").addEventListener("click", (event) => {
    event.preventDefault();
    loadNote(0);
    closeSidebar();
  });
  elements.list.addEventListener("click", (event) => {
    const button = event.target.closest(".note-link");
    if (!button) return;
    const query = elements.search.value.trim();
    loadNote(Number(button.dataset.index), query);
    closeSidebar();
  });
  elements.menuButton.addEventListener("click", () => {
    elements.sidebar.classList.contains("open") ? closeSidebar() : openSidebar();
  });
  elements.overlay.addEventListener("click", closeSidebar);
  elements.previous.addEventListener("click", () => loadNote(activeIndex - 1));
  elements.next.addEventListener("click", () => loadNote(activeIndex + 1));
  document.querySelector("#back-to-top").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  window.addEventListener("keydown", (event) => {
    const isTyping = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
    if (event.key === "/" && !isTyping) {
      event.preventDefault();
      elements.search.focus();
      return;
    }
    if (event.key === "Escape") {
      if (elements.search.value) {
        elements.search.value = "";
        renderNoteNavigation();
      }
      closeSidebar();
    }
  });
}

function initialize() {
  renderNoteNavigation();
  setupSearch();
  setupTheme();
  setupReadingProgress();
  setupInteractions();
  setupActiveHeading();

  const hash = window.location.hash.replace("#", "");
  const hashIndex = notes.findIndex((note) => note.id === hash);
  loadNote(hashIndex >= 0 ? hashIndex : 0);
  buildSearchIndex();
}

initialize();
