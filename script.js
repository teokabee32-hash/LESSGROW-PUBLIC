const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

menuButton?.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  navLinks.classList.toggle("open", !isOpen);
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuButton?.setAttribute("aria-expanded", "false");
    navLinks.classList.remove("open");
  });
});

const STORAGE_KEY = "lessgrow-projects";
const seedProjects = [
  {
    id: "seed-1",
    name: "Pōhutukawa Stream",
    region: "Tairāwhiti",
    status: "Active",
    plants: 2480,
    area: "18 hectares",
    description: "Restoring riparian margins and reconnecting the stream with native habitat.",
  },
  {
    id: "seed-2",
    name: "Kōwhai Ridge",
    region: "Northland",
    status: "Planning",
    plants: 640,
    area: "7 hectares",
    description: "Creating a native corridor between remnant bush and community land.",
  },
  {
    id: "seed-3",
    name: "Te Wai Ora",
    region: "Waikato",
    status: "Monitoring",
    plants: 3600,
    area: "24 hectares",
    description: "Measuring freshwater recovery and supporting wetland biodiversity.",
  },
];

const projectGrid = document.querySelector("#project-grid");
const projectSearch = document.querySelector("#project-search");
const projectFilter = document.querySelector("#project-filter");
const projectDialog = document.querySelector("#project-dialog");
const projectForm = document.querySelector("#project-form");

function loadProjects() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : seedProjects;
  } catch {
    return seedProjects;
  }
}

let projects = loadProjects();

function saveProjects() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderProjects() {
  const search = projectSearch?.value.trim().toLowerCase() || "";
  const status = projectFilter?.value || "all";
  const filtered = projects.filter((project) => {
    const matchesSearch =
      project.name.toLowerCase().includes(search) ||
      project.region.toLowerCase().includes(search);
    return matchesSearch && (status === "all" || project.status === status);
  });

  document.querySelector("#total-projects").textContent = projects.length;
  document.querySelector("#active-projects").textContent =
    projects.filter((project) => project.status === "Active").length;
  document.querySelector("#total-plants").textContent =
    projects.reduce((total, project) => total + Number(project.plants || 0), 0).toLocaleString();
  document.querySelector("#project-regions").textContent =
    new Set(projects.map((project) => project.region)).size;

  if (!filtered.length) {
    projectGrid.innerHTML = '<div class="project-empty">No projects match this view.</div>';
    return;
  }

  projectGrid.innerHTML = filtered
    .map(
      (project) => `
        <article class="project-card">
          <div class="project-card-top">
            <span class="project-status" data-status="${escapeHtml(project.status)}">${escapeHtml(project.status)}</span>
            <button class="project-delete" type="button" data-project-id="${escapeHtml(project.id)}" aria-label="Delete ${escapeHtml(project.name)}">×</button>
          </div>
          <h3>${escapeHtml(project.name)}</h3>
          <span class="project-card-region">${escapeHtml(project.region)}</span>
          <p class="project-card-description">${escapeHtml(project.description || "Restoration project ready for field planning.")}</p>
          <div class="project-card-meta">
            <div><strong>${Number(project.plants || 0).toLocaleString()}</strong>plants</div>
            <div><strong>${escapeHtml(project.area || "Not set")}</strong>area</div>
          </div>
        </article>
      `,
    )
    .join("");
}

document.querySelector(".dashboard-add")?.addEventListener("click", () => {
  projectDialog?.showModal();
});

document.querySelector(".dialog-close")?.addEventListener("click", () => {
  projectDialog?.close();
});

projectDialog?.addEventListener("click", (event) => {
  if (event.target === projectDialog) projectDialog.close();
});

projectForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(projectForm);
  projects.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name: data.get("name").trim(),
    region: data.get("region").trim(),
    status: data.get("status"),
    plants: Number(data.get("plants") || 0),
    area: data.get("area").trim() || "Not set",
    description: data.get("description").trim(),
  });
  saveProjects();
  projectForm.reset();
  projectDialog.close();
  renderProjects();
});

projectGrid?.addEventListener("click", (event) => {
  const button = event.target.closest(".project-delete");
  if (!button) return;
  const project = projects.find((item) => item.id === button.dataset.projectId);
  if (!project || !window.confirm(`Delete ${project.name}?`)) return;
  projects = projects.filter((item) => item.id !== project.id);
  saveProjects();
  renderProjects();
});

projectSearch?.addEventListener("input", renderProjects);
projectFilter?.addEventListener("change", renderProjects);
renderProjects();
