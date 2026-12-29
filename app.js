const slash = String.fromCharCode(47);
const scriptHost = ['script', 'google', 'com'].join('.');
const docsHost = ['docs', 'google', 'com'].join('.');
const w3Host = ['www', 'w3', 'org'].join('.');

const API_URL = 'https:' + slash + slash + scriptHost + '/macros/s/AKfycbyp-ll2GWa_jxPozw3-DT-e-zs-wpq-t6SpJyaXCnaGxzWD_EX9GflCOlexoiaGiyKV/exec';

const SUBUD_LOGO_SVG = '<svg xmlns="http:' + slash + slash + w3Host + '/2000/svg" viewBox="0 0 200 200" width="200" height="200">' +
  '<circle cx="100" cy="100" r="98" fill="#f2c800"/>' +
  '<circle cx="100" cy="100" r="84" fill="#002b80"/>' +
  '<circle cx="100" cy="100" r="76" fill="#f2c800"/>' +
  '<circle cx="100" cy="100" r="68" fill="#002b80"/>' +
  '<circle cx="100" cy="100" r="60" fill="#f2c800"/>' +
  '<circle cx="100" cy="100" r="52" fill="#002b80"/>' +
  '<circle cx="100" cy="100" r="44" fill="#f2c800"/>' +
  '<circle cx="100" cy="100" r="36" fill="#002b80"/>' +
  '<circle cx="100" cy="100" r="28" fill="#f2c800"/>' +
  '<circle cx="100" cy="100" r="21" fill="#002b80"/>' +
  '<circle cx="100" cy="100" r="14" fill="#f2c800"/>' +
  '<circle cx="100" cy="100" r="9.5" fill="#002b80"/>' +
  '<g stroke="#f2c800" stroke-width="4.2">' +
    '<line x1="100" y1="100" x2="100" y2="2"/>' +
    '<line x1="100" y1="100" x2="176.6" y2="38.9"/>' +
    '<line x1="100" y1="100" x2="195.5" y2="121.8"/>' +
    '<line x1="100" y1="100" x2="142.5" y2="188.3"/>' +
    '<line x1="100" y1="100" x2="57.5" y2="188.3"/>' +
    '<line x1="100" y1="100" x2="4.5" y2="121.8"/>' +
    '<line x1="100" y1="100" x2="23.4" y2="38.9"/>' +
  '</g>' +
  '<circle cx="100" cy="100" r="5" fill="#f2c800"/>' +
'</svg>';

const SUBUD_LOGO_DATA_URL = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SUBUD_LOGO_SVG);

const DAFTAR_PP = [
  "Adi Rusdianto", "Bagus /Ukon", "Tauhid Panji", "Iskandar", "Pak Joko",
  "Ridwan Umar", "Rahmat Drajat", "Pak Watna", "Tommy", "Luthfie",
  "Harris Robert", "Farlan", "Heru Setiadi", "Sudanang", "Suryadi",
  "Kharisnantyo", "Robiyanto"
];

const FORM_BASE = 'https:' + slash + slash + docsHost + '/forms/d/e/';
const FORM_LINKS = {
  kandidat: FORM_BASE + '1FAIpQLSfhAOVhifLCd1pb5YgjdzoMgDHwcjAsxrrXe8sq-3y5qWD0cQ/viewform',
  absen: FORM_BASE + '1FAIpQLSfbfeANG2KvHPj5lvItVvsgeHBgF4AuPZM0WV8a8KFCqnsl5g/viewform',
  peninjauan: FORM_BASE + '1FAIpQLSfT22k2C1TP_gt8AFmYJUwh-P6OdJROq-vrJHH_WLQRaMNL-w/viewform',
  pembukaan: FORM_BASE + '1FAIpQLScQi-AUjoBZqWmGH6kPxWyTdOxUP3ZuvWfLfDM-6kdfEjLvAw/viewform',
  pendampingan: FORM_BASE + '1FAIpQLScTl7uBmokVakhehUiykpmPR62dArCaoeKD9y2Y2YDXyaRlKA/viewform'
};

let currentTab = 'kandidat';
let db = {
  kandidat: [],
  absen: [],
  laporanAbsen: [],
  refSignPP: [],
  peninjauan: [],
  pembukaan: [],
  pendampingan: []
};

const ADMIN_PIN = '1571'; // Change this to your desired PIN
let deleteMode = false;
let logoClickCount = 0;
let logoClickTimer = null;

