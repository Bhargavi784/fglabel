// Central storage keys used by localStorage and sessionStorage for this demo app.
const storageKeys = { session: "fg-session", labels: "fg-labels", production: "fg-production", delivery: "fg-delivery", cancelled: "fg-cancelled" };
// Maps internal role ids to the readable role names shown in the UI.
const roleMap = { quality: "Quality Inspector", stores: "Store Supervisor", dispatch: "Dispatch Supervisor", manager: "Manager", admin: "Admin" };
// Demo users shown in reports/admin tables for frontend display purposes.
const demoUsers = [
  { fullName: "Rahul Sharma", username: "rahul.qc", role: "quality" },
  { fullName: "Vikas Mehta", username: "vikas.store", role: "stores" },
  { fullName: "Neha Verma", username: "neha.dispatch", role: "dispatch" },
  { fullName: "Arjun Nair", username: "arjun.manager", role: "manager" },
  { fullName: "Admin User", username: "admin", role: "admin" }
];
// Simple item master used to auto-fill label form details from an item code.
const itemMaster = {
  FGX12045: { itemName: "Control Arm Assembly", packSize: 24, bpCode: "BP-3401", customer: "Tata Motors" },
  FGZ22091: { itemName: "Bracket Set", packSize: 18, bpCode: "BP-2250", customer: "Mahindra Auto" },
  FGH33011: { itemName: "Drive Housing", packSize: 12, bpCode: "BP-4128", customer: "Ashok Leyland" }
};
// Seed data keeps the dashboard populated after first load so every workflow has sample records.
const seedData = {
  labels: [
    { qr: "FGX12045|24|2026-03-24T09:20:15|Rahul Sharma", customerName: "Tata Motors", itemName: "Control Arm Assembly", itemCode: "FGX12045", bpCode: "BP-3401", quantity: 24, checkedBy: "Rahul Sharma", manufacturingDate: "2026-03-24", createdAt: "2026-03-24T09:20:15", status: "shopfloor" },
    { qr: "FGZ22091|18|2026-03-24T10:11:42|Rahul Sharma", customerName: "Mahindra Auto", itemName: "Bracket Set", itemCode: "FGZ22091", bpCode: "BP-2250", quantity: 18, checkedBy: "Rahul Sharma", manufacturingDate: "2026-03-24", createdAt: "2026-03-24T10:11:42", status: "stores" }
  ],
  production: [{ qr: "FGZ22091|18|2026-03-24T10:11:42|Rahul Sharma", itemCode: "FGZ22091", quantity: 18, timestamp: "2026-03-24T10:11:42", generatedBy: "Rahul Sharma" }],
  delivery: [{ vehicleNumber: "MH12AB1234", supervisorName: "Neha Verma", qr: "FGZ22091|18|2026-03-24T10:11:42|Rahul Sharma", itemCode: "FGZ22091", quantity: 18, timestamp: "2026-03-24T10:11:42", status: "loaded" }],
  cancelled: [{ qr: "FGH33011|12|2026-03-23T16:31:07|Rahul Sharma", date: "2026-03-23", reason: "Damaged print", count: 1 }]
};

// Small DOM helper for selecting a single element.
const $ = (selector) => document.querySelector(selector);
// Small DOM helper for selecting multiple elements as a normal array.
const $$ = (selector) => [...document.querySelectorAll(selector)];
// Reads an array/object payload from localStorage for the requested key.
const getData = (key) => JSON.parse(localStorage.getItem(storageKeys[key]) || "[]");
// Writes an array/object payload back to localStorage.
const setData = (key, value) => localStorage.setItem(storageKeys[key], JSON.stringify(value));
// Reads the logged-in user session from sessionStorage.
const getSession = () => JSON.parse(sessionStorage.getItem(storageKeys.session) || "null");
// Saves the active user session for the dashboard pages.
const setSession = (user) => sessionStorage.setItem(storageKeys.session, JSON.stringify(user));
// Returns today's date in YYYY-MM-DD format for date inputs and audit records.
const todayIso = () => new Date().toISOString().split("T")[0];
// Formats timestamps for production and delivery tables.
const formatDateTime = (value) => value ? `${new Date(value).toLocaleDateString("en-GB")} ${new Date(value).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}` : "--";

