let activeDept = "all";
let activeVisit = "all";
let searchTerm = "";
let activeSymptomId = SYMPTOM_TRIAGE[0].id;

let bookingState = {
  doctorId: "",
  visitType: "In-Person",
  date: "",
  slot: "",
  urgency: "ROUTINE",
  rescheduleId: null
};

const DATES = (() => {
  const out = [];
  const base = new Date();
  for (let i = 0; i < 5; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const label = i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    out.push(label);
  }
  return out;
})();

function renderTriage() {
  const grid = document.getElementById("symptom-grid");
  const box = document.getElementById("triage-result");
  if (!grid || !box) return;

  grid.innerHTML = SYMPTOM_TRIAGE.map(s => `
    <button type="button" class="symptom-btn" data-sym="${s.id}" aria-pressed="${s.id === activeSymptomId}">
      <span>${s.label}</span>
      <span style="font-family:var(--mono);font-size:11px;">→</span>
    </button>
  `).join("");

  const cur = SYMPTOM_TRIAGE.find(s => s.id === activeSymptomId) || SYMPTOM_TRIAGE[0];
  const deptObj = DEPARTMENTS.find(d => d.id === cur.dept);
  const docs = getDoctorsStore().filter(d => d.dept === cur.dept && d.status === "Available");
  const topDoc = docs[0] || getDoctorsStore().find(d => d.dept === cur.dept);

  box.className = "triage-result" + (cur.urgency === "URGENT" ? " urgent" : "");
  box.innerHTML = `
    <div class="triage-meta">
      <span>PRIORITY: ${cur.urgency}</span>
      <span>EST. WAIT: ${cur.wait}</span>
    </div>
    <div>
      <strong style="font-family:var(--display);font-size:17px;">Recommended: ${deptObj ? deptObj.name : cur.dept}</strong>
      <p style="font-size:13px;color:var(--muted);margin-top:3px;">${cur.note}</p>
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-top:4px;">
      <span style="font-family:var(--mono);font-size:12px;">Matched: <strong>${topDoc ? topDoc.name : "Duty Specialist"}</strong></span>
      <button type="button" class="btn btn-cobalt" onclick="routeFromTriage('${cur.dept}', '${topDoc ? topDoc.id : ""}', '${cur.urgency}')">
        Book Recommended →
      </button>
    </div>
  `;
}

function routeFromTriage(deptId, doctorId, urgency) {
  activeDept = deptId;
  renderDepartments();
  renderDoctors();
  openBookingDialog(doctorId, urgency);
}

function renderDepartments() {
  const el = document.getElementById("dept-grid");
  if (!el) return;
  el.innerHTML = DEPARTMENTS.map(d => `
    <button type="button" class="dept-btn" data-dept="${d.id}" aria-pressed="${d.id === activeDept}">
      <span>${d.code}</span>
      <strong>${d.name}</strong>
    </button>
  `).join("");
}

