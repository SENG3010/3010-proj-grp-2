const API_BASE = "http://localhost:5000/api";

function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

function updateFooter(containerId, shown, total) {
  const tableWrapper = document.getElementById(containerId)?.closest(".table-wrapper");
  const footer = tableWrapper?.nextElementSibling;
  const el = footer?.querySelector(".table-info") || document.querySelector(".table-info");
  if (el) {
    const start = total === 0 ? 0 : 1;
    el.textContent = `Showing ${start} to ${shown} of ${total} entries`;
  }
}

async function loadFaculty(params = {}) {
  const tbody = document.getElementById("faculty-table-body");
  if (!tbody) return;

  const url = new URL(`${API_BASE}/faculty/html`);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") {
      url.searchParams.set(k, v);
    }
  });

  try {
    const res = await fetch(url);
    const html = await res.text();
    tbody.innerHTML = html;

    const countRes = await fetch(new URL(`${API_BASE}/faculty?${url.searchParams.toString()}`));
    const countData = await countRes.json();
    updateFooter("faculty-table-body", countData.total, countData.total);
  } catch (err) {
    tbody.innerHTML = `
      <tr><td colspan="7" style="color:red">
        Error loading faculty data. Is the Flask server running?
      </td></tr>`;
    console.error("Faculty fetch error:", err);
  }
}

function initFacultyPage() {
  const tbody = document.getElementById("faculty-table-body");
  if (!tbody) return;

  loadFaculty();

  const globalFilter = document.getElementById("global-filter");
  if (globalFilter) {
    globalFilter.addEventListener(
      "input",
      debounce(() => loadFaculty({ search: globalFilter.value }), 300)
    );
  }

  const colFilters = {
    0: "name",
    1: "rank",
    2: "email",
    3: "phone",
    4: "office",
    5: "research_interests",
    6: "remarks",
  };

  document.querySelectorAll(".filter-row input").forEach((input, idx) => {
    input.addEventListener(
      "input",
      debounce(() => {
        const field = colFilters[idx];
        if (field) {
          loadFaculty({ search: input.value, field });
        }
      }, 300)
    );
  });

  document.querySelectorAll(".dashboard-table thead tr:first-child th").forEach((th, idx) => {
    const fieldMap = {
      0: "name",
      1: "rank",
      2: "email",
      3: "phone",
      4: "office",
      5: "research_interests",
      6: "remarks",
    };

    const field = fieldMap[idx];
    if (!field) return;

    let ascending = true;
    th.style.cursor = "pointer";
    th.addEventListener("click", () => {
      loadFaculty({ sort: field, order: ascending ? "asc" : "desc" });
      ascending = !ascending;
    });
  });
}

async function loadCourses(params = {}) {
  const tbody = document.getElementById("courses-table-body");
  if (!tbody) return;

  const url = new URL(`${API_BASE}/courses/html`);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") {
      url.searchParams.set(k, v);
    }
  });

  try {
    const res = await fetch(url);
    const html = await res.text();
    tbody.innerHTML = html;

    const countRes = await fetch(new URL(`${API_BASE}/courses?${url.searchParams.toString()}`));
    const countData = await countRes.json();
    updateFooter("courses-table-body", countData.total, countData.total);
  } catch (err) {
    tbody.innerHTML = `
      <tr><td colspan="7" style="color:red">
        Error loading course data. Is the Flask server running?
      </td></tr>`;
    console.error("Courses fetch error:", err);
  }
}

function initCoursesPage() {
  const tbody = document.getElementById("courses-table-body");
  if (!tbody) return;

  loadCourses();

  const globalFilter = document.getElementById("courses-filter");
  if (globalFilter) {
    globalFilter.addEventListener(
      "input",
      debounce(() => loadCourses({ search: globalFilter.value }), 300)
    );
  }

  const colFilterIds = [
    "filter-number",
    "filter-title",
    "filter-gu",
    "filter-ch",
    "filter-frequency",
    "filter-active",
    "filter-description",
  ];

  colFilterIds.forEach((id) => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener(
        "input",
        debounce(() => loadCourses({ search: input.value }), 300)
      );
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initFacultyPage();
  initCoursesPage();
});