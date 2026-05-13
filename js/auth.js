// auth.js

"use strict";

const ROLE_CONFIG = {
  admin: {
    label: "Admin",
    email: "admin@classorbit.com",
    password: "admin123",
    access: "manage",
    dashboardText: "Admin Panel",
  },
  hod: {
    label: "HOD",
    email: "hod@classorbit.com",
    password: "hod123",
    access: "manage",
    dashboardText: "HOD Panel",
  },
  staff: {
    label: "Staff",
    email: "staff@classorbit.com",
    password: "staff123",
    access: "view",
    dashboardText: "Staff Dashboard",
  },
  official: {
    label: "College Official",
    email: "official@classorbit.com",
    password: "official123",
    access: "view",
    dashboardText: "Official Dashboard",
  },
  student: {
    label: "Student",
    email: "student@classorbit.com",
    password: "student123",
    access: "view",
    dashboardText: "Student Dashboard",
  },
};

let selectedLoginRole = "admin";
let currentUserRole = "guest";

function detectRoleFromEmail(email) {
  const normalizedEmail = String(email || "").trim().toLowerCase();

  return (
    Object.keys(ROLE_CONFIG).find(
      (role) => ROLE_CONFIG[role].email === normalizedEmail
    ) || "student"
  );
}

function updateRolePreview() {
  const detectedRole = detectRoleFromEmail(getInputValue("loginEmail"));
  selectedLoginRole = detectedRole;

  const role = ROLE_CONFIG[detectedRole];
  const preview = getElement("rolePreview");

  if (preview) {
    preview.innerHTML = `
      Detected Role: ${escapeHtml(role.label)}
      <small>${escapeHtml(
        role.access === "manage" ? "Manage access" : "View-only access"
      )}</small>
    `;
  }
}

function loginUser() {
  const email = getInputValue("loginEmail").trim().toLowerCase();
  const password = getInputValue("loginPassword").trim();
  const errorBox = getElement("loginError");

  const detectedRole = detectRoleFromEmail(email);
  const role = ROLE_CONFIG[detectedRole];

  if (role && email === role.email && password === role.password) {
    localStorage.setItem(STORAGE_KEYS.auth, "logged_in");
    localStorage.setItem(STORAGE_KEYS.role, detectedRole);

    currentUserRole = detectedRole;

    showAdminApp();
    applyRoleAccess();

    if (errorBox) errorBox.className = "alert error";
    return;
  }

  if (errorBox) {
    errorBox.innerText = "Invalid email or password.";
    errorBox.className = "alert error show";
  }
}

function handleLoginEnter(event) {
  if (event.key === "Enter") loginUser();
}

function fillDemoLogin(roleName = selectedLoginRole) {
  selectedLoginRole = roleName;

  const role = ROLE_CONFIG[roleName] || ROLE_CONFIG.admin;

  const email = getElement("loginEmail");
  const password = getElement("loginPassword");

  if (email) email.value = role.email;
  if (password) password.value = role.password;

  updateRolePreview();
}

function logoutAdmin() {
  localStorage.removeItem(STORAGE_KEYS.auth);
  localStorage.removeItem(STORAGE_KEYS.role);

  currentUserRole = "guest";
  showLoginPage();
}

function showAdminApp() {
  const loginPage = getElement("loginPage");
  const adminApp = getElement("adminApp");

  if (loginPage) loginPage.classList.add("hidden");
  if (adminApp) adminApp.classList.remove("hidden");
}

function showLoginPage() {
  const loginPage = getElement("loginPage");
  const adminApp = getElement("adminApp");

  if (loginPage) loginPage.classList.remove("hidden");
  if (adminApp) adminApp.classList.add("hidden");
}

function checkAuthState() {
  if (localStorage.getItem(STORAGE_KEYS.auth) === "logged_in") {
    currentUserRole = localStorage.getItem(STORAGE_KEYS.role) || "student";

    showAdminApp();
    applyRoleAccess();
  } else {
    showLoginPage();
  }
}

function hasManageAccess() {
  return ROLE_CONFIG[currentUserRole]?.access === "manage";
}

function isOfficialOnlyRole() {
  return currentUserRole === "official";
}

function isStudentOnlyRole() {
  return currentUserRole === "student";
}

function isStaffRole() {
  return currentUserRole === "staff";
}

function isRestrictedSingleToolRole() {
  return (
    currentUserRole === "staff" ||
    currentUserRole === "official" ||
    currentUserRole === "student"
  );
}

