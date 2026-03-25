const storageKeys = { session: "fg-session", labels: "fg-labels", production: "fg-production", delivery: "fg-delivery", cancelled: "fg-cancelled" };
const roleMap = { quality: "Quality Inspector", stores: "Store Supervisor", dispatch: "Dispatch Supervisor", manager: "Manager", admin: "Admin" };
const roleIdMap = { 1: "quality", 2: "stores", 3: "dispatch", 4: "manager", 5: "admin" };
const demoUsers = [
  { userId: 1, fullName: "Rahul Sharma", username: "rahul.qc", role: "quality" },
  { userId: 2, fullName: "Vikas Mehta", username: "vikas.store", role: "stores" },
  { userId: 3, fullName: "Neha Verma", username: "neha.dispatch", role: "dispatch" },
  { userId: 4, fullName: "Arjun Nair", username: "arjun.manager", role: "manager" },
  { userId: 5, fullName: "Admin User", username: "admin", role: "admin" }
];
const customers = [
  { CustomerId: 1, CustomerName: "Tata Motors" },
  { CustomerId: 2, CustomerName: "Mahindra Auto" },
  { CustomerId: 3, CustomerName: "Ashok Leyland" }
];
const parts = [
  { PartId: 101, PartName: "Control Arm Assembly", PartCode: "FGX12045", BPCode: "BP-3401", CustomerId: 1, StandardPackQty: 24 },
  { PartId: 102, PartName: "Stabilizer Link Kit", PartCode: "FGX12078", BPCode: "BP-3415", CustomerId: 1, StandardPackQty: 30 },
  { PartId: 201, PartName: "Bracket Set", PartCode: "FGZ22091", BPCode: "BP-2250", CustomerId: 2, StandardPackQty: 18 },
  { PartId: 202, PartName: "Mounting Plate", PartCode: "FGZ22105", BPCode: "BP-2294", CustomerId: 2, StandardPackQty: 20 },
  { PartId: 301, PartName: "Drive Housing", PartCode: "FGH33011", BPCode: "BP-4128", CustomerId: 3, StandardPackQty: 12 },
  { PartId: 302, PartName: "Axle Cover", PartCode: "FGH33044", BPCode: "BP-4180", CustomerId: 3, StandardPackQty: 16 }
];
const itemMaster = parts.reduce((acc, item) => {
  acc[item.PartCode] = { itemName: item.PartName, packSize: item.StandardPackQty, bpCode: item.BPCode };
  return acc;
}, {});

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const getData = (key) => JSON.parse(localStorage.getItem(storageKeys[key]) || "[]");
const setData = (key, value) => localStorage.setItem(storageKeys[key], JSON.stringify(value));
const getSession = () => JSON.parse(sessionStorage.getItem(storageKeys.session) || "null");
const setSession = (user) => sessionStorage.setItem(storageKeys.session, JSON.stringify(user));
const todayIso = () => new Date().toISOString().split("T")[0];
const formatDateTime = (value) => value ? `${new Date(value).toLocaleDateString("en-GB")} ${new Date(value).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}` : "--";
const formatDateOnly = (value) => value ? new Date(value).toLocaleDateString("en-GB") : "--";
const getCurrentUserDetails = () => {
  const session = getSession();
  return demoUsers.find((user) => user.username === session?.username) || demoUsers[0];
};

