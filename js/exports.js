function buildPrintableFormHtml(m, settings) {
  const stampContent =
    m.status === 'Approved'
      ? settings.stampDataUrl
        ? `<img src="${settings.stampDataUrl}" alt="Official Stamp" style="max-width:100%;max-height:100%;object-fit:contain;" />`
        : officialStampSvg('APPROVED')
      : '<span style="color:#94a3b8;font-size:0.75rem;font-weight:700;">STAMP</span>';

  const photoContent = m.photo
    ? `<img src="${m.photo}" alt="Passport Photo" />`
    : `<span>PASSPORT<br/>PHOTO</span>`;

  const sigContent = m.signatureDataUrl
    ? `<img src="${m.signatureDataUrl}" alt="Signature" style="max-height:42px;object-fit:contain;" />`
    : `<span style="font-style:italic;font-weight:700;color:#0f172a;">${escapeHtml(m.signatureText || '')}</span>`;

  const attestDateParts = (m.attestDate || '').split('-');
  const dStr = attestDateParts.length === 3 ? `${attestDateParts[2]} / ${attestDateParts[1]} / ${attestDateParts[0]}` : '____ / ____ / ________';

  return `
    <div class="paper-form print-page-break">
      <div class="paper-header">
        <div class="paper-header-center">
          <h2>${escapeHtml(settings.councilName)}</h2>
          <div class="sub-yellow">${escapeHtml(settings.directorate)}</div>
          <div class="sub-white">${escapeHtml(settings.subtitle)}</div>
          <div class="motto">${escapeHtml(settings.motto)}</div>
          <div class="comp">${escapeHtml(settings.competition)}</div>
        </div>
        ${soccerBallSvg('paper-ball')}
      </div>
      <div class="paper-body">
        <div class="paper-title-block">
          <h3>OFFICE NOTE</h3>
          <p>DIRECTORATE REGISTRATION FORM</p>
        </div>
        <div class="paper-top-row">
          <div class="form-no-badge">
            <span>FORM NO:</span>
            <span style="border-bottom:1.5px solid #fff;padding:0 8px;">${escapeHtml(m.formNo)}</span>
          </div>
          <div class="passport-box">${photoContent}</div>
        </div>
        <div class="paper-fields">
          <div class="paper-field">
            <label>FULL NAME</label>
            <div class="paper-input">${escapeHtml(m.fullName)}</div>
          </div>
          <div class="paper-field">
            <label>DATE OF BIRTH</label>
            <div class="paper-input" style="max-width:260px;">${escapeHtml(formatDob(m))}</div>
          </div>
          <div class="paper-field">
            <label>PHONE NO</label>
            <div class="paper-input">${escapeHtml(m.phone)}</div>
          </div>
          <div class="paper-field">
            <label>LGA</label>
            <div class="paper-input">${escapeHtml(m.lga)}</div>
          </div>
          <div class="paper-field">
            <label>WARD</label>
            <div class="paper-input">${escapeHtml(m.ward)}</div>
          </div>
          <div class="paper-field">
            <label>POLLING UNIT</label>
            <div class="paper-input">${escapeHtml(m.pollingUnit)}</div>
          </div>
          <div class="paper-field">
            <label>PVC NO</label>
            <div class="paper-input">${escapeHtml(m.pvcNo)}</div>
          </div>
          <div class="paper-field">
            <label>ACCT NO ${m.bankName ? `(${escapeHtml(m.bankName)})` : ''}</label>
            <div class="paper-input">${escapeHtml(m.acctNo)}</div>
          </div>
        </div>

        <div class="attestation-box">
          <h4>ATTESTATION</h4>
          <p class="attestation-text">
            I <span class="attestation-name">${escapeHtml(m.fullName)}</span> confirm all the information given above is correct and accepted to be a member and part of this movement.
          </p>
          <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:0.65rem;">
            <strong style="font-size:0.86rem;">Sign:</strong>
            <div style="border-bottom:1.5px solid #1e293b;min-width:220px;min-height:30px;display:flex;align-items:flex-end;padding-bottom:2px;">
              ${sigContent}
            </div>
          </div>
          <div style="font-size:0.86rem;">
            <strong>Date:</strong> <span style="border-bottom:1.5px solid #1e293b;padding:0 12px;font-weight:700;">${escapeHtml(dStr)}</span>
          </div>
        </div>

        <div class="paper-signoff">
          <div>
            <strong style="font-size:0.86rem;">SIGNED:</strong>
            <div class="signoff-line">${m.status === 'Approved' ? escapeHtml(settings.secretaryName) : ''}</div>
            <small style="color:#475569;font-size:0.72rem;">(Directorate Secretary / Authorized Officer)</small>
          </div>
          <div class="stamp-row">
            <strong style="font-size:0.86rem;">OFFICIAL STAMP:</strong>
            <div class="stamp-box">${stampContent}</div>
          </div>
        </div>
      </div>
      <div class="paper-footer">
        ${escapeHtml(settings.councilName)} &mdash; ${escapeHtml(settings.directorate)}
      </div>
    </div>
  `;
}

