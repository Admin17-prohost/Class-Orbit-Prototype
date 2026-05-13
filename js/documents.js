// documents.js

"use strict";

let documentsList = safeJsonParse(
  localStorage.getItem("co_documents"),
  []
);

function saveDocuments() {
  localStorage.setItem(
    "co_documents",
    JSON.stringify(documentsList)
  );
}

function uploadDocument() {
  if (!guardManageAction()) return;

  const title = getInputValue("docTitle").trim();
  const type = getInputValue("docType");
  const access = getInputValue("docAccess");
  const fileInput = getElement("docFile");
  const alertBox = getElement("documentAlert");

  if (!title || !fileInput || !fileInput.files.length) {
    if (alertBox) {
      alertBox.innerText =
        "Please fill title and select file.";
      alertBox.className = "alert error show";
    }
    return;
  }

  const file = fileInput.files[0];

  if (file.size > 4 * 1024 * 1024) {
    alert(
      "Prototype limit: Please upload files below 4MB."
    );
    return;
  }

  const reader = new FileReader();

  reader.onload = function (event) {
    const newDocument = {
      id: Date.now(),
      title,
      type,
      access,
      fileName: file.name,
      fileType: file.type,
      fileSize: formatFileSize(file.size),
      fileData: event.target.result,
      uploadedDate: new Date().toLocaleDateString(),
    };

    documentsList.push(newDocument);

    saveDocuments();
    renderDocuments();

    getElement("docTitle").value = "";
    fileInput.value = "";

    if (alertBox) {
      alertBox.innerText =
        "Document uploaded successfully.";
      alertBox.className =
        "alert success show";
    }
  };

  reader.readAsDataURL(file);
}

function formatFileSize(size) {
  if (!size) return "-";

  const kb = size / 1024;

  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }

  return `${(kb / 1024).toFixed(1)} MB`;
}

function viewDocument(id) {
  const doc = documentsList.find(
    (item) => item.id === id
  );

  if (!doc) {
    alert("Document not found.");
    return;
  }

  if (!doc.fileData) {
    alert(
      "This is demo metadata only. Upload a real file to enable preview."
    );
    return;
  }

  window.open(doc.fileData, "_blank");
}

function downloadDocument(id) {
  const doc = documentsList.find(
    (item) => item.id === id
  );

  if (!doc) {
    alert("Document not found.");
    return;
  }

  if (!doc.fileData) {
    alert(
      "This is demo metadata only. Upload a real file to enable download."
    );
    return;
  }

  const link = document.createElement("a");
  link.href = doc.fileData;
  link.download = doc.fileName;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function deleteDocument(id) {
  if (
    !["admin", "hod"].includes(
      String(currentUserRole).toLowerCase()
    )
  ) {
    alert(
      "Only Admin / HOD can delete documents."
    );
    return;
  }

  documentsList = documentsList.filter(
    (doc) => doc.id !== id
  );

  saveDocuments();
  renderDocuments();
}

function canViewDocument(doc) {
  if (!doc) return false;

  if (
    ["admin", "hod"].includes(
      String(currentUserRole).toLowerCase()
    )
  ) {
    return true;
  }

  const access = String(
    doc.access || ""
  ).toLowerCase();

  const role = String(
    currentUserRole || ""
  ).toLowerCase();

  return (
    access === "all" ||
    access === role ||
    access.includes(role)
  );
}

function renderDocuments() {
  const table = getElement("documentTable");

  if (!table) return;

  const visibleDocuments =
    documentsList.filter(canViewDocument);

  if (visibleDocuments.length === 0) {
    table.innerHTML = `
      <tr>
        <td colspan="7">
          No documents available.
        </td>
      </tr>
    `;
    return;
  }

  table.innerHTML = visibleDocuments
    .map(
      (doc) => `
        <tr>
          <td>
            <strong>
              ${escapeHtml(doc.title)}
            </strong>
          </td>

          <td>
            ${escapeHtml(doc.type)}
          </td>

          <td>
            ${escapeHtml(doc.access)}
          </td>

          <td>
            ${escapeHtml(doc.fileName)}
          </td>

          <td>
            ${escapeHtml(
              doc.fileSize || "-"
            )}
          </td>

          <td>
            ${escapeHtml(
              doc.uploadedDate
            )}
          </td>

          <td style="display:flex; gap:8px; flex-wrap:wrap;">

            <button
              class="btn btn-soft"
              onclick="viewDocument(${doc.id})"
            >
              View
            </button>

            <button
              class="btn btn-soft"
              onclick="downloadDocument(${doc.id})"
            >
              Download
            </button>

            ${
              ["admin", "hod"].includes(
                String(currentUserRole).toLowerCase()
              )
                ? `
                  <button
                    class="btn btn-danger"
                    onclick="deleteDocument(${doc.id})"
                  >
                    Delete
                  </button>
                `
                : ""
            }

          </td>
        </tr>
      `
    )
    .join("");
}