const seedData = {
  labels: [
    { LabelId: 1, QRCode: "QR123", PartId: 101, Quantity: 24, ManufacturingDate: todayIso(), CreatedByUserId: 1, CancelledByUserId: null, CancelledDateTime: null, CustomerName: "Tata Motors", CreatedDateTime: `${todayIso()}T09:20:15`, PartName: "Control Arm Assembly", PartCode: "FGX12045", BPCode: "BP-3401", status: "shopfloor", qr: "QR123", customerName: "Tata Motors", itemName: "Control Arm Assembly", itemCode: "FGX12045", bpCode: "BP-3401", quantity: 24, checkedBy: "Rahul Sharma", manufacturingDate: todayIso(), createdAt: `${todayIso()}T09:20:15`, isscannedinstore: 0, storescandatetime: null },
    { LabelId: 2, QRCode: "QR124", PartId: 201, Quantity: 18, ManufacturingDate: todayIso(), CreatedByUserId: 1, CancelledByUserId: 1, CancelledDateTime: `${todayIso()}T14:10:00`, CustomerName: "Mahindra Auto", CreatedDateTime: `${todayIso()}T10:11:42`, PartName: "Bracket Set", PartCode: "FGZ22091", BPCode: "BP-2250", status: "cancelled", qr: "QR124", customerName: "Mahindra Auto", itemName: "Bracket Set", itemCode: "FGZ22091", bpCode: "BP-2250", quantity: 18, checkedBy: "Rahul Sharma", manufacturingDate: todayIso(), createdAt: `${todayIso()}T10:11:42`, isscannedinstore: 1, storescandatetime: `${todayIso()}T12:05:00` },
    { LabelId: 3, QRCode: "QR125", PartId: 301, Quantity: 12, ManufacturingDate: "2026-03-24", CreatedByUserId: 1, CancelledByUserId: null, CancelledDateTime: null, CustomerName: "Ashok Leyland", CreatedDateTime: "2026-03-24T16:31:07", PartName: "Drive Housing", PartCode: "FGH33011", BPCode: "BP-4128", status: "stores", qr: "QR125", customerName: "Ashok Leyland", itemName: "Drive Housing", itemCode: "FGH33011", bpCode: "BP-4128", quantity: 12, checkedBy: "Rahul Sharma", manufacturingDate: "2026-03-24", createdAt: "2026-03-24T16:31:07", isscannedinstore: 1, storescandatetime: "2026-03-24T18:15:00" }
  ],
  production: [{ qr: "QR124", itemCode: "FGZ22091", quantity: 18, timestamp: "2026-03-24T10:11:42", generatedBy: "Rahul Sharma" }],
  delivery: [{ vehicleNumber: "MH12AB1234", supervisorName: "Neha Verma", qr: "QR124", itemCode: "FGZ22091", quantity: 18, timestamp: "2026-03-24T10:11:42", status: "loaded" }],
  cancelled: [{ qr: "QR124", date: todayIso(), reason: "Damaged print", count: 1 }]
};

function initStorage() {
  Object.entries(seedData).forEach(([key, value]) => {
    if (!localStorage.getItem(storageKeys[key])) localStorage.setItem(storageKeys[key], JSON.stringify(value));
  });
}

function showToast(message, type = "info") {
  const container = $("#toastContainer");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

function validateField(field, message) {
  const wrapper = field?.closest(".field");
  const error = wrapper?.querySelector(".error-text");
  if (!field || !field.value.trim()) {
    wrapper?.classList.add("has-error");
    if (error) error.textContent = message;
    return false;
  }
  wrapper?.classList.remove("has-error");
  if (error) error.textContent = "";
  return true;
}

function setButtonLoading(button, loading) {
  if (!button) return;
  button.classList.toggle("loading", loading);
  button.disabled = loading;
}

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

function handleLoginPage() {
  const form = $("#loginForm");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = $("#loginUsername");
    const password = $("#loginPassword");
    const role = $("#loginRole");
    const errorMessage = $("#loginErrorMessage");
    const button = form.querySelector('button[type="submit"]');
    const valid = [validateField(username, "Username is required."), validateField(password, "Password is required."), validateField(role, "Please choose a role.")].every(Boolean);
    if (errorMessage) errorMessage.textContent = "";
    if (!valid) {
      if (errorMessage) errorMessage.textContent = "Please correct the highlighted login fields.";
      return showToast("Please correct the highlighted login fields.", "error");
    }
    setButtonLoading(button, true);
    setTimeout(() => {
      setButtonLoading(button, false);
      const selectedRole = roleIdMap[role.value];
      const matchedUser = demoUsers.find((entry) => entry.username === username.value.trim()) || demoUsers.find((entry) => entry.role === selectedRole) || demoUsers[0];
      setSession({ userId: matchedUser.userId, fullName: matchedUser.fullName, username: matchedUser.username, role: selectedRole, roleId: Number(role.value) });
      showToast(`Opening ${roleMap[selectedRole]} workspace for ${matchedUser.fullName}.`, "success");
      if (selectedRole === "quality") window.location.href = "dashboard.html";
      else if (selectedRole === "stores") window.location.href = "store-dashboard.html";
      else window.location.href = "dashboard.html";
    }, 800);
  });
}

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
      setSession({ userId: Date.now(), fullName: fullName.value.trim(), username: username.value.trim(), role: role.value });
      showToast(`Opening ${roleMap[role.value]} workspace for ${fullName.value.trim()}.`, "success");
      if (role.value === "quality") window.location.href = "dashboard.html";
      else if (role.value === "stores") window.location.href = "store-dashboard.html";
      else window.location.href = "dashboard.html";
    }, 800);
  });
}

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
  Object.entries(mapping).forEach(([id, value]) => {
    const node = document.getElementById(id);
    if (node) node.textContent = value;
  });
  const meta = data.qr ? `QR: ${data.qr}` : "QR pending generation";
  if ($("#previewQrMeta")) $("#previewQrMeta").textContent = meta;
  if ($("#fullPreviewQrMeta")) $("#fullPreviewQrMeta").textContent = meta;
  drawMockQr($("#labelQrCanvas"), data.qr || "FG-LABEL");
  drawMockQr($("#fullLabelQrCanvas"), data.qr || "FG-LABEL");
}

