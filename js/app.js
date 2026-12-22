/* =====================================================================
   TSA SPORTS CAMPAIGN COUNCIL - MOBILIZATION DIRECTORATE
   Full Member Registration, User Portal & Premium Admin Dashboard Logic
   ===================================================================== */

let currentUserRecord = null;
let adminLoggedIn = false;
let selectedIds = new Set();
let uploadedPhotoData = '';
let sigCanvas, sigCtx, isDrawing = false, hasSigInk = false;
let lgaChart = null, statusChart = null;

// ========== NAVIGATION ==========
function switchView(viewId) {
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  const target = document.getElementById(`view-${viewId}`);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.view === viewId);
  });

  if (viewId === 'home') renderHomeStats();
  if (viewId === 'register') prepareRegForm();
  if (viewId === 'portal') {
    if (currentUserRecord) renderPortalResult(currentUserRecord);
  }
  if (viewId === 'admin') {
    renderAdminGate();
    if (adminLoggedIn) refreshAdmin();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function switchAdminPanel(panelId) {
  document.querySelectorAll('.admin-panel').forEach((p) => p.classList.remove('active'));
  const el = document.getElementById(`admin-panel-${panelId}`);
  if (el) el.classList.add('active');
  document.querySelectorAll('.admin-nav-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.panel === panelId);
  });
  if (panelId === 'overview') renderCharts();
  if (panelId === 'geo') renderAdminGeoSummary();
  if (panelId === 'news') renderAdminNews();
  if (panelId === 'settings') loadSettingsForm();
}

// ========== CUSTOM LOGO & NEWS ==========
function applyCustomLogo() {
  const s = getSettings();
  const navBall = document.querySelector('.brand .brand-ball');
  const formBall = document.querySelector('.paper-header .paper-ball');
  if (s.logoDataUrl) {
    if (navBall) navBall.outerHTML = `<img class="brand-ball" src="${s.logoDataUrl}" alt="Logo" style="border-radius:50%;object-fit:cover;background:#fff;border:2px solid #facc15;" />`;
    if (formBall) formBall.outerHTML = `<img class="paper-ball" src="${s.logoDataUrl}" alt="Logo" style="border-radius:50%;object-fit:cover;background:#fff;border:2px solid #facc15;" />`;
  }
}

function handleLogoUpload(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const s = getSettings();
    s.logoDataUrl = e.target.result;
    saveSettings(s);
    const thumb = document.getElementById('logoPreviewThumb');
    if (thumb) { thumb.src = s.logoDataUrl; thumb.style.display = 'inline-block'; }
    applyCustomLogo();
    showToast('Custom logo uploaded and applied!');
  };
  reader.readAsDataURL(file);
}

function clearCustomLogo() {
  const s = getSettings();
  s.logoDataUrl = '';
  saveSettings(s);
  const thumb = document.getElementById('logoPreviewThumb');
  if (thumb) thumb.style.display = 'none';
  showToast('Custom logo removed. Refresh page to restore default emblem.');
}

function toggleRegistrationOpen(isOpen) {
  const s = getSettings();
  s.registrationOpen = Boolean(isOpen);
  saveSettings(s);
  const lbl = document.getElementById('setRegOpenLabel');
  if (lbl) {
    lbl.textContent = s.registrationOpen ? 'Registration OPEN' : 'Registration CLOSED';
    lbl.style.color = s.registrationOpen ? 'var(--tsa-green-dark)' : 'var(--tsa-red)';
  }
  showToast(s.registrationOpen ? 'Public registration is now OPEN.' : 'Public registration is now CLOSED.');
}

function renderHomeNews() {
  const wrap = document.getElementById('homeNewsList');
  if (!wrap) return;
  const items = getNews();
  if (!items.length) {
    wrap.innerHTML = `<p style="color:var(--text-muted);font-size:0.9rem;">No announcements yet.</p>`;
    return;
  }
  wrap.innerHTML = items.map((n) => `
    <div class="feature-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
        <span class="badge badge-approved">${escapeHtml(n.tag || 'Update')}</span>
        <small style="color:var(--text-muted);">${escapeHtml(n.date || '')}</small>
      </div>
      <h3>${escapeHtml(n.title)}</h3>
      <p>${escapeHtml(n.body)}</p>
    </div>
  `).join('');
}

function renderAdminNews() {
  const wrap = document.getElementById('adminNewsList');
  if (!wrap) return;
  const items = getNews();
  if (!items.length) {
    wrap.innerHTML = `<p style="color:var(--text-muted);font-size:0.86rem;">No published updates yet.</p>`;
    return;
  }
  wrap.innerHTML = items.map((n) => `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;padding:0.75rem 0;border-bottom:1px solid #e2e8f0;">
      <div>
        <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.2rem;">
          <span class="badge badge-approved">${escapeHtml(n.tag || 'Update')}</span>
          <strong>${escapeHtml(n.title)}</strong>
          <small style="color:var(--text-muted);">${escapeHtml(n.date || '')}</small>
        </div>
        <p style="font-size:0.85rem;color:var(--text-muted);">${escapeHtml(n.body)}</p>
      </div>
      <button class="btn btn-danger btn-sm" onclick="deleteNewsItem('${n.id}')">Delete</button>
    </div>
  `).join('');
}

