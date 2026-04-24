
const API_BASE     = "/cgi-bin/test.py";
const FTE_API_BASE = "/cgi-bin/fte.py";

let allFaculty = [];
let filteredFaculty = [];
let facultyCurrentPage = 1;
let facultyEntriesPerPage = 3;
let facultySort = { key: null, direction: "asc" };

function updateFacultyTableInfo(start, end, total) {
    const info = document.querySelector(".table-info");
    if (!info) return;
    if (total === 0) {
        info.textContent = "Showing 0 to 0 of 0 entries";
    } else {
        info.textContent = `Showing ${start} to ${end} of ${total} entries`;
    }
}

function formatFacultyName(faculty) {
    return faculty.full_name || [
        faculty.honorific,
        faculty.first,
        faculty.mi,
        faculty.last
    ].filter(v => v && String(v).trim()).join(" ");
}

function renderFacultyTable() {
    const tbody = document.getElementById("faculty-table-body");
    if (!tbody) return;

    tbody.innerHTML = "";

    const total      = filteredFaculty.length;
    const startIndex = (facultyCurrentPage - 1) * facultyEntriesPerPage;
    const endIndex   = startIndex + facultyEntriesPerPage;
    const pageItems  = filteredFaculty.slice(startIndex, endIndex);

    if (pageItems.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7">No faculty found.</td></tr>`;
        updateFacultyTableInfo(0, 0, 0);
        updateFacultyPagination();
        return;
    }

    pageItems.forEach(faculty => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${formatFacultyName(faculty)}</td>
            <td>${faculty.rank ?? ""}</td>
            <td>${faculty.email ?? ""}</td>
            <td>${faculty.phone ?? ""}</td>
            <td>${faculty.office ?? ""}</td>
            <td>${faculty.research_interests ?? ""}</td>
            <td>${faculty.remarks ?? ""}</td>
        `;
        tbody.appendChild(tr);
    });

    const start = total === 0 ? 0 : startIndex + 1;
    const end   = Math.min(endIndex, total);
    updateFacultyTableInfo(start, end, total);
    updateFacultyPagination();
}

function updateFacultyPagination() {
    const pagination = document.querySelector(".pagination");
    if (!pagination || !document.getElementById("faculty-table-body")) return;

    const totalPages = Math.max(1, Math.ceil(filteredFaculty.length / facultyEntriesPerPage));
    if (facultyCurrentPage > totalPages) facultyCurrentPage = totalPages;

    pagination.innerHTML = "";

    const prevBtn = document.createElement("button");
    prevBtn.className = "page-btn";
    prevBtn.textContent = "Previous";
    prevBtn.disabled = facultyCurrentPage === 1;
    prevBtn.addEventListener("click", () => {
        if (facultyCurrentPage > 1) { facultyCurrentPage--; renderFacultyTable(); }
    });
    pagination.appendChild(prevBtn);

    for (let i = 1; i <= totalPages; i++) {
        const pageBtn = document.createElement("button");
        pageBtn.className = "page-btn" + (i === facultyCurrentPage ? " active" : "");
        pageBtn.textContent = i;
        pageBtn.addEventListener("click", () => { facultyCurrentPage = i; renderFacultyTable(); });
        pagination.appendChild(pageBtn);
    }

    const nextBtn = document.createElement("button");
    nextBtn.className = "page-btn";
    nextBtn.textContent = "Next";
    nextBtn.disabled = facultyCurrentPage === totalPages;
    nextBtn.addEventListener("click", () => {
        if (facultyCurrentPage < totalPages) { facultyCurrentPage++; renderFacultyTable(); }
    });
    pagination.appendChild(nextBtn);
}

async function loadFaculty() {
    try {
        const response = await fetch(`${API_BASE}?action=get_faculty`);
        const data     = await response.json();

        if (data.error) {
            console.error(data.error);
            allFaculty = [];
            filteredFaculty = [];
            renderFacultyTable();
            return;
        }

        allFaculty      = data;
        filteredFaculty = [...allFaculty];
        facultyCurrentPage = 1;
        renderFacultyTable();
    } catch (error) {
        console.error("Error loading faculty:", error);
        allFaculty = [];
        filteredFaculty = [];
        renderFacultyTable();
    }
}

function getFacultyColumnFilters() {
    const inputs = document.querySelectorAll(".filter-row th input");
    return {
        name:               inputs[0]?.value.toLowerCase().trim() || "",
        rank:               inputs[1]?.value.toLowerCase().trim() || "",
        email:              inputs[2]?.value.toLowerCase().trim() || "",
        phone:              inputs[3]?.value.toLowerCase().trim() || "",
        office:             inputs[4]?.value.toLowerCase().trim() || "",
        research_interests: inputs[5]?.value.toLowerCase().trim() || "",
        remarks:            inputs[6]?.value.toLowerCase().trim() || ""
    };
}

function applyFacultyFilters() {
    const globalFilter = document.getElementById("global-filter")?.value.toLowerCase().trim() || "";
    const filters      = getFacultyColumnFilters();

    filteredFaculty = allFaculty.filter(faculty => {
        const nameText     = formatFacultyName(faculty).toLowerCase();
        const rankText     = String(faculty.rank ?? "").toLowerCase();
        const emailText    = String(faculty.email ?? "").toLowerCase();
        const phoneText    = String(faculty.phone ?? "").toLowerCase();
        const officeText   = String(faculty.office ?? "").toLowerCase();
        const researchText = String(faculty.research_interests ?? "").toLowerCase();
        const remarksText  = String(faculty.remarks ?? "").toLowerCase();

        const matchesGlobal =
            !globalFilter ||
            nameText.includes(globalFilter) ||
            rankText.includes(globalFilter) ||
            emailText.includes(globalFilter) ||
            phoneText.includes(globalFilter) ||
            officeText.includes(globalFilter) ||
            researchText.includes(globalFilter) ||
            remarksText.includes(globalFilter);

        const matchesColumns =
            nameText.includes(filters.name) &&
            rankText.includes(filters.rank) &&
            emailText.includes(filters.email) &&
            phoneText.includes(filters.phone) &&
            officeText.includes(filters.office) &&
            researchText.includes(filters.research_interests) &&
            remarksText.includes(filters.remarks);

        return matchesGlobal && matchesColumns;
    });

    if (facultySort.key) sortFaculty(facultySort.key, facultySort.direction, false);

    facultyCurrentPage = 1;
    renderFacultyTable();
}

function sortFaculty(key, direction = "asc", rerender = true) {
    facultySort = { key, direction };

    filteredFaculty.sort((a, b) => {
        let aValue = key === "name" ? formatFacultyName(a).toLowerCase() : String(a[key] ?? "").toLowerCase();
        let bValue = key === "name" ? formatFacultyName(b).toLowerCase() : String(b[key] ?? "").toLowerCase();
        if (aValue < bValue) return direction === "asc" ? -1 : 1;
        if (aValue > bValue) return direction === "asc" ? 1 : -1;
        return 0;
    });

    if (rerender) { facultyCurrentPage = 1; renderFacultyTable(); }
}

function setupFacultySorting() {
    const headers = document.querySelectorAll(".dashboard-table thead tr:first-child th");
    if (headers.length < 7 || !document.getElementById("faculty-table-body")) return;

    const sortMap = ["name", "rank", "email", "phone", "office", "research_interests", "remarks"];

    headers.forEach((header, index) => {
        header.style.cursor = "pointer";
        header.addEventListener("click", () => {
            const key           = sortMap[index];
            const nextDirection = facultySort.key === key && facultySort.direction === "asc" ? "desc" : "asc";
            sortFaculty(key, nextDirection);
        });
    });
}

function setupFacultyFilters() {
    const globalFilter = document.getElementById("global-filter");
    if (globalFilter) globalFilter.addEventListener("input", applyFacultyFilters);

    const inputs = document.querySelectorAll(".filter-row th input");
    inputs.forEach(input => input.addEventListener("input", applyFacultyFilters));

    const entriesSelect = document.getElementById("entries-count");
    if (entriesSelect) {
        facultyEntriesPerPage = parseInt(entriesSelect.value, 10);
        entriesSelect.addEventListener("change", () => {
            facultyEntriesPerPage = parseInt(entriesSelect.value, 10);
            facultyCurrentPage    = 1;
            renderFacultyTable();
        });
    }
}

let allCourses      = [];
let filteredCourses = [];
let courseSort      = { key: null, direction: "asc" };

function updateTableInfo(shown, total) {
    const info = document.querySelector(".table-info");
    if (!info) return;
    if (total === 0) {
        info.textContent = "Showing 0 to 0 of 0 entries";
    } else {
        info.textContent = `Showing 1 to ${shown} of ${total} entries`;
    }
}

function formatCourseNumber(course) {
    return `${course.prefix || ""} ${course.number || ""}`.trim();
}

function renderCourses(courses) {
    const tbody = document.getElementById("courses-table-body");
    if (!tbody) return;

    tbody.innerHTML = "";

    if (!courses.length) {
        tbody.innerHTML = `<tr><td colspan="7">No courses found.</td></tr>`;
        updateTableInfo(0, 0);
        return;
    }

    courses.forEach(course => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${formatCourseNumber(course)}</td>
            <td>${course.title ?? ""}</td>
            <td>${course.gu ?? ""}</td>
            <td>${course.ch ?? ""}</td>
            <td>${course.frequency ?? ""}</td>
            <td>${course.active ?? ""}</td>
            <td>${course.description ?? ""}</td>
        `;
        tbody.appendChild(tr);
    });

    updateTableInfo(courses.length, courses.length);
}

