// timetable.js

"use strict";

function canPlaceSlot(className, day, period, blockSize, subject, maxPeriods) {
  if (period + blockSize - 1 > maxPeriods) return false;

  for (let offset = 0; offset < blockSize; offset++) {
    const currentPeriod = period + offset;

    const sameClassSlot = timetable.some(
      (item) =>
        item.className === className &&
        item.day === day &&
        item.period === currentPeriod
    );

    const staffConflict = timetable.some(
      (item) =>
        item.staffId === subject.staffId &&
        item.day === day &&
        item.period === currentPeriod
    );

    const roomConflict = timetable.some(
      (item) =>
        String(item.roomName).toLowerCase() ===
          String(subject.roomName).toLowerCase() &&
        item.day === day &&
        item.period === currentPeriod
    );

    const sameSubjectSameDay = timetable.filter(
      (item) =>
        item.className === className &&
        item.day === day &&
        item.subjectName === subject.subjectName
    ).length;

    if (sameClassSlot || staffConflict || roomConflict) return false;
    if (subject.subjectType !== "Practical" && sameSubjectSameDay >= 1) {
      return false;
    }
  }

  return true;
}

function generateTimetable() {
  if (!guardManageAction()) return;

  const targetClass = getInputValue("generateClass");
  const dayCount = Number(getInputValue("workingDays", "5"));
  const periods = Number(getInputValue("periodsPerDay", "6"));
  const activeDays = DAYS.slice(0, dayCount);

  const classSubjects = subjects.filter(
    (item) => item.className === targetClass
  );

  if (classSubjects.length === 0) {
    showAlert("No subject allocation found for this class", "error");
    return;
  }

  timetable = timetable.filter((item) => item.className !== targetClass);

  const sortedSubjects = [...classSubjects].sort((a, b) => {
    if (a.subjectType === "Practical" && b.subjectType !== "Practical") return -1;
    if (a.subjectType !== "Practical" && b.subjectType === "Practical") return 1;
    return b.weeklyHours - a.weeklyHours;
  });

  const failedSubjects = [];

  for (const subject of sortedSubjects) {
    let remainingHours = subject.weeklyHours;
    let attempts = 0;
    let dayIndex = 0;

    while (remainingHours > 0 && attempts < 500) {
      const day = activeDays[dayIndex % activeDays.length];

      const blockSize =
        subject.subjectType === "Practical" && remainingHours >= 2 ? 2 : 1;

      let placed = false;

      for (let period = 1; period <= periods; period++) {
        if (
          canPlaceSlot(
            targetClass,
            day,
            period,
            blockSize,
            subject,
            periods
          )
        ) {
          for (let offset = 0; offset < blockSize; offset++) {
            timetable.push({
              id: Date.now() + Math.random(),
              className: targetClass,
              day,
              period: period + offset,
              subjectName: subject.subjectName,
              subjectType: subject.subjectType,
              staffId: subject.staffId,
              staffName: subject.staffName,
              roomName: subject.roomName,
            });
          }

          remainingHours -= blockSize;
          placed = true;
          break;
        } else {
          conflictsPrevented++;
        }
      }

      dayIndex++;
      attempts++;

      if (!placed && attempts > 200) break;
    }

    if (remainingHours > 0) {
      failedSubjects.push(`${subject.subjectName} (${remainingHours} hrs pending)`);
    }
  }

  saveData();

  if (failedSubjects.length > 0) {
    showAlert(
      `Timetable generated, but pending: ${failedSubjects.join(", ")}`,
      "error"
    );
  } else {
    showAlert("Conflict-free timetable generated successfully", "success");
  }

  showSection("timetable");
}