// Seeds localStorage the first time the app is opened so the demo screens are never empty.
function initStorage() {
  localStorage.removeItem("fg-users");
  Object.entries(seedData).forEach(([key, value]) => {
    if (!localStorage.getItem(storageKeys[key])) localStorage.setItem(storageKeys[key], JSON.stringify(value));
  });
}

// Shows a temporary toast message for success, error, warning, or info feedback.
function showToast(message, type = "info") {
  const container = $("#toastContainer");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

// Validates that a field has a value and toggles inline error state/messages.
function validateField(field, message) {
  const wrapper = field.closest(".field");
  const error = wrapper?.querySelector(".error-text");
  if (!field.value.trim()) {
    wrapper?.classList.add("has-error");
    if (error) error.textContent = message;
    return false;
  }
  wrapper?.classList.remove("has-error");
  if (error) error.textContent = "";
  return true;
}

// Prevents repeated clicks while an async-looking action is in progress.
function setButtonLoading(button, loading) {
  if (!button) return;
  button.classList.toggle("loading", loading);
  button.disabled = loading;
}

// Attaches show/hide behavior to password toggle buttons on login/register pages.
function bindPasswordToggles() {
  $$("[data-toggle-password]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = $(button.dataset.togglePassword);
      if (!input) return;
      const hidden = input.type === "password";
      input.type = hidden ? "text" : "password";
      button.textContent = hidden ? "Hide" : "Show";
    });
  });
}

// Handles login form validation and creates a mock session before opening the dashboard.
function handleLoginPage() {
  const form = $("#loginForm");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = $("#loginUsername");
    const password = $("#loginPassword");
    const role = $("#loginRole");
    const button = form.querySelector('button[type="submit"]');
    const valid = [validateField(username, "Username is required."), validateField(password, "Password is required."), validateField(role, "Please choose a role.")].every(Boolean);
    if (!valid) return showToast("Please correct the highlighted login fields.", "error");
    setButtonLoading(button, true);
    setTimeout(() => {
      setButtonLoading(button, false);
      const user = {
        fullName: username.value.trim(),
        username: username.value.trim(),
        role: role.value
      };
      setSession(user);
      showToast(`Opening ${roleMap[user.role]} dashboard for ${user.fullName}.`, "success");
      window.location.href = "dashboard.html";
    }, 800);
  });
}

// Handles registration form validation and signs the new user into the demo session.
function handleRegisterPage() {
  const form = $("#registerForm");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fullName = $("#registerFullName");
    const username = $("#registerUsername");
    const password = $("#registerPassword");
    const role = $("#registerRole");
    const button = form.querySelector('button[type="submit"]');
    const valid = [validateField(fullName, "Full name is required."), validateField(username, "Username is required."), validateField(password, "Password is required."), validateField(role, "Please choose a role.")].every(Boolean);
    if (!valid) return showToast("Please complete all required registration fields.", "error");
    setButtonLoading(button, true);
    setTimeout(() => {
      setButtonLoading(button, false);
      setSession({
        fullName: fullName.value.trim(),
        username: username.value.trim(),
        role: role.value
      });
      showToast(`Opening ${roleMap[role.value]} dashboard for ${fullName.value.trim()}.`, "success");
      window.location.href = "dashboard.html";
    }, 800);
  });
}

// Draws a deterministic fake QR-style pattern on a canvas for frontend preview only.
function drawMockQr(canvas, text) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const size = canvas.width;
  const cells = 21;
  const cell = size / cells;
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, size, size);
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
  for (let row = 0; row < cells; row += 1) {
    for (let col = 0; col < cells; col += 1) {
      const finder = (row < 7 && col < 7) || (row < 7 && col > cells - 8) || (row > cells - 8 && col < 7);
      let fill = false;
      if (finder) {
        const innerRow = row % (cells - 14);
        const innerCol = col % (cells - 14);
        fill = innerRow === 0 || innerRow === 6 || innerCol === 0 || innerCol === 6 || (innerRow >= 2 && innerRow <= 4 && innerCol >= 2 && innerCol <= 4);
      } else {
        fill = (hash + row * 17 + col * 13 + row * col) % 7 < 3;
      }
      ctx.fillStyle = fill ? "#111827" : "#ffffff";
      ctx.fillRect(col * cell, row * cell, Math.ceil(cell), Math.ceil(cell));
    }
  }
}

