const DOCUMENTS = [
  {
    id: 1,
    title: "Arquitectura Backend FastAPI y PostgreSQL",
    filename: "arquitectura_fastapi_v2.pdf",
    category: "Técnico",
    size: "1.8 MB",
    status: "Aprobado",
    quality: 96,
    date: "2026-11-28",
    author: "Santiago Ortiz",
    summary: "Define la arquitectura modular en capas para FastAPI (routers, schemas Pydantic, modelos SQLAlchemy y servicios de IA) con persistencia en PostgreSQL e índices GIN para búsqueda de texto completo.",
    tags: ["FastAPI", "PostgreSQL", "JWT", "Arquitectura", "Full-Text Search"],
    findings: [
      { type: "ok", text: "Texto extraído al 100% sin caracteres corruptos (14 páginas)." },
      { type: "ok", text: "Metadatos completos y categoría confirmada." }
    ],
    extractedText: "El backend del Gestor Documental Inteligente se implementa en Python con FastAPI y PostgreSQL. Incluye autenticación JWT, validación de archivos PDF/DOCX/TXT y servicio de resumen ejecutivo."
  },
  {
    id: 2,
    title: "Contrato de Confidencialidad Proveedores TI",
    filename: "nda_proveedores_2026.docx",
    category: "Contratos",
    size: "640 KB",
    status: "Revisión",
    quality: 84,
    date: "2026-11-27",
    author: "Laura Mendoza",
    summary: "Acuerdo de confidencialidad estándar para contratistas de desarrollo de software. Establece obligaciones de reserva de información por 36 meses y protocolos de devolución de credenciales.",
    tags: ["NDA", "Confidencialidad", "Legal", "Proveedores"],
    findings: [
      { type: "warn", text: "Falta fecha explícita de firma en la cláusula 9." },
      { type: "ok", text: "Estructura de cláusulas y encabezados detectada correctamente." }
    ],
    extractedText: "Cláusula de confidencialidad: las partes se comprometen a proteger la información técnica, credenciales y código fuente durante la vigencia del proyecto."
  },
  {
    id: 3,
    title: "Presupuesto Anual Infraestructura Cloud 2026",
    filename: "presupuesto_infra_2026.pdf",
    category: "Finanzas",
    size: "2.4 MB",
    status: "Aprobado",
    quality: 92,
    date: "2026-11-25",
    author: "Carlos Ramírez",
    summary: "Desglose financiero de costos de servidores Linux, base de datos PostgreSQL gestionada, almacenamiento de archivos y consumo estimado de API de modelos de lenguaje para resúmenes.",
    tags: ["Presupuesto", "Cloud", "PostgreSQL", "Costos"],
    findings: [
      { type: "ok", text: "Tablas numéricas extraídas con alta legibilidad." },
      { type: "ok", text: "Clasificación automática coincidente con categoría Finanzas." }
    ],
    extractedText: "El presupuesto contempla servidores para FastAPI, instancia PostgreSQL con respaldos diarios y cuota mensual de procesamiento IA para extracción y resúmenes."
  },
  {
    id: 4,
    title: "Guía de Pruebas Funcionales con Pytest",
    filename: "guia_pytest_adso.txt",
    category: "Académico",
    size: "128 KB",
    status: "Aprobado",
    quality: 95,
    date: "2026-11-24",
    author: "Santiago Ortiz",
    summary: "Manual práctico para configurar pruebas unitarias e integración en FastAPI usando TestClient, fixtures de base de datos de prueba y validación de códigos HTTP 200, 400 y 401.",
    tags: ["Pytest", "QA", "FastAPI", "Pruebas"],
    findings: [
      { type: "ok", text: "Archivo TXT limpio, extracción instantánea." }
    ],
    extractedText: "Las pruebas automatizadas con pytest garantizan la calidad de los endpoints CRUD, autenticación JWT y búsquedas antes de promover cambios de develop a QA."
  },
  {
    id: 5,
    title: "Acta de Revisión Sprint 1 — Ficha 3407799",
    filename: "acta_sprint1_3407799.docx",
    category: "Académico",
    size: "410 KB",
    status: "Borrador",
    quality: 81,
    date: "2026-11-29",
    author: "Santiago Ortiz",
    summary: "Registro de acuerdos del Sprint 1: validación del SRS, 28 historias de usuario, modelo entidad-relación en PostgreSQL y aprobación de prototipos visuales.",
    tags: ["Scrum", "Sprint 1", "SRS", "Backlog"],
    findings: [
      { type: "warn", text: "Documento en estado Borrador pendiente de aprobación final." }
    ],
    extractedText: "Durante el Sprint 1 se completó el SRS, el modelo entidad-relación para PostgreSQL y los mockups de interfaz responsive para el Gestor Documental Inteligente."
  },
  {
    id: 6,
    title: "Política de Retención y Respaldo Documental",
    filename: "politica_retencion_v1.pdf",
    category: "Contratos",
    size: "980 KB",
    status: "Archivado",
    quality: 90,
    date: "2026-11-20",
    author: "Laura Mendoza",
    summary: "Lineamientos para archivo histórico, eliminación lógica de documentos obsoletos y auditoría de descargas por usuario autenticado.",
    tags: ["Retención", "Auditoría", "Seguridad", "Backup"],
    findings: [
      { type: "ok", text: "Cumple con estándares de metadatos y trazabilidad." }
    ],
    extractedText: "Los documentos archivados permanecen disponibles para consulta de auditoría y búsqueda histórica sin ser eliminados físicamente de PostgreSQL."
  }
];