function renderDoctors() {
  const grid = document.getElementById("doctors-grid");
  const countEl = document.getElementById("roster-count");
  if (!grid) return;

  const docs = getDoctorsStore().filter(d => {
    const matchDept = activeDept === "all" || d.dept === activeDept;
    const matchVisit = activeVisit === "all" || (activeVisit === "telehealth" ? d.telehealth : true);
    const q = searchTerm.trim().toLowerCase();
    const matchQuery = !q || d.name.toLowerCase().includes(q) || d.deptLabel.toLowerCase().includes(q) || d.languages.toLowerCase().includes(q);
    return matchDept && matchVisit && matchQuery;
  });

  if (countEl) countEl.textContent = `${docs.length} ${docs.length === 1 ? "specialist" : "specialists"} shown`;

  if (!docs.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;padding:40px;text-align:center;"><strong>No matching specialists found.</strong><p style="color:var(--muted);margin-top:6px;">Try clearing your search or switching specialty.</p></div>`;
    return;
  }

  grid.innerHTML = docs.map(d => `
    <article class="doc-card">
      <div class="doc-top">
        <img class="doc-avatar" src="${d.photo}" alt="${d.name}" loading="lazy">
        <div>
          <div class="doc-dept">${d.deptLabel}</div>
          <h3 class="doc-name">${d.name}</h3>
          <div class="doc-cred">${d.credentials}</div>
        </div>
      </div>
      <div class="doc-meta-row">
        <span class="status-dot ${d.status !== 'Available' ? 'busy' : ''}"><i></i>${d.status}</span>
        <span>${d.telehealth ? "In-Person · Video" : "In-Person Only"}</span>
      </div>
      <div style="display:flex;justify-content:space-between;font-family:var(--mono);font-size:12px;">
        <span>★ ${d.rating} (${d.reviews})</span>
        <strong>₹${d.fee.toLocaleString("en-IN")}</strong>
      </div>
      <div class="doc-actions">
        <button type="button" class="btn" onclick="openProfileDialog('${d.id}')">Profile</button>
        <button type="button" class="btn btn-cobalt" onclick="openBookingDialog('${d.id}')" ${d.status !== "Available" ? "disabled" : ""}>Book →</button>
      </div>
    </article>
  `).join("");
}

function openProfileDialog(docId) {
  const d = getDoctorsStore().find(x => x.id === docId);
  if (!d) return;
  const dlg = document.getElementById("profile-dialog");
  document.getElementById("profile-title").textContent = d.name;
  document.getElementById("profile-body").innerHTML = `
    <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;">
      <img class="doc-avatar" style="width:88px;height:88px;" src="${d.photo}" alt="${d.name}">
      <div>
        <div class="doc-dept">${d.deptLabel} · ${d.wing}</div>
        <strong style="font-family:var(--display);font-size:22px;display:block;margin-top:2px;">${d.name}</strong>
        <span style="font-size:13px;color:var(--muted);">${d.credentials}</span>
      </div>
    </div>
    <p style="font-size:14.5px;line-height:1.6;">${d.bio}</p>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
      <div class="doc-meta-row" style="display:block;"><small style="display:block;color:var(--muted);">Languages</small><strong>${d.languages}</strong></div>
      <div class="doc-meta-row" style="display:block;"><small style="display:block;color:var(--muted);">Consultation Fee</small><strong>₹${d.fee.toLocaleString("en-IN")}</strong></div>
      <div class="doc-meta-row" style="display:block;"><small style="display:block;color:var(--muted);">Patient Rating</small><strong>★ ${d.rating} (${d.reviews})</strong></div>
    </div>
    <div style="display:flex;justify-content:flex-end;gap:10px;">
      <button type="button" class="btn" onclick="document.getElementById('profile-dialog').close()">Close</button>
      <button type="button" class="btn btn-cobalt" onclick="document.getElementById('profile-dialog').close(); openBookingDialog('${d.id}')" ${d.status !== "Available" ? "disabled" : ""}>
        Schedule Consultation →
      </button>
    </div>
  `;
  dlg.showModal();
}

function openBookingDialog(doctorId = "", urgency = "ROUTINE", rescheduleId = null) {
  const docs = getDoctorsStore().filter(d => d.status === "Available");
  const chosen = docs.find(d => d.id === doctorId) || docs[0];
  if (!chosen) return;

  bookingState = {
    doctorId: chosen.id,
    visitType: chosen.telehealth ? "In-Person" : "In-Person",
    date: DATES[0],
    slot: chosen.slots[0],
    urgency,
    rescheduleId
  };

  renderBookingForm();
  document.getElementById("booking-dialog").showModal();
}

function getTakenSlots(doctorId, date) {
  return getAppointmentsStore()
    .filter(a => a.doctorId === doctorId && a.date === date && a.status !== "Cancelled" && a.id !== bookingState.rescheduleId)
    .map(a => a.slot);
}