// Refreshes both compact and full-size label previews with the latest form values.
function updateLabelPreview(data) {
  const mapping = {
    previewBrand: data.customerName || "Customer Name",
    previewDate: data.manufacturingDate || "--/--/----",
    previewItemName: data.itemName || "Item Name",
    previewItemCode: data.itemCode || "Item Code",
    previewBpCode: data.bpCode || "BP Code",
    previewQuantity: data.quantity || "0",
    previewCheckedBy: data.checkedBy || "Inspector",
    fullPreviewBrand: data.customerName || "Customer Name",
    fullPreviewDate: data.manufacturingDate || "--/--/----",
    fullPreviewItemName: data.itemName || "Item Name",
    fullPreviewItemCode: data.itemCode || "Item Code",
    fullPreviewBpCode: data.bpCode || "BP Code",
    fullPreviewQuantity: data.quantity || "0",
    fullPreviewCheckedBy: data.checkedBy || "Inspector"
  };
  Object.entries(mapping).forEach(([id, value]) => { const node = document.getElementById(id); if (node) node.textContent = value; });
  const meta = data.qr ? `QR: ${data.qr}` : "QR pending generation";
  if ($("#previewQrMeta")) $("#previewQrMeta").textContent = meta;
  if ($("#fullPreviewQrMeta")) $("#fullPreviewQrMeta").textContent = meta;
  drawMockQr($("#labelQrCanvas"), data.qr || "FG-LABEL");
  drawMockQr($("#fullLabelQrCanvas"), data.qr || "FG-LABEL");
}

// Auto-fills related item fields when the entered item code exists in the item master.
function fillFromItemCode(field) {
  const code = field.value.trim().toUpperCase();
  field.value = code;
  const item = itemMaster[code];
  if (!item) return;
  if ($("#itemName") && !$("#itemName").value) $("#itemName").value = item.itemName;
  if ($("#quantityPerBox")) $("#quantityPerBox").value = item.packSize;
  if ($("#bpCode") && !$("#bpCode").value) $("#bpCode").value = item.bpCode;
  if ($("#customerName") && !$("#customerName").value) $("#customerName").value = item.customer;
}

// Collects the current label form values into a single object used across the workflow.
function collectLabelData(session) {
  return {
    customerName: $("#customerName")?.value.trim() || "",
    itemName: $("#itemName")?.value.trim() || "",
    itemCode: $("#itemCode")?.value.trim().toUpperCase() || "",
    bpCode: $("#bpCode")?.value.trim() || "",
    quantity: Number($("#quantityPerBox")?.value || 0),
    checkedBy: $("#checkedBy")?.value || session.fullName,
    manufacturingDate: $("#manufacturingDate")?.value || todayIso()
  };
}

// Supports parsing both current and older QR value formats used by the demo data.
function parseQrValue(value) {
  const parts = value.split("|");
  if (parts.length === 5) {
    const [customerName, itemCode, quantity, timestamp, generatedBy] = parts;
    if (!customerName || !itemCode || Number.isNaN(Number(quantity)) || Number.isNaN(new Date(timestamp).getTime())) return null;
    return { customerName, itemCode, quantity: Number(quantity), timestamp, generatedBy, qr: value };
  }
  if (parts.length === 4) {
    const [itemCode, quantity, timestamp, generatedBy] = parts;
    if (!itemCode || Number.isNaN(Number(quantity)) || Number.isNaN(new Date(timestamp).getTime())) return null;
    return { customerName: "", itemCode, quantity: Number(quantity), timestamp, generatedBy, qr: value };
  }
  return null;
}

// Reusable table renderer that also shows or hides the matching empty state block.
function renderRows(targetId, rows, template, emptyId) {
  const tbody = document.getElementById(targetId);
  if (!tbody) return;
  tbody.innerHTML = rows.map(template).join("");
  const empty = emptyId ? document.getElementById(emptyId) : null;
  if (empty) empty.classList.toggle("hidden", rows.length > 0);
}

