(() => {
  const STORAGE_KEY = "prompt_studio_custom_v1";
  const THEME_KEY = "prompt_studio_theme_v1";

  const el = {
    search: document.getElementById("searchInput"),
    categories: document.getElementById("categoryFilters"),
    list: document.getElementById("templateList"),
    title: document.getElementById("titleInput"),
    category: document.getElementById("categorySelect"),
    role: document.getElementById("roleInput"),
    tone: document.getElementById("toneSelect"),
    context: document.getElementById("contextInput"),
    task: document.getElementById("taskInput"),
    constraints: document.getElementById("constraintsInput"),
    format: document.getElementById("formatInput"),
    example: document.getElementById("exampleInput"),
    varsSection: document.getElementById("variablesSection"),
    varsGrid: document.getElementById("variablesGrid"),
    preview: document.getElementById("previewOutput"),
    stats: document.getElementById("statsBar"),
    qualityScore: document.getElementById("qualityScore"),
    qualityBar: document.getElementById("qualityBar"),
    qualityChecks: document.getElementById("qualityChecks"),
    copyMd: document.getElementById("copyMdBtn"),
    copyText: document.getElementById("copyTextBtn"),
    download: document.getElementById("downloadBtn"),
    newBtn: document.getElementById("newBtn"),
    saveBtn: document.getElementById("saveBtn"),
    themeToggle: document.getElementById("themeToggle"),
    toast: document.getElementById("toast")
  };

  let activeCategory = "All";
  let activeId = null;
  let varValues = {};
  let customTemplates = loadCustomTemplates();

  function loadCustomTemplates() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function allTemplates() {
    return [...customTemplates, ...window.PROMPT_TEMPLATES];
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.toast.classList.add("hidden"), 1800);
  }

  function extractVariables(text) {
    const found = new Set();
    const regex = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;
    let match;
    while ((match = regex.exec(text)) !== null) {
      found.add(match[1]);
    }
    return [...found];
  }

  function substituteVars(text) {
    return text.replace(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g, (_, key) => {
      const value = (varValues[key] || "").trim();
      return value || `{{${key}}}`;
    });
  }

  function buildRawSections() {
    return {
      role: el.role.value.trim(),
      tone: el.tone.value.trim(),
      context: el.context.value.trim(),
      task: el.task.value.trim(),
      constraints: el.constraints.value.trim(),
      format: el.format.value.trim(),
      example: el.example.value.trim()
    };
  }

  function renderPrompt(asMarkdown = true) {
    const s = buildRawSections();
    const blocks = [];
    const h = (title) => (asMarkdown ? `## ${title}` : `${title.toUpperCase()}:`);

    if (s.role) blocks.push(`${h("Role")}\n${substituteVars(s.role)}`);
    if (s.tone) blocks.push(`${h("Tone")}\n${s.tone}`);
    if (s.context) blocks.push(`${h("Context")}\n${substituteVars(s.context)}`);
    if (s.task) blocks.push(`${h("Task")}\n${substituteVars(s.task)}`);
    if (s.constraints) blocks.push(`${h("Constraints")}\n${substituteVars(s.constraints)}`);
    if (s.format) blocks.push(`${h("Output Format")}\n${substituteVars(s.format)}`);
    if (s.example) blocks.push(`${h("Example")}\n${substituteVars(s.example)}`);

    return blocks.join("\n\n");
  }

  function updateQuality() {
    const s = buildRawSections();
    const checks = [
      { label: "Role", ok: s.role.length >= 10, weight: 20 },
      { label: "Context", ok: s.context.length >= 15, weight: 15 },
      { label: "Task", ok: s.task.length >= 25, weight: 25 },
      { label: "Constraints", ok: s.constraints.length >= 10, weight: 15 },
      { label: "Format", ok: s.format.length >= 8, weight: 15 },
      { label: "Example", ok: s.example.length >= 8, weight: 10 }
    ];
    const score = checks.reduce((sum, c) => sum + (c.ok ? c.weight : 0), 0);
    el.qualityScore.textContent = `${score} / 100`;
    el.qualityBar.style.width = `${score}%`;
    el.qualityBar.style.background = score >= 80 ? "var(--success)" : score >= 50 ? "var(--warn)" : "var(--accent)";
    el.qualityChecks.innerHTML = checks
      .map((c) => `<li class="${c.ok ? "ok" : ""}">${c.ok ? "✓" : "○"} ${c.label}</li>`)
      .join("");
  }

  function renderVariables() {
    const combined = [el.role.value, el.context.value, el.task.value, el.constraints.value, el.format.value, el.example.value].join("\n");
    const vars = extractVariables(combined);
    if (!vars.length) {
      el.varsSection.classList.add("hidden");
      el.varsGrid.innerHTML = "";
      return;
    }
    el.varsSection.classList.remove("hidden");
    const currentFocus = document.activeElement?.dataset?.varKey;
    el.varsGrid.innerHTML = "";
    for (const key of vars) {
      const label = document.createElement("label");
      label.className = "field";
      const span = document.createElement("span");
      span.textContent = key;
      const input = document.createElement("input");
      input.className = "var-input";
      input.dataset.varKey = key;
      input.placeholder = `Enter ${key}…`;
      input.value = varValues[key] || "";
      input.addEventListener("input", () => {
        varValues[key] = input.value;
        updatePreviewOnly();
      });
      label.append(span, input);
      el.varsGrid.appendChild(label);
    }
    if (currentFocus) {
      const restored = el.varsGrid.querySelector(`[data-var-key="${CSS.escape(currentFocus)}"]`);
      if (restored) {
        restored.focus();
        restored.setSelectionRange(restored.value.length, restored.value.length);
      }
    }
  }

  function updatePreviewOnly() {
    const text = renderPrompt(true);
    el.preview.textContent = text || "Start filling fields on the left or pick a template…";
    const words = text ? text.trim().split(/\s+/).length : 0;
    const estTokens = Math.ceil(text.length / 4);
    el.stats.textContent = `${words} words · ${text.length} chars · ~${estTokens} tokens`;
    updateQuality();
  }

  function refreshAll() {
    renderVariables();
    updatePreviewOnly();
  }

  function loadTemplate(tpl) {
    activeId = tpl.id;
    varValues = {};
    el.title.value = tpl.title || "";
    el.category.value = tpl.category || "Custom";
    el.role.value = tpl.role || "";
    el.tone.value = tpl.tone || "";
    el.context.value = tpl.context || "";
    el.task.value = tpl.task || "";
    el.constraints.value = tpl.constraints || "";
    el.format.value = tpl.format || "";
    el.example.value = tpl.example || "";
    renderTemplateList();
    refreshAll();
  }

  function renderCategories() {
    const cats = ["All", ...new Set(allTemplates().map((t) => t.category))];
    el.categories.innerHTML = "";
    for (const cat of cats) {
      const btn = document.createElement("button");
      btn.className = `chip ${cat === activeCategory ? "active" : ""}`;
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        activeCategory = cat;
        renderCategories();
        renderTemplateList();
      });
      el.categories.appendChild(btn);
    }
  }

  function renderTemplateList() {
    const q = el.search.value.trim().toLowerCase();
    const items = allTemplates().filter((t) => {
      const catOk = activeCategory === "All" || t.category === activeCategory;
      const qOk = !q || `${t.title} ${t.category} ${t.task} ${t.role}`.toLowerCase().includes(q);
      return catOk && qOk;
    });
    el.list.innerHTML = "";
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "subtitle";
      empty.textContent = "No matching templates found.";
      el.list.appendChild(empty);
      return;
    }
    for (const tpl of items) {
      const btn = document.createElement("button");
      btn.className = `template-card ${tpl.id === activeId ? "active" : ""}`;
      const isCustom = String(tpl.id).startsWith("custom-");
      btn.innerHTML = `<div class="t-title"></div><div class="t-meta"><span></span><span>${isCustom ? "Saved" : "Built-in"}</span></div>`;
      btn.querySelector(".t-title").textContent = tpl.title;
      btn.querySelector(".t-meta span").textContent = tpl.category;
      btn.addEventListener("click", () => loadTemplate(tpl));
      el.list.appendChild(btn);
    }
  }

  async function copyText(text, label) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} copied!`);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(`${label} copied!`);
    }
  }

  el.search.addEventListener("input", renderTemplateList);
  [el.role, el.tone, el.context, el.task, el.constraints, el.format, el.example].forEach((node) => {
    node.addEventListener("input", refreshAll);
  });

  el.copyMd.addEventListener("click", () => copyText(renderPrompt(true), "Markdown prompt"));
  el.copyText.addEventListener("click", () => copyText(renderPrompt(false), "Plain-text prompt"));
  el.download.addEventListener("click", () => {
    const slug = (el.title.value.trim() || "prompt").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const blob = new Blob([renderPrompt(true)], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${slug}.md`);
  });

  el.newBtn.addEventListener("click", () => {
    loadTemplate({ id: null, title: "", category: "Custom", role: "", tone: "", context: "", task: "", constraints: "", format: "", example: "" });
  });

  el.saveBtn.addEventListener("click", () => {
    const title = el.title.value.trim();
    if (!title) {
      showToast("Add a title before saving.");
      el.title.focus();
      return;
    }
    const tpl = {
      id: `custom-${Date.now()}`,
      title,
      category: el.category.value,
      role: el.role.value.trim(),
      tone: el.tone.value,
      context: el.context.value.trim(),
      task: el.task.value.trim(),
      constraints: el.constraints.value.trim(),
      format: el.format.value.trim(),
      example: el.example.value.trim()
    };
    customTemplates = [tpl, ...customTemplates];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customTemplates));
    activeId = tpl.id;
    renderCategories();
    renderTemplateList();
    showToast("Saved to local library!");
  });

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    el.themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
    localStorage.setItem(THEME_KEY, theme);
  }

  el.themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(current === "dark" ? "light" : "dark");
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      el.search.focus();
    }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "c") {
      e.preventDefault();
      copyText(renderPrompt(true), "Markdown prompt");
    }
  });

  applyTheme(localStorage.getItem(THEME_KEY) || "dark");
  renderCategories();
  loadTemplate(window.PROMPT_TEMPLATES[0]);
})();