function renderBookingForm() {
  const docs = getDoctorsStore().filter(d => d.status === "Available");
  const doc = docs.find(d => d.id === bookingState.doctorId) || docs[0];
  const taken = getTakenSlots(doc.id, bookingState.date);
  const existingAppt = bookingState.rescheduleId ? getAppointmentsStore().find(a => a.id === bookingState.rescheduleId) : null;

  document.getElementById("booking-title").textContent = existingAppt ? `Reschedule ${existingAppt.id}` : "Schedule Consultation";
  document.getElementById("booking-body").innerHTML = `
    <form onsubmit="submitBooking(event)" style="display:grid;gap:16px;">
      <div class="form-grid-2">
        <label class="field-label">
          Specialist
          <select id="bk-doc" class="field-input" onchange="changeBookingDoctor(this.value)">
            ${docs.map(d => `<option value="${d.id}" ${d.id === doc.id ? "selected" : ""}>${d.name} (${d.deptLabel} · ₹${d.fee})</option>`).join("")}
          </select>
        </label>
        <div class="field-label">
          Visit Mode
          <div class="visit-toggle" style="margin-top:5px;width:100%;">
            <button type="button" style="flex:1;" aria-pressed="${bookingState.visitType === 'In-Person'}" onclick="setBookingVisit('In-Person')">In-Person</button>
            <button type="button" style="flex:1;" aria-pressed="${bookingState.visitType === 'Telehealth'}" onclick="setBookingVisit('Telehealth')" ${!doc.telehealth ? "disabled" : ""}>Telehealth</button>
          </div>
        </div>
      </div>

      <div>
        <span class="field-label" style="margin-bottom:6px;">Select Date</span>
        <div class="date-strip">
          ${DATES.map(dt => `<button type="button" class="pick-btn" aria-pressed="${dt === bookingState.date}" onclick="setBookingDate('${dt}')">${dt}</button>`).join("")}
        </div>
      </div>

      <div>
        <span class="field-label" style="margin-bottom:6px;">Available Time Slots (${doc.wing})</span>
        <div class="slot-grid">
          ${doc.slots.map(sl => {
            const isTaken = taken.includes(sl);
            return `<button type="button" class="pick-btn" aria-pressed="${sl === bookingState.slot && !isTaken}" ${isTaken ? "disabled" : ""} onclick="setBookingSlot('${sl}')">${sl}</button>`;
          }).join("")}
        </div>
      </div>

      <div class="form-grid-2">
        <label class="field-label">
          Patient Full Name
          <input type="text" id="bk-name" required value="${existingAppt ? existingAppt.patientName : ""}" placeholder="e.g. Aarav Sharma" class="field-input">
        </label>
        <label class="field-label">
          Mobile Number
          <input type="tel" id="bk-phone" required value="${existingAppt ? existingAppt.phone : ""}" placeholder="+91 98765 43210" class="field-input">
        </label>
      </div>

      <label class="field-label">
        Reason / Symptoms (Optional)
        <input type="text" id="bk-reason" value="${existingAppt ? existingAppt.reason : ""}" placeholder="Brief note for the specialist..." class="field-input">
      </label>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;border-top:2px solid var(--border);padding-top:14px;flex-wrap:wrap;">
        <div style="font-family:var(--mono);font-size:12px;">
          Consultation Fee: <strong style="font-size:16px;">₹${doc.fee.toLocaleString("en-IN")}</strong>
        </div>
        <button type="submit" class="btn btn-cobalt">${existingAppt ? "Confirm Reschedule →" : "Confirm & Issue Digital Pass →"}</button>
      </div>
    </form>
  `;
}

function changeBookingDoctor(id) {
  const doc = getDoctorsStore().find(d => d.id === id);
  if (!doc) return;
  bookingState.doctorId = id;
  bookingState.slot = doc.slots[0];
  if (!doc.telehealth) bookingState.visitType = "In-Person";
  renderBookingForm();
}

