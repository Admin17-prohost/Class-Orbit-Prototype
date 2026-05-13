// email.js

"use strict";

// EmailJS Init
emailjs.init("j3imoNxuzhbN61AK4");

let emailHistory = safeJsonParse(
  localStorage.getItem("co_email_notifications"),
  []
);

let editingEmailId = null;

function saveEmailHistory() {
  localStorage.setItem(
    "co_email_notifications",
    JSON.stringify(emailHistory)
  );
}

function sendEmailNotification() {
  if (!guardManageAction()) return;

  const recipientRole = getInputValue("emailRole");
  const subject = getInputValue("emailSubject").trim();
  const message = getInputValue("emailMessage").trim();
  const alertBox = getElement("emailAlert");

  if (!subject || !message) {
    if (alertBox) {
      alertBox.innerText =
        "Please fill subject and message.";
      alertBox.className = "alert error show";
    }
    return;
  }

  // Role Email Mapping
  const roleEmailMap = {
    All: "yourcollegegroup@gmail.com",
    Staff: "staff@classorbit.com",
    HOD: "hod@classorbit.com",
    Official: "official@classorbit.com",
    Student: "student@classorbit.com",
    Admin: "admin@classorbit.com",
  };

  const toEmail =
    roleEmailMap[recipientRole] ||
    "admin@classorbit.com";

  // Real EmailJS Send
  emailjs
    .send(
      "service_t56vmec",
      "template_h78syxc",
      {
        to_email: toEmail,
        subject: subject,
        message: message,
        recipient_role: recipientRole,
      }
    )
    .then(() => {
      console.log(
        "Real email sent successfully"
      );
    })
    .catch((error) => {
      console.error(
        "EmailJS Error:",
        error
      );
    });

  // CRUD Update
  if (editingEmailId) {
    emailHistory = emailHistory.map((mail) =>
      mail.id === editingEmailId
        ? {
            ...mail,
            recipientRole,
            subject,
            message,
            updatedDate:
              new Date().toLocaleDateString(),
          }
        : mail
    );

    editingEmailId = null;

    const btn = getElement(
      "emailSubmitBtn"
    );
    if (btn)
      btn.innerText =
        "Send Notification";

    showEmailAlert(
      "Email notification updated successfully.",
      "success"
    );
  } else {
    const newNotification = {
      id: Date.now(),
      recipientRole,
      subject,
      message,
      sentDate:
        new Date().toLocaleDateString(),
      updatedDate: "-",
    };

    emailHistory.unshift(
      newNotification
    );

    showEmailAlert(
      "Email notification sent successfully.",
      "success"
    );
  }

  saveEmailHistory();
  renderEmailHistory();
  clearEmailForm();
}

function editEmailNotification(id) {
  if (!guardManageAction()) return;

  const mail = emailHistory.find(
    (item) => item.id === id
  );

  if (!mail) return;

  editingEmailId = id;

  getElement("emailRole").value =
    mail.recipientRole;
  getElement("emailSubject").value =
    mail.subject;
  getElement("emailMessage").value =
    mail.message;

  const btn = getElement(
    "emailSubmitBtn"
  );

  if (btn)
    btn.innerText =
      "Update Notification";

  showEmailAlert(
    "Edit mode enabled.",
    "success"
  );
}

function deleteEmailNotification(id) {
  if (!guardManageAction()) return;

  const confirmDelete = confirm(
    "Delete this email notification?"
  );

  if (!confirmDelete) return;

  emailHistory = emailHistory.filter(
    (mail) => mail.id !== id
  );

  saveEmailHistory();
  renderEmailHistory();

  showEmailAlert(
    "Email notification deleted.",
    "success"
  );
}

function viewEmailNotification(id) {
  const mail = emailHistory.find(
    (item) => item.id === id
  );

  if (!mail) return;

  alert(
    `Recipient: ${mail.recipientRole}\n\nSubject: ${mail.subject}\n\nMessage:\n${mail.message}`
  );
}

function clearEmailForm() {
  getElement("emailSubject").value =
    "";
  getElement("emailMessage").value =
    "";
  getElement("emailRole").value =
    "All";

  editingEmailId = null;

  const btn = getElement(
    "emailSubmitBtn"
  );

  if (btn)
    btn.innerText =
      "Send Notification";
}

function cancelEmailEdit() {
  clearEmailForm();

  showEmailAlert(
    "Edit cancelled.",
    "success"
  );
}

function showEmailAlert(
  message,
  type
) {
  const alertBox = getElement(
    "emailAlert"
  );

  if (!alertBox) return;

  alertBox.innerText = message;
  alertBox.className = `alert ${type} show`;
}

function renderEmailHistory() {
  const table = getElement(
    "emailTable"
  );

  if (!table) return;

  if (emailHistory.length === 0) {
    table.innerHTML = `
      <tr>
        <td colspan="6">
          No email notifications sent yet.
        </td>
      </tr>
    `;
    return;
  }

  table.innerHTML = emailHistory
    .map(
      (mail) => `
        <tr>
          <td>
            ${escapeHtml(
              mail.recipientRole
            )}
          </td>

          <td>
            <strong>
              ${escapeHtml(
                mail.subject
              )}
            </strong>
          </td>

          <td>
            ${escapeHtml(
              mail.message
            )}
          </td>

          <td>
            ${escapeHtml(
              mail.sentDate || "-"
            )}
          </td>

          <td>
            ${escapeHtml(
              mail.updatedDate ||
                "-"
            )}
          </td>

          <td style="display:flex; gap:8px; flex-wrap:wrap;">

            <button
              class="btn btn-soft"
              onclick="viewEmailNotification(${mail.id})"
            >
              View
            </button>

            <button
              class="btn btn-soft"
              onclick="editEmailNotification(${mail.id})"
            >
              Edit
            </button>

            <button
              class="btn btn-danger"
              onclick="deleteEmailNotification(${mail.id})"
            >
              Delete
            </button>

          </td>
        </tr>
      `
    )
    .join("");
}