async function loadCourses() {
    try {
        const response = await fetch(`${API_BASE}?action=get_courses`);
        const data     = await response.json();

        if (data.error) {
            console.error(data.error);
            renderCourses([]);
            return;
        }

        allCourses      = data;
        filteredCourses = [...allCourses];
        renderCourses(filteredCourses);
    } catch (error) {
        console.error("Error loading courses:", error);
        renderCourses([]);
    }
}

function getCourseFilterValues() {
    return {
        number:      document.getElementById("filter-number")?.value.toLowerCase().trim()      || "",
        title:       document.getElementById("filter-title")?.value.toLowerCase().trim()       || "",
        gu:          document.getElementById("filter-gu")?.value.toLowerCase().trim()          || "",
        ch:          document.getElementById("filter-ch")?.value.toLowerCase().trim()          || "",
        frequency:   document.getElementById("filter-frequency")?.value.toLowerCase().trim()   || "",
        active:      document.getElementById("filter-active")?.value.toLowerCase().trim()      || "",
        description: document.getElementById("filter-description")?.value.toLowerCase().trim() || ""
    };
}

function applyCourseFilters() {
    const globalFilter = document.getElementById("courses-filter")?.value.toLowerCase().trim() || "";
    const filters      = getCourseFilterValues();

    filteredCourses = allCourses.filter(course => {
        const numberText      = formatCourseNumber(course).toLowerCase();
        const titleText       = String(course.title ?? "").toLowerCase();
        const guText          = String(course.gu ?? "").toLowerCase();
        const chText          = String(course.ch ?? "").toLowerCase();
        const frequencyText   = String(course.frequency ?? "").toLowerCase();
        const activeText      = String(course.active ?? "").toLowerCase();
        const descriptionText = String(course.description ?? "").toLowerCase();

        const matchesGlobal =
            !globalFilter ||
            numberText.includes(globalFilter) ||
            titleText.includes(globalFilter) ||
            guText.includes(globalFilter) ||
            chText.includes(globalFilter) ||
            frequencyText.includes(globalFilter) ||
            activeText.includes(globalFilter) ||
            descriptionText.includes(globalFilter);

        const matchesColumns =
            numberText.includes(filters.number) &&
            titleText.includes(filters.title) &&
            guText.includes(filters.gu) &&
            chText.includes(filters.ch) &&
            frequencyText.includes(filters.frequency) &&
            activeText.includes(filters.active) &&
            descriptionText.includes(filters.description);

        return matchesGlobal && matchesColumns;
    });

    if (courseSort.key) sortCourses(courseSort.key, courseSort.direction, false);
    renderCourses(filteredCourses);
}