function renderTimetable() {
  const grid = getElement("timetableGrid");
  if (!grid) return;

  const periods = Number(getInputValue("periodsPerDay", "6"));
  const dayCount = Number(getInputValue("workingDays", "5"));
  const activeDays = DAYS.slice(0, dayCount);
  const selectedClass = getInputValue("generateClass", "II BSc CS");

  let html = `<thead><tr><th>Day</th>`;

  for (let period = 1; period <= periods; period++) {
    html += `<th>Period ${period}</th>`;
  }

  html += `</tr></thead><tbody>`;

  activeDays.forEach((day) => {
    html += `<tr><th>${escapeHtml(day)}</th>`;

    for (let period = 1; period <= periods; period++) {
      const slot = timetable.find(
        (item) =>
          item.className === selectedClass &&
          item.day === day &&
          item.period === period
      );

      if (slot) {
        const badgeClass =
          slot.subjectType === "Practical"
            ? "lab"
            : slot.subjectType === "Skill"
            ? "skill"
            : "";

        html += `
          <td>
            <div class="slot">
              <strong>${escapeHtml(slot.subjectName)}</strong>
              <span class="badge ${badgeClass}">
                ${escapeHtml(slot.subjectType)}
              </span>
              <span>${escapeHtml(slot.staffName)}</span>
              <span>${escapeHtml(slot.roomName)}</span>
              <span>${escapeHtml(slot.className)}</span>
            </div>
          </td>
        `;
      } else {
        html += `<td><div class="slot empty-slot">Free</div></td>`;
      }
    }

    html += `</tr>`;
  });

  html += `</tbody>`;
  grid.innerHTML = html;
}

function clearTimetable() {
  if (!guardManageAction()) return;

  timetable = [];
  saveData();
}

function showAlert(message, type) {
  const alertBox = getElement("generatorAlert");
  if (!alertBox) return;

  alertBox.innerText = message;
  alertBox.className = `alert show ${type}`;
}

function loadDemoData() {
  if (!guardManageAction()) return;

  hods = [
    {
      id: 11,
      name: "Dr. Suresh",
      email: "hod.cs@classorbit.com",
      dept: "Computer Science",
      status: "Active",
    },
    {
      id: 12,
      name: "Dr. Priya",
      email: "hod.math@classorbit.com",
      dept: "Mathematics",
      status: "Active",
    },
  ];

  staff = [
    {
      id: 1,
      name: "Ravi Sir",
      email: "ravi@classorbit.com",
      dept: "Computer Science",
    },
    {
      id: 2,
      name: "Kumar Sir",
      email: "kumar@classorbit.com",
      dept: "Computer Science",
    },
    {
      id: 3,
      name: "Anitha Mam",
      email: "anitha@classorbit.com",
      dept: "English",
    },
    {
      id: 4,
      name: "Meena Mam",
      email: "meena@classorbit.com",
      dept: "Mathematics",
    },
  ];

  subjects = [
    {
      id: 101,
      className: "II BSc CS",
      subjectName: "DBMS",
      subjectType: "Theory",
      weeklyHours: 4,
      staffId: 1,
      staffName: "Ravi Sir",
      roomName: "Room 201",
    },
    {
      id: 102,
      className: "II BSc CS",
      subjectName: "Java Lab",
      subjectType: "Practical",
      weeklyHours: 4,
      staffId: 2,
      staffName: "Kumar Sir",
      roomName: "Lab 1",
    },
    {
      id: 103,
      className: "II BSc CS",
      subjectName: "English",
      subjectType: "Theory",
      weeklyHours: 3,
      staffId: 3,
      staffName: "Anitha Mam",
      roomName: "Room 201",
    },
    {
      id: 104,
      className: "II BSc CS",
      subjectName: "Statistics",
      subjectType: "Theory",
      weeklyHours: 4,
      staffId: 4,
      staffName: "Meena Mam",
      roomName: "Room 201",
    },
    {
      id: 105,
      className: "I BSc CS",
      subjectName: "Python",
      subjectType: "Theory",
      weeklyHours: 4,
      staffId: 1,
      staffName: "Ravi Sir",
      roomName: "Room 101",
    },
  ];

  timetable = [];
  conflictsPrevented = 0;

  saveData();
  showAlert("Demo data loaded successfully", "success");
}

/* STAFF FINDER */