function applyHeaderLogo() {
  const badge = document.querySelector('.app-badge');
  if (badge) {
    badge.style.background = 'transparent';
    badge.style.padding = '0';
    badge.style.cursor = 'pointer';
    badge.title = 'Absen Kandidat Subud Jaksel';
    badge.innerHTML = `<img src="${SUBUD_LOGO_DATA_URL}" alt="SUBUD" style="width:28px;height:28px;display:block;">`;

    badge.onclick = function() {
      logoClickCount++;
      clearTimeout(logoClickTimer);
      if (logoClickCount >= 5) {
        logoClickCount = 0;

        if (deleteMode) {
          deleteMode = false;
          alert('🔒 Mode Hapus Nonaktif (Tombol Hapus disembunyikan)');
          renderCurrentTab();
          return;
        }

        const inputPin = prompt('Masukkan PIN Admin untuk mengaktifkan Mode Hapus:');
        if (inputPin === null) return; // User clicked Cancel

        if (inputPin.trim() === ADMIN_PIN) {
          deleteMode = true;
          alert('🔓 Mode Hapus Aktif (Tombol Hapus ditampilkan)');
          renderCurrentTab();
        } else {
          alert('❌ PIN salah!');
        }
      } else {
        logoClickTimer = setTimeout(function() {
          logoClickCount = 0;
        }, 2000);
      }
    };
  }
  const topBtn = document.getElementById('topFormBtn');
  if (topBtn) {
    topBtn.href = FORM_LINKS[currentTab];
  }
}