const CATEGORIES = [
  { name: "Técnico", desc: "Documentación de arquitectura, APIs, manuales y guías de despliegue.", count: 1, active: true },
  { name: "Contratos", desc: "Acuerdos de confidencialidad, políticas y anexos legales.", count: 2, active: true },
  { name: "Finanzas", desc: "Presupuestos, reportes de costos e informes contables.", count: 1, active: true },
  { name: "Académico", desc: "Actas de sprint, SRS, guías ADSO y entregables formativos.", count: 2, active: true },
  { name: "Histórico 2025", desc: "Documentos de vigencia anterior (categoría desactivada).", count: 0, active: false }
];

const USERS = [
  { name: "Santiago Ortiz Claros", email: "santiago.ortiz@sena.edu.co", role: "Administrador", docs: 3, active: true },
  { name: "Laura Mendoza", email: "laura.mendoza@empresa.co", role: "Usuario", docs: 2, active: true },
  { name: "Carlos Ramírez", email: "carlos.ramirez@empresa.co", role: "Usuario", docs: 1, active: true },
  { name: "Invitado Auditoría", email: "auditoria@empresa.co", role: "Usuario", docs: 0, active: false }
];

let selectedDocId = 1;
let trendChartInstance = null;
let categoryChartInstance = null;

function badgeHtml(status) {
  const map = {
    Aprobado: "badge-approved",
    Revisión: "badge-review",
    Borrador: "badge-draft",
    Archivado: "badge-archived"
  };
  return `<span class="badge ${map[status] || "badge-draft"}">${status}</span>`;
}

function switchView(viewName) {
  document.querySelectorAll("main > section").forEach(sec => sec.classList.add("hidden"));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.remove("hidden");

  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });

  if (viewName === "dashboard") renderDashboard();
  if (viewName === "documentos") renderDocumentsView();
  if (viewName === "busquedas") executeSmartSearch();
  if (viewName === "categorias") renderCategories();
  if (viewName === "usuarios") renderUsers();

  toggleSidebar(false);
  lucide.createIcons();
}

function toggleSidebar(open) {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("mobileOverlay");
  if (open) {
    sidebar.classList.remove("-translate-x-full");
    overlay.classList.remove("hidden");
  } else {
    sidebar.classList.add("-translate-x-full");
    overlay.classList.add("hidden");
  }
}

