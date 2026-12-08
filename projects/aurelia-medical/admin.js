let activeTab = "queue";
let statusFilter = "All";

function renderAdminKpis() {
  const appts = getAppointmentsStore();
  const docs = getDoctorsStore();
  const active = appts.filter(a => a.status !== "Cancelled");
  const checkedIn = appts.filter(a => a.status === "Checked-In").length;
  const telehealth = active.filter(a => a.visitType === "Telehealth").length;
  const revenue = active.reduce((sum, a) => sum + (a.fee || 0), 0);
  const availDocs = docs.filter(d => d.status === "Available").length;

  document.getElementById("admin-kpis").innerHTML = `
    <div class="kpi-cell">
      <small>Active Appointments</small>
      <strong>${active.length}</strong>
    </div>
    <div class="kpi-cell">
      <small>Checked-In / Telehealth</small>
      <strong>${checkedIn} / ${telehealth}</strong>
    </div>
    <div class="kpi-cell">
      <small>Doctors On Duty</small>
      <strong>${availDocs} / ${docs.length}</strong>
    </div>
    <div class="kpi-cell">
      <small>Projected Consult Revenue</small>
      <strong>₹${revenue.toLocaleString("en-IN")}</strong>
    </div>
  `;
}

function renderQueuePanel() {
  const all = getAppointmentsStore();
  const rows = all.filter(a => statusFilter === "All" || a.status === statusFilter);

  document.getElementById("admin-panel").innerHTML = `
    <div class="roster-toolbar">
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${["All", "Confirmed", "Checked-In", "Completed", "Cancelled"].map(st => `
          <button type="button" class="pick-btn" aria-pressed="${statusFilter === st}" onclick="setStatusFilter('${st}')">${st}</button>
        `).join("")}
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" class="btn" onclick="exportQueueCsv()">Export CSV</button>
        <button type="button" class="btn" style="color:var(--signal);" onclick="resetHospitalDemo()">Reset Data</button>
      </div>
    </div>
    <div style="overflow-x:auto;">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Pass ID</th>
            <th>Patient</th>
            <th>Specialist &amp; Dept</th>
            <th>Schedule</th>
            <th>Urgency</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(a => `
            <tr>
              <td style="font-family:var(--mono);font-weight:700;">${a.id}</td>
              <td><strong>${a.patientName}</strong><br><span style="font-size:12px;color:var(--muted);">${a.phone}</span></td>
              <td><strong>${a.doctorName}</strong><br><span style="font-size:12px;color:var(--muted);">${a.dept} · ${a.visitType}</span></td>
              <td style="font-family:var(--mono);font-size:12px;">${a.date}<br>${a.slot}</td>
              <td style="font-family:var(--mono);font-weight:700;color:${a.urgency === 'URGENT' ? 'var(--signal)' : 'var(--ink)'};">${a.urgency}</td>
              <td><span class="status-tag ${a.status === 'Cancelled' ? 'cancelled' : a.status === 'Checked-In' ? 'checked-in' : ''}">${a.status}</span></td>
              <td>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  ${a.status === "Confirmed" ? `<button type="button" class="pick-btn" onclick="setApptStatus('${a.id}','Checked-In')">Check In</button>` : ""}
                  ${a.status === "Checked-In" ? `<button type="button" class="pick-btn" onclick="setApptStatus('${a.id}','Completed')">Complete</button>` : ""}
                  ${a.status !== "Cancelled" && a.status !== "Completed" ? `<button type="button" class="pick-btn" style="color:var(--signal);" onclick="setApptStatus('${a.id}','Cancelled')">Cancel</button>` : ""}
                </div>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderRosterPanel() {
  const docs = getDoctorsStore();
  document.getElementById("admin-panel").innerHTML = `
    <div class="doctors-grid">
      ${docs.map(d => `
        <article class="doc-card">
          <div class="doc-top">
            <img class="doc-avatar" src="${d.photo}" alt="${d.name}">
            <div>
              <div class="doc-dept">${d.deptLabel}</div>
              <h3 class="doc-name">${d.name}</h3>
              <div class="doc-cred">${d.wing}</div>
            </div>
          </div>
          <div class="doc-meta-row">
            <span class="status-dot ${d.status !== 'Available' ? 'busy' : ''}"><i></i>${d.status}</span>
            <strong>₹${d.fee.toLocaleString("en-IN")}</strong>
          </div>
          <label class="field-label">
            Duty Status (Syncs Live)
            <select class="field-input" onchange="updateDocStatus('${d.id}', this.value)">
              ${["Available", "In Surgery", "On Leave"].map(st => `<option value="${st}" ${d.status === st ? "selected" : ""}>${st}</option>`).join("")}
            </select>
          </label>
        </article>
      `).join("")}
    </div>
  `;
}

function renderAdmin() {
  renderAdminKpis();
  document.querySelectorAll(".admin-tab").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tab === activeTab)));
  if (activeTab === "queue") renderQueuePanel();
  else renderRosterPanel();
}

function setStatusFilter(st) {
  statusFilter = st;
  renderAdmin();
}

function setApptStatus(id, status) {
  const list = getAppointmentsStore().map(a => a.id === id ? { ...a, status } : a);
  saveAppointmentsStore(list);
  renderAdmin();
}

function updateDocStatus(id, status) {
  const docs = getDoctorsStore().map(d => d.id === id ? { ...d, status } : d);
  saveDoctorsStore(docs);
  renderAdmin();
}

function exportQueueCsv() {
  const rows = getAppointmentsStore();
  const csv = ["PassID,Patient,Phone,Doctor,Department,VisitType,Date,Slot,Urgency,Status,Fee"]
    .concat(rows.map(r => `"${r.id}","${r.patientName}","${r.phone}","${r.doctorName}","${r.dept}","${r.visitType}","${r.date}","${r.slot}","${r.urgency}","${r.status}",${r.fee}`))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "aurelia-appointments.csv";
  a.click();
}

function resetHospitalDemo() {
  localStorage.removeItem("aurelia_appointments");
  localStorage.removeItem("aurelia_doctors");
  renderAdmin();
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".admin-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      activeTab = btn.dataset.tab;
      renderAdmin();
    });
  });
  renderAdmin();
});