function setFieldAvailability(field, enabled) {
  if (!field) return;
  field.disabled = !enabled;
}

function populateSelectOptions(select, options, placeholder) {
  if (!select) return;
  select.innerHTML = [`<option value="">${placeholder}</option>`, ...options.map((option) => `<option value="${option}">${option}</option>`)].join("");
}

function resetItemDependentFields() {
  const itemName = $("#itemName");
  const itemCode = $("#itemCode");
  const bpCode = $("#bpCode");
  const quantity = $("#quantityPerBox");
  if (itemName) {
    populateSelectOptions(itemName, [], "Select item");
    itemName.value = "";
  }
  if (itemCode) itemCode.value = "";
  if (bpCode) bpCode.value = "";
  if (quantity) quantity.value = "";
  setFieldAvailability(itemName, false);
  setFieldAvailability(itemCode, false);
  setFieldAvailability(bpCode, false);
  setFieldAvailability(quantity, false);
}

function populateCustomerOptions() {
  populateSelectOptions($("#customerName"), customers.map((customer) => customer.CustomerName), "Select customer");
}

function populateItemsForCustomer(customerName) {
  const customer = customers.find((entry) => entry.CustomerName === customerName);
  const items = parts.filter((item) => item.CustomerId === customer?.CustomerId);
  populateSelectOptions($("#itemName"), items.map((item) => item.PartName), "Select item");
  setFieldAvailability($("#itemName"), items.length > 0);
  setFieldAvailability($("#itemCode"), false);
  setFieldAvailability($("#bpCode"), false);
  setFieldAvailability($("#quantityPerBox"), false);
}

function getSelectedCustomerItem(customerName, itemName) {
  const customer = customers.find((entry) => entry.CustomerName === customerName);
  return parts.find((item) => item.CustomerId === customer?.CustomerId && item.PartName === itemName) || null;
}

function fillSelectedItemDetails(customerName, itemName) {
  const selectedItem = getSelectedCustomerItem(customerName, itemName);
  if (!selectedItem) {
    if ($("#itemCode")) $("#itemCode").value = "";
    if ($("#bpCode")) $("#bpCode").value = "";
    if ($("#quantityPerBox")) $("#quantityPerBox").value = "";
    setFieldAvailability($("#itemCode"), false);
    setFieldAvailability($("#bpCode"), false);
    setFieldAvailability($("#quantityPerBox"), false);
    return;
  }
  if ($("#itemCode")) $("#itemCode").value = selectedItem.PartCode;
  if ($("#bpCode")) $("#bpCode").value = selectedItem.BPCode;
  if ($("#quantityPerBox")) $("#quantityPerBox").value = selectedItem.StandardPackQty;
  setFieldAvailability($("#itemCode"), true);
  setFieldAvailability($("#bpCode"), true);
  setFieldAvailability($("#quantityPerBox"), true);
}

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

function parseQrValue(value) {
  const partsValue = value.split("|");
  if (partsValue.length === 5) {
    const [customerName, itemCode, quantity, timestamp, generatedBy] = partsValue;
    if (!customerName || !itemCode || Number.isNaN(Number(quantity)) || Number.isNaN(new Date(timestamp).getTime())) return null;
    return { customerName, itemCode, quantity: Number(quantity), timestamp, generatedBy, qr: value };
  }
  if (partsValue.length === 4) {
    const [itemCode, quantity, timestamp, generatedBy] = partsValue;
    if (!itemCode || Number.isNaN(Number(quantity)) || Number.isNaN(new Date(timestamp).getTime())) return null;
    return { customerName: "", itemCode, quantity: Number(quantity), timestamp, generatedBy, qr: value };
  }
  return null;
}