function renderDashboard() {
  const cat = document.getElementById("dashCategoryFilter").value;
  const filtered = cat === "all" ? DOCUMENTS : DOCUMENTS.filter(d => d.category === cat);

  document.getElementById("kpiTotalDocs").textContent = filtered.length;
  document.getElementById("navDocCount").textContent = DOCUMENTS.length;
  const avgQ = filtered.length ? Math.round(filtered.reduce((a, b) => a + b.quality, 0) / filtered.length) : 0;
  document.getElementById("kpiQuality").textContent = `${avgQ}%`;
  document.getElementById("kpiQualityBar").style.width = `${avgQ}%`;

  const tbody = document.getElementById("dashboardDocTable");
  tbody.innerHTML = filtered.map(doc => `
    <tr onclick="selectDocument(${doc.id})" class="cursor-pointer transition-colors ${doc.id === selectedDocId ? "bg-blue-50/70" : "hover:bg-slate-50"}">
      <td class="py-3 px-4">
        <p class="font-medium text-slate-900 leading-snug">${doc.title}</p>
        <p class="text-xs text-slate-400 font-mono-data">${doc.filename} · ${doc.date}</p>
      </td>
      <td class="py-3 px-3 text-xs text-slate-600">${doc.category}</td>
      <td class="py-3 px-3 font-mono-data text-xs font-semibold text-[#1E40AF]">${doc.quality}%</td>
      <td class="py-3 px-3">${badgeHtml(doc.status)}</td>
    </tr>
  `).join("");

  const activeDoc = filtered.find(d => d.id === selectedDocId) || filtered[0];
  if (activeDoc) {
    selectedDocId = activeDoc.id;
    renderAIPanel(activeDoc);
  }
  initCharts();
  lucide.createIcons();
}

function selectDocument(id) {
  selectedDocId = id;
  renderDashboard();
}

function renderAIPanel(doc) {
  document.getElementById("aiDocTitle").textContent = doc.title;
  document.getElementById("aiDocMeta").textContent = `${doc.filename} · ${doc.size} · ${doc.author}`;
  document.getElementById("aiDocScore").textContent = `${doc.quality}%`;
  document.getElementById("aiDocSummary").textContent = doc.summary;

  document.getElementById("aiDocTags").innerHTML = doc.tags
    .map(t => `<span class="px-2.5 py-0.5 rounded-full text-xs bg-blue-50 text-[#1E40AF] border border-blue-100 font-medium">#${t}</span>`)
    .join("");

  document.getElementById("aiDocFindings").innerHTML = doc.findings
    .map(f => {
      const color = f.type === "ok" ? "text-emerald-700" : "text-amber-700";
      const icon = f.type === "ok" ? "check-circle" : "alert-triangle";
      return `<li class="flex items-start gap-2 ${color}"><i data-lucide="${icon}" class="w-3.5 h-3.5 mt-0.5 shrink-0"></i><span>${f.text}</span></li>`;
    }).join("");
}

function renderDocumentsView() {
  const text = (document.getElementById("docFilterText").value || "").toLowerCase();
  const cat = document.getElementById("docFilterCat").value;
  const status = document.getElementById("docFilterStatus").value;

  const list = DOCUMENTS.filter(d => {
    const matchText = d.title.toLowerCase().includes(text) || d.filename.toLowerCase().includes(text);
    const matchCat = cat === "all" || d.category === cat;
    const matchStatus = status === "all" || d.status === status;
    return matchText && matchCat && matchStatus;
  });

  document.getElementById("fullDocTable").innerHTML = list.map(d => `
    <tr class="hover:bg-slate-50">
      <td class="py-3 px-4">
        <p class="font-medium text-slate-900">${d.title}</p>
        <p class="text-xs text-slate-400 font-mono-data">${d.filename}</p>
      </td>
      <td class="py-3 px-3 text-xs text-slate-600">${d.category}</td>
      <td class="py-3 px-3 text-xs font-mono-data text-slate-500">${d.size}</td>
      <td class="py-3 px-3">${badgeHtml(d.status)}</td>
      <td class="py-3 px-3 font-mono-data text-xs font-semibold text-[#1E40AF]">${d.quality}%</td>
      <td class="py-3 px-4 text-right">
        <button type="button" onclick="selectedDocId=${d.id}; switchView('dashboard')" class="text-xs font-medium text-[#1E40AF] hover:underline cursor-pointer">Analizar IA</button>
      </td>
    </tr>
  `).join("") || `<tr><td colspan="6" class="py-8 text-center text-sm text-slate-400">No se encontraron documentos con los filtros seleccionados.</td></tr>`;
}