// Builds the item-wise dispatch totals card beside the delivery table.
function summarizeDelivery(entries) {
  const summary = $("#deliverySummary");
  if (!summary) return;
  if (!entries.length) {
    summary.innerHTML = '<div class="empty-state compact"><p>No dispatch summary yet.</p></div>';
    return;
  }
  const totals = entries.reduce((acc, entry) => ({ ...acc, [entry.itemCode]: (acc[entry.itemCode] || 0) + entry.quantity }), {});
  summary.innerHTML = Object.entries(totals).map(([itemCode, quantity]) => `<div class="summary-item"><span>${itemCode}</span><span>${quantity} pcs</span></div>`).join("");
}

// Populates manager/admin report sections from the latest stored workflow data.
function renderReports() {
  const labels = getData("labels");
  const cancelled = getData("cancelled");
  const deliveries = getData("delivery");
  const users = demoUsers;
  renderRows("shopfloorReportBody", labels.filter((row) => row.status === "shopfloor"), (row) => `<tr><td>${row.itemCode}</td><td>${row.quantity}</td><td><span class="soft-tag">${row.status}</span></td></tr>`);
  renderRows("cancelledReportBody", cancelled, (row) => `<tr><td>${row.date}</td><td>${row.count}</td><td>${row.reason}</td></tr>`);
  renderRows("storeInventoryBody", labels.filter((row) => row.status === "stores"), (row) => `<tr><td>${row.itemCode}</td><td>${row.quantity}</td><td>${Math.max(0, Math.floor((Date.now() - new Date(row.createdAt).getTime()) / 86400000))} day(s)</td></tr>`);
  renderRows("deliveryReportBody", deliveries, (row) => `<tr><td>${row.vehicleNumber}</td><td>${row.quantity}</td><td><span class="soft-tag">${row.status}</span></td></tr>`);
  renderRows("userTableBody", users, (row) => `<tr><td>${row.fullName}</td><td>${row.username}</td><td>${roleMap[row.role]}</td><td><span class="soft-tag">Active</span></td></tr>`);
  if ($("#systemLogs")) $("#systemLogs").innerHTML = ["Label generated for FGX12045 by Rahul Sharma", "Stores receipt completed for FGZ22091", "Delivery note created for MH12AB1234", "Admin reviewed item master data"].map((entry, index) => `<div class="log-entry"><strong>${index + 1}</strong><p>${entry}</p></div>`).join("");
  if ($("#itemMasterBody")) $("#itemMasterBody").innerHTML = Object.entries(itemMaster).map(([code, item]) => `<tr><td>${code}</td><td>${item.itemName}</td><td>${item.packSize}</td></tr>`).join("");
}

// Renders the store receipt table from scanned production entries.
function renderProductionTable() {
  renderRows("productionTableBody", getData("production"), (row) => `<tr><td>${row.itemCode}</td><td>${row.quantity}</td><td>${formatDateTime(row.timestamp)}</td><td>${row.generatedBy}</td></tr>`, "productionEmptyState");
}

// Renders the dispatch table and then recalculates the dispatch summary totals.
function renderDeliveryTable() {
  const delivery = getData("delivery");
  renderRows("deliveryTableBody", delivery, (row) => `<tr><td>${row.itemCode}</td><td>${row.quantity}</td><td>${formatDateTime(row.timestamp)}</td></tr>`, "deliveryEmptyState");
  summarizeDelivery(delivery);
}

// Recomputes the top dashboard metrics from live localStorage data.
function updateDashboardMetrics() {
  const labels = getData("labels");
  const delivery = getData("delivery");
  const setMetric = (id, value) => { if (document.getElementById(id)) document.getElementById(id).textContent = value; };
  setMetric("metricLabels", labels.length);
  setMetric("metricPending", labels.filter((entry) => entry.status === "shopfloor").length);
  setMetric("metricStores", labels.filter((entry) => entry.status === "stores").length);
  setMetric("metricDispatch", delivery.length);
}

