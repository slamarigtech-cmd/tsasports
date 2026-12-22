/* =====================================================================
   KANO CENTRAL SENATORIAL DISTRICT — ALL 15 LGAs, 172 WARDS, 5,691 PUs
   Plus dynamic Admin-managed States, LGAs, Wards & Polling Units
   ===================================================================== */

const STORAGE_KEY_GEO = 'tsa_geo_custom_v1';

const KANO_CENTRAL_DATA = {
  'Nasarawa': {
    'Dakata': 59, 'Gama': 88, 'Gawuna': 60, 'Gwagwarwa': 72, 'Giginyu': 146,
    'Hotoro North': 36, 'Hotoro South': 56, 'Kawaji': 90, 'Kaura Goje': 93,
    'Tudun Murtala': 67, 'Tudun Wada': 50
  },
  'Dala': {
    'Adakawa': 39, 'Bakin Ruwa': 35, 'Dala': 33, 'Dogon Nama': 40, 'Gobirawa': 149,
    'Gwammaja': 78, 'Kabuwaya': 31, 'Kantudu': 31, 'Kofar Mazugal': 67,
    'Kofar Ruwa': 50, 'Madigawa': 49, 'Yalwa': 66
  },
  'Kano Municipal': {
    'Chedi': 23, 'Dan Agundi': 29, 'Gandun Albasa': 46, 'Jakara': 24, 'Kankarofi': 72,
    'Shahuchi': 58, 'Sharada': 84, 'Sheshe': 50, 'Tudun Nufawa': 26,
    'Tudun Wazirchi': 48, 'Yakasai': 54, 'Zaitawa': 49, 'Zango': 67
  },
  'Fagge': {
    'Fagge A': 57, 'Fagge B': 52, 'Fagge C': 25, 'Fagge D': 25, 'Fagge E': 57,
    'Kwachiri': 91, 'Rijiyar Lemo': 45, 'Sabon Gari East': 69, 'Sabon Gari West': 68, 'Yammata': 32
  },
  'Gwale': {
    'Dandago': 36, 'Diso': 33, 'Dorayi': 93, 'Galadanchi': 42, 'Goron Dutse': 30,
    'Gwale': 44, 'Gyaranya': 23, 'Kabuga': 63, 'Mandawari': 30, 'Sani Mai Magge': 56
  },
  'Tarauni': {
    'Babban Giji': 57, 'Darmanawa': 48, 'Daurawa': 46, 'Gyadi-Gyadi Arewa': 32,
    'Gyadi-Gyadi Kudu': 33, 'Hotoro': 45, 'Kauyen Alu': 40, 'Tarauni': 33,
    'Unguwar Gano': 41, 'Unguwa Uku': 50
  },
  'Kumbotso': {
    'Challawa': 10, 'Chiranchi': 40, 'Danbare': 25, 'Danmaliki': 67, 'Guringawa': 52,
    'Kumbotso': 21, 'Kureken Sani': 19, 'Mariri': 33, "Na'ibawa": 70,
    'Panshekara': 60, 'Unguwar Rimi': 13
  },
  'Ungogo': {
    'Bachirawa': 66, 'Gayawa': 20, 'Kadawa': 29, 'Karo': 10, 'Panisau': 20,
    'Rangaza': 31, 'Rijiyar Zaki': 45, 'Tudun Fulani': 47, 'Ungogo': 36,
    'Yadakunya': 21, 'Zango': 59
  },
  'Dawakin Kudu': {
    'Dabar Kwari': 23, 'Danbagiwa': 17, 'Dawaki': 44, 'Dawakiji': 27, 'Dosan': 21,
    'Gano': 24, 'Gurjiya': 13, 'Jido': 12, 'Tamburawa': 35, 'Tsakuwa': 34,
    'Unguwar Duniya': 10, 'Yanbarau': 11, 'Yankatsari': 10, 'Yargaya': 14, 'Zogarawa': 8
  },
  'Gezawa': {
    'Babawa': 23, 'Gawo': 14, 'Gezawa': 23, 'Jogana': 29, 'Ketawa': 25,
    'Mesar Tudu': 15, 'Sararin Gezawa': 14, 'Tsamiya Babba': 35, 'Tumbau': 13,
    'Wangara': 18, 'Zango': 20
  },
  'Kura': {
    'Dalili': 18, 'Dan Hassan': 27, 'Dukawa': 23, 'Gundutse': 16, 'Karfi': 24,
    'Kosawa': 19, 'Kura': 20, 'Kurunsumau': 38, 'Rigar Duka': 18, 'Tanawa': 14
  },
  'Minjibir': {
    'Azore': 11, 'Gandurwawa': 13, 'Kantama': 11, 'Kunya': 23, 'Kuru': 19,
    'Kwarkiya': 11, 'Minjibir': 28, 'Sarbi': 9, 'Tsakiya': 10, 'Tsakuwa': 16, 'Wasai': 21
  },
  'Madobi': {
    'Burji': 10, 'Cinkoso': 7, 'Galinja': 6, 'Gora': 24, 'Kafin Agur': 8,
    'Kanwa': 15, 'Kaura Mata': 8, 'Kubaraci': 23, 'Kwankwaso': 22, 'Madobi': 27,
    'Rikadawa': 16, 'Yakun': 5
  },
  'Garun Malam': {
    'Chiromawa': 22, 'Dorawar Sallau': 15, 'Fankurun': 10, 'Garun Babba': 15,
    'Garun Malam': 17, 'Jobawa': 11, 'Kadawa': 16, 'Makwaro': 15,
    'Yad Akwari': 13, 'Yalwan Yadakwari': 17
  },
  'Warawa': {
    'Amarawa': 5, 'Danlasan': 7, 'Garin Dau': 9, 'Gogel': 7, 'Imawa': 9,
    'Jemagu': 11, 'Jigawa': 9, 'J/Galadima': 12, 'Katarkawa': 11, 'Madari Mata': 10,
    'Tamburawar Gabas': 11, 'Tangar': 15, 'Warawa': 9, 'Yan Dalla': 8, 'Yangizo': 10
  }
};