function executeSmartSearch() {
  const q = (document.getElementById("smartSearchInput").value || "").trim();
  const qLower = q.toLowerCase();
  const container = document.getElementById("searchResultsContainer");

  const results = DOCUMENTS.filter(d =>
    !qLower ||
    d.title.toLowerCase().includes(qLower) ||
    d.extractedText.toLowerCase().includes(qLower) ||
    d.summary.toLowerCase().includes(qLower) ||
    d.tags.some(t => t.toLowerCase().includes(qLower))
  );

  const highlight = (str) => {
    if (!q) return str;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return str.replace(new RegExp(`(${escaped})`, "gi"), '<mark class="search-hit">$1</mark>');
  };

  container.innerHTML = results.map(d => `
    <article class="surface-card p-4 space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="text-sm font-bold text-[#1E3A8A]">${highlight(d.title)}</h3>
          <p class="text-xs text-slate-400 font-mono-data">${d.filename} · Categoría: ${d.category} · ${d.date}</p>
        </div>
        <div class="flex items-center gap-2">
          ${badgeHtml(d.status)}
          <button type="button" onclick="selectedDocId=${d.id}; switchView('dashboard')" class="text-xs font-medium text-[#1E40AF] hover:underline cursor-pointer">Abrir ficha</button>
        </div>
      </div>
      <p class="text-xs text-slate-700 leading-relaxed">${highlight(d.extractedText)}</p>
    </article>
  `).join("") || `<div class="surface-card p-8 text-center text-sm text-slate-500">Sin coincidencias para "${q}".</div>`;
}

function runHistoryQuery(term) {
  document.getElementById("smartSearchInput").value = term;
  executeSmartSearch();
}

function renderCategories() {
  document.getElementById("categoriesGrid").innerHTML = CATEGORIES.map(c => `
    <div class="surface-card p-4 flex flex-col justify-between gap-3">
      <div>
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-slate-900">${c.name}</h3>
          <span class="badge ${c.active ? "badge-approved" : "badge-draft"}">${c.active ? "Activa" : "Inactiva"}</span>
        </div>
        <p class="text-xs text-slate-500 mt-1.5 leading-relaxed">${c.desc}</p>
      </div>
      <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        <span class="font-mono-data text-slate-600">${c.count} documentos</span>
        <button type="button" onclick="showToast('Edición de categoría ${c.name} disponible en Sprint 2')" class="text-[#1E40AF] font-medium hover:underline cursor-pointer">Editar</button>
      </div>
    </div>
  `).join("");
}

function renderUsers() {
  document.getElementById("usersTable").innerHTML = USERS.map(u => `
    <tr class="hover:bg-slate-50">
      <td class="py-3 px-4 font-medium text-slate-900">${u.name}</td>
      <td class="py-3 px-3 text-xs font-mono-data text-slate-500">${u.email}</td>
      <td class="py-3 px-3"><span class="badge ${u.role === "Administrador" ? "badge-archived" : "badge-draft"}">${u.role}</span></td>
      <td class="py-3 px-3 font-mono-data text-xs text-slate-600">${u.docs}</td>
      <td class="py-3 px-3"><span class="badge ${u.active ? "badge-approved" : "badge-review"}">${u.active ? "Activo" : "Inactivo"}</span></td>
    </tr>
  `).join("");
}