function renderStaffFinderOptions() {
  const staffSelect = getElement("staffFinderSelect");
  if (!staffSelect) return;

  staffSelect.innerHTML =
    `<option value="">Select staff</option>` +
    staff
      .map(
        (item) => `
          <option value="${item.id}">
            ${escapeHtml(item.name)} - ${escapeHtml(item.dept)}
          </option>
        `
      )
      .join("");
}

function getSelectedStaffForFinder() {
  const staffId = Number(getInputValue("staffFinderSelect"));
  if (!staffId) return null;

  return staff.find((item) => item.id === staffId) || null;
}

function checkStaffStatus() {
  const selectedStaff = getSelectedStaffForFinder();
  const day = getInputValue("staffFinderDay", "Monday");
  const period = Number(getInputValue("staffFinderPeriod", "1"));
  const result = getElement("staffFinderResult");

  if (!result) return;

  if (!selectedStaff) {
    result.innerHTML = `
      <h4>No staff selected</h4>
      <p class="mini-note">Please select one staff first.</p>
    `;
    return;
  }

  const slot = timetable.find(
    (item) =>
      item.staffId === selectedStaff.id &&
      item.day === day &&
      item.period === period
  );

  if (slot) {
    result.innerHTML = `
      <h4>${escapeHtml(selectedStaff.name)}</h4>
      <p class="status-busy">Busy</p>
      <p class="mini-note">
        ${escapeHtml(day)} - Period ${period}<br />
        Class: <strong>${escapeHtml(slot.className)}</strong><br />
        Subject: <strong>${escapeHtml(slot.subjectName)}</strong><br />
        Room: <strong>${escapeHtml(slot.roomName)}</strong>
      </p>
    `;
  } else {
    result.innerHTML = `
      <h4>${escapeHtml(selectedStaff.name)}</h4>
      <p class="status-free">Free</p>
      <p class="mini-note">
        ${escapeHtml(day)} - Period ${period} la class assignment illa.
      </p>
    `;
  }
}

function viewStaffFullDay() {
  const selectedStaff = getSelectedStaffForFinder();
  const day = getInputValue("staffFinderDay", "Monday");
  const result = getElement("staffFinderResult");
  const periods = Number(getInputValue("periodsPerDay", "7"));

  if (!result) return;

  if (!selectedStaff) {
    result.innerHTML = `
      <h4>No staff selected</h4>
      <p class="mini-note">Please select one staff first.</p>
    `;
    return;
  }

  let html = `
    <h4>${escapeHtml(selectedStaff.name)} - ${escapeHtml(day)} Full Day</h4>
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Period</th>
            <th>Status</th>
            <th>Class</th>
            <th>Subject</th>
            <th>Room</th>
          </tr>
        </thead>
        <tbody>
  `;

  for (let period = 1; period <= periods; period++) {
    const slot = timetable.find(
      (item) =>
        item.staffId === selectedStaff.id &&
        item.day === day &&
        item.period === period
    );

    html += slot
      ? `
        <tr>
          <td>Period ${period}</td>
          <td><span class="status-busy">Busy</span></td>
          <td>${escapeHtml(slot.className)}</td>
          <td>${escapeHtml(slot.subjectName)}</td>
          <td>${escapeHtml(slot.roomName)}</td>
        </tr>
      `
      : `
        <tr>
          <td>Period ${period}</td>
          <td><span class="status-free">Free</span></td>
          <td>-</td>
          <td>-</td>
          <td>-</td>
        </tr>
      `;
  }

  html += `
        </tbody>
      </table>
    </div>
  `;

  result.innerHTML = html;
}

/* CLASS HOUR CHECKER */

function renderClassHourOptions() {
  const classHourClass = getElement("classHourClass");
  if (!classHourClass) return;

  const selectedClass = classHourClass.value;

  const classes = [
    ...new Set([
      ...subjects.map((item) => item.className),
      ...timetable.map((item) => item.className),
      "I BSc CS",
      "II BSc CS",
      "III BSc CS",
    ]),
  ]
    .filter(Boolean)
    .sort();

  classHourClass.innerHTML = classes
    .map(
      (className) => `
        <option value="${escapeHtml(className)}">
          ${escapeHtml(className)}
        </option>
      `
    )
    .join("");

  classHourClass.value = classes.includes(selectedClass)
    ? selectedClass
    : "II BSc CS";
}