// Opens a reusable confirmation modal and wires the confirm/cancel callbacks for that action.
function openConfirmModal({ title, message, onConfirm }) {
  const modal = $("#confirmModal");
  if (!modal) return;
  $("#modalTitle").textContent = title;
  $("#modalMessage").textContent = message;
  modal.classList.add("open");
  const cleanup = () => {
    modal.classList.remove("open");
    $("#modalConfirmBtn").onclick = null;
    $("#modalCancelBtn").onclick = null;
  };
  $("#modalConfirmBtn").onclick = () => { cleanup(); onConfirm?.(); };
  $("#modalCancelBtn").onclick = cleanup;
}

// Main dashboard controller that wires navigation, form behavior, scanning, reports, and metrics.
function handleDashboardPage() {
  if (!$(".app-shell")) return;
  const session = getSession() || { fullName: "Bhargavi", username: "bhargavi", role: "quality" };
  if (!getSession()) setSession(session);
  if ($("#topUserName")) $("#topUserName").textContent = session.fullName;
  if ($("#topUserRole")) $("#topUserRole").textContent = roleMap[session.role];
  if ($("#checkedBy")) $("#checkedBy").value = session.fullName;
  if ($("#dispatchSupervisorName")) $("#dispatchSupervisorName").value = session.fullName;
  if ($("#manufacturingDate")) $("#manufacturingDate").value = todayIso();
  $$("[data-role-only]").forEach((link) => { if (link.dataset.roleOnly !== session.role) link.style.display = "none"; });
  $$(".nav-link, .text-button").forEach((button) => button.addEventListener("click", () => {
    const sectionId = button.dataset.section;
    if (!sectionId) return;
    $$(".app-section").forEach((section) => section.classList.remove("active"));
    document.getElementById(sectionId)?.classList.add("active");
    $$(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.section === sectionId));
    const titleMap = { dashboardSection: "Dashboard Overview", createLabelSection: "Create FG Label", labelPreviewSection: "Label Preview", productionSection: "Production Report", deliverySection: "Delivery Note", reportsSection: "Manager Reports", adminSection: "Admin Panel" };
    if ($("#pageTitle")) $("#pageTitle").textContent = titleMap[sectionId] || "FG Label Management";
  }));

  // Holds the label currently being edited/generated so preview, print, and cancel stay in sync.
  let currentLabel = {};
  const itemCodeInput = $("#itemCode");
  itemCodeInput?.addEventListener("input", () => { fillFromItemCode(itemCodeInput); currentLabel = collectLabelData(session); updateLabelPreview(currentLabel); });
  $$("#labelForm input").forEach((input) => input.addEventListener("input", () => { currentLabel = collectLabelData(session); updateLabelPreview(currentLabel); }));

  // Creates the QR payload string used later by stores receipt and dispatch scanning.
  $("#generateQrBtn")?.addEventListener("click", () => {
    const fields = ["#customerName", "#itemName", "#itemCode", "#bpCode", "#quantityPerBox"].map((id) => $(id));
    if (!fields.every((field) => validateField(field, "This field is required."))) return showToast("Please complete label details before generating QR.", "error");
    currentLabel = collectLabelData(session);
    currentLabel.createdAt = new Date().toISOString();
    currentLabel.qr = `${currentLabel.customerName}|${currentLabel.itemCode}|${currentLabel.quantity}|${currentLabel.createdAt}|${session.fullName}`;
    currentLabel.status = "shopfloor";
    updateLabelPreview(currentLabel);
    showToast("Unique QR code generated for label preview.", "success");
  });

  // Saves the generated label to storage once and opens the browser print flow.
  $("#printLabelBtn")?.addEventListener("click", () => {
    if (!currentLabel.qr) return showToast("Generate QR before printing the label.", "warning");
    const labels = getData("labels");
    if (!labels.some((entry) => entry.qr === currentLabel.qr)) {
      labels.unshift(currentLabel);
      setData("labels", labels);
    }
    renderReports(); updateDashboardMetrics(); showToast("Label saved and ready for print.", "success"); window.print();
  });

  // Moves the active label into the cancellation log and resets the form/preview state.
  const cancelLabel = () => {
    if (!currentLabel.qr) return showToast("No active label available to cancel.", "warning");
    const cancelled = getData("cancelled");
    cancelled.unshift({ qr: currentLabel.qr, date: todayIso(), reason: "User cancelled label", count: 1 });
    setData("cancelled", cancelled);
    $("#labelForm")?.reset();
    if ($("#checkedBy")) $("#checkedBy").value = session.fullName;
    if ($("#manufacturingDate")) $("#manufacturingDate").value = todayIso();
    currentLabel = collectLabelData(session);
    updateLabelPreview(currentLabel);
    renderReports();
    showToast("Label cancelled successfully.", "warning");
  };
  $("#cancelLabelBtn")?.addEventListener("click", () => openConfirmModal({ title: "Cancel Label", message: "This label will be marked cancelled and removed from the active print flow.", onConfirm: cancelLabel }));
  $("#cancelPreviewBtn")?.addEventListener("click", () => openConfirmModal({ title: "Cancel Preview", message: "Do you want to cancel this label from the preview screen?", onConfirm: cancelLabel }));
  $("#downloadPdfBtn")?.addEventListener("click", () => showToast("PDF download simulated for frontend demo.", "info"));
  $("#printPreviewBtn")?.addEventListener("click", () => window.print());

  // Stores receipt scan: validates the QR, blocks duplicates, and moves the label into stores.
  $("#addProductionScanBtn")?.addEventListener("click", () => {
    const input = $("#productionScanInput");
    const parsed = parseQrValue(input.value.trim());
    if (!parsed) return showToast("Invalid QR value. Use the generated label QR format.", "error");
    const labels = getData("labels");
    const production = getData("production");
    if (production.some((entry) => entry.qr === parsed.qr)) return showToast("Duplicate QR detected. This box is already received.", "warning");
    if (!labels.find((entry) => entry.qr === parsed.qr)) return showToast("QR not found in generated labels. Unchecked parts cannot enter stores.", "error");
    production.unshift(parsed); setData("production", production);
    setData("labels", labels.map((entry) => entry.qr === parsed.qr ? { ...entry, status: "stores" } : entry));
    input.value = ""; renderProductionTable(); renderReports(); updateDashboardMetrics(); showToast("Box received in stores successfully.", "success");
  });
  $("#generateExcelBtn")?.addEventListener("click", () => showToast("Excel report generation simulated.", "info"));

  // Dispatch scan: validates vehicle + QR, blocks invalid entries, and builds the delivery note.
  $("#addDeliveryScanBtn")?.addEventListener("click", () => {
    const scanInput = $("#deliveryScanInput");
    const vehicleNumber = $("#vehicleNumber");
    if (!vehicleNumber.value.trim()) {
      validateField(vehicleNumber, "Vehicle number is required.");
      return showToast("Enter vehicle number before loading boxes.", "error");
    }
    const parsed = parseQrValue(scanInput.value.trim());
    if (!parsed) return showToast("Invalid QR scanned for dispatch.", "error");
    const production = getData("production");
    const delivery = getData("delivery");
    if (!production.some((entry) => entry.qr === parsed.qr)) return showToast("Boxes without production entry are not allowed for dispatch.", "error");
    if (delivery.some((entry) => entry.qr === parsed.qr)) return showToast("This QR code was already loaded earlier. Duplicate dispatch blocked.", "warning");
    delivery.unshift({ ...parsed, vehicleNumber: vehicleNumber.value.trim().toUpperCase(), supervisorName: session.fullName, status: "loaded" });
    setData("delivery", delivery);
    scanInput.value = ""; renderDeliveryTable(); renderReports(); updateDashboardMetrics(); showToast("Box added to delivery note.", "success");
  });
  $("#generateDeliveryBtn")?.addEventListener("click", () => showToast("Delivery note generated successfully.", "success"));

  // Initial render keeps dashboard sections populated on first page load.
  renderProductionTable();
  renderDeliveryTable();
  renderReports();
  updateDashboardMetrics();
  updateLabelPreview(collectLabelData(session));
}

// Boots the app after HTML is ready, then activates whichever page handlers match the current page.
document.addEventListener("DOMContentLoaded", () => {
  initStorage();
  bindPasswordToggles();
  handleLoginPage();
  handleRegisterPage();
  handleDashboardPage();
  if (window.lucide?.createIcons) window.lucide.createIcons();
});