function getGeoData() {
  const base = {
    'Kano': JSON.parse(JSON.stringify(KANO_CENTRAL_DATA))
  };
  try {
    const custom = JSON.parse(localStorage.getItem(STORAGE_KEY_GEO) || '{}');
    for (const state of Object.keys(custom)) {
      if (!base[state]) base[state] = {};
      for (const lga of Object.keys(custom[state])) {
        if (!base[state][lga]) base[state][lga] = {};
        for (const ward of Object.keys(custom[state][lga])) {
          base[state][lga][ward] = custom[state][lga][ward];
        }
      }
    }
  } catch {
    // ignore malformed custom geo
  }
  return base;
}

function saveCustomGeoLocation(state, lga, ward, puCount) {
  let custom = {};
  try { custom = JSON.parse(localStorage.getItem(STORAGE_KEY_GEO) || '{}'); } catch { custom = {}; }
  if (!custom[state]) custom[state] = {};
  if (!custom[state][lga]) custom[state][lga] = {};
  custom[state][lga][ward] = Math.max(1, parseInt(puCount, 10) || 1);
  localStorage.setItem(STORAGE_KEY_GEO, JSON.stringify(custom));
}

function populateStateDropdown(selectId = 'regState') {
  const el = document.getElementById(selectId);
  if (!el) return;
  const geo = getGeoData();
  const states = Object.keys(geo).sort();
  el.innerHTML = states.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)} State</option>`).join('');
  if (states.includes('Kano')) el.value = 'Kano';
  populateLgaDropdown(el.value);
}

function populateLgaDropdown(stateName) {
  const lgaEl = document.getElementById('regLga');
  const wardEl = document.getElementById('regWard');
  const puEl = document.getElementById('regPollingUnit');
  if (!lgaEl) return;
  const geo = getGeoData();
  const lgas = Object.keys(geo[stateName] || {}).sort();
  lgaEl.innerHTML = `<option value="">-- Select LGA --</option>` +
    lgas.map((l) => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join('');
  if (wardEl) wardEl.innerHTML = `<option value="">-- Select Ward --</option>`;
  if (puEl) puEl.innerHTML = `<option value="">-- Select Polling Unit --</option>`;
}

function populateWardDropdown(lgaName) {
  const stateName = document.getElementById('regState')?.value || 'Kano';
  const wardEl = document.getElementById('regWard');
  const puEl = document.getElementById('regPollingUnit');
  if (!wardEl) return;
  const geo = getGeoData();
  const wards = Object.keys((geo[stateName] && geo[stateName][lgaName]) || {}).sort();
  wardEl.innerHTML = `<option value="">-- Select Ward (${wards.length}) --</option>` +
    wards.map((w) => `<option value="${escapeHtml(w)}">${escapeHtml(w)} (${geo[stateName][lgaName][w]} PUs)</option>`).join('');
  if (puEl) puEl.innerHTML = `<option value="">-- Select Polling Unit --</option>`;
}

function populatePuDropdown(wardName) {
  const stateName = document.getElementById('regState')?.value || 'Kano';
  const lgaName = document.getElementById('regLga')?.value || '';
  const puEl = document.getElementById('regPollingUnit');
  if (!puEl) return;
  const geo = getGeoData();
  const count = (geo[stateName] && geo[stateName][lgaName] && geo[stateName][lgaName][wardName]) || 0;
  let opts = `<option value="">-- Select Polling Unit (1 - ${count}) --</option>`;
  for (let i = 1; i <= count; i++) {
    const code = `PU ${String(i).padStart(3, '0')} — ${wardName}`;
    opts += `<option value="${escapeHtml(code)}">${escapeHtml(code)}</option>`;
  }
  puEl.innerHTML = opts;
}

function renderAdminGeoSummary() {
  const wrap = document.getElementById('adminGeoSummary');
  if (!wrap) return;
  const geo = getGeoData();
  let rows = '';
  let totalLgas = 0, totalWards = 0, totalPus = 0;

  for (const state of Object.keys(geo).sort()) {
    for (const lga of Object.keys(geo[state]).sort()) {
      const wards = geo[state][lga];
      const wCount = Object.keys(wards).length;
      const pCount = Object.values(wards).reduce((a, b) => a + Number(b || 0), 0);
      totalLgas++;
      totalWards += wCount;
      totalPus += pCount;
      rows += `<tr>
        <td><strong>${escapeHtml(state)}</strong></td>
        <td>${escapeHtml(lga)}</td>
        <td>${wCount}</td>
        <td><strong>${pCount.toLocaleString()}</strong></td>
      </tr>`;
    }
  }

  wrap.innerHTML = `
    <div style="display:flex;gap:1rem;flex-wrap:wrap;margin-bottom:0.85rem;font-size:0.86rem;font-weight:700;color:var(--tsa-green-dark);">
      <span>Total LGAs: ${totalLgas}</span>
      <span>Total Wards: ${totalWards}</span>
      <span>Total Polling Units: ${totalPus.toLocaleString()}</span>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>State</th><th>Local Government (LGA)</th><th>Wards</th><th>Polling Units</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function addCustomGeoLocation(e) {
  e.preventDefault();
  const state = document.getElementById('geoState').value.trim();
  const lga = document.getElementById('geoLga').value.trim();
  const ward = document.getElementById('geoWard').value.trim();
  const puCount = document.getElementById('geoPuCount').value;
  if (!state || !lga || !ward) return;
  saveCustomGeoLocation(state, lga, ward, puCount);
  document.getElementById('geoWard').value = '';
  document.getElementById('geoPuCount').value = '10';
  renderAdminGeoSummary();
  populateStateDropdown('regState');
  showToast(`Added ${ward} (${puCount} PUs) under ${lga}, ${state}!`);
}