function addNewsItem(e) {
  e.preventDefault();
  const title = document.getElementById('newsTitle').value.trim();
  const body = document.getElementById('newsBody').value.trim();
  const tag = document.getElementById('newsTag').value;
  if (!title || !body) return;
  const items = getNews();
  items.unshift({ id: 'n_' + Date.now(), title, body, tag, date: new Date().toISOString().slice(0, 10) });
  saveNews(items);
  document.getElementById('newsTitle').value = '';
  document.getElementById('newsBody').value = '';
  renderAdminNews();
  renderHomeNews();
  showToast('News / Update published to Homepage & User Profiles!');
}

function deleteNewsItem(id) {
  saveNews(getNews().filter((n) => n.id !== id));
  renderAdminNews();
  renderHomeNews();
  showToast('Update removed.');
}

// ========== HOME STATS ==========
function applyHomepageTexts() {
  const s = getSettings();
  const setTxt = (id, v) => { const el = document.getElementById(id); if (el && v) el.textContent = v; };
  setTxt('homeHeroBadge', s.heroBadge);
  setTxt('homeHeroDesc', s.heroDesc);
  setTxt('homeHeroCardTitle', s.heroCardTitle);
  setTxt('homeHeroCardDesc', s.heroCardDesc);
}

function toggleManualBank(val) {
  const manual = document.getElementById('regBankManual');
  if (!manual) return;
  manual.style.display = val === 'Other' ? 'block' : 'none';
  if (val !== 'Other') manual.value = '';
}

function renderHomeStats() {
  applyHomepageTexts();
  const members = getMembers();
  const approved = members.filter((m) => m.status === 'Approved').length;
  const pending = members.filter((m) => m.status === 'Pending').length;
  const lgas = new Set(members.map((m) => (m.lga || '').trim().toLowerCase()).filter(Boolean)).size;

  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setTxt('statTotal', members.length);
  setTxt('statApproved', approved);
  setTxt('statPending', pending);
  setTxt('statLgas', lgas);
}

// ========== REGISTRATION FORM ==========
function prepareRegForm() {
  const settings = getSettings();
  document.getElementById('formHeaderCouncil').textContent = settings.councilName;
  document.getElementById('formHeaderDir').textContent = settings.directorate;
  document.getElementById('formHeaderSub').textContent = settings.subtitle;
  document.getElementById('formHeaderMotto').textContent = settings.motto;
  document.getElementById('formHeaderComp').textContent = settings.competition;
  document.getElementById('formFooterText').innerHTML = `${escapeHtml(settings.councilName)} &mdash; ${escapeHtml(settings.directorate)}`;
  document.getElementById('regFormNo').value = generateNextFormNo();

  const attestDateEl = document.getElementById('regAttestDate');
  if (!attestDateEl.value) attestDateEl.value = new Date().toISOString().slice(0, 10);

  const isOpen = settings.registrationOpen !== false;
  const banner = document.getElementById('regClosedBanner');
  const form = document.getElementById('regForm');
  if (banner) banner.style.display = isOpen ? 'none' : 'block';
  if (form) form.style.display = isOpen ? 'block' : 'none';

  populateStateDropdown('regState');
  initSignaturePad();
}

function initSignaturePad() {
  sigCanvas = document.getElementById('sigCanvas');
  if (!sigCanvas) return;
  sigCtx = sigCanvas.getContext('2d');
  sigCtx.lineWidth = 2.2;
  sigCtx.lineCap = 'round';
  sigCtx.strokeStyle = '#0f172a';

  if (sigCanvas.dataset.bound) return;
  sigCanvas.dataset.bound = '1';

  const getPos = (e) => {
    const rect = sigCanvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (sigCanvas.width / rect.width),
      y: (clientY - rect.top) * (sigCanvas.height / rect.height)
    };
  };

  const start = (e) => {
    isDrawing = true;
    const p = getPos(e);
    sigCtx.beginPath();
    sigCtx.moveTo(p.x, p.y);
    e.preventDefault();
  };
  const move = (e) => {
    if (!isDrawing) return;
    const p = getPos(e);
    sigCtx.lineTo(p.x, p.y);
    sigCtx.stroke();
    hasSigInk = true;
    e.preventDefault();
  };
  const end = () => { isDrawing = false; };

  sigCanvas.addEventListener('mousedown', start);
  sigCanvas.addEventListener('mousemove', move);
  window.addEventListener('mouseup', end);
  sigCanvas.addEventListener('touchstart', start, { passive: false });
  sigCanvas.addEventListener('touchmove', move, { passive: false });
  window.addEventListener('touchend', end);
}

function clearSignaturePad() {
  if (!sigCanvas || !sigCtx) return;
  sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
  hasSigInk = false;
}

function handlePhotoUpload(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    showToast('Photo must be smaller than 2MB.', true);
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    uploadedPhotoData = e.target.result;
    const box = document.getElementById('passportBox');
    box.innerHTML = `<img src="${uploadedPhotoData}" alt="Passport Photo" />`;
  };
  reader.readAsDataURL(file);
}

function syncDobParts(val) {
  const parts = String(val || '').split('-');
  if (parts.length === 3) {
    document.getElementById('regDobYear').value = parts[0];
    document.getElementById('regDobMonth').value = parts[1];
    document.getElementById('regDobDay').value = parts[2];
  }
}