function tglIndo(val) {
  if (!val) return '-';
  const d = new Date(val);
  return isNaN(d) ? val : d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function waktuIndo(val) {
  if (!val) return '-';
  const d = new Date(val);
  return isNaN(d) ? val : d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function parseDateMs(val) {
  if (!val) return 0;
  const d = new Date(val);
  return isNaN(d.getTime()) ? 0 : d.getTime();
}

function sortItems(items, getName, getDateMs) {
  const mode = document.getElementById('sortSelect')?.value || 'date_desc';
  return items.slice().sort((a, b) => {
    if (mode === 'name_asc') return getName(a).localeCompare(getName(b), 'id');
    if (mode === 'name_desc') return getName(b).localeCompare(getName(a), 'id');
    if (mode === 'date_asc') return getDateMs(a) - getDateMs(b);
    return getDateMs(b) - getDateMs(a);
  });
}

async function fetchAll() {
  document.getElementById('masterList').innerHTML = '<div style="padding:20px;color:#666;">Menyinkronkan data...</div>';
  try {
    const res = await fetch(API_URL);
    db = await res.json();
    renderCurrentTab();
  } catch (e) {
    document.getElementById('masterList').innerHTML = '<div style="padding:20px;color:red;">Gagal memuat data. Periksa URL Apps Script.</div>';
  }
}

function bukaTab(tab, title, btn) {
  currentTab = tab;
  document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('viewTitle').innerText = title;
  document.getElementById('topFormBtn').href = FORM_LINKS[tab];
  document.getElementById('globalSearch').value = '';
  tutupDetail();
  renderCurrentTab();
}

function handleSearch() {
  renderCurrentTab();
}

function tutupDetail() {
  document.getElementById('detailPane').classList.remove('mobile-open');
  document.querySelectorAll('.row-item').forEach(el => el.classList.remove('selected'));
}

function renderCurrentTab() {
  const q = document.getElementById('globalSearch').value.toLowerCase();
  const qBox = document.getElementById('quickFormBox');

  if (currentTab === 'absen' || currentTab === 'pendampingan') {
    qBox.style.display = 'block';
    const ppOpts = DAFTAR_PP.map(p => `<option value="${p}">${p}</option>`).join('');
    if (currentTab === 'absen') {
      const sudahDibuka = new Set(
        (db.pembukaan || []).map(r => String(r['Name Lengkap'] || '').trim().toLowerCase()).filter(Boolean)
      );
      const namaOpts = [...new Set(db.kandidat.map(r => String(r['Name Lengkap'] || '').trim()).filter(Boolean))]
        .filter(n => !sudahDibuka.has(n.toLowerCase()))
        .sort((a, b) => a.localeCompare(b, 'id'))
        .map(n => `<option value="${n}">${n}</option>`).join('');
      qBox.innerHTML = `
        <form onsubmit="simpanCepat(event, 'absen')">
          <select id="inNama" required><option value="">-- Pilih Kandidat untuk Absen --</option>${namaOpts}</select>
          <select id="inPP" required><option value="">-- Pilih PP --</option>${ppOpts}</select>
          <button type="submit" id="btnSave">+ Catat Absen Kandidat</button>
        </form>`;
    } else {
      const allAnggota = [...new Set([
        ...db.pembukaan.map(r => String(r['Name Lengkap'] || '').trim()),
        ...db.pendampingan.map(r => String(r['Nama Lengkap'] || '').trim())
      ].filter(Boolean))].sort((a, b) => a.localeCompare(b, 'id'));
      const anggotaOpts = allAnggota.map(n => `<option value="${n}">${n}</option>`).join('');
      qBox.innerHTML = `
        <form onsubmit="simpanCepat(event, 'pendampingan')">
          <select id="inNama" required><option value="">-- Pilih Anggota untuk Pendampingan --</option>${anggotaOpts}</select>
          <select id="inPP" required><option value="">-- Pilih PP --</option>${ppOpts}</select>
          <input type="text" id="inKet" placeholder="Keterangan PP (opsional)">
          <button type="submit" id="btnSave">+ Catat Pendampingan Anggota</button>
        </form>`;
    }
  } else {
    qBox.style.display = 'none';
  }

  const listEl = document.getElementById('masterList');
  listEl.innerHTML = '';

  if (currentTab === 'kandidat') {
    let rows = db.kandidat.filter(r => String(r['Name Lengkap'] || '').toLowerCase().includes(q));
    rows = sortItems(rows, r => String(r['Name Lengkap'] || ''), r => parseDateMs(r['Timestamp']));
    rows.forEach((r, idx) => {
      const nama = String(r['Name Lengkap'] || '-');
      const thumb = r['photothumb'];
      const div = buatBaris(nama, `Pendaftaran pada Tgl: ${tglIndo(r['Timestamp'])}`, thumb, () => showDetailKandidat(r, div));
      listEl.appendChild(div);
      if (idx === 0) showDetailKandidat(r, div, false);
    });
  } else if (currentTab === 'absen') {
    const grouped = {};
    db.absen.forEach(r => {
      const nama = String(r['Nama Lengkap'] || '').trim();
      if (!nama) return;
      if (!grouped[nama]) grouped[nama] = [];
      grouped[nama].push(r);
    });
    let entries = Object.entries(grouped).filter(([nama]) => nama.toLowerCase().includes(q));
    entries = sortItems(
      entries,
      ([nama]) => nama,
      ([, logs]) => parseDateMs(logs[logs.length - 1]['Timestamp'])
    );
    entries.forEach(([nama, logs], idx) => {
      const firstDate = tglIndo(logs[0]['Timestamp']);
      const qr = logs[logs.length - 1]['QR Code'];
      const selectAndShow = (openMobile = true) => {
        const sel = document.getElementById('inNama');
        if (sel && Array.from(sel.options).some(o => o.value === nama)) {
          sel.value = nama;
        }
        showDetailAbsen(nama, logs, div, openMobile);
      };
      const div = buatBaris(nama, `Pertama: ${firstDate} • Total Hadir: ${logs.length}x`, qr, () => selectAndShow(true));
      listEl.appendChild(div);
      if (idx === 0) selectAndShow(false);
    });
  } else if (currentTab === 'peninjauan') {
    let rows = db.peninjauan.filter(r => String(r['Name Lengkap'] || '').toLowerCase().includes(q));
    rows = sortItems(rows, r => String(r['Name Lengkap'] || ''), r => parseDateMs(r['Tanggal Peninjauan'] || r['Timestamp']));
    rows.forEach((r, idx) => {
      const nama = String(r['Name Lengkap'] || '-');
      const ke = r['Hasil Peninjauan Ke'] ? `Hasil ${r['Hasil Peninjauan Ke']}x` : '';
      const sub = `Peninjauan Tgl: ${tglIndo(r['Tanggal Peninjauan'])} • ${ke}`;
      const div = buatBaris(nama, sub, '', () => showDetailPeninjauan(r, div));
      listEl.appendChild(div);
      if (idx === 0) showDetailPeninjauan(r, div, false);
    });
  } else if (currentTab === 'pembukaan') {
    let rows = db.pembukaan.filter(r => String(r['Name Lengkap'] || '').toLowerCase().includes(q));
    rows = sortItems(rows, r => String(r['Name Lengkap'] || ''), r => parseDateMs(r['Tanggal Pembukaan'] || r['Timestamp']));
    rows.forEach((r, idx) => {
      const nama = String(r['Name Lengkap'] || '-');
      const thumb = r['PhotoThumb'];
      const div = buatBaris(nama, `Telah Dibuka Tgl: ${tglIndo(r['Tanggal Pembukaan'])}`, thumb, () => showDetailPembukaan(r, div));
      listEl.appendChild(div);
      if (idx === 0) showDetailPembukaan(r, div, false);
    });
  } else if (currentTab === 'pendampingan') {
    const grouped = {};
    db.pendampingan.forEach(r => {
      const nama = String(r['Nama Lengkap'] || '').trim();
      if (!nama) return;
      if (!grouped[nama]) grouped[nama] = [];
      grouped[nama].push(r);
    });
    let entries = Object.entries(grouped).filter(([nama]) => nama.toLowerCase().includes(q));
    entries = sortItems(
      entries,
      ([nama]) => nama,
      ([, logs]) => parseDateMs(logs[logs.length - 1]['Timestamp'])
    );
    entries.forEach(([nama, logs], idx) => {
      const cleanNama = nama.trim().toLowerCase();
      const bukaInfo = db.pembukaan.find(b => String(b['Name Lengkap'] || '').trim().toLowerCase() === cleanNama);
      const kandInfo = db.kandidat.find(k => String(k['Name Lengkap'] || '').trim().toLowerCase() === cleanNama);
      const tglBuka = bukaInfo ? tglIndo(bukaInfo['Tanggal Pembukaan']) : tglIndo(logs[0]['Timestamp']);
      const thumb = (bukaInfo && bukaInfo['PhotoThumb']) || (kandInfo && kandInfo['photothumb']) || '';
      const selectAndShow = (openMobile = true) => {
        const sel = document.getElementById('inNama');
        if (sel) sel.value = nama;
        showDetailPendampingan(nama, logs, bukaInfo, kandInfo, div, openMobile);
      };
      const div = buatBaris(nama, `Pembukaan: ${tglBuka} • Total Hadir: ${logs.length}x`, thumb, () => selectAndShow(true));
      listEl.appendChild(div);
      if (idx === 0) selectAndShow(false);
    });
  }
}

function buatBaris(title, subtitle, imgUrl, onClick) {
  const div = document.createElement('div');
  div.className = 'row-item';
  const ava = (imgUrl && String(imgUrl).startsWith('http'))
    ? `<img src="${imgUrl}" alt="${title}">`
    : title.charAt(0).toUpperCase();
  div.innerHTML = `<div class="thumb">${ava}</div><div class="row-text"><h4>${title}</h4><p>${subtitle}</p></div>`;
  div.onclick = onClick;
  return div;
}
function setActiveDetail(title, html, rowEl, openMobile = true) {
  document.querySelectorAll('.row-item').forEach(el => el.classList.remove('selected'));
  if (rowEl) rowEl.classList.add('selected');
  document.getElementById('detailTitle').innerText = title;
  document.getElementById('detailContent').innerHTML = html;
  if (openMobile) document.getElementById('detailPane').classList.add('mobile-open');
}

function fieldHtml(label, val) {
  return `<div class="field-row"><div class="field-label">${label}</div><div class="field-val">${val || '-'}</div></div>`;
}

function showDetailKandidat(r, el, openMobile = true) {
  const foto = r['photothumb'] ? `<div class="detail-hero"><img src="${r['photothumb']}"></div>` : '';
  const docUrl = r['Merged Doc URL - Form Pendaftaran Kandidat'];
  const docLabel = r['Link to merged Doc - Form Pendaftaran Kandidat'] || 'Buka Formulir PDF';
  const docHtml = (docUrl && String(docUrl).startsWith('http'))
    ? `<a class="doc-link" href="${docUrl}" target="_blank">📄 ${docLabel} ↗</a>`
    : '-';

  const html = `
    ${foto}
    ${fieldHtml('Nama Lengkap', r['Name Lengkap'])}
    ${fieldHtml('Timestamp', waktuIndo(r['Timestamp']))}
    ${fieldHtml('Tempat & Tanggal Lahir', r['Tempat & Tanggal Lahir'])}
    ${fieldHtml('Alamat', r['Alamat'])}
    ${fieldHtml('Nomor Telp. / No.HP', r['Nomor Telp. / No.HP'])}
    ${fieldHtml('Email', r['Email'])}
    ${fieldHtml('Pekerjaan', r['Pekerjaan'])}
    ${fieldHtml('Mengenal Subud dari Mana / Siapa?', r['Mengenal Subud dari Mana /Siapa?'])}
    ${fieldHtml('Link to merged Doc - Form Pendaftaran Kandidat', docHtml)}
  `;
  setActiveDetail('Detail Kandidat', html, el, openMobile);
}

function showDetailAbsen(nama, logs, el, openMobile = true) {
  const latest = logs[logs.length - 1];
  const relHtml = logs.slice().reverse().map(l => {
    const safeNama = String(nama).replace(/'/g, "\\'");
    const safeTs = String(l['Timestamp'] || '').replace(/'/g, "\\'");
    const safePP = String(l['Tandatangan PP'] || '').replace(/'/g, "\\'");
    return `
      <div class="rel-item" style="justify-content:space-between;">
        <div style="display:flex;align-items:center;gap:10px;">
          ${l['QR Code'] ? `<a href="${l['QR Code']}" target="_blank"><img src="${l['QR Code']}"></a>` : ''}
          <div>
            <strong>${waktuIndo(l['Timestamp'])}</strong><br>
            PP: ${l['Tandatangan PP'] || '-'}
          </div>
        </div>
        ${deleteMode ? `
          <button type="button" onclick="hapusData('absen', '${safeNama}', '${safeTs}', '${safePP}', this)"
            style="background:#fce8e6;color:#c5221f;border:none;border-radius:6px;padding:6px 10px;font-size:12px;font-weight:600;cursor:pointer;flex-shrink:0;">
            🗑️ Hapus
          </button>
        ` : ''}
      </div>
    `;
  }).join('');

  const lap = (db.laporanAbsen || []).find(r =>
    String(r.nama || '').trim().toLowerCase() === nama.trim().toLowerCase() &&
    (String(r.linkJpg || '').startsWith('http') || String(r.downloadJpg || '').startsWith('http'))
  );
  const gdriveJpgUrl = lap ? (lap.linkJpg || lap.downloadJpg) : '';
  const safeNama = nama.replace(/'/g, "\\'");

  const btnKartuHtml = gdriveJpgUrl
    ? `<a class="action-btn" href="${gdriveJpgUrl}" target="_blank">📄 Kartu Absen (.jpg)</a>`
    : `<button type="button" class="action-btn" onclick="downloadKartuAbsen('${safeNama}')">📄 Kartu Absen (.jpg)</button>`;

  const html = `
    <div class="action-bar">
      <a class="action-btn" href="${FORM_LINKS.absen}" target="_blank">👤 Absen Kandidat</a>
      ${btnKartuHtml}
      ${latest['QR Code'] ? `<a class="action-btn" href="${latest['QR Code']}" target="_blank">📱 Lihat QR</a>` : ''}
    </div>
    ${fieldHtml('Nama Kandidat', nama)}
    ${fieldHtml('Absen Summary', `Pertama: ${tglIndo(logs[0]['Timestamp'])} • Total Hadir: ${logs.length}x`)}
    <div class="related-box">
      <h4>Related Laporan Absen (${logs.length})</h4>
      ${relHtml}
    </div>
  `;
  setActiveDetail(nama, html, el, openMobile);
}
function loadImageSafe(url) {
  return new Promise((resolve) => {
    if (!url || (!String(url).startsWith('http') && !String(url).startsWith('data:'))) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function formatTglLaporan(val) {
  if (!val) return '-';
  const d = new Date(val);
  if (isNaN(d)) return val;
  const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${String(d.getDate()).padStart(2, '0')}-${bulan[d.getMonth()]}-${d.getFullYear()}`;
}

async function downloadKartuAbsen(nama) {
  const logs = db.absen.filter(r => String(r['Nama Lengkap'] || '').trim().toLowerCase() === nama.trim().toLowerCase());
  const signMap = {};
  (db.refSignPP || []).forEach(row => {
    const vals = Object.values(row);
    const ppName = String(vals[0] || '').trim().toLowerCase();
    const signUrl = vals.find(v => String(v).startsWith('http')) || '';
    if (ppName && signUrl) signMap[ppName] = signUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = 1240;
  canvas.height = 1754;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const marginX = 95, topY = 95, boxW = 1050, headerH = 260;
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(marginX, topY, boxW, headerH);

  const logoImg = await loadImageSafe(SUBUD_LOGO_DATA_URL);
  if (logoImg) {
    ctx.drawImage(logoImg, canvas.width / 2 - 48, topY + 18, 96, 96);
  }

  ctx.fillStyle = '#000000';
  ctx.textAlign = 'center';
  ctx.font = 'bold 21px Arial, sans-serif';
  ctx.fillText('SUSILA BUDHI DHARMA', canvas.width / 2, topY + 148);
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.fillText('PPK SUBUD INDONESIA CABANG JAKARTA SELATAN', canvas.width / 2, topY + 176);
  ctx.font = 'bold 38px Arial, sans-serif';
  ctx.fillText('Laporan Absensi Kandidat', canvas.width / 2, topY + 232);

  const tableY = topY + headerH;
  const colWidths = new Array(65, 220, 290, 220, 255);
  const headers = ['No', 'Absen Date', 'Nama Kandidat', 'Nama PP', 'Tandatangan PP'];
  const headerRowH = 42, rowH = 52;

  let curX = marginX;
  ctx.fillStyle = '#1f6fb2';
  ctx.fillRect(marginX, tableY, boxW, headerRowH);
  ctx.lineWidth = 2;

  headers.forEach((h, i) => {
    ctx.strokeRect(curX, tableY, colWidths[i], headerRowH);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 17px Arial, sans-serif';
    ctx.fillText(h, curX + colWidths[i] / 2, tableY + 27);
    curX += colWidths[i];
  });

  const signImages = await Promise.all(
    logs.slice(0, 15).map(l => {
      const ppKey = String(l['Tandatangan PP'] || '').trim().toLowerCase();
      return loadImageSafe(signMap[ppKey]);
    })
  );

  for (let r = 0; r < 15; r++) {
    const y = tableY + headerRowH + r * rowH;
    const item = logs[r];
    curX = marginX;
    colWidths.forEach(w => {
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(curX, y, w, rowH);
      curX += w;
    });

    ctx.fillStyle = '#000000';
    ctx.font = '17px Arial, sans-serif';
    ctx.fillText(String(r + 1), marginX + colWidths[0] / 2, y + 32);

    if (item) {
      ctx.fillText(formatTglLaporan(item['Timestamp']), marginX + colWidths[0] + colWidths[1] / 2, y + 32);
      ctx.fillText(item['Nama Lengkap'] || nama, marginX + colWidths[0] + colWidths[1] + colWidths[2] / 2, y + 32);
      ctx.fillText(item['Tandatangan PP'] || '-', marginX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] / 2, y + 32);

      const signX = marginX + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3];
      if (signImages[r]) {
        ctx.drawImage(signImages[r], signX + 35, y + 4, colWidths[4] - 70, rowH - 8);
      }
    }
  }

  const link = document.createElement('a');
  link.download = `Absensi_${nama.replace(/\s+/g, '_')}.jpg`;
  link.href = canvas.toDataURL('image/jpeg', 0.95);
  link.click();
}

function showDetailPeninjauan(r, el, openMobile = true) {
  const pps = [
    r['PP Peninjau [ 1]'], r['PP Peninjau [ 2]'], r['PP Peninjau [ 3]'],
    r['PP Peninjau [ 4]'], r['PP Peninjau [ 5]'], r['PP Peninjau [ 6]'], r['PP Peninjau [ 7]']
  ].filter(Boolean).join(', ');

  const docUrl = r['Merged Doc URL - Berita Acara Peninjauan Anggota'];
  const docLabel = r['Link to merged Doc - Berita Acara Peninjauan Anggota'] || 'Buka Berita Acara';
  const docHtml = (docUrl && String(docUrl).startsWith('http'))
    ? `<a class="doc-link" href="${docUrl}" target="_blank">📄 ${docLabel} ↗</a>`
    : '-';

  const html = `
    ${fieldHtml('Name Lengkap', r['Name Lengkap'])}
    ${fieldHtml('Timestamp', waktuIndo(r['Timestamp']))}
    ${fieldHtml('Tanggal Peninjauan', tglIndo(r['Tanggal Peninjauan']))}
    ${fieldHtml('Alamat', r['Alamat'])}
    ${fieldHtml('Mencalonkan Mulai', tglIndo(r['Mencalonkan Mulai']))}
    ${fieldHtml('Sudah Absen Kandidat Ke', r['Sudah Absen Kandidat Ke'])}
    ${fieldHtml('Hasil Peninjauan Ke', r['Hasil Peninjauan Ke'])}
    ${fieldHtml('Hasil Positip', r['Hasil Positip'])}
    ${fieldHtml('Hasil Negatif', r['Hasil Negatif'])}
    ${fieldHtml('PP Peninjau', pps)}
    ${fieldHtml('Link to merged Doc - Berita Acara Peninjauan Anggota', docHtml)}
  `;
  setActiveDetail('Detail Peninjauan Kandidat', html, el, openMobile);
}

function showDetailPembukaan(r, el, openMobile = true) {
  try {
    const nama = String(r['Name Lengkap'] || '-');
    const thumb = String(r['PhotoThumb'] || '');
    const foto = thumb.startsWith('http') ? `<div class="detail-hero"><img src="${thumb}"></div>` : '';

    const pps = [
      r['PP Pendamping Pembuka [ 1]'], r['PP Pendamping Pembuka [ 2]'],
      r['PP Pendamping Pembuka [ 3]'], r['PP Pendamping Pembuka [ 4]'],
      r['PP Pendamping Pembuka [ 5]'], r['PP Pendamping Pembuka [ 6]'], r['PP Pendamping Pembuka [ 7]']
    ].filter(Boolean).join(', ');

    const keys = Object.keys(r);
    let docKey = '';
    let docLabelKey = '';
    let certKey = '';

    for (let i = 0; i < keys.length; i++) {
      const col = keys[i];
      const lower = col.toLowerCase();
      if (lower.includes('merged doc url')) docKey = col;
      if (lower.includes('link to merged doc')) docLabelKey = col;
      if (col === 'Column 28' || lower.includes('sertifikat')) certKey = col;
    }

    const docUrl = docKey ? String(r[docKey] || '').trim() : '';
    const docLabel = docLabelKey ? String(r[docLabelKey] || 'Buka Berita Acara').trim() : 'Buka Berita Acara';
    const docHtml = docUrl.startsWith('http')
      ? `<a class="doc-link" href="${docUrl}" target="_blank">📄 ${docLabel} ↗</a>`
      : '-';

    let certUrl = certKey ? String(r[certKey] || '').trim() : '';
    if (!certUrl.startsWith('http')) {
      for (let i = 0; i < keys.length; i++) {
        const colName = keys[i];
        const colVal = String(r[colName] || '').trim();
        if (colName !== docKey && colName !== 'PhotoThumb' && colVal.startsWith('http')) {
          certUrl = colVal;
          break;
        }
      }
    }

    const certHtml = certUrl.startsWith('http')
      ? `<a class="doc-link" href="${certUrl}" target="_blank">🎓 Buka Sertifikat Pembukaan ↗</a>`
      : '-';

    let email = '';
    let phone = '';
    const kandidatList = db.kandidat || [];
    for (let i = 0; i < kandidatList.length; i++) {
      const item = kandidatList[i];
      if (String(item['Name Lengkap'] || '').trim().toLowerCase() === nama.trim().toLowerCase()) {
        const emailKey = Object.keys(item).find(col => col.toLowerCase().includes('email')) || 'Email';
        email = String(item[emailKey] || '').trim();
        phone = String(item['Nomor Telp. / No.HP'] || '').replace(/\D/g, '');
        if (phone.startsWith('0')) phone = '62' + phone.slice(1);
        break;
      }
    }

    const linkTarget = certUrl.startsWith('http') ? certUrl : (docUrl.startsWith('http') ? docUrl : '');
    const pesan = 'Selamat ' + nama + ', berikut adalah Sertifikat Pembukaan Anggota Subud Jakarta Selatan Anda:\n' + linkTarget;
    const waHref = phone
      ? 'https:' + slash + slash + 'wa.me' + slash + phone + '?text=' + encodeURIComponent(pesan)
      : 'https:' + slash + slash + 'wa.me' + slash + '?text=' + encodeURIComponent(pesan);

    const subjectText = 'Sertifikat Pembukaan Anggota Subud - ' + nama;
    const gmailHost = ['mail', 'google', 'com'].join('.');
    const mailHref = 'https:' + slash + slash + gmailHost + slash + 'mail' + slash + '?view=cm&fs=1&to=' + encodeURIComponent(email) + '&su=' + encodeURIComponent(subjectText) + '&body=' + encodeURIComponent(pesan);
    const actionBtns = linkTarget ? `
      <div class="action-bar">
        <a class="action-btn" href="${mailHref}" target="_blank">✉️ Send Certificate to Email</a>
        <a class="action-btn" href="${waHref}" target="_blank">💬 Send Certificate to WA</a>
      </div>
    ` : '';

    const html = `
      ${foto}
      ${actionBtns}
      ${fieldHtml('Nama Lengkap', nama)}
      ${fieldHtml('Tanggal Pembukaan', tglIndo(r['Tanggal Pembukaan']))}
      ${fieldHtml('Alamat', String(r['Alamat'] || '-'))}
      ${fieldHtml('PP Pendamping Pembuka', pps)}
      ${fieldHtml('Berita Acara Pembukaan Anggota', docHtml)}
      ${fieldHtml('Sertifikat Pembukaan', certHtml)}
    `;
    setActiveDetail('Detail Pembukaan Kandidat', html, el, openMobile);
  } catch (e) {
    setActiveDetail('Detail Pembukaan Kandidat', '<div style="color:red;padding:16px;">Error: ' + e.message + '</div>', el, openMobile);
  }
}
function showDetailPendampingan(nama, logs, bukaInfo, kandInfo, el, openMobile = true) {
  const thumb = (bukaInfo && bukaInfo['PhotoThumb']) || (kandInfo && kandInfo['photothumb']) || '';
  const foto = thumb ? `<div class="detail-hero"><img src="${thumb}"></div>` : '';

  const signMap = {};
  (db.refSignPP || []).forEach(row => {
    const vals = Object.values(row);
    const ppName = String(vals[0] || '').trim().toLowerCase();
    const signUrl = vals.find(v => String(v).startsWith('http')) || '';
    if (ppName && signUrl) signMap[ppName] = signUrl;
  });

  const rowsHtml = logs.slice().reverse().map(l => {
    const ppName = l['Tandatangan PP'] || '-';
    const signUrl = signMap[String(ppName).trim().toLowerCase()] || '';
    const signHtml = signUrl
      ? `<img src="${signUrl}" alt="${ppName}" style="height:34px;max-width:90px;object-fit:contain;display:block;margin:0 auto;">`
      : `<span style="color:#80868b;font-size:11px;">-</span>`;
    const ketHtml = l['Keterangan PP']
      ? `<div style="font-size:11px;color:#1a73e8;margin-top:2px;">"${l['Keterangan PP']}"</div>`
      : '';
    const safeNama = String(nama).replace(/'/g, "\\'");
    const safeTs = String(l['Timestamp'] || '').replace(/'/g, "\\'");
    const safePP = String(ppName).replace(/'/g, "\\'");

    return `
      <tr style="border-bottom:1px solid #eee;background:#fff;">
        <td style="padding:10px 8px;font-weight:500;color:#202124;">${nama}</td>
        <td style="padding:10px 8px;color:#3c4043;white-space:nowrap;">${tglIndo(l['Timestamp'])}</td>
        <td style="padding:10px 8px;color:#3c4043;">${ppName}${ketHtml}</td>
        <td style="padding:6px 8px;text-align:center;vertical-align:middle;">${signHtml}</td>
        ${deleteMode ? `
          <td style="padding:6px 8px;text-align:center;vertical-align:middle;">
            <button type="button" onclick="hapusData('pendampingan', '${safeNama}', '${safeTs}', '${safePP}', this)"
              style="background:#fce8e6;color:#c5221f;border:none;border-radius:6px;padding:5px 8px;font-size:11px;font-weight:600;cursor:pointer;">
              🗑️
            </button>
          </td>
        ` : ''}
      </tr>
    `;
  }).join('');

  const html = `
    ${foto}
    <div class="action-bar">
      <a class="action-btn" href="${FORM_LINKS.pendampingan}" target="_blank">➕ Absen Disini</a>
    </div>
    ${fieldHtml('Nama Lengkap', nama)}
    ${fieldHtml('Kehadiran Di Pendampingan', logs.length)}
    ${fieldHtml('Tanggal Pembukaan', bukaInfo ? tglIndo(bukaInfo['Tanggal Pembukaan']) : '-')}
    <div class="related-box" style="padding:0;overflow:hidden;">
      <div style="padding:12px 14px;border-bottom:1px solid #e8eaed;background:#f8f9fa;">
        <h4 style="margin:0;">Related Pendampingan Anggotas <span style="background:#e8eaed;padding:2px 7px;border-radius:10px;font-size:11px;margin-left:4px;">${logs.length}</span></h4>
      </div>
      <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:12px;text-align:left;">
          <thead>
            <tr style="background:#f8f9fa;border-bottom:1px solid #dadce0;color:#5f6368;">
              <th style="padding:9px 8px;font-weight:600;">Nama Lengkap</th>
              <th style="padding:9px 8px;font-weight:600;">Absen Display</th>
              <th style="padding:9px 8px;font-weight:600;">PP</th>
              <th style="padding:9px 8px;font-weight:600;text-align:center;">SignPP</th>
              ${deleteMode ? `<th style="padding:9px 8px;font-weight:600;text-align:center;">Aksi</th>` : ''}
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>
    </div>
  `;
  setActiveDetail(nama, html, el, openMobile);
}

async function simpanCepat(e, menu) {
  e.preventDefault();
  const btn = document.getElementById('btnSave');
  btn.disabled = true;
  btn.innerText = 'Menyimpan...';

  const payload = {
    action: 'add',
    menu,
    nama: document.getElementById('inNama').value,
    pp: document.getElementById('inPP').value,
    keterangan: document.getElementById('inKet') ? document.getElementById('inKet').value : ''
  };

  await fetch(API_URL, { method: 'POST', mode: 'no-cors', body: JSON.stringify(payload) });
  alert('Berhasil disimpan!');
  setTimeout(fetchAll, 1200);
}

async function hapusData(menu, nama, timestamp, pp, btnEl) {
  if (!confirm(`Hapus data ${menu === 'absen' ? 'absen kandidat' : 'pendampingan'} untuk ${nama} (${waktuIndo(timestamp)})?`)) {
    return;
  }
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.innerText = '...';
  }

  const payload = {
    action: 'delete',
    menu,
    nama,
    timestamp,
    pp
  };

  await fetch(API_URL, { method: 'POST', mode: 'no-cors', body: JSON.stringify(payload) });
  alert('Data berhasil dihapus!');
  setTimeout(fetchAll, 1200);
}

applyHeaderLogo();
fetchAll();