function renderRows(targetId, rows, template, emptyId) {
  const tbody = document.getElementById(targetId);
  if (!tbody) return;
  tbody.innerHTML = rows.map(template).join("");
  const empty = emptyId ? document.getElementById(emptyId) : null;
  if (empty) empty.classList.toggle("hidden", rows.length > 0);
}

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

function renderReports() {
  const labels = getData("labels");
  const cancelled = getData("cancelled");
  const deliveries = getData("delivery");
  renderRows("shopfloorReportBody", labels.filter((row) => row.status === "shopfloor"), (row) => `<tr><td>${row.itemCode}</td><td>${row.quantity}</td><td><span class="soft-tag">${row.status}</span></td></tr>`);
  renderRows("cancelledReportBody", cancelled, (row) => `<tr><td>${row.date}</td><td>${row.count}</td><td>${row.reason}</td></tr>`);
  renderRows("storeInventoryBody", labels.filter((row) => row.status === "stores"), (row) => `<tr><td>${row.itemCode}</td><td>${row.quantity}</td><td>${Math.max(0, Math.floor((Date.now() - new Date(row.createdAt).getTime()) / 86400000))} day(s)</td></tr>`);
  renderRows("deliveryReportBody", deliveries, (row) => `<tr><td>${row.vehicleNumber}</td><td>${row.quantity}</td><td><span class="soft-tag">${row.status}</span></td></tr>`);
  renderRows("userTableBody", demoUsers, (row) => `<tr><td>${row.fullName}</td><td>${row.username}</td><td>${roleMap[row.role]}</td><td><span class="soft-tag">Active</span></td></tr>`);
  if ($("#systemLogs")) $("#systemLogs").innerHTML = ["Label generated for FGX12045 by Rahul Sharma", "Stores receipt completed for FGZ22091", "Delivery note created for MH12AB1234", "Admin reviewed item master data"].map((entry, index) => `<div class="log-entry"><strong>${index + 1}</strong><p>${entry}</p></div>`).join("");
  if ($("#itemMasterBody")) $("#itemMasterBody").innerHTML = Object.entries(itemMaster).map(([code, item]) => `<tr><td>${code}</td><td>${item.itemName}</td><td>${item.packSize}</td></tr>`).join("");
}

function renderProductionTable() {
  renderRows("productionTableBody", getData("production"), (row) => `<tr><td>${row.itemCode}</td><td>${row.quantity}</td><td>${formatDateTime(row.timestamp)}</td><td>${row.generatedBy}</td></tr>`, "productionEmptyState");
}

function renderDeliveryTable() {
  const delivery = getData("delivery");
  renderRows("deliveryTableBody", delivery, (row) => `<tr><td>${row.itemCode}</td><td>${row.quantity}</td><td>${formatDateTime(row.timestamp)}</td></tr>`, "deliveryEmptyState");
  summarizeDelivery(delivery);
}

function updateDashboardMetrics() {
  const labels = getData("labels");
  const currentUser = getCurrentUserDetails();
  const today = todayIso();
  const myLabels = labels.filter((entry) => entry.CreatedByUserId === currentUser.userId);
  const setMetric = (id, value) => {
    const node = document.getElementById(id);
    if (node) node.textContent = value;
  };
  setMetric("metricTodayCreated", myLabels.filter((entry) => entry.ManufacturingDate === today).length);
  setMetric("metricTodayCancelled", myLabels.filter((entry) => entry.CancelledDateTime && entry.CancelledDateTime.startsWith(today)).length);
  setMetric("metricOverallCreated", myLabels.length);
  setMetric("metricOverallCancelled", myLabels.filter((entry) => entry.CancelledDateTime).length);
}

function cancelExistingLabel(qrCode) {
  const currentUser = getCurrentUserDetails();
  const cancelled = getData("cancelled");
  cancelled.unshift({ qr: qrCode, date: todayIso(), reason: "User cancelled label", count: 1 });
  setData("cancelled", cancelled);
  setData("labels", getData("labels").map((entry) => {
    const entryQr = entry.qr || entry.QRCode;
    if (entryQr !== qrCode) return entry;
    return {
      ...entry,
      CancelledByUserId: currentUser.userId,
      CancelledDateTime: new Date().toISOString(),
      status: "cancelled"
    };
  }));
}