function syncAttestationName() {
  const val = document.getElementById('regFullName').value.trim();
  const el = document.getElementById('attestNamePreview');
  if (el) el.value = val;
}

function resetRegForm() {
  document.getElementById('regForm').reset();
  uploadedPhotoData = '';
  document.getElementById('passportBox').innerHTML = `<span>PASSPORT<br/>PHOTO</span><small>Click to upload</small>`;
  clearSignaturePad();
  const el = document.getElementById('attestNamePreview');
  if (el) el.value = '';
  document.getElementById('regFormNo').value = generateNextFormNo();
  document.getElementById('regAttestDate').value = new Date().toISOString().slice(0, 10);
}

function submitRegistration(e) {
  e.preventDefault();
  const fullName = document.getElementById('regFullName').value.trim();
  const phone = document.getElementById('regPhone').value.trim();
  const lga = document.getElementById('regLga').value.trim();
  const ward = document.getElementById('regWard').value.trim();
  const pollingUnit = document.getElementById('regPollingUnit').value.trim();

  if (!fullName || !phone || !lga || !ward || !pollingUnit) {
    showToast('Please fill in all required fields.', true);
    return;
  }

  const members = getMembers();
  const formNo = document.getElementById('regFormNo').value.trim() || generateNextFormNo();
  const sigDataUrl = hasSigInk && sigCanvas ? sigCanvas.toDataURL('image/png') : '';

  const record = {
    id: 'm_' + Date.now(),
    formNo,
    fullName,
    dobDay: document.getElementById('regDobDay').value.trim(),
    dobMonth: document.getElementById('regDobMonth').value.trim(),
    dobYear: document.getElementById('regDobYear').value.trim(),
    phone,
    lga,
    ward,
    pollingUnit,
    pvcNo: document.getElementById('regPvcNo').value.trim(),
    acctNo: document.getElementById('regAcctNo').value.trim(),
    acctName: document.getElementById('regAcctName')?.value.trim() || '',
    bankName: (() => {
      const sel = document.getElementById('regBankName').value;
      if (sel === 'Other') return document.getElementById('regBankManual')?.value.trim() || 'Other';
      return sel.trim();
    })(),
    role: document.getElementById('regRole').value.trim(),
    email: document.getElementById('regEmail').value.trim(),
    photo: uploadedPhotoData,
    signatureText: fullName,
    signatureDataUrl: sigDataUrl,
    attestDate: document.getElementById('regAttestDate').value || new Date().toISOString().slice(0, 10),
    status: 'Pending',
    createdAt: new Date().toISOString()
  };

  members.unshift(record);
  saveMembers(members);
  currentUserRecord = record;
  renderHomeStats();

  showToast(`Registration submitted! Form No: ${record.formNo}`);
  resetRegForm();
  document.getElementById('portalSearchInput').value = record.formNo;
  switchView('portal');
  renderPortalResult(record);
}

// ========== USER PORTAL ==========
function searchMemberPortal() {
  const q = document.getElementById('portalSearchInput').value.trim().toLowerCase();
  const container = document.getElementById('portalResult');
  if (!q) {
    showToast('Enter a Form No or Phone No to search.', true);
    return;
  }
  const members = getMembers();
  const found = members.find(
    (m) =>
      String(m.formNo || '').toLowerCase() === q ||
      String(m.phone || '').replace(/\s+/g, '') === q.replace(/\s+/g, '') ||
      String(m.fullName || '').toLowerCase().includes(q)
  );
  if (!found) {
    container.innerHTML = `
      <div class="card" style="text-align:center;max-width:780px;margin:0 auto;">
        <h3 style="color:var(--tsa-red);margin-bottom:0.4rem;">No Member Found</h3>
        <p style="color:var(--text-muted);font-size:0.9rem;">No record matched "<strong>${escapeHtml(q)}</strong>". Please check your Form No or Phone Number, or register as a new member.</p>
        <button class="btn btn-primary" style="margin-top:1rem;" onclick="switchView('register')">Register Now</button>
      </div>
    `;
    return;
  }
  currentUserRecord = found;
  renderPortalResult(found);
}

