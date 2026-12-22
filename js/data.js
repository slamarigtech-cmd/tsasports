const STORAGE_KEY_MEMBERS = 'tsa_members_v1';
const STORAGE_KEY_SETTINGS = 'tsa_settings_v1';
const STORAGE_KEY_NEWS = 'tsa_news_v1';

const DEFAULT_SETTINGS = {
  councilName: 'TSA SPORTS CAMPAIGN COUNCIL',
  directorate: 'MOBILIZATION DIRECTORATE',
  subtitle: 'DIRECTORATE REGISTRATION FORM',
  motto: 'UNITY • SPORTS • PROGRESS',
  competition: 'FOOTBALL COMPETITION',
  formPrefix: 'TSA-2026-',
  secretaryName: 'Mal. Ibrahim Musa',
  stampDataUrl: '',
  logoDataUrl: '',
  registrationOpen: true,
  smtpHost: 'smtp.gmail.com',
  smtpPort: '587',
  smtpUser: '',
  smtpPass: '',
  fromEmail: 'TSA Sports Campaign Council <noreply@tsasports.org>',
  emailAutoSend: true,
  heroBadge: '⚽ Unity • Sports • Progress',
  heroDesc: 'Welcome to the TSA Sports Campaign Council — Mobilization Directorate. Complete your official registration form online, receive your digital membership ID card with QR verification, and let administrators manage, approve, print, and export records in PDF, Excel, CSV, and JSON.',
  heroCardTitle: 'FOOTBALL COMPETITION',
  heroCardDesc: 'Register directly using our official Office Note Directorate Form with passport photo upload & digital attestation signature.'
};

const SEED_NEWS = [
  {
    id: 'n1',
    title: '2026 Football Competition Registration Now Open',
    body: 'All wards and polling units are invited to register players, coordinators, and mobilization officers before the deadline.',
    date: '2026-12-20',
    tag: 'Announcement'
  },
  {
    id: 'n2',
    title: 'Screening & Official ID Card Verification',
    body: 'Approved members can print their official Directorate Form and Digital ID Card directly from the Member Portal.',
    date: '2026-12-18',
    tag: 'Update'
  }
];

function getNews() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_NEWS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_NEWS, JSON.stringify(SEED_NEWS));
      return [...SEED_NEWS];
    }
    return JSON.parse(raw);
  } catch {
    return [...SEED_NEWS];
  }
}

function saveNews(list) {
  localStorage.setItem(STORAGE_KEY_NEWS, JSON.stringify(list));
}

const SEED_MEMBERS = [
  {
    id: 'm1',
    formNo: 'TSA-2026-0001',
    fullName: 'Muhammad Sani Bello',
    dobDay: '14',
    dobMonth: '06',
    dobYear: '1996',
    phone: '08031234567',
    lga: 'Kano Municipal',
    ward: 'Shahuchi',
    pollingUnit: 'PU 004 Kofar Nassarawa',
    pvcNo: '90F5B21A88421009',
    acctNo: '0123456789',
    bankName: 'First Bank',
    role: 'Captain / Midfielder',
    email: 'muhammad.bello@example.com',
    photo: '',
    signatureText: 'M. S. Bello',
    signatureDataUrl: '',
    attestDate: '2026-12-10',
    status: 'Approved',
    createdAt: '2026-12-10T09:15:00Z'
  },
  {
    id: 'm2',
    formNo: 'TSA-2026-0002',
    fullName: 'Amina Yusuf Abdullahi',
    dobDay: '22',
    dobMonth: '03',
    dobYear: '1998',
    phone: '08149876543',
    lga: 'Nassarawa',
    ward: 'Tudun Wada',
    pollingUnit: 'PU 012 Dakata Pri. Sch',
    pvcNo: '90F5B21A99412033',
    acctNo: '2045678912',
    bankName: 'GTBank',
    role: 'Coordinator',
    email: 'amina.yusuf@example.com',
    photo: '',
    signatureText: 'A. Y. Abdullahi',
    signatureDataUrl: '',
    attestDate: '2026-12-12',
    status: 'Approved',
    createdAt: '2026-12-12T11:40:00Z'
  },
  {
    id: 'm3',
    formNo: 'TSA-2026-0003',
    fullName: 'Usman Garba Lawal',
    dobDay: '05',
    dobMonth: '11',
    dobYear: '1994',
    phone: '07065432198',
    lga: 'Fagge',
    ward: 'Fagge D',
    pollingUnit: 'PU 009 Sabon Gari East',
    pvcNo: '90F5B21A77451021',
    acctNo: '3098765432',
    bankName: 'Access Bank',
    role: 'Goalkeeper',
    email: 'usman.lawal@example.com',
    photo: '',
    signatureText: 'U. G. Lawal',
    signatureDataUrl: '',
    attestDate: '2026-12-15',
    status: 'Pending',
    createdAt: '2026-12-15T14:22:00Z'
  },
  {
    id: 'm4',
    formNo: 'TSA-2026-0004',
    fullName: 'Fatima Sadiq Ibrahim',
    dobDay: '19',
    dobMonth: '08',
    dobYear: '2000',
    phone: '09023456789',
    lga: 'Dala',
    ward: 'Kabuwaya',
    pollingUnit: 'PU 003 Dala Central',
    pvcNo: '90F5B21A66321890',
    acctNo: '0087654321',
    bankName: 'Zenith Bank',
    role: 'Mobilization Officer',
    email: 'fatima.sadiq@example.com',
    photo: '',
    signatureText: 'F. S. Ibrahim',
    signatureDataUrl: '',
    attestDate: '2026-12-18',
    status: 'Approved',
    createdAt: '2026-12-18T16:05:00Z'
  },
  {
    id: 'm5',
    formNo: 'TSA-2026-0005',
    fullName: 'Kabiru Danjuma Haruna',
    dobDay: '02',
    dobMonth: '01',
    dobYear: '1997',
    phone: '08098761234',
    lga: 'Gwale',
    ward: 'Dorayi',
    pollingUnit: 'PU 015 Dorayi Babba',
    pvcNo: '90F5B21A55190844',
    acctNo: '2112345678',
    bankName: 'UBA',
    role: 'Striker',
    email: 'kabiru.haruna@example.com',
    photo: '',
    signatureText: 'K. D. Haruna',
    signatureDataUrl: '',
    attestDate: '2026-12-20',
    status: 'Pending',
    createdAt: '2026-12-20T08:50:00Z'
  }
];

function getSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
}

function getMembers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MEMBERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_MEMBERS, JSON.stringify(SEED_MEMBERS));
      return [...SEED_MEMBERS];
    }
    return JSON.parse(raw);
  } catch {
    return [...SEED_MEMBERS];
  }
}

function saveMembers(members) {
  localStorage.setItem(STORAGE_KEY_MEMBERS, JSON.stringify(members));
}

function generateNextFormNo() {
  const settings = getSettings();
  const members = getMembers();
  let maxNum = 0;
  members.forEach((m) => {
    const match = String(m.formNo || '').match(/(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  });
  return `${settings.formPrefix}${String(maxNum + 1).padStart(4, '0')}`;
}

function formatDob(m) {
  if (!m.dobDay && !m.dobMonth && !m.dobYear) return '____ / ____ / ________';
  return `${m.dobDay || '__'} / ${m.dobMonth || '__'} / ${m.dobYear || '____'}`;
}

function getInitials(name) {
  return String(name || 'TS')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

function soccerBallSvg(className = 'brand-ball') {
  return `
    <svg class="${className}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#0f172a" stroke-width="4"/>
      <polygon points="50,27 68,40 61,61 39,61 32,40" fill="#0f172a"/>
      <line x1="50" y1="27" x2="50" y2="6" stroke="#0f172a" stroke-width="3"/>
      <line x1="68" y1="40" x2="90" y2="33" stroke="#0f172a" stroke-width="3"/>
      <line x1="61" y1="61" x2="77" y2="82" stroke="#0f172a" stroke-width="3"/>
      <line x1="39" y1="61" x2="23" y2="82" stroke="#0f172a" stroke-width="3"/>
      <line x1="32" y1="40" x2="10" y2="33" stroke="#0f172a" stroke-width="3"/>
      <polygon points="36,8 50,15 64,8 50,4" fill="#0f172a"/>
      <polygon points="94,30 85,43 92,55 96,42" fill="#0f172a"/>
      <polygon points="6,30 15,43 8,55 4,42" fill="#0f172a"/>
      <polygon points="66,93 72,78 85,80 76,90" fill="#0f172a"/>
      <polygon points="34,93 28,78 15,80 24,90" fill="#0f172a"/>
    </svg>
  `;
}

function officialStampSvg(label = 'APPROVED') {
  return `
    <svg viewBox="0 0 180 90" width="140" height="72" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="6" width="168" height="78" rx="6" fill="none" stroke="#046c4e" stroke-width="3.5"/>
      <rect x="12" y="12" width="156" height="66" rx="4" fill="none" stroke="#046c4e" stroke-width="1.5" stroke-dasharray="4 2"/>
      <text x="90" y="34" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" font-weight="800" fill="#046c4e">TSA SPORTS COUNCIL</text>
      <text x="90" y="54" text-anchor="middle" font-family="Inter, sans-serif" font-size="15" font-weight="900" fill="#046c4e" letter-spacing="1.5">${label}</text>
      <text x="90" y="70" text-anchor="middle" font-family="Inter, sans-serif" font-size="9" font-weight="700" fill="#046c4e">MOBILIZATION DIRECTORATE</text>
    </svg>
  `;
}

function showToast(message, isError = false) {
  const wrap = document.getElementById('toastWrap');
  if (!wrap) return;
  const el = document.createElement('div');
  el.className = `toast ${isError ? 'error' : ''}`;
  el.textContent = message;
  wrap.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 220);
  }, 3000);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