function setBookingVisit(v) {
  bookingState.visitType = v;
  renderBookingForm();
}

function setBookingDate(dt) {
  bookingState.date = dt;
  const doc = getDoctorsStore().find(d => d.id === bookingState.doctorId);
  const taken = getTakenSlots(doc.id, dt);
  bookingState.slot = doc.slots.find(s => !taken.includes(s)) || doc.slots[0];
  renderBookingForm();
}

function setBookingSlot(sl) {
  bookingState.slot = sl;
  renderBookingForm();
}

function buildQrSvg(seed) {
  let cells = "";
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      const corner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
      const bit = corner || ((hash >> ((r * 7 + c) % 24)) & 1);
      if (bit) cells += `<rect x="${c * 14}" y="${r * 14}" width="12" height="12" fill="#0b1220"/>`;
    }
  }
  return `<svg viewBox="0 0 98 98" aria-label="Digital Pass QR Code">${cells}</svg>`;
}

function submitBooking(e) {
  e.preventDefault();
  const doc = getDoctorsStore().find(d => d.id === bookingState.doctorId);
  const name = document.getElementById("bk-name").value.trim();
  const phone = document.getElementById("bk-phone").value.trim();
  const reason = document.getElementById("bk-reason").value.trim() || "Specialist consultation";
  const list = getAppointmentsStore();

  let appt;
  if (bookingState.rescheduleId) {
    const idx = list.findIndex(a => a.id === bookingState.rescheduleId);
    if (idx !== -1) {
      list[idx] = { ...list[idx], doctorId: doc.id, doctorName: doc.name, dept: doc.deptLabel, visitType: bookingState.visitType, date: bookingState.date, slot: bookingState.slot, patientName: name, phone, reason, fee: doc.fee, status: "Confirmed" };
      appt = list[idx];
    }
  }
  if (!appt) {
    appt = {
      id: "AMC-" + Math.floor(1000 + Math.random() * 9000),
      patientName: name,
      phone,
      doctorId: doc.id,
      doctorName: doc.name,
      dept: doc.deptLabel,
      visitType: bookingState.visitType,
      date: bookingState.date,
      slot: bookingState.slot,
      urgency: bookingState.urgency,
      reason,
      fee: doc.fee,
      status: "Confirmed"
    };
    list.unshift(appt);
  }
  saveAppointmentsStore(list);
  updateApptBadge();
  showDigitalPass(appt, doc);
}

function showDigitalPass(appt, doc) {
  const wing = doc ? doc.wing : "Main Outpatient Wing";
  document.getElementById("booking-title").textContent = "Digital Appointment Pass";
  document.getElementById("booking-body").innerHTML = `
    <div id="pass-print-area" class="pass-card">
      <div style="display:grid;gap:8px;">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <span class="status-tag">${appt.status}</span>
          <strong style="font-family:var(--mono);font-size:13px;">PASS #${appt.id}</strong>
        </div>
        <h4 style="font-family:var(--display);font-size:22px;font-weight:900;">${appt.doctorName}</h4>
        <div style="font-family:var(--mono);font-size:12px;color:var(--muted);">${appt.dept} · ${appt.visitType} · ${wing}</div>
        <div style="font-family:var(--mono);font-size:13px;margin-top:4px;">
          <strong>${appt.date} at ${appt.slot}</strong> · Patient: ${appt.patientName}
        </div>
      </div>
      <div class="pass-qr">${buildQrSvg(appt.id)}</div>
    </div>

    <div style="display:grid;gap:8px;">
      <strong style="font-family:var(--mono);font-size:12px;text-transform:uppercase;">Pre-Visit Checklist</strong>
      <label class="checklist-item"><input type="checkbox"> Bring photo ID &amp; prior lab reports (or upload before video link)</label>
      <label class="checklist-item"><input type="checkbox"> Arrive 10 minutes early for vitals check at ${wing}</label>
      <label class="checklist-item"><input type="checkbox"> Fasting not required unless ordered by specialist</label>
    </div>

    <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;">
      <button type="button" class="btn" onclick="window.print()">Print Pass</button>
      <div style="display:flex;gap:10px;">
        <button type="button" class="btn" onclick="document.getElementById('booking-dialog').close(); openPortalDialog()">View My Appointments</button>
        <button type="button" class="btn btn-cobalt" onclick="document.getElementById('booking-dialog').close()">Done</button>
      </div>
    </div>
  `;
}