function checkClassHour() {
  const className = getInputValue("classHourClass", "II BSc CS");
  const day = getInputValue("classHourDay", "Monday");
  const period = Number(getInputValue("classHourPeriod", "1"));
  const result = getElement("classHourResult");

  if (!result) return;

  const slot = timetable.find(
    (item) =>
      item.className === className &&
      item.day === day &&
      item.period === period
  );

  if (slot) {
    result.innerHTML = `
      <h4>${escapeHtml(className)} - Period ${period}</h4>
      <p class="status-busy">Class Hour</p>
      <p class="mini-note">
        ${escapeHtml(day)}<br />
        Subject: <strong>${escapeHtml(slot.subjectName)}</strong><br />
        Staff: <strong>${escapeHtml(slot.staffName)}</strong><br />
        Room: <strong>${escapeHtml(slot.roomName)}</strong>
      </p>
    `;
  } else {
    result.innerHTML = `
      <h4>${escapeHtml(className)} - Period ${period}</h4>
      <p class="status-free">Free Hour</p>
      <p class="mini-note">
        ${escapeHtml(day)} la intha period-ku class assignment illa.
      </p>
    `;
  }
}

function showClassFullDay() {
  const className = getInputValue("classHourClass", "II BSc CS");
  const day = getInputValue("classHourDay", "Monday");
  const periods = Number(getInputValue("periodsPerDay", "7"));
  const result = getElement("classHourResult");

  if (!result) return;

  let html = `
    <h4>${escapeHtml(className)} - ${escapeHtml(day)} Full Day</h4>
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Period</th>
            <th>Status</th>
            <th>Subject</th>
            <th>Staff</th>
            <th>Room</th>
          </tr>
        </thead>
        <tbody>
  `;

  for (let period = 1; period <= periods; period++) {
    const slot = timetable.find(
      (item) =>
        item.className === className &&
        item.day === day &&
        item.period === period
    );

    html += slot
      ? `
        <tr>
          <td>Period ${period}</td>
          <td><span class="status-busy">Class</span></td>
          <td>${escapeHtml(slot.subjectName)}</td>
          <td>${escapeHtml(slot.staffName)}</td>
          <td>${escapeHtml(slot.roomName)}</td>
        </tr>
      `
      : `
        <tr>
          <td>Period ${period}</td>
          <td><span class="status-free">Free</span></td>
          <td>-</td>
          <td>-</td>
          <td>-</td>
        </tr>
      `;
  }

  html += `
        </tbody>
      </table>
    </div>
  `;

  result.innerHTML = html;
}

/* TIMETABLE LIST */

function renderTimetableFilters() {
  const classFilter = getElement("timetableClassFilter");
  const staffFilter = getElement("timetableStaffFilter");

  if (!classFilter || !staffFilter) return;

  const selectedClass = classFilter.value;
  const selectedStaff = staffFilter.value;

  const classes = [
    ...new Set([
      ...subjects.map((item) => item.className),
      ...timetable.map((item) => item.className),
      "I BSc CS",
      "II BSc CS",
      "III BSc CS",
    ]),
  ]
    .filter(Boolean)
    .sort();

  classFilter.innerHTML =
    `<option value="">All Classes</option>` +
    classes
      .map(
        (className) => `
          <option value="${escapeHtml(className)}">
            ${escapeHtml(className)}
          </option>
        `
      )
      .join("");

  classFilter.value = classes.includes(selectedClass) ? selectedClass : "";

  staffFilter.innerHTML =
    `<option value="">All Staff</option>` +
    staff
      .map(
        (item) => `
          <option value="${item.id}">
            ${escapeHtml(item.name)}
          </option>
        `
      )
      .join("");

  staffFilter.value = staff.some((item) => String(item.id) === selectedStaff)
    ? selectedStaff
    : "";
}

