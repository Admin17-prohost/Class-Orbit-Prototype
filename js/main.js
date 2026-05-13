// main.js

"use strict";

async function loadPage(filePath, targetId) {
  try {
    const response = await fetch(filePath);

    if (!response.ok) {
      throw new Error(`Failed to load ${filePath}`);
    }

    const html = await response.text();
    document.getElementById(targetId).innerHTML = html;
  } catch (error) {
    console.error("Page load error:", error);
  }
}

async function loadAllSections() {
  await loadPage("pages/login.html", "loginContainer");

  const appHTML = `
    <div id="adminApp" class="app hidden">

      <aside class="sidebar">
        <div class="brand">
          <div class="logo">CO</div>
          <div>
            <h1>Class Orbit</h1>
            <small>Smart Timetable Prototype</small>
          </div>
        </div>

        <div class="nav">
          <button class="active" onclick="showSection('dashboard', this); closeSidebarMobile();">
            📊 Dashboard
          </button>

          <button data-admin-only="true" onclick="showSection('hodManagement', this); closeSidebarMobile();">
            🧑‍💼 HOD Management
          </button>

          <button data-manage-only="true" onclick="showSection('staff', this); closeSidebarMobile();">
            👨‍🏫 Staff
          </button>

          <button data-manage-only="true" onclick="showSection('subjects', this); closeSidebarMobile();">
            📚 Subject Allocation
          </button>

          <button data-view-menu="true" onclick="showSection('timetableList', this); closeSidebarMobile();">
            📋 Timetables List
          </button>

          <button data-view-menu="true" onclick="showSection('timetable', this); closeSidebarMobile();">
            🗓️ Timetable
          </button>
       
        <button data-manage-only="true" onclick="showSection('emailNotification', this); closeSidebarMobile();">
            📧 Email Notification
        </button>

        <button data-manage-only="true" onclick="showSection('documents', this); closeSidebarMobile();">
            📁 Document 
        </button>
    </div>

        <div class="sidebar-footer">
          <strong>Prototype Mode</strong><br />
          Data saved in browser localStorage only.
        </div>
      </aside>

      <div id="sidebarOverlay" class="sidebar-overlay" onclick="closeSidebarMobile()"></div>

      <main class="main">

        <div class="topbar">
          <div style="display: flex; align-items: center; gap: 12px;">
            <button class="mobile-menu-btn" onclick="toggleSidebar()">
              ☰
            </button>

            <div>
              <h2 id="pageTitle">Dashboard</h2>
              <p>Manage staff, subjects, and conflict-free weekly timetable.</p>
            </div>
          </div>

          <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
            <button class="logout-btn" onclick="logoutAdmin()">
               Logout<span> ➜]</span>
            </button>
          </div>
        </div>

        <div id="readonlyBanner" class="readonly-banner">
          View-only mode enabled.
        </div>

        <div id="sectionContainer"></div>

      </main>
    </div>
  `;

  document.getElementById("appContainer").innerHTML = appHTML;

  const sectionFiles = [
    "pages/dashboard.html",
    "pages/hod-management.html",
    "pages/staff-management.html",
    "pages/subject-management.html",
    "pages/timetable-list.html",
    "pages/timetable-generator.html",
    "pages/document-upload.html",
    "pages/email-notification.html",
  ];

  let combinedSections = "";

  for (const file of sectionFiles) {
    try {
      const response = await fetch(file);

      if (!response.ok) {
        throw new Error(`Failed to load ${file}`);
      }

      combinedSections += await response.text();
    } catch (error) {
      console.error("Section load error:", error);
    }
  }

  document.getElementById("sectionContainer").innerHTML = combinedSections;
}

window.addEventListener("DOMContentLoaded", async () => {
  await loadAllSections();

  if (typeof loadData === "function") loadData();
  if (typeof renderAll === "function") renderAll();
  if (typeof checkAuthState === "function") checkAuthState();
  if (typeof updateRolePreview === "function") updateRolePreview();

  console.log("Class Orbit Prototype Loaded Successfully");
});