function openPortalDialog() {
  const list = getAppointmentsStore();
  const body = document.getElementById("portal-body");
  body.innerHTML = list.length ? list.map(a => `
    <div class="appt-card">
      <div class="appt-head">
        <div>
          <strong style="font-family:var(--mono);font-size:13px;">${a.id}</strong>
          <span style="font-family:var(--mono);font-size:12px;color:var(--muted);margin-left:8px;">${a.date} · ${a.slot}</span>
        </div>
        <span class="status-tag ${a.status === 'Cancelled' ? 'cancelled' : a.status === 'Checked-In' ? 'checked-in' : ''}">${a.status}</span>
      </div>
      <div>
        <strong style="font-family:var(--display);font-size:17px;">${a.doctorName}</strong>
        <span style="font-size:13px;color:var(--muted);"> · ${a.dept} (${a.visitType})</span>
        <p style="font-size:13px;color:var(--muted);margin-top:3px;">Patient: ${a.patientName} · ${a.reason}</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn" onclick="viewPassFromPortal('${a.id}')">Digital Pass</button>
        ${a.status !== "Cancelled" ? `<button type="button" class="btn" onclick="document.getElementById('portal-dialog').close(); openBookingDialog('${a.doctorId}', '${a.urgency}', '${a.id}')">Reschedule</button>` : ""}
        ${a.status !== "Cancelled" ? `<button type="button" class="btn" style="color:var(--signal);" onclick="cancelAppt('${a.id}')">Cancel</button>` : ""}
      </div>
    </div>
  `).join("") : `<p style="color:var(--muted);">No appointments scheduled yet.</p>`;
  document.getElementById("portal-dialog").showModal();
}

function viewPassFromPortal(id) {
  const appt = getAppointmentsStore().find(a => a.id === id);
  if (!appt) return;
  const doc = getDoctorsStore().find(d => d.id === appt.doctorId);
  document.getElementById("portal-dialog").close();
  showDigitalPass(appt, doc);
  document.getElementById("booking-dialog").showModal();
}

function cancelAppt(id) {
  const list = getAppointmentsStore().map(a => a.id === id ? { ...a, status: "Cancelled" } : a);
  saveAppointmentsStore(list);
  updateApptBadge();
  openPortalDialog();
}

function updateApptBadge() {
  const active = getAppointmentsStore().filter(a => a.status !== "Cancelled").length;
  const el = document.getElementById("my-appt-count");
  if (el) el.textContent = String(active);
}

document.addEventListener("DOMContentLoaded", () => {
  renderTriage();
  renderDepartments();
  renderDoctors();
  updateApptBadge();

  document.getElementById("symptom-grid")?.addEventListener("click", e => {
    const btn = e.target.closest("[data-sym]");
    if (!btn) return;
    activeSymptomId = btn.dataset.sym;
    renderTriage();
  });

  document.getElementById("dept-grid")?.addEventListener("click", e => {
    const btn = e.target.closest("[data-dept]");
    if (!btn) return;
    activeDept = btn.dataset.dept;
    renderDepartments();
    renderDoctors();
  });

  document.querySelectorAll("[data-visit]").forEach(btn => {
    btn.addEventListener("click", () => {
      activeVisit = btn.dataset.visit;
      document.querySelectorAll("[data-visit]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      renderDoctors();
    });
  });

  document.getElementById("doc-search")?.addEventListener("input", e => {
    searchTerm = e.target.value;
    renderDoctors();
  });
});