function printOfficialForms(list) {
  if (!list || !list.length) {
    showToast('No members selected to print.', true);
    return;
  }
  const settings = getSettings();
  const printArea = document.getElementById('printArea');
  printArea.innerHTML = list.map((m) => buildPrintableFormHtml(m, settings)).join('');
  showToast(`Preparing ${list.length} official form(s) for printing...`);
  setTimeout(() => window.print(), 250);
}

function printIdCards(list) {
  if (!list || !list.length) {
    showToast('No members selected to print ID cards.', true);
    return;
  }
  const settings = getSettings();
  const printArea = document.getElementById('printArea');
  const logoHtml = settings.logoDataUrl
    ? `<img src="${settings.logoDataUrl}" alt="Logo" style="width:38px;height:38px;border-radius:50%;object-fit:cover;border:2px solid #facc15;background:#fff;flex-shrink:0;" />`
    : `<div style="width:38px;height:38px;flex-shrink:0;">${soccerBallSvg('')}</div>`;

  const cards = list.map((m) => `
    <div style="border:2px solid #046c4e;border-radius:14px;overflow:hidden;width:360px;max-width:100%;margin:12px auto;display:inline-block;vertical-align:top;break-inside:avoid;font-family:Inter,sans-serif;text-align:left;box-shadow:none;">
      <div style="background:#046c4e;color:#fff;padding:10px 14px;border-bottom:3px solid #facc15;display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <div style="font-size:11px;font-weight:800;letter-spacing:0.03em;">${escapeHtml(settings.councilName)}</div>
          <div style="font-size:9px;color:#facc15;font-weight:700;">${escapeHtml(settings.directorate)}</div>
        </div>
        ${logoHtml}
      </div>
      <div style="padding:14px;display:flex;gap:12px;align-items:center;background:#ecfdf5;">
        <div style="width:76px;height:90px;border:2px solid #046c4e;border-radius:8px;overflow:hidden;background:#cbd5e1;display:flex;align-items:center;justify-content:center;font-weight:800;color:#334155;font-size:16px;flex-shrink:0;">
          ${m.photo ? `<img src="${m.photo}" style="width:100%;height:100%;object-fit:cover;" />` : escapeHtml(getInitials(m.fullName))}
        </div>
        <div style="font-size:11px;line-height:1.5;color:#0f172a;min-width:0;">
          <div style="font-size:13px;font-weight:800;color:#064e3b;margin-bottom:2px;">${escapeHtml(m.fullName)}</div>
          <div><strong>Form No:</strong> ${escapeHtml(m.formNo)}</div>
          <div><strong>LGA:</strong> ${escapeHtml(m.lga)}</div>
          <div><strong>Ward:</strong> ${escapeHtml(m.ward)}</div>
          <div><strong>Phone:</strong> ${escapeHtml(m.phone)}</div>
          <div><strong>Status:</strong> ${escapeHtml(m.status)}</div>
        </div>
      </div>
      <div style="background:#064e3b;color:#facc15;text-align:center;font-size:9px;font-weight:700;padding:6px 10px;">
        ${escapeHtml(settings.motto)} &bull; ${escapeHtml(m.pollingUnit)}
      </div>
    </div>
  `).join('');

  printArea.innerHTML = `<div style="padding:16px;text-align:center;">${cards}</div>`;
  showToast(`Preparing ${list.length} ID card(s) for printing...`);
  setTimeout(() => window.print(), 250);
}