function sortCourses(key, direction = "asc", rerender = true) {
    courseSort = { key, direction };

    filteredCourses.sort((a, b) => {
        let aValue = key === "number" ? formatCourseNumber(a).toLowerCase() : String(a[key] ?? "").toLowerCase();
        let bValue = key === "number" ? formatCourseNumber(b).toLowerCase() : String(b[key] ?? "").toLowerCase();
        if (aValue < bValue) return direction === "asc" ? -1 : 1;
        if (aValue > bValue) return direction === "asc" ? 1 : -1;
        return 0;
    });

    if (rerender) renderCourses(filteredCourses);
}

function setupCourseSorting() {
    const headers = document.querySelectorAll(".dashboard-table thead tr:first-child th");
    if (headers.length < 7 || !document.getElementById("courses-table-body")) return;

    const sortMap = ["number", "title", "gu", "ch", "frequency", "active", "description"];

    headers.forEach((header, index) => {
        header.style.cursor = "pointer";
        header.addEventListener("click", () => {
            const key           = sortMap[index];
            const nextDirection = courseSort.key === key && courseSort.direction === "asc" ? "desc" : "asc";
            sortCourses(key, nextDirection);
        });
    });
}

function setupCourseFilters() {
    const ids = [
        "courses-filter",
        "filter-number",
        "filter-title",
        "filter-gu",
        "filter-ch",
        "filter-frequency",
        "filter-active",
        "filter-description"
    ];
    ids.forEach(id => {
        const input = document.getElementById(id);
        if (input) input.addEventListener("input", applyCourseFilters);
    });
}