function getFilteredTimetableSlots() {
  const search = getInputValue("timetableSearchInput").trim().toLowerCase();
  const classFilter = getInputValue("timetableClassFilter");
  const dayFilter = getInputValue("timetableDayFilter");
  const typeFilter = getInputValue("timetableTypeFilter");
  const staffFilter = getInputValue("timetableStaffFilter");

  return timetable
    .filter((item) => !classFilter || item.className === classFilter)
    .filter((item) => !dayFilter || item.day === dayFilter)
    .filter((item) => !typeFilter || item.subjectType === typeFilter)
    .filter((item) => !staffFilter || String(item.staffId) === staffFilter)
    .filter((item) => {
      if (!search) return true;

      const text = `
        ${item.className}
        ${item.day}
        ${item.period}
        ${item.subjectName}
        ${item.subjectType}
        ${item.staffName}
        ${item.roomName}
      `.toLowerCase();

      return text.includes(search);
    })
    .sort((a, b) => {
      const dayDiff = DAYS.indexOf(a.day) - DAYS.indexOf(b.day);
      if (dayDiff !== 0) return dayDiff;
      return a.period - b.period;
    });
}

function getClassWiseTimetableSummary() {
  const filteredSlots = getFilteredTimetableSlots();
  const classMap = new Map();

  filteredSlots.forEach((slot) => {
    if (!classMap.has(slot.className)) {
      classMap.set(slot.className, {
        className: slot.className,
        totalSlots: 0,
        subjects: new Set(),
        staff: new Set(),
        days: new Set(),
        rooms: new Set(),
      });
    }

    const summary = classMap.get(slot.className);
    summary.totalSlots += 1;
    summary.subjects.add(slot.subjectName);
    summary.staff.add(slot.staffName);
    summary.days.add(slot.day);
    summary.rooms.add(slot.roomName);
  });

  return [...classMap.values()].sort((a, b) =>
    a.className.localeCompare(b.className)
  );
}

function renderTimetableList() {
  const list = getElement("timetableClassList");
  if (!list) return;

  const classSummaries = getClassWiseTimetableSummary();

  setText("timetableListCount", `${classSummaries.length} classes found`);

  list.innerHTML = classSummaries.length
    ? classSummaries
        .map(
          (item) => `
          <div
            class="class-card"
            onclick="openTimetableFromList('${escapeHtml(item.className)}')"
          >
            <h4>${escapeHtml(item.className)}</h4>

            <p class="mini-note">
              Overall timetable ready. Click to view full weekly grid.
            </p>

            <div class="class-meta">
              <span class="mini-chip">${item.totalSlots} Slots</span>
              <span class="mini-chip">${item.subjects.size} Subjects</span>
              <span class="mini-chip">${item.staff.size} Staff</span>
              <span class="mini-chip">${item.days.size} Days</span>
            </div>
          </div>
        `
        )
        .join("")
    : `
      <div class="card" style="grid-column: 1 / -1;">
        <h3>No class timetable found</h3>
        <p class="mini-note">
          Generate timetable first. Then class-wise list will appear here.
        </p>
      </div>
    `;
}

function clearTimetableFilters() {
  const ids = [
    "timetableSearchInput",
    "timetableClassFilter",
    "timetableDayFilter",
    "timetableTypeFilter",
    "timetableStaffFilter",
  ];

  ids.forEach((id) => {
    const element = getElement(id);
    if (element) element.value = "";
  });

  renderTimetableList();
}

function setGeneratorPanelVisible(isVisible) {
  const generatorPanel = getElement("generatorPanel");

  if (generatorPanel) {
    generatorPanel.style.display =
      isVisible && hasManageAccess() ? "block" : "none";
  }
}

function openTimetableFromList(className) {
  const generateClass = getElement("generateClass");

  if (generateClass) {
    generateClass.value = className;
  }

  showSection("timetable");
  setGeneratorPanelVisible(false);

  setText("pageTitle", `${className} Overall Timetable`);
  setText("timetableGridTitle", `${className} Overall Timetable`);

  renderTimetable();
}

/* EXPORT PDF */

