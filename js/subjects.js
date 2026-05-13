
// subjects.js

"use strict";

function addSubject() {
  if (!guardManageAction()) return;

  const className = getInputValue("className");
  const subjectName = getInputValue("subjectName").trim();
  const subjectType = getInputValue("subjectType");
  const weeklyHours = Number(getInputValue("weeklyHours"));
  const staffId = Number(getInputValue("subjectStaff"));
  const roomName = getInputValue("roomName").trim();

  const selectedStaff = staff.find((item) => item.id === staffId);

  if (!subjectName || !weeklyHours || !selectedStaff || !roomName) {
    alert("All allocation fields are required");
    return;
  }

  if (weeklyHours < 1 || weeklyHours > 10) {
    alert("Weekly hours must be between 1 and 10.");
    return;
  }

  subjects.push({
    id: Date.now(),
    className,
    subjectName,
    subjectType,
    weeklyHours,
    staffId,
    staffName: selectedStaff.name,
    roomName,
  });

  getElement("subjectName").value = "";
  getElement("weeklyHours").value = "";
  getElement("roomName").value = "";

  saveData();
}

function deleteSubject(id) {
  if (!guardManageAction()) return;

  const deletingSubject = subjects.find((item) => item.id === id);

  subjects = subjects.filter((item) => item.id !== id);

  if (deletingSubject) {
    timetable = timetable.filter(
      (item) =>
        !(
          item.className === deletingSubject.className &&
          item.subjectName === deletingSubject.subjectName
        )
    );
  }

  saveData();
}

function renderSubjects() {
  const subjectTable = getElement("subjectTable");
  if (!subjectTable) return;

  subjectTable.innerHTML = subjects.length
    ? subjects
        .map((item) => {
          const badgeClass =
            item.subjectType === "Practical"
              ? "lab"
              : item.subjectType === "Skill"
              ? "skill"
              : "";

          return `
            <tr>
              <td>${escapeHtml(item.className)}</td>
              <td><strong>${escapeHtml(item.subjectName)}</strong></td>
              <td>
                <span class="badge ${badgeClass}">
                  ${escapeHtml(item.subjectType)}
                </span>
              </td>
              <td>${escapeHtml(item.weeklyHours)}</td>
              <td>${escapeHtml(item.staffName)}</td>
              <td>${escapeHtml(item.roomName)}</td>
              <td>
                <button class="btn btn-danger" onclick="deleteSubject(${item.id})">
                  Delete
                </button>
              </td>
            </tr>
          `;
        })
        .join("")
    : `<tr><td colspan="7">No subject allocation added yet.</td></tr>`;
}

