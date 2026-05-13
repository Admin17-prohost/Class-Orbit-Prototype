
// staff.js

"use strict";

function addStaff() {
  if (!guardManageAction()) return;

  const name = getInputValue("staffName").trim();
  const email = getInputValue("staffEmail").trim();
  const dept = getInputValue("staffDept", "Computer Science");

  if (!name || !email) {
    alert("Staff name and email required");
    return;
  }

  const emailAlreadyExists = staff.some(
    (item) => item.email.toLowerCase() === email.toLowerCase()
  );

  if (emailAlreadyExists) {
    alert("This staff email already exists.");
    return;
  }

  staff.push({
    id: Date.now(),
    name,
    email,
    dept,
  });

  getElement("staffName").value = "";
  getElement("staffEmail").value = "";

  saveData();
}

function deleteStaff(id) {
  if (!guardManageAction()) return;

  staff = staff.filter((item) => item.id !== id);
  subjects = subjects.filter((item) => item.staffId !== id);
  timetable = timetable.filter((item) => item.staffId !== id);

  saveData();
}

function renderStaff() {
  const staffTable = getElement("staffTable");

  if (staffTable) {
    staffTable.innerHTML = staff.length
      ? staff
          .map(
            (item) => `
            <tr>
              <td><strong>${escapeHtml(item.name)}</strong></td>
              <td>${escapeHtml(item.email)}</td>
              <td>${escapeHtml(item.dept)}</td>
              <td>
                <button class="btn btn-danger" onclick="deleteStaff(${item.id})">
                  Delete
                </button>
              </td>
            </tr>
          `
          )
          .join("")
      : `<tr><td colspan="4">No staff added yet.</td></tr>`;
  }

  const staffSelect = getElement("subjectStaff");

  if (staffSelect) {
    staffSelect.innerHTML = staff.length
      ? staff
          .map(
            (item) => `
            <option value="${item.id}">
              ${escapeHtml(item.name)}
            </option>
          `
          )
          .join("")
      : `<option value="">Add staff first</option>`;
  }

  const staffSearchList = getElement("staffSearchList");

  if (staffSearchList) {
    staffSearchList.innerHTML = staff
      .map(
        (item) => `
        <option value="${escapeHtml(item.name)}">
          ${escapeHtml(item.email)}
        </option>
      `
      )
      .join("");
  }

  renderClassHourOptions();
}