function buildFilledTimetablePrintHTML(selectedClass, classSlots) {
  const filledDays = DAYS.filter((day) =>
    classSlots.some((item) => item.day === day)
  );

  const filledPeriods = [...new Set(classSlots.map((item) => item.period))].sort(
    (a, b) => a - b
  );

  const today = new Date().toLocaleDateString();

  const headers = filledPeriods
    .map((period) => `<th>Period ${period}</th>`)
    .join("");

  const rows = filledDays
    .map((day) => {
      const cells = filledPeriods
        .map((period) => {
          const slot = classSlots.find(
            (item) => item.day === day && item.period === period
          );

          if (!slot) return `<td class="free">-</td>`;

          return `
            <td>
              <strong>${escapeHtml(slot.subjectName)}</strong><br />
              <span>${escapeHtml(slot.subjectType)}</span><br />
              <span>${escapeHtml(slot.staffName)}</span><br />
              <span>${escapeHtml(slot.roomName)}</span>
            </td>
          `;
        })
        .join("");

      return `<tr><th>${escapeHtml(day)}</th>${cells}</tr>`;
    })
    .join("");

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${escapeHtml(selectedClass)} Timetable PDF</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 24px;
          color: #111827;
        }

        .header {
          text-align: center;
          margin-bottom: 20px;
          border-bottom: 3px solid #3457ff;
          padding-bottom: 14px;
        }

        .header h1 {
          margin: 0;
          font-size: 26px;
          color: #172033;
        }

        .header p {
          margin: 6px 0 0;
          color: #475569;
          font-size: 14px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 18px;
        }

        th,
        td {
          border: 1px solid #cbd5e1;
          padding: 10px;
          text-align: center;
          vertical-align: top;
          font-size: 12px;
        }

        th {
          background: #eef3ff;
          color: #172033;
        }

        td strong {
          font-size: 13px;
          color: #111827;
        }

        td span {
          color: #475569;
          line-height: 1.5;
        }

        .free {
          color: #94a3b8;
        }

        .footer {
          margin-top: 18px;
          font-size: 12px;
          color: #64748b;
          display: flex;
          justify-content: space-between;
        }

        @media print {
          body {
            padding: 12px;
          }

          @page {
            size: landscape;
            margin: 14mm;
          }
        }
      </style>
    </head>

    <body>
      <div class="header">
        <h1>Class Orbit</h1>
        <p>${escapeHtml(selectedClass)} - Filled Timetable Export</p>
        <p>Only filled days and filled period columns are included</p>
      </div>

      <table>
        <thead>
          <tr>
            <th>Day</th>
            ${headers}
          </tr>
        </thead>

        <tbody>
          ${rows}
        </tbody>
      </table>

      <div class="footer">
        <span>Generated on: ${escapeHtml(today)}</span>
        <span>Class Orbit Prototype</span>
      </div>
    </body>
    </html>
  `;
}

function downloadHTMLFile(html, fileName) {
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function openPrintDocument(html) {
  const printWindow = window.open("", "_blank", "noopener,noreferrer");

  if (printWindow && printWindow.document) {
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();

    printWindow.focus();

    setTimeout(() => {
      try {
        printWindow.print();
      } catch (error) {
        console.error("Print failed:", error);
      }
    }, 400);

    return true;
  }

  return false;
}

function exportFilledTimetablePDF() {
  if (timetable.length === 0) {
    alert("Timetable empty. Generate timetable first.");
    return;
  }

  const selectedClass = getInputValue("generateClass", "II BSc CS");

  const classSlots = timetable.filter(
    (item) => item.className === selectedClass
  );

  if (classSlots.length === 0) {
    alert("Selected class-ku filled timetable illa.");
    return;
  }

  const html = buildFilledTimetablePrintHTML(selectedClass, classSlots);

  const safeFileName =
    selectedClass.replace(/\s+/g, "_") + "_timetable.html";

  downloadHTMLFile(html, safeFileName);

  const printed = openPrintDocument(html);

  if (!printed) {
    showAlert(
      "Downloaded timetable file. Open it in browser and Save as PDF.",
      "success"
    );
  } else {
    showAlert("Timetable downloaded and print window opened.", "success");
  }
}