function initCharts() {
  const trendCtx = document.getElementById("trendChart");
  if (trendCtx && !trendChartInstance) {
    trendChartInstance = new Chart(trendCtx, {
      type: "line",
      data: {
        labels: ["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6"],
        datasets: [
          {
            label: "Documentos Cargados",
            data: [12, 19, 15, 25, 28, 34],
            borderColor: "#1E40AF",
            backgroundColor: "rgba(30, 64, 175, 0.10)",
            fill: true,
            tension: 0.35,
            borderWidth: 2
          },
          {
            label: "Resumidos por IA",
            data: [10, 18, 15, 24, 27, 34],
            borderColor: "#D97706",
            borderDash: [5, 4],
            backgroundColor: "transparent",
            tension: 0.35,
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: "bottom", labels: { boxWidth: 12, font: { family: "Fira Sans", size: 11 } } } },
        scales: { y: { beginAtZero: true, grid: { color: "#F1F5F9" } }, x: { grid: { display: false } } }
      }
    });
  }

  const catCtx = document.getElementById("categoryChart");
  if (catCtx && !categoryChartInstance) {
    categoryChartInstance = new Chart(catCtx, {
      type: "doughnut",
      data: {
        labels: ["Contratos (33%)", "Académico (33%)", "Técnico (17%)", "Finanzas (17%)"],
        datasets: [{
          data: [2, 2, 1, 1],
          backgroundColor: ["#1E40AF", "#3B82F6", "#D97706", "#059669"],
          borderWidth: 2,
          borderColor: "#FFFFFF"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "66%",
        plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { family: "Fira Sans", size: 11 } } } }
      }
    });
  }
}

function quickAction(type) {
  const doc = DOCUMENTS.find(d => d.id === selectedDocId);
  if (!doc) return;
  if (type === "reprocess") {
    doc.quality = Math.min(99, doc.quality + 2);
    showToast(`Documento "${doc.title}" reprocesado con IA. Nueva calidad: ${doc.quality}%.`);
    renderDashboard();
  } else if (type === "approve") {
    doc.status = "Aprobado";
    showToast(`Documento "${doc.title}" marcado como Aprobado.`);
    renderDashboard();
  } else if (type === "download") {
    showToast(`Descarga simulada de ${doc.filename} (GET /api/v1/documentos/${doc.id}/descargar).`);
  }
}

function openModal(id) {
  const el = document.getElementById(id);
  el.classList.remove("hidden");
  el.classList.add("flex");
  lucide.createIcons();
}

function closeModal(id) {
  const el = document.getElementById(id);
  el.classList.add("hidden");
  el.classList.remove("flex");
}

function simulateUpload() {
  const title = document.getElementById("newDocTitle").value.trim() || "Nuevo Documento Analizado";
  const category = document.getElementById("newDocCat").value;
  const nextId = DOCUMENTS.length + 1;
  DOCUMENTS.unshift({
    id: nextId,
    title,
    filename: title.toLowerCase().replace(/\s+/g, "_") + ".pdf",
    category,
    size: "850 KB",
    status: "Revisión",
    quality: 93,
    date: "2026-11-30",
    author: "Santiago Ortiz",
    summary: "Resumen ejecutivo generado automáticamente al cargar el documento en el prototipo interactivo.",
    tags: [category, "IA", "Nuevo"],
    findings: [{ type: "ok", text: "Texto extraído correctamente en modo demostración." }],
    extractedText: `Contenido extraído automáticamente de ${title} para búsqueda inteligente.`
  });
  selectedDocId = nextId;
  closeModal("uploadModal");
  document.getElementById("newDocTitle").value = "";
  showToast(`"${title}" cargado y resumido por IA.`);
  switchView("dashboard");
}

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.classList.add("hidden"), 3200);
}

// Event bindings
document.querySelectorAll(".nav-item").forEach(btn => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

document.getElementById("globalSearchInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    document.getElementById("smartSearchInput").value = e.target.value;
    switchView("busquedas");
  }
});

// Init
renderDashboard();
lucide.createIcons();