function renderPortalResult(m) {
  const settings = getSettings();
  const badgeClass = m.status === 'Approved' ? 'badge-approved' : m.status === 'Rejected' ? 'badge-rejected' : 'badge-pending';
  const qrData = encodeURIComponent(`TSA|${m.formNo}|${m.fullName}|${m.lga}|${m.status}`);
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${qrData}`;

  const container = document.getElementById('portalResult');
  container.innerHTML = `
    <div class="id-card-wrap">
      <div>
        <div class="member-id-card">
          <div class="id-card-head">
            <div>
              <h4>${escapeHtml(settings.councilName)}</h4>
              <span>${escapeHtml(settings.directorate)}</span>
            </div>
            ${soccerBallSvg('brand-ball')}
          </div>
          <div class="id-card-body">
            <div class="id-photo">
              ${m.photo ? `<img src="${m.photo}" alt="${escapeHtml(m.fullName)}" />` : escapeHtml(getInitials(m.fullName))}
            </div>
            <div class="id-meta">
              <h3>${escapeHtml(m.fullName)}</h3>
              <p><strong>Form No:</strong> ${escapeHtml(m.formNo)}</p>
              <p><strong>LGA:</strong> ${escapeHtml(m.lga)}</p>
              <p><strong>Ward:</strong> ${escapeHtml(m.ward)}</p>
              <p><strong>Phone:</strong> ${escapeHtml(m.phone)}</p>
              <p style="margin-top:0.35rem;"><span class="badge ${badgeClass}">${escapeHtml(m.status)}</span></p>
            </div>
          </div>
          <div class="id-card-foot">
            <div style="font-size:0.74rem;line-height:1.4;">
              <strong style="color:var(--tsa-green-dark);">POLLING UNIT:</strong><br/>
              ${escapeHtml(m.pollingUnit)}<br/>
              <span style="color:var(--text-muted);">${escapeHtml(settings.motto)}</span>
            </div>
            <img class="id-qr" src="${qrUrl}" alt="Verification QR" onerror="this.style.display='none'" />
          </div>
        </div>
        <div style="display:flex;gap:0.65rem;justify-content:center;flex-wrap:wrap;margin-top:1rem;">
          <button class="btn btn-primary" onclick="printSingleForm('${m.id}')">&#128424; Print Official Form</button>
          <button class="btn btn-yellow" onclick="printSingleId('${m.id}')">&#128179; Print ID Card</button>
          <button class="btn btn-outline" onclick="openEditProfileModal('${m.id}')">&#9998; Edit My Profile</button>
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.9rem;">
          <h3 style="color:var(--tsa-green-dark);">Registration Details</h3>
          <span class="badge ${badgeClass}">${escapeHtml(m.status)}</span>
        </div>
        <table style="font-size:0.86rem;">
          <tbody>
            <tr><th style="width:40%;color:var(--text-muted);">Form No</th><td><strong>${escapeHtml(m.formNo)}</strong></td></tr>
            <tr><th style="color:var(--text-muted);">Full Name</th><td>${escapeHtml(m.fullName)}</td></tr>
            <tr><th style="color:var(--text-muted);">Date of Birth</th><td>${escapeHtml(formatDob(m))}</td></tr>
            <tr><th style="color:var(--text-muted);">Phone No</th><td>${escapeHtml(m.phone)}</td></tr>
            <tr><th style="color:var(--text-muted);">LGA / Ward</th><td>${escapeHtml(m.lga)} &mdash; ${escapeHtml(m.ward)}</td></tr>
            <tr><th style="color:var(--text-muted);">Polling Unit</th><td>${escapeHtml(m.pollingUnit)}</td></tr>
            <tr><th style="color:var(--text-muted);">PVC No</th><td>${escapeHtml(m.pvcNo || '—')}</td></tr>
            <tr><th style="color:var(--text-muted);">Account No</th><td>${escapeHtml(m.acctNo || '—')} ${m.bankName ? `(${escapeHtml(m.bankName)})` : ''}</td></tr>
            <tr><th style="color:var(--text-muted);">Role / Position</th><td>${escapeHtml(m.role || 'Member')}</td></tr>
            <tr><th style="color:var(--text-muted);">Email</th><td>${escapeHtml(m.email || '—')}</td></tr>
            <tr><th style="color:var(--text-muted);">Attestation Date</th><td>${escapeHtml(m.attestDate || '—')}</td></tr>
          </tbody>
        </table>
        ${m.adminRecommendation ? `
          <div style="margin-top:1rem;padding:0.85rem;background:var(--tsa-yellow-soft);border:1.5px solid var(--tsa-yellow-border);border-radius:10px;">
            <strong style="color:var(--tsa-green-dark);font-size:0.82rem;text-transform:uppercase;">Directorate Recommendation / Comment:</strong>
            <p style="font-size:0.88rem;margin-top:0.25rem;color:#1e293b;">${escapeHtml(m.adminRecommendation)}</p>
          </div>
        ` : ''}
      </div>
    </div>
    <div class="card" style="margin-top:1.25rem;">
      <h3 style="color:var(--tsa-green-dark);font-size:1.05rem;margin-bottom:0.75rem;">Directorate News &amp; Updates</h3>
      <div class="news-grid-3" style="margin-top:0.5rem;">
        ${getNews().slice(0, 6).map((n) => `
          <div class="feature-card" style="padding:1rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.4rem;">
              <span class="badge badge-approved">${escapeHtml(n.tag || 'Update')}</span>
              <small style="color:var(--text-muted);">${escapeHtml(n.date || '')}</small>
            </div>
            <h3 style="font-size:0.96rem;">${escapeHtml(n.title)}</h3>
            <p style="font-size:0.82rem;">${escapeHtml(n.body)}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function openEditProfileModal(id) {
  const m = getMembers().find((x) => x.id === id);
  if (!m) return;
  document.getElementById('modalTitle').textContent = `Edit Profile — ${m.formNo}`;
  document.getElementById('modalBody').innerHTML = `
    <form onsubmit="saveUserProfile(event, '${m.id}')" style="display:grid;grid-template-columns:1fr 1fr;gap:0.85rem;">
      <div>
        <label style="font-size:0.8rem;font-weight:700;">Phone No</label>
        <input id="editPhone" class="ctrl-input" style="width:100%;" value="${escapeHtml(m.phone)}" required />
      </div>
      <div>
        <label style="font-size:0.8rem;font-weight:700;">Email</label>
        <input id="editEmail" type="email" class="ctrl-input" style="width:100%;" value="${escapeHtml(m.email || '')}" />
      </div>
      <div>
        <label style="font-size:0.8rem;font-weight:700;">LGA</label>
        <input id="editLga" class="ctrl-input" style="width:100%;" value="${escapeHtml(m.lga)}" required />
      </div>
      <div>
        <label style="font-size:0.8rem;font-weight:700;">Ward</label>
        <input id="editWard" class="ctrl-input" style="width:100%;" value="${escapeHtml(m.ward)}" required />
      </div>
      <div>
        <label style="font-size:0.8rem;font-weight:700;">Polling Unit</label>
        <input id="editPu" class="ctrl-input" style="width:100%;" value="${escapeHtml(m.pollingUnit)}" required />
      </div>
      <div>
        <label style="font-size:0.8rem;font-weight:700;">Role / Position</label>
        <input id="editRole" class="ctrl-input" style="width:100%;" value="${escapeHtml(m.role || '')}" />
      </div>
      <div>
        <label style="font-size:0.8rem;font-weight:700;">Account No</label>
        <input id="editAcct" class="ctrl-input" style="width:100%;" value="${escapeHtml(m.acctNo || '')}" />
      </div>
      <div>
        <label style="font-size:0.8rem;font-weight:700;">Bank Name</label>
        <input id="editBank" class="ctrl-input" style="width:100%;" value="${escapeHtml(m.bankName || '')}" />
      </div>
      <div style="grid-column:1 / -1;display:flex;justify-content:flex-end;gap:0.5rem;margin-top:0.5rem;">
        <button type="button" class="btn btn-outline btn-sm" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary btn-sm">Save Profile Changes</button>
      </div>
    </form>
  `;
  document.getElementById('memberModal').classList.add('open');
}

function saveUserProfile(e, id) {
  e.preventDefault();
  const members = getMembers();
  const idx = members.findIndex((x) => x.id === id);
  if (idx === -1) return;
  members[idx].phone = document.getElementById('editPhone').value.trim();
  members[idx].email = document.getElementById('editEmail').value.trim();
  members[idx].lga = document.getElementById('editLga').value.trim();
  members[idx].ward = document.getElementById('editWard').value.trim();
  members[idx].pollingUnit = document.getElementById('editPu').value.trim();
  members[idx].role = document.getElementById('editRole').value.trim();
  members[idx].acctNo = document.getElementById('editAcct').value.trim();
  members[idx].bankName = document.getElementById('editBank').value.trim();
  saveMembers(members);
  currentUserRecord = members[idx];
  closeModal();
  renderPortalResult(members[idx]);
  showToast('Your profile has been updated!');
}

// ========== ADMIN AUTH ==========
function renderAdminGate() {
  document.getElementById('adminLoginSection').style.display = adminLoggedIn ? 'none' : 'block';
  document.getElementById('adminDashboardSection').style.display = adminLoggedIn ? 'block' : 'none';
}

async function handleAdminLogin(e) {
  e.preventDefault();
  const user = document.getElementById('adminUser').value.trim();
  const pass = document.getElementById('adminPass').value;

  if (window.location.protocol.startsWith('http')) {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user, password: pass })
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        adminLoggedIn = true;
        if (data.token) sessionStorage.setItem('tsa_admin_token', data.token);
        renderAdminGate();
        refreshAdmin();
        showToast('Welcome back, Directorate Admin!');
        return;
      }
      showToast(data.error || 'Invalid admin username or password.', true);
      return;
    } catch {
      showToast('Could not reach server for admin login.', true);
      return;
    }
  }

  // Offline file:// fallback only
  if (user === 'admin' && pass === 'admin123') {
    adminLoggedIn = true;
    renderAdminGate();
    refreshAdmin();
    showToast('Logged in locally (offline mode).');
  } else {
    showToast('Invalid credentials.', true);
  }
}

function logoutAdmin() {
  adminLoggedIn = false;
  sessionStorage.removeItem('tsa_admin_token');
  selectedIds.clear();
  renderAdminGate();
  showToast('Logged out of Admin Portal.');
}

// ========== ADMIN DASHBOARD & TABLE ==========
function getFilteredMembers() {
  const members = getMembers();
  const q = (document.getElementById('adminSearch')?.value || '').trim().toLowerCase();
  const statusFilter = document.getElementById('adminStatusFilter')?.value || 'All';
  const lgaFilter = document.getElementById('adminLgaFilter')?.value || 'All';

  return members.filter((m) => {
    if (statusFilter !== 'All' && m.status !== statusFilter) return false;
    if (lgaFilter !== 'All' && m.lga !== lgaFilter) return false;
    if (!q) return true;
    return [m.formNo, m.fullName, m.phone, m.lga, m.ward, m.pollingUnit, m.pvcNo, m.acctNo]
      .some((f) => String(f || '').toLowerCase().includes(q));
  });
}

function refreshAdmin() {
  const members = getMembers();
  const approved = members.filter((m) => m.status === 'Approved').length;
  const pending = members.filter((m) => m.status === 'Pending').length;
  const rejected = members.filter((m) => m.status === 'Rejected').length;
  const lgas = [...new Set(members.map((m) => m.lga).filter(Boolean))].sort();

  document.getElementById('kpiTotal').textContent = members.length;
  document.getElementById('kpiApproved').textContent = approved;
  document.getElementById('kpiPending').textContent = pending;
  document.getElementById('kpiRejected').textContent = rejected;
  document.getElementById('kpiLgas').textContent = lgas.length;

  const lgaSelect = document.getElementById('adminLgaFilter');
  const prevLga = lgaSelect.value;
  lgaSelect.innerHTML = `<option value="All">All LGAs</option>` +
    lgas.map((l) => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join('');
  if (lgas.includes(prevLga)) lgaSelect.value = prevLga;

  renderAdminTable();
  renderCharts();
  updateBulkBar();
}

function renderAdminTable() {
  const list = getFilteredMembers();
  const tbody = document.getElementById('adminTableBody');
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:2rem;color:var(--text-muted);">No matching member records found.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map((m) => {
    const checked = selectedIds.has(m.id) ? 'checked' : '';
    const badgeClass = m.status === 'Approved' ? 'badge-approved' : m.status === 'Rejected' ? 'badge-rejected' : 'badge-pending';
    const photoHtml = m.photo
      ? `<img class="row-photo" src="${m.photo}" alt="" />`
      : `<span class="row-photo">${escapeHtml(getInitials(m.fullName))}</span>`;

    return `
      <tr>
        <td><input type="checkbox" ${checked} onchange="toggleSelectMember('${m.id}', this.checked)" /></td>
        <td><strong>${escapeHtml(m.formNo)}</strong></td>
        <td>
          <div style="display:flex;align-items:center;gap:0.55rem;">
            ${photoHtml}
            <div>
              <div style="font-weight:700;">${escapeHtml(m.fullName)}</div>
              <div style="font-size:0.74rem;color:var(--text-muted);">${escapeHtml(m.role || 'Member')}</div>
            </div>
          </div>
        </td>
        <td>${escapeHtml(m.phone)}</td>
        <td>${escapeHtml(m.lga)}<br/><span style="font-size:0.74rem;color:var(--text-muted);">${escapeHtml(m.ward)}</span></td>
        <td>${escapeHtml(m.pvcNo || '—')}</td>
        <td>${escapeHtml(m.acctNo || '—')}</td>
        <td><span class="badge ${badgeClass}">${escapeHtml(m.status)}</span></td>
        <td>
          <select class="ctrl-select" style="min-width:135px;" onchange="handleMemberAction(this, '${m.id}')">
            <option value="">-- Action --</option>
            <option value="view">&#128065; View Details</option>
            <option value="edit">&#9998; Edit Member</option>
            <option value="printForm">&#128424; Print Form</option>
            <option value="printId">&#128179; Print ID Card</option>
            <option value="approve">&#10003; Approve</option>
            <option value="reject">&#10007; Reject</option>
            <option value="delete">&#128465; Delete</option>
          </select>
        </td>
      </tr>
    `;
  }).join('');

  const selectAllEl = document.getElementById('selectAllCheckbox');
  if (selectAllEl) {
    selectAllEl.checked = list.length > 0 && list.every((m) => selectedIds.has(m.id));
  }
}

function handleMemberAction(selectEl, id) {
  const action = selectEl.value;
  selectEl.value = '';
  if (!action) return;
  if (action === 'view') viewMemberModal(id);
  else if (action === 'edit') openEditProfileModal(id);
  else if (action === 'printForm') printSingleForm(id);
  else if (action === 'printId') printSingleId(id);
  else if (action === 'approve') setMemberStatus(id, 'Approved');
  else if (action === 'reject') setMemberStatus(id, 'Rejected');
  else if (action === 'delete') deleteMember(id);
}

function toggleSelectMember(id, isChecked) {
  if (isChecked) selectedIds.add(id);
  else selectedIds.delete(id);
  updateBulkBar();
}

function toggleSelectAll(isChecked) {
  const list = getFilteredMembers();
  list.forEach((m) => {
    if (isChecked) selectedIds.add(m.id);
    else selectedIds.delete(m.id);
  });
  renderAdminTable();
  updateBulkBar();
}

function updateBulkBar() {
  const bar = document.getElementById('bulkBar');
  const countEl = document.getElementById('selectedCount');
  if (!bar || !countEl) return;
  countEl.textContent = selectedIds.size;
  bar.style.display = selectedIds.size > 0 ? 'flex' : 'none';
}

function getSelectedMembers() {
  const members = getMembers();
  return members.filter((m) => selectedIds.has(m.id));
}

function setMemberStatus(id, status) {
  const members = getMembers();
  const idx = members.findIndex((m) => m.id === id);
  if (idx === -1) return;
  members[idx].status = status;
  saveMembers(members);
  refreshAdmin();
  renderHomeStats();
  showToast(`Member marked as ${status}.`);
}

function bulkSetStatus(status) {
  if (!selectedIds.size) return;
  const members = getMembers();
  members.forEach((m) => {
    if (selectedIds.has(m.id)) m.status = status;
  });
  saveMembers(members);
  refreshAdmin();
  renderHomeStats();
  showToast(`${selectedIds.size} selected member(s) marked as ${status}.`);
}

function deleteMember(id) {
  if (!confirm('Are you sure you want to delete this member record?')) return;
  const members = getMembers().filter((m) => m.id !== id);
  selectedIds.delete(id);
  saveMembers(members);
  refreshAdmin();
  renderHomeStats();
  showToast('Member deleted.');
}

function bulkDelete() {
  if (!selectedIds.size) return;
  if (!confirm(`Delete ${selectedIds.size} selected member(s)?`)) return;
  const members = getMembers().filter((m) => !selectedIds.has(m.id));
  selectedIds.clear();
  saveMembers(members);
  refreshAdmin();
  renderHomeStats();
  showToast('Selected members deleted.');
}

// ========== SINGLE PRINT / VIEW HELPERS ==========
function printSingleForm(id) {
  const m = getMembers().find((x) => x.id === id);
  if (m) printOfficialForms([m]);
}

function printSingleId(id) {
  const m = getMembers().find((x) => x.id === id);
  if (m) printIdCards([m]);
}

function viewMemberModal(id) {
  const m = getMembers().find((x) => x.id === id);
  if (!m) return;
  const modal = document.getElementById('memberModal');
  document.getElementById('modalTitle').textContent = `Member Record — ${m.formNo}`;
  document.getElementById('modalBody').innerHTML = `
    <div style="display:grid;grid-template-columns:120px 1fr;gap:1.25rem;align-items:start;">
      <div class="passport-box" style="cursor:default;">
        ${m.photo ? `<img src="${m.photo}" alt="" />` : `<span>${escapeHtml(getInitials(m.fullName))}</span>`}
      </div>
      <div>
        <h3 style="color:var(--tsa-green-dark);margin-bottom:0.25rem;">${escapeHtml(m.fullName)}</h3>
        <p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:0.75rem;">
          <strong>Form No:</strong> ${escapeHtml(m.formNo)} &bull; <strong>Status:</strong> ${escapeHtml(m.status)}
        </p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.45rem 1rem;font-size:0.85rem;">
          <div><strong>DOB:</strong> ${escapeHtml(formatDob(m))}</div>
          <div><strong>Phone:</strong> ${escapeHtml(m.phone)}</div>
          <div><strong>LGA:</strong> ${escapeHtml(m.lga)}</div>
          <div><strong>Ward:</strong> ${escapeHtml(m.ward)}</div>
          <div><strong>Polling Unit:</strong> ${escapeHtml(m.pollingUnit)}</div>
          <div><strong>PVC No:</strong> ${escapeHtml(m.pvcNo || '—')}</div>
          <div><strong>Acct No:</strong> ${escapeHtml(m.acctNo || '—')}</div>
          <div><strong>Bank:</strong> ${escapeHtml(m.bankName || '—')}</div>
          <div><strong>Role:</strong> ${escapeHtml(m.role || 'Member')}</div>
          <div><strong>Attested:</strong> ${escapeHtml(m.attestDate || '—')}</div>
        </div>
      </div>
    </div>
    <div style="margin-top:1.1rem;padding:0.85rem;background:var(--tsa-yellow-soft);border:1.5px solid var(--tsa-yellow-border);border-radius:10px;">
      <label style="display:block;font-size:0.8rem;font-weight:800;color:var(--tsa-green-dark);margin-bottom:0.35rem;">Admin Recommendation / Comment (Visible on User Profile)</label>
      <textarea id="adminRecText" class="ctrl-input" rows="2" style="width:100%;" placeholder="Write a recommendation or note for this member...">${escapeHtml(m.adminRecommendation || '')}</textarea>
      <button class="btn btn-primary btn-sm" style="margin-top:0.45rem;" onclick="saveAdminRecommendation('${m.id}')">Save Recommendation</button>
    </div>
    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;justify-content:flex-end;margin-top:1.25rem;padding-top:1rem;border-top:1px solid #e2e8f0;">
      <button class="btn btn-success btn-sm" onclick="setMemberStatus('${m.id}','Approved');closeModal();">Approve</button>
      <button class="btn btn-danger btn-sm" onclick="setMemberStatus('${m.id}','Rejected');closeModal();">Reject</button>
      <button class="btn btn-outline btn-sm" onclick="exportExcel([getMembers().find(x=>x.id==='${m.id}')],'${escapeHtml(m.formNo)}')">Excel</button>
      <button class="btn btn-outline btn-sm" onclick="printSingleId('${m.id}')">Print ID Card</button>
      <button class="btn btn-primary btn-sm" onclick="printSingleForm('${m.id}')">Print Official Form</button>
    </div>
  `;
  modal.classList.add('open');
}

function closeModal() {
  document.getElementById('memberModal').classList.remove('open');
}

// ========== CHARTS ==========
function renderCharts() {
  if (typeof Chart === 'undefined') return;
  const members = getMembers();

  // LGA counts
  const lgaMap = {};
  members.forEach((m) => {
    const k = m.lga || 'Unspecified';
    lgaMap[k] = (lgaMap[k] || 0) + 1;
  });

  const lgaCanvas = document.getElementById('lgaChart');
  if (lgaCanvas) {
    if (lgaChart) lgaChart.destroy();
    lgaChart = new Chart(lgaCanvas, {
      type: 'bar',
      data: {
        labels: Object.keys(lgaMap),
        datasets: [{
          label: 'Members',
          data: Object.values(lgaMap),
          backgroundColor: '#046c4e',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
      }
    });
  }

  const statusCanvas = document.getElementById('statusChart');
  if (statusCanvas) {
    if (statusChart) statusChart.destroy();
    statusChart = new Chart(statusCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Approved', 'Pending', 'Rejected'],
        datasets: [{
          data: [
            members.filter((m) => m.status === 'Approved').length,
            members.filter((m) => m.status === 'Pending').length,
            members.filter((m) => m.status === 'Rejected').length
          ],
          backgroundColor: ['#10b981', '#facc15', '#ef4444']
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom' } }
      }
    });
  }
}

// ========== SETTINGS & IMPORT ==========
function saveAdminRecommendation(id) {
  const members = getMembers();
  const idx = members.findIndex((x) => x.id === id);
  if (idx === -1) return;
  members[idx].adminRecommendation = document.getElementById('adminRecText').value.trim();
  saveMembers(members);
  showToast('Recommendation saved to member profile!');
}

function loadSettingsForm() {
  const s = getSettings();
  document.getElementById('setCouncilName').value = s.councilName;
  document.getElementById('setDirectorate').value = s.directorate;
  document.getElementById('setCompetition').value = s.competition;
  document.getElementById('setMotto').value = s.motto;
  document.getElementById('setPrefix').value = s.formPrefix;
  document.getElementById('setSecretary').value = s.secretaryName;
  const regOpenEl = document.getElementById('setRegOpen');
  const regOpenLbl = document.getElementById('setRegOpenLabel');
  if (regOpenEl) {
    regOpenEl.checked = s.registrationOpen !== false;
    if (regOpenLbl) {
      regOpenLbl.textContent = regOpenEl.checked ? 'Registration OPEN' : 'Registration CLOSED';
      regOpenLbl.style.color = regOpenEl.checked ? 'var(--tsa-green-dark)' : 'var(--tsa-red)';
    }
  }
  const thumb = document.getElementById('logoPreviewThumb');
  if (thumb && s.logoDataUrl) { thumb.src = s.logoDataUrl; thumb.style.display = 'inline-block'; }
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
  setVal('setSmtpHost', s.smtpHost);
  setVal('setSmtpPort', s.smtpPort);
  setVal('setSmtpUser', s.smtpUser);
  setVal('setSmtpPass', s.smtpPass);
  setVal('setFromEmail', s.fromEmail);
  setVal('setHeroBadge', s.heroBadge);
  setVal('setHeroDesc', s.heroDesc);
  setVal('setHeroCardTitle', s.heroCardTitle);
  setVal('setHeroCardDesc', s.heroCardDesc);
}

function saveSettingsForm(e) {
  e.preventDefault();
  const s = getSettings();
  s.councilName = document.getElementById('setCouncilName').value.trim() || DEFAULT_SETTINGS.councilName;
  s.directorate = document.getElementById('setDirectorate').value.trim() || DEFAULT_SETTINGS.directorate;
  s.competition = document.getElementById('setCompetition').value.trim() || DEFAULT_SETTINGS.competition;
  s.motto = document.getElementById('setMotto').value.trim() || DEFAULT_SETTINGS.motto;
  s.formPrefix = document.getElementById('setPrefix').value.trim() || DEFAULT_SETTINGS.formPrefix;
  s.secretaryName = document.getElementById('setSecretary').value.trim() || DEFAULT_SETTINGS.secretaryName;
  s.heroBadge = document.getElementById('setHeroBadge')?.value.trim() || DEFAULT_SETTINGS.heroBadge;
  s.heroDesc = document.getElementById('setHeroDesc')?.value.trim() || DEFAULT_SETTINGS.heroDesc;
  s.heroCardTitle = document.getElementById('setHeroCardTitle')?.value.trim() || DEFAULT_SETTINGS.heroCardTitle;
  s.heroCardDesc = document.getElementById('setHeroCardDesc')?.value.trim() || DEFAULT_SETTINGS.heroCardDesc;
  s.smtpHost = document.getElementById('setSmtpHost')?.value.trim() || '';
  s.smtpPort = document.getElementById('setSmtpPort')?.value.trim() || '587';
  s.smtpUser = document.getElementById('setSmtpUser')?.value.trim() || '';
  s.smtpPass = document.getElementById('setSmtpPass')?.value || '';
  s.fromEmail = document.getElementById('setFromEmail')?.value.trim() || '';
  saveSettings(s);
  applyHomepageTexts();
  showToast('Branding, homepage & mail settings saved!');
}

function handleJsonImport(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (!Array.isArray(data)) throw new Error('Invalid format');
      saveMembers(data);
      refreshAdmin();
      renderHomeStats();
      showToast(`Imported ${data.length} member record(s) from JSON backup.`);
    } catch {
      showToast('Invalid JSON backup file.', true);
    }
  };
  reader.readAsText(file);
  input.value = '';
}

function resetDemoData() {
  if (!confirm('Reset all member data back to the 5 sample records?')) return;
  localStorage.setItem(STORAGE_KEY_MEMBERS, JSON.stringify(SEED_MEMBERS));
  selectedIds.clear();
  refreshAdmin();
  renderHomeStats();
  showToast('Sample data restored.');
}

// ========== BOOT ==========
document.addEventListener('DOMContentLoaded', () => {
  applyCustomLogo();
  renderHomeStats();
  renderHomeNews();
  prepareRegForm();
  // Auto-refresh homepage stats every 5 seconds
  setInterval(() => {
    if (document.getElementById('view-home')?.classList.contains('active')) {
      renderHomeStats();
    }
  }, 5000);
});
