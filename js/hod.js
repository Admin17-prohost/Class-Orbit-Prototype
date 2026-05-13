
// hod.js

"use strict";

function addHOD() {
  if (!guardAdminAction()) return;

  const name = getInputValue("hodName").trim();
  const email = getInputValue("hodEmail").trim();
  const dept = getInputValue("hodDept", "Computer Science");
  const status = getInputValue("hodStatus", "Active");

  if (!name || !email) {
    alert("HOD name and email required");
    return;
  }

  const emailAlreadyExists = hods.some(
    (item) => item.email.toLowerCase() === email.toLowerCase()
  );

  if (emailAlreadyExists) {
    alert("This HOD email already exists.");
    return;
  }

  hods.push({
    id: Date.now(),
    name,
    email,
    dept,
    status,
  });

  getElement("hodName").value = "";
  getElement("hodEmail").value = "";

  saveData();
}

function deleteHOD(id) {
  if (!guardAdminAction()) return;

  hods = hods.filter((item) => item.id !== id);
  saveData();
}

function renderHODs() {
  const hodTable = getElement("hodTable");
  if (!hodTable) return;

  hodTable.innerHTML = hods.length
    ? hods
        .map(
          (item) => `
          <tr>
            <td><strong>${escapeHtml(item.name)}</strong></td>
            <td>${escapeHtml(item.email)}</td>
            <td>${escapeHtml(item.dept)}</td>
            <td>
              <span class="badge ${item.status === "Active" ? "lab" : "skill"}">
                ${escapeHtml(item.status)}
              </span>
            </td>
            <td>
              <button class="btn btn-danger" onclick="deleteHOD(${item.id})">
                Delete
              </button>
            </td>
          </tr>
        `
        )
        .join("")
    : `<tr><td colspan="5">No HOD added yet.</td></tr>`;
}