function membersToRows(list) {
  return list.map((m, idx) => ({
    'S/N': idx + 1,
    'Form No': m.formNo,
    'Full Name': m.fullName,
    'Date of Birth': formatDob(m),
    'Phone No': m.phone,
    'LGA': m.lga,
    'Ward': m.ward,
    'Polling Unit': m.pollingUnit,
    'PVC No': m.pvcNo,
    'Account No': m.acctNo,
    'Bank Name': m.bankName || '',
    'Role / Position': m.role || '',
    'Email': m.email || '',
    'Status': m.status,
    'Attestation Date': m.attestDate || '',
    'Registered At': m.createdAt ? new Date(m.createdAt).toLocaleString() : ''
  }));
}

function exportExcel(list, filenamePrefix = 'TSA_Members') {
  if (!list || !list.length) {
    showToast('No members to export.', true);
    return;
  }
  const rows = membersToRows(list);
  if (typeof XLSX !== 'undefined') {
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Members');
    XLSX.writeFile(wb, `${filenamePrefix}_${new Date().toISOString().slice(0, 10)}.xlsx`);
    showToast(`Exported ${list.length} member(s) to Excel (.xlsx).`);
  } else {
    exportCsv(list, filenamePrefix);
  }
}

function exportCsv(list, filenamePrefix = 'TSA_Members') {
  if (!list || !list.length) {
    showToast('No members to export.', true);
    return;
  }
  const rows = membersToRows(list);
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(','))
  ].join('\n');
  downloadBlob(csv, `${filenamePrefix}_${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
  showToast(`Exported ${list.length} member(s) to CSV.`);
}

function exportJson(list, filenamePrefix = 'TSA_Members') {
  if (!list || !list.length) {
    showToast('No members to export.', true);
    return;
  }
  const json = JSON.stringify(list, null, 2);
  downloadBlob(json, `${filenamePrefix}_${new Date().toISOString().slice(0, 10)}.json`, 'application/json');
  showToast(`Exported ${list.length} member(s) to JSON.`);
}

function exportPdfRoster(list, title = 'TSA Sports Campaign Council - Member Roster') {
  if (!list || !list.length) {
    showToast('No members to export.', true);
    return;
  }
  if (window.jspdf && window.jspdf.jsPDF) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
    doc.setFillColor(4, 108, 78);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 54, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15);
    doc.setFont('helvetica', 'bold');
    doc.text(title, 30, 28);
    doc.setFontSize(9);
    doc.setTextColor(250, 204, 21);
    doc.text(`MOBILIZATION DIRECTORATE  |  Generated: ${new Date().toLocaleString()}  |  Total Records: ${list.length}`, 30, 44);

    const head = [['S/N', 'Form No', 'Full Name', 'DOB', 'Phone', 'LGA', 'Ward', 'Polling Unit', 'PVC No', 'Acct No', 'Status']];
    const body = list.map((m, i) => [
      i + 1,
      m.formNo,
      m.fullName,
      formatDob(m),
      m.phone,
      m.lga,
      m.ward,
      m.pollingUnit,
      m.pvcNo,
      m.acctNo,
      m.status
    ]);

    doc.autoTable({
      head,
      body,
      startY: 66,
      styles: { fontSize: 7.5, cellPadding: 4 },
      headStyles: { fillColor: [6, 78, 59], textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [240, 253, 244] },
      margin: { left: 24, right: 24 }
    });

    doc.save(`TSA_Member_Roster_${new Date().toISOString().slice(0, 10)}.pdf`);
    showToast(`Exported ${list.length} member(s) to PDF roster.`);
  } else {
    printOfficialForms(list);
  }
}

function downloadBlob(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