function renderLabelStatusSummary() {
  const currentUser = getCurrentUserDetails();
  const myLabels = getData("labels").filter((entry) => entry.CreatedByUserId === currentUser.userId);
  const rows = myLabels
    .sort((a, b) => new Date(b.CreatedDateTime || b.createdAt || 0) - new Date(a.CreatedDateTime || a.createdAt || 0))
    .map((entry) => {
      const qrCode = entry.QRCode || entry.qr || "--";
      const createdDate = entry.CreatedDateTime || entry.createdAt || entry.ManufacturingDate || entry.manufacturingDate || "";
      const reachedStore = Number(entry.isscannedinstore ?? 0) === 1;
      const isCancelled = Boolean(entry.CancelledDateTime);
      return {
        labelId: entry.LabelId || entry.labelid || "--",
        qrCode,
        createdDate,
        reachedStore,
        isCancelled
      };
    });
  renderRows(
    "labelStatusSummaryBody",
    rows,
    (row) => `<tr>
      <td>${row.labelId}</td>
      <td>${formatDateTime(row.createdDate)}</td>
      <td>${row.reachedStore || row.isCancelled ? `<span class="soft-tag">${row.isCancelled ? "Cancelled" : "In Store"}</span>` : `<button type="button" class="btn btn-danger summary-action-btn" data-cancel-label="${row.qrCode}">Cancel Label</button>`}</td>
    </tr>`,
    "labelStatusSummaryEmptyState"
  );
}

function bindLabelStatusActions() {
  const summaryBody = $("#labelStatusSummaryBody");
  if (!summaryBody || summaryBody.dataset.bound === "true") return;
  summaryBody.dataset.bound = "true";
  summaryBody.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-cancel-label]");
    if (!trigger) return;
    const qrCode = trigger.dataset.cancelLabel;
    openConfirmModal({
      title: "Cancel Label",
      message: "This label has not reached the store yet. Do you want to cancel it?",
      onConfirm: () => {
        cancelExistingLabel(qrCode);
        updateDashboardMetrics();
        renderLabelStatusSummary();
        renderReports();
        showToast("Label cancelled successfully.", "warning");
      }
    });
  });
}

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
  $("#modalConfirmBtn").onclick = () => {
    cleanup();
    onConfirm?.();
  };
  $("#modalCancelBtn").onclick = cleanup;
}

function bindQualityNav(session) {
  if (session.role !== "quality") return;
  $$("[data-quality-page]").forEach((link) => {
    link.style.display = "inline-flex";
    link.addEventListener("click", () => {
      window.location.href = link.dataset.qualityPage;
    });
  });
}

function bindStoreNav(session) {
  if (session.role !== "stores") return;
  $$("[data-store-page]").forEach((link) => {
    link.style.display = "inline-flex";
    link.addEventListener("click", () => {
      window.location.href = link.dataset.storePage;
    });
  });
}

function isSameDay(value, compareDate = new Date()) {
  if (!value) return false;
  return new Date(value).toDateString() === compareDate.toDateString();
}

function getStoreLabelRows() {
  return getData("labels").map((label) => ({
    labelid: label.labelid ?? label.LabelId,
    qrcode: label.qrcode ?? label.QRCode ?? label.qr,
    partid: label.partid ?? label.PartId,
    quantity: label.quantity ?? label.Quantity,
    customername: label.customername ?? label.CustomerName,
    partname: label.partname ?? label.PartName ?? label.itemName,
    isscannedinstore: Number(label.isscannedinstore ?? 0),
    storescandatetime: label.storescandatetime ?? null
  }));
}

function getStoreSummary() {
  const rows = getStoreLabelRows();
  return {
    today: rows.filter((row) => row.isscannedinstore === 1 && isSameDay(row.storescandatetime)).length,
    overall: rows.filter((row) => row.isscannedinstore === 1).length
  };
}

function getScannedStoreRows() {
  return getStoreLabelRows()
    .filter((row) => row.isscannedinstore === 1 && row.storescandatetime)
    .sort((a, b) => new Date(b.storescandatetime) - new Date(a.storescandatetime));
}