let allFTE            = [];
let filteredFTE       = [];
let fteCurrentPage    = 1;
let fteEntriesPerPage = 3;
let fteSort           = { key: null, direction: "asc" };

function updateFTETableInfo(start, end, total) {
    const info = document.querySelector(".table-info");
    if (!info) return;
    if (total === 0) {
        info.textContent = "Showing 0 to 0 of 0 entries";
    } else {
        info.textContent = `Showing ${start} to ${end} of ${total} entries`;
    }
}

function renderFTETable() {
    const tbody = document.getElementById("fte-table-body");
    if (!tbody) return;

    tbody.innerHTML = "";

    const total      = filteredFTE.length;
    const startIndex = (fteCurrentPage - 1) * fteEntriesPerPage;
    const endIndex   = startIndex + fteEntriesPerPage;
    const pageItems  = filteredFTE.slice(startIndex, endIndex);

    if (pageItems.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4">No FTE records found.</td></tr>`;
        updateFTETableInfo(0, 0, 0);
        updateFTEPagination();
        return;
    }

    pageItems.forEach(record => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${record.faculty_name ?? ""}</td>
            <td>${record.year ?? ""}</td>
            <td>${record.semester ?? ""}</td>
            <td>${record.fte !== null && record.fte !== undefined ? record.fte : "N/A"}</td>
        `;
        tbody.appendChild(tr);
    });

    const start = total === 0 ? 0 : startIndex + 1;
    const end   = Math.min(endIndex, total);
    updateFTETableInfo(start, end, total);
    updateFTEPagination();
}

function updateFTEPagination() {
    const pagination = document.querySelector(".pagination");
    if (!pagination || !document.getElementById("fte-table-body")) return;

    const totalPages = Math.max(1, Math.ceil(filteredFTE.length / fteEntriesPerPage));
    if (fteCurrentPage > totalPages) fteCurrentPage = totalPages;

    pagination.innerHTML = "";

    const prevBtn = document.createElement("button");
    prevBtn.className = "page-btn";
    prevBtn.textContent = "Previous";
    prevBtn.disabled = fteCurrentPage === 1;
    prevBtn.addEventListener("click", () => {
        if (fteCurrentPage > 1) { fteCurrentPage--; renderFTETable(); }
    });
    pagination.appendChild(prevBtn);

    for (let i = 1; i <= totalPages; i++) {
        const pageBtn = document.createElement("button");
        pageBtn.className = "page-btn" + (i === fteCurrentPage ? " active" : "");
        pageBtn.textContent = i;
        pageBtn.addEventListener("click", () => { fteCurrentPage = i; renderFTETable(); });
        pagination.appendChild(pageBtn);
    }

    const nextBtn = document.createElement("button");
    nextBtn.className = "page-btn";
    nextBtn.textContent = "Next";
    nextBtn.disabled = fteCurrentPage === totalPages;
    nextBtn.addEventListener("click", () => {
        if (fteCurrentPage < totalPages) { fteCurrentPage++; renderFTETable(); }
    });
    pagination.appendChild(nextBtn);
}

async function loadFTE() {
    try {
        const response = await fetch(`${FTE_API_BASE}?action=get_fte`);
        const data     = await response.json();

        if (data.error) {
            console.error(data.error);
            allFTE      = [];
            filteredFTE = [];
            renderFTETable();
            return;
        }

        allFTE         = data;
        filteredFTE    = [...allFTE];
        fteCurrentPage = 1;
        renderFTETable();
    } catch (error) {
        console.error("Error loading FTE:", error);
        allFTE      = [];
        filteredFTE = [];
        renderFTETable();
    }
}

function applyFTEFilters() {
    const inputs = document.querySelectorAll(".fte-table .filter-row th input");
    const facultyFilter  = inputs[0]?.value.toLowerCase().trim() || "";
    const yearFilter     = inputs[1]?.value.toLowerCase().trim() || "";
    const semesterFilter = inputs[2]?.value.toLowerCase().trim() || "";
    const fteFilter      = inputs[3]?.value.toLowerCase().trim() || "";

    filteredFTE = allFTE.filter(record => {
        return (
            String(record.faculty_name ?? "").toLowerCase().includes(facultyFilter)  &&
            String(record.year         ?? "").toLowerCase().includes(yearFilter)      &&
            String(record.semester     ?? "").toLowerCase().includes(semesterFilter)  &&
            String(record.fte          ?? "").toLowerCase().includes(fteFilter)
        );
    });

    if (fteSort.key) sortFTE(fteSort.key, fteSort.direction, false);

    fteCurrentPage = 1;
    renderFTETable();
}

function sortFTE(key, direction = "asc", rerender = true) {
    fteSort = { key, direction };

    filteredFTE.sort((a, b) => {
        if (key === "year" || key === "fte") {
            const aVal = parseFloat(a[key]) || 0;
            const bVal = parseFloat(b[key]) || 0;
            return direction === "asc" ? aVal - bVal : bVal - aVal;
        }
        let aValue = String(a[key] ?? "").toLowerCase();
        let bValue = String(b[key] ?? "").toLowerCase();
        if (aValue < bValue) return direction === "asc" ? -1 : 1;
        if (aValue > bValue) return direction === "asc" ? 1 : -1;
        return 0;
    });

    if (rerender) { fteCurrentPage = 1; renderFTETable(); }
}

function setupFTESorting() {
    const headers = document.querySelectorAll(".fte-table thead tr:first-child th");
    if (!headers.length || !document.getElementById("fte-table-body")) return;

    const sortMap = ["faculty_name", "year", "semester", "fte"];

    headers.forEach((header, index) => {
        header.style.cursor = "pointer";
        header.addEventListener("click", () => {
            const key           = sortMap[index];
            const nextDirection = fteSort.key === key && fteSort.direction === "asc" ? "desc" : "asc";
            sortFTE(key, nextDirection);
        });
    });
}

function setupFTEFilters() {
    const inputs = document.querySelectorAll(".fte-table .filter-row th input");
    inputs.forEach(input => input.addEventListener("input", applyFTEFilters));

    const entriesSelect = document.getElementById("fte-entries-count");
    if (entriesSelect) {
        fteEntriesPerPage = parseInt(entriesSelect.value, 10);
        entriesSelect.addEventListener("change", () => {
            fteEntriesPerPage = parseInt(entriesSelect.value, 10);
            fteCurrentPage    = 1;
            renderFTETable();
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("faculty-table-body")) {
        loadFaculty();
        setupFacultySorting();
        setupFacultyFilters();
    }

    if (document.getElementById("courses-table-body")) {
        loadCourses();
        setupCourseSorting();
        setupCourseFilters();
    }

    if (document.getElementById("fte-table-body")) {
        loadFTE();
        setupFTESorting();
        setupFTEFilters();
    }
});