function applyRoleAccess() {
  const role = ROLE_CONFIG[currentUserRole] || ROLE_CONFIG.student;

  const rolePill = getElement("rolePill");
  if (rolePill) setText("rolePill", role.dashboardText);

  document.querySelectorAll("[data-manage-only='true']").forEach((element) => {
    element.classList.toggle("hidden", !hasManageAccess());
  });

  document.querySelectorAll("[data-admin-only='true']").forEach((element) => {
    element.classList.toggle("hidden", currentUserRole !== "admin");
  });

  document.querySelectorAll("[data-view-menu='true']").forEach((element) => {
    element.classList.remove("hidden");
  });

  const sidebar = document.querySelector(".sidebar");
  const adminApp = getElement("adminApp");

  if (sidebar) {
    sidebar.classList.toggle("hidden", isRestrictedSingleToolRole());
  }

  if (adminApp) {
    adminApp.style.gridTemplateColumns = isRestrictedSingleToolRole()
      ? "1fr"
      : "260px 1fr";
  }

  if (currentUserRole === "official") {
    setText("pageTitle", "Official Dashboard");
  } else if (currentUserRole === "student") {
    setText("pageTitle", "Student Dashboard");
  } else if (currentUserRole === "hod") {
    setText("pageTitle", "HOD Dashboard");
  } else if (currentUserRole === "staff") {
    setText("pageTitle", "Staff Dashboard");
  } else {
    setText("pageTitle", "Dashboard");
  }

  setRoleRestrictedDashboard();
  showSection("dashboard");
}

function setRoleRestrictedDashboard() {
  const dashboardStats = getElement("dashboardStats");
  const staffSearchCard = getElement("staffSearchCard");
  const classHourCard = getElement("classHourCard");
  const infoCards = getElement("infoCards");
  const menuCards = getElement("dashboardMenuCards");
  const staffFinderMenuCard = getElement("staffFinderMenuCard");
  const classCheckerMenuCard = getElement("classCheckerMenuCard");
  const documentViewMenuCard = getElement("documentViewMenuCard");
  const viewGrid = document.querySelector(".view-tool-grid");
  const documentUploadForm = getElement("documentUploadForm");

  const adminStats = document.querySelectorAll(".admin-stat");
  const hodStats = document.querySelectorAll(".hod-stat");
  const staffStats = document.querySelectorAll(".staff-stat");

  adminStats.forEach((card) => card.classList.add("hidden"));
  hodStats.forEach((card) => card.classList.add("hidden"));
  staffStats.forEach((card) => card.classList.add("hidden"));

  if (documentUploadForm) {
    documentUploadForm.classList.toggle("hidden", !hasManageAccess());
  }

  if (!hasManageAccess()) {
    setText("documentModuleTitle", "Document View");
  } else {
    setText("documentModuleTitle", "Document Module");
  }

  if (currentUserRole === "admin") {
    adminStats.forEach((card) => card.classList.remove("hidden"));

    if (dashboardStats) dashboardStats.classList.remove("hidden");
    if (infoCards) infoCards.classList.remove("hidden");
    if (menuCards) menuCards.classList.add("hidden");
    if (viewGrid) viewGrid.classList.remove("hidden");

    if (staffSearchCard) staffSearchCard.classList.remove("hidden");
    if (classHourCard) classHourCard.classList.remove("hidden");

    return;
  }

  if (currentUserRole === "hod") {
    hodStats.forEach((card) => card.classList.remove("hidden"));

    if (dashboardStats) dashboardStats.classList.remove("hidden");
    if (infoCards) infoCards.classList.remove("hidden");
    if (menuCards) menuCards.classList.add("hidden");
    if (viewGrid) viewGrid.classList.remove("hidden");

    if (staffSearchCard) staffSearchCard.classList.remove("hidden");
    if (classHourCard) classHourCard.classList.remove("hidden");

    return;
  }

  if (["staff", "official", "student"].includes(currentUserRole)) {
    if (dashboardStats) dashboardStats.classList.add("hidden");
    if (infoCards) infoCards.classList.add("hidden");

    if (menuCards) menuCards.classList.remove("hidden");
    if (viewGrid) viewGrid.classList.add("hidden");

    if (staffSearchCard) staffSearchCard.classList.add("hidden");
    if (classHourCard) classHourCard.classList.add("hidden");

    if (documentViewMenuCard)
      documentViewMenuCard.classList.remove("hidden");

    if (currentUserRole === "student") {
      if (staffFinderMenuCard) staffFinderMenuCard.classList.add("hidden");
      if (classCheckerMenuCard)
        classCheckerMenuCard.classList.remove("hidden");
    } else {
      if (staffFinderMenuCard)
        staffFinderMenuCard.classList.remove("hidden");
      if (classCheckerMenuCard)
        classCheckerMenuCard.classList.remove("hidden");
    }

    return;
  }
}

function guardManageAction() {
  if (hasManageAccess()) return true;

  alert("இந்த role-ku view access mattum thaan.");
  return false;
}

function guardAdminAction() {
  if (currentUserRole === "admin") return true;

  alert("Only Admin can access HOD Management.");
  return false;
}