function renderStoreDashboard() {
  const summary = getStoreSummary();
  const todayNode = $("#storeMetricToday");
  const overallNode = $("#storeMetricOverall");
  if (todayNode) todayNode.textContent = summary.today;
  if (overallNode) overallNode.textContent = summary.overall;
  renderRows("storeScannedListBody", getScannedStoreRows(), (row) => `<tr><td>${row.qrcode}</td><td>${row.customername}</td><td>${row.partname}</td><td>${row.quantity}</td><td>${formatDateTime(row.storescandatetime)}</td></tr>`, "storeScannedEmptyState");
}

function renderStoreScanResults() {
  renderRows("storeScanResultBody", getScannedStoreRows(), (row) => `<tr><td>${row.qrcode}</td><td>${row.customername}</td><td>${row.partname}</td><td>${row.quantity}</td><td>${formatDateTime(row.storescandatetime)}</td></tr>`, "storeScanEmptyState");
}

function saveStoreScan(qrCode) {
  let foundLabel = null;
  const updated = getData("labels").map((label) => {
    const currentQr = label.qrcode ?? label.QRCode ?? label.qr;
    if (currentQr !== qrCode) return label;
    const scanTime = new Date().toISOString();
    foundLabel = { ...label, isscannedinstore: 1, storescandatetime: scanTime, status: "stores" };
    return foundLabel;
  });
  setData("labels", updated);
  return foundLabel;
}

function handleStoreScanSubmit(value) {
  const qrCode = value.trim();
  if (!qrCode) {
    showToast("Enter or scan a QR code first.", "error");
    return false;
  }
  const label = getStoreLabelRows().find((row) => row.qrcode === qrCode);
  if (!label) {
    showToast("Invalid QR Code", "error");
    return false;
  }
  if (label.isscannedinstore === 1) {
    showToast("QR already scanned before", "warning");
    return false;
  }
  saveStoreScan(qrCode);
  renderStoreDashboard();
  renderStoreScanResults();
  renderReports();
  showToast("QR scanned successfully.", "success");
  return true;
}

function bindDashboardSummaryTabs() {
  const tabs = $$("[data-summary-view]");
  const panels = $$("[data-summary-panel]");
  if (!tabs.length || !panels.length) return;
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const view = tab.dataset.summaryView;
      tabs.forEach((entry) => {
        const active = entry === tab;
        entry.classList.toggle("active", active);
        entry.setAttribute("aria-selected", active ? "true" : "false");
      });
      panels.forEach((panel) => panel.classList.toggle("active", panel.dataset.summaryPanel === view));
    });
  });
}

function handleDashboardPage() {
  if (!document.body.classList.contains("dashboard-page")) return;
  const session = getSession() || { userId: 1, fullName: "Rahul Sharma", username: "rahul.qc", role: "quality" };
  if (!getSession()) setSession(session);
  if ($("#topUserName")) $("#topUserName").textContent = session.fullName;
  if ($("#topUserRole")) $("#topUserRole").textContent = roleMap[session.role];
  bindQualityNav(session);
  bindDashboardSummaryTabs();
  $$("[data-role-only]").forEach((link) => { if (link.dataset.roleOnly !== session.role) link.style.display = "none"; });
  renderProductionTable();
  renderDeliveryTable();
  renderReports();
  updateDashboardMetrics();
  renderLabelStatusSummary();
  bindLabelStatusActions();
}

