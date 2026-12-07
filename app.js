const notes = [
  {
    id: "github",
    number: "第 1 讲",
    title: "GitHub 使用教学",
    file: "01-GitHub使用教学.md",
    summary: "Git、GitHub、分支协作与 Pull Request 入门"
  }
];

const elements = {
  content: document.querySelector("#note-content"),
  list: document.querySelector("#note-list"),
  noteNumber: document.querySelector("#note-number"),
  toc: document.querySelector("#toc-list"),
  search: document.querySelector("#search-input"),
  emptySearch: document.querySelector("#empty-search"),
  progress: document.querySelector("#reading-progress-bar"),
  themeButton: document.querySelector("#theme-button"),
  menuButton: document.querySelector("#menu-button"),
  sidebar: document.querySelector("#sidebar"),
  overlay: document.querySelector("#sidebar-overlay"),
  previous: document.querySelector("#previous-note"),
  next: document.querySelector("#next-note"),
  toast: document.querySelector("#toast")
};

let activeIndex = 0;
let currentNoteId = "";

function escapeHtml(value) {
  return value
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

function buildNoteNavigation() {
  elements.list.innerHTML = notes.map((note, index) => `
    <button class="note-link" type="button" data-index="${index}">
      <span class="note-index">${escapeHtml(note.number)}</span>
      <span class="note-title">${escapeHtml(note.title)}</span>
    </button>
  `).join("");

  elements.list.addEventListener("click", (event) => {
    const button = event.target.closest(".note-link");
    if (!button) return;
    loadNote(Number(button.dataset.index));
    closeSidebar();
  });
}

function updateActiveNavigation() {
  document.querySelectorAll(".note-link").forEach((link, index) => {
    link.classList.toggle("active", index === activeIndex);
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

function renderMarkdown(markdown) {
  if (!window.marked || !window.DOMPurify) {
    throw new Error("Markdown 渲染组件未能加载");
  }

  const rendered = window.marked.parse(markdown, {
    gfm: true,
    breaks: false
  });
  elements.content.innerHTML = window.DOMPurify.sanitize(rendered, {
    ADD_ATTR: ["target"]
  });

  elements.content.querySelectorAll('a[href^="http"]').forEach((link) => {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });
  buildToc();
  addCopyButtons();
}

async function loadNote(index) {
  const normalizedIndex = Math.max(0, Math.min(index, notes.length - 1));
  const note = notes[normalizedIndex];
  if (!note || note.id === currentNoteId) return;

  activeIndex = normalizedIndex;
  currentNoteId = note.id;
  updateActiveNavigation();
  updatePager();
  elements.noteNumber.textContent = note.number;
  elements.content.innerHTML = `
    <div class="loading-card">
      <span class="loading-orbit" aria-hidden="true"></span>
      <p>正在打开课堂笔记…</p>
    </div>
  `;
  elements.toc.innerHTML = "";

  const requestedId = note.id;
  try {
    const response = await fetch(encodeURI(note.file), { cache: "no-cache" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const markdown = await response.text();
    if (currentNoteId !== requestedId) return;
    renderMarkdown(markdown);
    document.title = `${note.title} · 人工智能课程笔记`;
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

function setupSearch() {
  elements.search.addEventListener("input", () => {
    const query = elements.search.value.trim().toLowerCase();
    let visibleCount = 0;
    document.querySelectorAll(".note-link").forEach((link, index) => {
      const haystack = `${notes[index].title} ${notes[index].summary}`.toLowerCase();
      const visible = haystack.includes(query);
      link.hidden = !visible;
      if (visible) visibleCount += 1;
    });
    elements.emptySearch.hidden = visibleCount !== 0;
  });
}

function setupTheme() {
  elements.themeButton.addEventListener("click", () => {
    const isDark = document.documentElement.dataset.theme === "dark";
    const theme = isDark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("notes-theme", theme);
    } catch {}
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
    if (event.key === "Escape") closeSidebar();
  });
}

function initialize() {
  buildNoteNavigation();
  setupSearch();
  setupTheme();
  setupReadingProgress();
  setupInteractions();
  setupActiveHeading();

  const hash = window.location.hash.replace("#", "");
  const hashIndex = notes.findIndex((note) => note.id === hash);
  loadNote(hashIndex >= 0 ? hashIndex : 0);
}

initialize();
