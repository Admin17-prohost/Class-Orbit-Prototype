// dashboard.js

"use strict";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const STORAGE_KEYS = {
  staff: "co_staff",
  subjects: "co_subjects",
  timetable: "co_timetable",
  conflicts: "co_conflicts",
  auth: "co_auth",
  role: "co_role",
  hods: "co_hods",
};

let hods = [];
let staff = [];
let subjects = [];
let timetable = [];
let conflictsPrevented = 0;

function safeJsonParse(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.warn("Invalid localStorage data reset:", error);
    return fallback;
  }
}

function getElement(id) {
  return document.getElementById(id);
}

function setText(id, value) {
  const element = getElement(id);
  if (element) element.innerText = value;
}

function getInputValue(id, fallback = "") {
  const element = getElement(id);
  return element ? element.value : fallback;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function loadData() {
  hods = safeJsonParse(localStorage.getItem(STORAGE_KEYS.hods), []);
  staff = safeJsonParse(localStorage.getItem(STORAGE_KEYS.staff), []);
  subjects = safeJsonParse(localStorage.getItem(STORAGE_KEYS.subjects), []);
  timetable = safeJsonParse(localStorage.getItem(STORAGE_KEYS.timetable), []);
  conflictsPrevented =
    Number(localStorage.getItem(STORAGE_KEYS.conflicts)) || 0;
}

function saveData() {
  localStorage.setItem(STORAGE_KEYS.hods, JSON.stringify(hods));
  localStorage.setItem(STORAGE_KEYS.staff, JSON.stringify(staff));
  localStorage.setItem(STORAGE_KEYS.subjects, JSON.stringify(subjects));
  localStorage.setItem(STORAGE_KEYS.timetable, JSON.stringify(timetable));
  localStorage.setItem(STORAGE_KEYS.conflicts, String(conflictsPrevented));

  renderAll();
}

function renderDashboard() {
  setText("hodCount", hods.length);
  setText("staffCount", staff.length);
  setText("subjectCount", subjects.length);
  setText("slotCount", timetable.length);
  setText("conflictCount", conflictsPrevented);
}

function showSection(id, button) {
  const restricted =
    typeof isRestrictedSingleToolRole === "function"
      ? isRestrictedSingleToolRole()
      : false;

  if (restricted && id !== "dashboard" && id !== "documents") {
    id = "dashboard";
  }

  if (id === "hodManagement" && currentUserRole !== "admin") {
    id = "dashboard";
  }

  if (
    !hasManageAccess() &&
    ["hodManagement", "staff", "subjects", "emailNotification"].includes(id)
  ) {
    id = "dashboard";
  }

  const targetSection = getElement(id);
  if (!targetSection) return;

  document.querySelectorAll(".section").forEach((section) => {
    section.classList.remove("active");
  });

  targetSection.classList.add("active");

  document.querySelectorAll(".nav button").forEach((btn) => {
    btn.classList.remove("active");
  });

  if (button) button.classList.add("active");

  const titles = {
    dashboard: "Dashboard",
    hodManagement: "HOD Management",
    staff: "Staff Management",
    subjects: "Subject Allocation",
    timetableList: "Timetables List",
    timetable: "Timetable",
    documents: "Document View",
    emailNotification: "Email Notification",
  };

  if (id === "dashboard") {
    if (currentUserRole === "official") setText("pageTitle", "Official Dashboard");
    else if (currentUserRole === "student") setText("pageTitle", "Student Dashboard");
    else if (currentUserRole === "hod") setText("pageTitle", "HOD Dashboard");
    else if (currentUserRole === "staff") setText("pageTitle", "Staff Dashboard");
    else setText("pageTitle", "Dashboard");
  } else {
    setText("pageTitle", titles[id] || "Class Orbit");
  }

  if (typeof setRoleRestrictedDashboard === "function") {
    setRoleRestrictedDashboard();
  }
}

function openDashboardTool(type) {
  if (type === "documents") {
    showSection("documents");
    return;
  }

  const menuCards = getElement("dashboardMenuCards");
  const staffCard = getElement("staffSearchCard");
  const classCard = getElement("classHourCard");
  const viewGrid = document.querySelector(".view-tool-grid");

  if (menuCards) menuCards.classList.add("hidden");
  if (viewGrid) viewGrid.classList.remove("hidden");

  if (staffCard) staffCard.classList.toggle("hidden", type !== "staff");
  if (classCard) classCard.classList.toggle("hidden", type !== "class");
}

function backToDashboardMenu() {
  const menuCards = getElement("dashboardMenuCards");
  const staffCard = getElement("staffSearchCard");
  const classCard = getElement("classHourCard");
  const viewGrid = document.querySelector(".view-tool-grid");

  if (menuCards) menuCards.classList.remove("hidden");
  if (viewGrid) viewGrid.classList.add("hidden");

  if (staffCard) staffCard.classList.add("hidden");
  if (classCard) classCard.classList.add("hidden");
}

function toggleSidebar() {
  const sidebar = document.querySelector(".sidebar");
  const overlay = getElement("sidebarOverlay");

  if (sidebar) sidebar.classList.toggle("mobile-open");
  if (overlay) overlay.classList.toggle("show");
}

function closeSidebarMobile() {
  const sidebar = document.querySelector(".sidebar");
  const overlay = getElement("sidebarOverlay");

  if (sidebar) sidebar.classList.remove("mobile-open");
  if (overlay) overlay.classList.remove("show");
}

function renderAll() {
  if (typeof renderHODs === "function") renderHODs();
  if (typeof renderStaff === "function") renderStaff();
  if (typeof renderStaffFinderOptions === "function") renderStaffFinderOptions();
  if (typeof renderSubjects === "function") renderSubjects();
  if (typeof renderTimetableFilters === "function") renderTimetableFilters();
  if (typeof renderTimetableList === "function") renderTimetableList();
  if (typeof renderTimetable === "function") renderTimetable();
  if (typeof renderDocuments === "function") renderDocuments();
  if (typeof renderEmailHistory === "function") renderEmailHistory();

  renderDashboard();

  if (typeof setRoleRestrictedDashboard === "function") {
    setRoleRestrictedDashboard();
  }
}