function handleCreateLabelPage() {
  const form = $("#labelForm");
  if (!form) return;
  const session = getSession() || { userId: 1, fullName: "Rahul Sharma", username: "rahul.qc", role: "quality" };
  if (!getSession()) setSession(session);
  if ($("#topUserName")) $("#topUserName").textContent = session.fullName;
  if ($("#topUserRole")) $("#topUserRole").textContent = roleMap[session.role];
  if ($("#checkedBy")) $("#checkedBy").value = session.fullName;
  if ($("#manufacturingDate")) $("#manufacturingDate").valueAsDate = new Date();
  bindQualityNav(session);
  $$("[data-role-only]").forEach((link) => { if (link.dataset.roleOnly !== session.role) link.style.display = "none"; });

  let currentLabel = collectLabelData(session);
  populateCustomerOptions();
  resetItemDependentFields();
  updateLabelPreview(currentLabel);

  $("#customerName")?.addEventListener("change", () => {
    const customerField = $("#customerName");
    validateField(customerField, "Please choose a customer.");
    resetItemDependentFields();
    if (customerField.value) populateItemsForCustomer(customerField.value);
    currentLabel = collectLabelData(session);
    delete currentLabel.qr;
    updateLabelPreview(currentLabel);
  });
  $("#itemName")?.addEventListener("change", () => {
    validateField($("#itemName"), "Please choose an item.");
    fillSelectedItemDetails($("#customerName")?.value || "", $("#itemName")?.value || "");
    currentLabel = collectLabelData(session);
    delete currentLabel.qr;
    updateLabelPreview(currentLabel);
  });
  $$("#labelForm input").forEach((input) => input.addEventListener("input", () => {
    currentLabel = collectLabelData(session);
    updateLabelPreview(currentLabel);
  }));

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

  $("#printLabelBtn")?.addEventListener("click", () => {
    if (!currentLabel.qr) return showToast("Generate QR before printing the label.", "warning");
    const labels = getData("labels");
    if (!labels.some((entry) => entry.qr === currentLabel.qr || entry.QRCode === currentLabel.qr)) {
      const currentUser = getCurrentUserDetails();
      labels.unshift({
        ...currentLabel,
        LabelId: Date.now(),
        QRCode: currentLabel.qr,
        PartId: getSelectedCustomerItem(currentLabel.customerName, currentLabel.itemName)?.PartId || 0,
        Quantity: currentLabel.quantity,
        ManufacturingDate: currentLabel.manufacturingDate,
        CreatedByUserId: currentUser.userId,
        CancelledByUserId: null,
        CancelledDateTime: null,
        CustomerName: currentLabel.customerName,
        CreatedDateTime: currentLabel.createdAt,
        PartName: currentLabel.itemName,
        PartCode: currentLabel.itemCode,
        BPCode: currentLabel.bpCode
      });
      setData("labels", labels);
    }
    showToast("Label saved and ready for print.", "success");
    window.print();
  });

  const cancelLabel = () => {
    if (!currentLabel.qr) return showToast("No active label available to cancel.", "warning");
    const currentUser = getCurrentUserDetails();
    const cancelled = getData("cancelled");
    cancelled.unshift({ qr: currentLabel.qr, date: todayIso(), reason: "User cancelled label", count: 1 });
    setData("cancelled", cancelled);
    setData("labels", getData("labels").map((entry) => entry.qr === currentLabel.qr || entry.QRCode === currentLabel.qr ? { ...entry, CancelledByUserId: currentUser.userId, CancelledDateTime: new Date().toISOString(), status: "cancelled" } : entry));
    form.reset();
    populateCustomerOptions();
    resetItemDependentFields();
    if ($("#checkedBy")) $("#checkedBy").value = session.fullName;
    if ($("#manufacturingDate")) $("#manufacturingDate").valueAsDate = new Date();
    currentLabel = collectLabelData(session);
    updateLabelPreview(currentLabel);
    showToast("Label cancelled successfully.", "warning");
  };

  $("#cancelLabelBtn")?.addEventListener("click", () => openConfirmModal({ title: "Cancel Label", message: "This label will be marked cancelled and removed from the active print flow.", onConfirm: cancelLabel }));
  $("#cancelPreviewBtn")?.addEventListener("click", () => openConfirmModal({ title: "Cancel Preview", message: "Do you want to cancel this label from the preview screen?", onConfirm: cancelLabel }));
  $("#downloadPdfBtn")?.addEventListener("click", () => showToast("PDF download simulated for frontend demo.", "info"));
  $("#printPreviewBtn")?.addEventListener("click", () => window.print());
}

function handleStoreDashboardPage() {
  if (!document.body.classList.contains("store-dashboard-page")) return;
  const session = getSession() || { userId: 2, fullName: "Vikas Mehta", username: "vikas.store", role: "stores" };
  if (!getSession()) setSession(session);
  if ($("#topUserName")) $("#topUserName").textContent = session.fullName;
  if ($("#topUserRole")) $("#topUserRole").textContent = roleMap[session.role];
  bindStoreNav(session);
  $$("[data-role-only]").forEach((link) => { if (link.dataset.roleOnly !== session.role) link.style.display = "none"; });
  renderStoreDashboard();
}

function handleStoreScanPage() {
  if (!document.body.classList.contains("store-scan-page")) return;
  const session = getSession() || { userId: 2, fullName: "Vikas Mehta", username: "vikas.store", role: "stores" };
  if (!getSession()) setSession(session);
  if ($("#topUserName")) $("#topUserName").textContent = session.fullName;
  if ($("#topUserRole")) $("#topUserRole").textContent = roleMap[session.role];
  bindStoreNav(session);
  $$("[data-role-only]").forEach((link) => { if (link.dataset.roleOnly !== session.role) link.style.display = "none"; });

  const modal = $("#storeScanModal");
  const input = $("#qrInput");
  const video = $("#storeCameraVideo");
  const status = $("#storeCameraStatus");
  let stream = null;
  let scanFrameId = null;
  let detector = null;
  let scannerBusy = false;
  let detectionSupported = false;

  const setScannerStatus = (message) => {
    if (status) status.textContent = message;
  };
  const stopCamera = () => {
    if (scanFrameId) {
      cancelAnimationFrame(scanFrameId);
      scanFrameId = null;
    }
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      stream = null;
    }
    if (video) video.srcObject = null;
    scannerBusy = false;
  };
  const processScannedValue = (qrValue) => {
    if (!qrValue || scannerBusy) return;
    scannerBusy = true;
    if (input) input.value = qrValue;
    const success = handleStoreScanSubmit(qrValue);
    if (success) {
      closeModal();
      return;
    }
    scannerBusy = false;
  };
  const scanVideoFrame = async () => {
    if (!video || !detector || video.readyState < 2 || scannerBusy) {
      scanFrameId = requestAnimationFrame(scanVideoFrame);
      return;
    }
    try {
      const barcodes = await detector.detect(video);
      const qrMatch = barcodes.find((entry) => entry.rawValue);
      if (qrMatch?.rawValue) {
        processScannedValue(qrMatch.rawValue);
        return;
      }
    } catch (error) {
      setScannerStatus("Live scan is active, but QR detection is not available on this browser.");
      return;
    }
    scanFrameId = requestAnimationFrame(scanVideoFrame);
  };
  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setScannerStatus("Camera access is not supported on this browser. Use manual QR entry.");
      return;
    }
    try {
      detectionSupported = "BarcodeDetector" in window;
      detector = detectionSupported ? new window.BarcodeDetector({ formats: ["qr_code"] }) : null;
      stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" }
        },
        audio: false
      });
      if (video) {
        video.srcObject = stream;
        await video.play();
      }
      if (detectionSupported) {
        setScannerStatus("Camera is live. Point it at a QR code.");
      } else {
        setScannerStatus("Camera is live, but automatic QR detection is not supported on this browser. Use manual QR entry after viewing the code.");
      }
      scannerBusy = false;
      if (detectionSupported) scanFrameId = requestAnimationFrame(scanVideoFrame);
    } catch (error) {
      const isSecureContextIssue = window.isSecureContext === false;
      if (isSecureContextIssue) {
        setScannerStatus("Camera needs a secure page. Open this on localhost or HTTPS to use the webcam.");
      } else {
        setScannerStatus("Camera permission was blocked or unavailable. Use manual QR entry.");
      }
    }
  };
  const closeModal = () => {
    stopCamera();
    modal?.classList.remove("open");
    modal?.setAttribute("aria-hidden", "true");
    if (input) input.value = "";
    setScannerStatus("Camera will start when the scan window opens.");
  };
  const openModal = () => {
    modal?.classList.add("open");
    modal?.setAttribute("aria-hidden", "false");
    input?.focus();
    startCamera();
  };

  $("#showScanInputBtn")?.addEventListener("click", () => {
    openModal();
  });
  $("#closeStoreScanModalBtn")?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  $("#submitQrBtn")?.addEventListener("click", () => {
    const success = handleStoreScanSubmit(input?.value || "");
    if (success) closeModal();
    else input?.focus();
  });
  input?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const success = handleStoreScanSubmit(input.value || "");
    if (success) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal?.classList.contains("open")) closeModal();
  });
  renderStoreScanResults();
}

document.addEventListener("DOMContentLoaded", () => {
  initStorage();
  bindPasswordToggles();
  handleLoginPage();
  handleRegisterPage();
  handleDashboardPage();
  handleCreateLabelPage();
  handleStoreDashboardPage();
  handleStoreScanPage();
  if (window.lucide?.createIcons) window.lucide.createIcons();
});
