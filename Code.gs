// ===== KONFIGURASI =====
const CFG = {
  SALT: 'GANTI-DENGAN-KATA-RAHASIA',   // samakan dengan yang sudah dipakai agar password lama tetap cocok
  LOGO_KIRI: '1HB04HnTLm_IwQMlky_5zuisA5P8IHSBe',   // logo Pemprov Sulteng (Drive)
  LOGO_KANAN: '1hItapw-S3KYdXW5CYEfhuGtEffS1NwOU',  // logo Berani Melayani (Drive)
  TZ: 'Asia/Makassar'
};
const UH = ['username', 'password', 'nama', 'ruangan', 'role', 'aktif'];
const RH = ['id', 'tanggal', 'username', 'nama', 'ruangan', 'jenis', 'data_lama', 'data_baru', 'alasan', 'status', 'kode', 'catatan', 'admin_u', 'admin_nama', 'tgl_selesai', 'kode_admin'];
const MRH = ['id', 'nama', 'keterangan', 'aktif'];
const MJH = ['id', 'nama', 'keterangan', 'aktif'];

const CACHE_USERS = 'users_v1';
const CACHE_REQS = 'reqs_v1';
const CACHE_RUANG = 'ruang_v1';
const CACHE_JENIS = 'jenis_v1';

let _SS = null;
function ss() {
  if (!_SS) _SS = SpreadsheetApp.getActive();
  if (!_SS) throw new Error('Spreadsheet aktif tidak ditemukan. Pastikan skrip terikat ke Google Sheets.');
  return _SS;
}
function sh(n) {
  const s = ss().getSheetByName(n);
  if (!s) throw new Error('Sheet "' + n + '" belum ada. Jalankan setup() dari editor Apps Script.');
  return s;
}

function isStaff(role) {
  const r = String(role || '').toLowerCase().trim();
  return r === 'admin' || r === 'petugas' || r === 'petugas_it' || r === 'petugas it';
}
function isAdmin(role) {
  const r = String(role || '').toLowerCase().trim();
  return r === 'admin';
}

function cGet(k) {
  try { return CacheService.getScriptCache().get(k); } catch (e) { return null; }
}
function cPut(k, val, ttl) {
  try {
    const s = typeof val === 'string' ? val : JSON.stringify(val);
    if (s.length < 95000) CacheService.getScriptCache().put(k, s, ttl || 300);
  } catch (e) {}
}
function cDel(k) {
  try { CacheService.getScriptCache().remove(k); } catch (e) {}
}

const DEF_RUANG = [
  ['R-001', 'SIMRS / IT', 'Instalasi SIMRS & Teknologi Informasi', 'Y'],
  ['R-002', 'IGD', 'Instalasi Gawat Darurat', 'Y'],
  ['R-003', 'Rawat Inap Bedah', 'Ruang Rawat Inap Bedah', 'Y'],
  ['R-004', 'Rawat Inap Interna', 'Ruang Rawat Inap Penyakit Dalam', 'Y'],
  ['R-005', 'Rawat Inap Anak', 'Ruang Rawat Inap Anak', 'Y'],
  ['R-006', 'Rawat Inap Kebidanan', 'Ruang Rawat Inap Kebidanan & Kandungan', 'Y'],
  ['R-007', 'Rawat Jalan / Poliklinik', 'Instalasi Rawat Jalan', 'Y'],
  ['R-008', 'Laboratorium', 'Instalasi Laboratorium Patologi', 'Y'],
  ['R-009', 'Radiologi', 'Instalasi Radiologi', 'Y'],
  ['R-010', 'Farmasi', 'Instalasi Farmasi & Depo Obat', 'Y'],
  ['R-011', 'Kasir / Billing', 'Bagian Keuangan & Kasir', 'Y'],
  ['R-012', 'Rekam Medis', 'Instalasi Rekam Medis', 'Y'],
  ['R-013', 'ICU / ICCU', 'Intensive Care Unit', 'Y'],
  ['R-014', 'Kamar Operasi (OK)', 'Instalasi Bedah Sentral', 'Y']
];

const DEF_JENIS = [
  ['JD-001', 'Data Pasien (Identitas / NIK / Nama / Tgl Lahir)', 'Perubahan biodata rekam medis pasien', 'Y'],
  ['JD-002', 'Data Kunjungan / Registrasi', 'Perubahan penjamin, tanggal masuk, atau cara bayar', 'Y'],
  ['JD-003', 'Data Tindakan / Layanan', 'Perubahan atau pembatalan tindakan medis', 'Y'],
  ['JD-004', 'Data Billing / Tarif / Kasir', 'Perubahan komponen tagihan atau tarif layanan', 'Y'],
  ['JD-005', 'Data Resep / Farmasi / Obat', 'Perubahan atau retur obat dan alkes', 'Y'],
  ['JD-006', 'Data Diagnosa / ICD-10 / ICD-9', 'Koreksi kode diagnosa atau tindakan ICD', 'Y'],
  ['JD-007', 'Lainnya', 'Perubahan data lainnya yang belum tercakup', 'Y']
];

function setup() {
  [['Users', UH], ['Requests', RH], ['MasterRuangan', MRH], ['MasterJenisData', MJH]].forEach(([n, h]) => {
    const s = ss().getSheetByName(n) || ss().insertSheet(n);
    if (s.getLastColumn() < h.length) {
      s.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold');
    }
    s.getRange('A:Z').setNumberFormat('@');
  });
  cDel(CACHE_USERS);
  cDel(CACHE_REQS);
  cDel(CACHE_RUANG);
  cDel(CACHE_JENIS);

  if (!rows('Users').length) {
    sh('Users').appendRow(['admin', hash('admin123'), 'Administrator SIMRS', 'SIMRS / IT', 'admin', 'Y']);
    sh('Users').appendRow(['petugas_it', hash('it123456'), 'Petugas IT SIMRS', 'SIMRS / IT', 'Petugas IT', 'Y']);
    cDel(CACHE_USERS);
  }
  if (!safeRows('MasterRuangan').length) {
    DEF_RUANG.forEach(r => sh('MasterRuangan').appendRow(r));
    cDel(CACHE_RUANG);
  }
  if (!safeRows('MasterJenisData').length) {
    DEF_JENIS.forEach(j => sh('MasterJenisData').appendRow(j));
    cDel(CACHE_JENIS);
  }
}

function rows(n, cacheKey, ttl) {
  if (cacheKey) {
    const cached = cGet(cacheKey);
    if (cached) {
      try { return JSON.parse(cached); } catch (e) {}
    }
  }
  const v = sh(n).getDataRange().getValues();
  if (v.length <= 1) return [];
  const h = v.shift();
  const out = [];
  for (let i = 0; i < v.length; i++) {
    const r = v[i];
    if (r[0] === '' && r[1] === '') continue;
    const o = { _r: i + 2 };
    for (let j = 0; j < h.length; j++) {
      const val = r[j];
      o[h[j]] = val instanceof Date ? Utilities.formatDate(val, CFG.TZ, 'yyyy-MM-dd HH:mm:ss') : String(val == null ? '' : val);
    }
    out.push(o);
  }
  if (cacheKey) cPut(cacheKey, out, ttl || 180);
  return out;
}

function safeRows(n, cacheKey, ttl) {
  try {
    const s = ss().getSheetByName(n);
    if (!s) return [];
    return rows(n, cacheKey, ttl);
  } catch (e) {
    return [];
  }
}

function getReqsFor(s, staff) {
  const list = rows('Requests', CACHE_REQS, 120);
  const res = [];
  for (let i = list.length - 1; i >= 0; i--) {
    if (staff || list[i].username === s.u) res.push(list[i]);
  }
  return res;
}

function getActiveRuang() {
  const list = safeRows('MasterRuangan', CACHE_RUANG, 300);
  if (!list.length) {
    return DEF_RUANG.map(r => ({ id: r[0], nama: r[1], keterangan: r[2], aktif: r[3] }));
  }
  return list;
}

function getActiveJenis() {
  const list = safeRows('MasterJenisData', CACHE_JENIS, 300);
  if (!list.length) {
    return DEF_JENIS.map(j => ({ id: j[0], nama: j[1], keterangan: j[2], aktif: j[3] }));
  }
  return list;
}

function sanitizeUsers(list) {
  return list.map(u => ({
    username: u.username,
    password: '',
    nama: u.nama,
    ruangan: u.ruangan,
    role: u.role,
    aktif: u.aktif
  }));
}

function hash(p) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, CFG.SALT + p));
}
function kode(id, u, tgl) {
  const b = Utilities.computeHmacSha256Signature(id + '|' + u + '|' + tgl, CFG.SALT);
  return b.slice(0, 6).map(x => ('0' + (x & 255).toString(16)).slice(-2)).join('').toUpperCase().match(/.{4}/g).join('-');
}
function escHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function verifyDoc(id, k, role) {
  const r = rows('Requests', CACHE_REQS, 120).find(x => x.id === id);
  const isStaffQR = role === 'admin' || role === 'petugas';
  const ok = Boolean(r && (isStaffQR
    ? r.status === 'Selesai' && ((r.kode_admin && r.kode_admin === k) || (!r.kode_admin && r.kode === k))
    : r.kode === k));
  if (!ok) return { ok: true, valid: false, role: isStaffQR ? 'petugas' : 'user' };
  return {
    ok: true,
    valid: true,
    role: isStaffQR ? 'petugas' : 'user',
    data: {
      id: r.id,
      nama: r.nama,
      ruangan: r.ruangan,
      tanggal: r.tanggal,
      status: r.status,
      admin_nama: r.admin_nama || '',
      tgl_selesai: r.tgl_selesai || ''
    }
  };
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.page === 'verify') {
    const v = verifyDoc(p.id, p.k, p.role);
    const isStaffQR = v.role === 'petugas' || v.role === 'admin';
    let info = '<p>Data tidak ditemukan atau kode tidak cocok.</p>';
    if (v.valid) {
      const d = v.data;
      info = '<p>No: <b>' + escHtml(d.id) + '</b><br>Pemohon: <b>' + escHtml(d.nama) + '</b> (' + escHtml(d.ruangan) + ')' +
        '<br>Diajukan: ' + escHtml(d.tanggal) + '<br>Status: <b>' + escHtml(d.status) + '</b>' +
        (d.status === 'Selesai' && d.admin_nama ? '<br>Diselesaikan oleh: <b>' + escHtml(d.admin_nama) + '</b>' + (d.tgl_selesai ? ' (' + escHtml(d.tgl_selesai) + ')' : '') : '') +
        '</p><p>' + (isStaffQR ? 'Diselesaikan dan divalidasi oleh Petugas IT / Admin SIMRS melalui akun terautentikasi.' : 'Dibuat langsung oleh pemohon melalui akun terautentikasi.') + '</p>';
    }
    return HtmlService.createHtmlOutput(
      '<body style="font-family:Arial;padding:24px;max-width:520px;margin:auto"><h2 style="color:' + (v.valid ? '#2e8b57' : '#c0392b') + '">' +
      (v.valid ? (isStaffQR ? 'Validasi Petugas IT / SIMRS VALID' : 'Dokumen VALID') : 'Dokumen TIDAK VALID') + '</h2>' + info + '</body>'
    ).setTitle('Verifikasi');
  }
  return jsonOut({ ok: true, service: 'SIMGOS PPD API' });
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const action = body.action;
    if (action === 'login') return jsonOut(login(body.u, body.pw, body.mode));
    if (action === 'logos') return jsonOut({ ok: true, data: logos() });
    if (action === 'verify') return jsonOut(verifyDoc(body.id, body.k, body.role));
    if (action === 'api') return jsonOut(api(body.t, body.a, body.p));
    return jsonOut({ ok: false, err: 'Action tidak dikenali' });
  } catch (err) {
    return jsonOut({ ok: false, err: err && err.message ? err.message : String(err) });
  }
}

function login(u, pw, mode) {
  try {
    const uname = String(u || '').trim();
    const passHash = hash(String(pw || ''));
    const x = rows('Users', CACHE_USERS, 300).find(
      r => r.username.trim() === uname && r.aktif.trim().toUpperCase() === 'Y' && r.password === passHash
    );
    if (!x) return { ok: false, err: 'Username atau password salah / akun nonaktif' };
    
    const staff = isStaff(x.role);
    if (mode === 'admin' && !staff) {
      return { ok: false, err: 'Akun ini tidak memiliki hak akses sebagai Petugas IT / Admin SIMRS' };
    }

    const t = Utilities.getUuid();
    const s = { u: x.username, role: x.role, nama: x.nama, ruangan: x.ruangan };
    cPut(t, s, 21600);

    const reqs = staff ? getReqsFor(s, true) : null;
    return {
      ok: true,
      token: t,
      user: s,
      reqs: reqs,
      ruangan: getActiveRuang(),
      jenis: getActiveJenis()
    };
  } catch (e) {
    return { ok: false, err: e.message };
  }
}

function api(t, a, p) {
  try {
    if (!t) return { ok: false, err: 'Sesi habis, silakan login ulang', expired: true };
    const raw = cGet(t);
    if (!raw) return { ok: false, err: 'Sesi habis, silakan login ulang', expired: true };
    const s = JSON.parse(raw);
    const staff = isStaff(s.role);
    const adm = isAdmin(s.role);

    // Cek otorisasi
    if (a === 'reqStatus') {
      if (!staff) throw new Error('Hanya Petugas IT atau Admin yang dapat memproses permintaan');
    } else if (a.indexOf('user') === 0) {
      if (!staff) throw new Error('Hanya Petugas IT atau Admin yang dapat mengakses manajemen user');
    } else if (a.indexOf('ruangSave') === 0 || a.indexOf('ruangDel') === 0 || a.indexOf('jenisSave') === 0 || a.indexOf('jenisDel') === 0) {
      if (!staff) throw new Error('Hanya Petugas IT atau Admin yang dapat mengelola master data');
    }

    if (!ACT[a]) throw new Error('Aksi tidak dikenali: ' + a);
    return { ok: true, data: ACT[a](s, p || {}, staff, adm) };
  } catch (e) {
    return { ok: false, err: e.message };
  }
}

const ACT = {
  me: s => s,
  boot: (s, p, staff, adm) => {
    const isAdminPage = p && p.mode === 'admin';
    if (isAdminPage && !staff) throw new Error('Akun ini tidak memiliki akses ke panel Petugas IT/Admin');
    return {
      user: s,
      reqs: staff ? getReqsFor(s, true) : null,
      ruangan: getActiveRuang(),
      jenis: getActiveJenis()
    };
  },
  reqList: (s, p, staff) => {
    if (p && p.fresh) cDel(CACHE_REQS);
    return getReqsFor(s, staff);
  },
  reqAdd: (s, p) => {
    if (!p.jenis || !p.data_baru || !p.alasan) throw new Error('Lengkapi semua isian wajib');
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = sh('Requests');
      const tgl = Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd HH:mm:ss');
      const n = Math.max(1, sheet.getLastRow());
      const id = 'PPD/' + tgl.slice(0, 4) + '/' + String(n).padStart(4, '0');
      const kd = kode(id, s.u, tgl);
      const lama = p.data_lama || '-';
      sheet.appendRow([id, tgl, s.u, s.nama, s.ruangan, p.jenis, lama, p.data_baru, p.alasan, 'Menunggu', kd, '', '', '', '', '']);
      cDel(CACHE_REQS);
      return {
        id: id, tanggal: tgl, username: s.u, nama: s.nama, ruangan: s.ruangan,
        jenis: p.jenis, data_lama: lama, data_baru: p.data_baru, alasan: p.alasan,
        status: 'Menunggu', kode: kd, catatan: '',
        admin_u: '', admin_nama: '', tgl_selesai: '', kode_admin: ''
      };
    } finally {
      lock.releaseLock();
    }
  },
  reqStatus: (s, p) => {
    const valid = ['Menunggu', 'Disetujui', 'Ditolak', 'Selesai'];
    if (valid.indexOf(p.status) === -1) throw new Error('Status tidak valid');
    const sheet = sh('Requests');
    if (sheet.getLastColumn() < RH.length) {
      sheet.getRange(1, 1, 1, RH.length).setValues([RH]).setFontWeight('bold');
    }
    const r = rows('Requests', CACHE_REQS, 120).find(x => x.id === p.id);
    if (!r) throw new Error('Permintaan tidak ditemukan');
    const cat = p.catatan || '';
    const done = p.status === 'Selesai';
    const tglSelesai = done ? Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd HH:mm:ss') : '';
    // Nama dan username yang memproses adalah petugas IT / admin yang sedang login
    const admU = done ? s.u : '';
    const admNama = done ? s.nama : '';
    const kdAdm = done ? kode(r.id + '|STAFF', s.u, tglSelesai) : '';
    sheet.getRange(r._r, 10, 1, 7).setValues([[p.status, r.kode, cat, admU, admNama, tglSelesai, kdAdm]]);
    cDel(CACHE_REQS);
    return {
      id: r.id, status: p.status, catatan: cat,
      admin_u: admU, admin_nama: admNama, tgl_selesai: tglSelesai, kode_admin: kdAdm
    };
  },
  reqGet: (s, p, staff) => {
    const r = rows('Requests', CACHE_REQS, 120).find(x => x.id === p.id);
    if (!r || (!staff && r.username !== s.u)) throw new Error('Tidak ditemukan');
    return { r: r };
  },
  pwd: (s, p) => {
    const u = rows('Users', CACHE_USERS, 300).find(x => x.username === s.u);
    if (!u || u.password !== hash(p.old)) throw new Error('Password lama salah');
    if (!p.nw || p.nw.length < 6) throw new Error('Password baru minimal 6 karakter');
    sh('Users').getRange(u._r, 2).setValue(hash(p.nw));
    cDel(CACHE_USERS);
    return true;
  },
  userList: (s, p) => {
    if (p && p.fresh) cDel(CACHE_USERS);
    return sanitizeUsers(rows('Users', CACHE_USERS, 300));
  },
  userSave: (s, p) => {
    const uname = String(p.username || '').trim();
    if (!uname || !p.nama) throw new Error('Username dan Nama wajib diisi');
    const list = rows('Users', CACHE_USERS, 300);
    const ex = list.find(x => x.username === uname);
    if (!ex) {
      if (!p.password) throw new Error('Password wajib untuk user baru');
      sh('Users').appendRow([uname, hash(p.password), p.nama, p.ruangan || '', p.role || 'user', p.aktif || 'Y']);
    } else {
      sh('Users').getRange(ex._r, 1, 1, 6).setValues([[uname, p.password ? hash(p.password) : ex.password, p.nama, p.ruangan || '', p.role || 'user', p.aktif || 'Y']]);
    }
    cDel(CACHE_USERS);
    return sanitizeUsers(rows('Users', CACHE_USERS, 300));
  },
  userDel: (s, p) => {
    const x = rows('Users', CACHE_USERS, 300).find(r => r.username === p.username);
    if (x && x.username !== s.u) {
      sh('Users').deleteRow(x._r);
      cDel(CACHE_USERS);
    }
    return sanitizeUsers(rows('Users', CACHE_USERS, 300));
  },
  ruangList: (s, p) => {
    if (p && p.fresh) cDel(CACHE_RUANG);
    return getActiveRuang();
  },
  ruangSave: (s, p) => {
    const sheet = ss().getSheetByName('MasterRuangan') || ss().insertSheet('MasterRuangan');
    if (sheet.getLastColumn() < MRH.length) {
      sheet.getRange(1, 1, 1, MRH.length).setValues([MRH]).setFontWeight('bold');
    }
    const nama = String(p.nama || '').trim();
    if (!nama) throw new Error('Nama Ruangan wajib diisi');
    const list = safeRows('MasterRuangan', null);
    let id = String(p.id || '').trim();
    const ex = id ? list.find(x => x.id === id) : null;
    if (!ex) {
      if (!id) {
        id = 'R-' + String(list.length + 1).padStart(3, '0');
      }
      sheet.appendRow([id, nama, p.keterangan || '', p.aktif || 'Y']);
    } else {
      sheet.getRange(ex._r, 1, 1, 4).setValues([[id, nama, p.keterangan || '', p.aktif || 'Y']]);
    }
    cDel(CACHE_RUANG);
    return getActiveRuang();
  },
  ruangDel: (s, p) => {
    const sheet = ss().getSheetByName('MasterRuangan');
    if (!sheet) return getActiveRuang();
    const list = safeRows('MasterRuangan', null);
    const ex = list.find(x => x.id === p.id);
    if (ex) {
      sheet.deleteRow(ex._r);
      cDel(CACHE_RUANG);
    }
    return getActiveRuang();
  },
  jenisList: (s, p) => {
    if (p && p.fresh) cDel(CACHE_JENIS);
    return getActiveJenis();
  },
  jenisSave: (s, p) => {
    const sheet = ss().getSheetByName('MasterJenisData') || ss().insertSheet('MasterJenisData');
    if (sheet.getLastColumn() < MJH.length) {
      sheet.getRange(1, 1, 1, MJH.length).setValues([MJH]).setFontWeight('bold');
    }
    const nama = String(p.nama || '').trim();
    if (!nama) throw new Error('Nama Jenis Data wajib diisi');
    const list = safeRows('MasterJenisData', null);
    let id = String(p.id || '').trim();
    const ex = id ? list.find(x => x.id === id) : null;
    if (!ex) {
      if (!id) {
        id = 'JD-' + String(list.length + 1).padStart(3, '0');
      }
      sheet.appendRow([id, nama, p.keterangan || '', p.aktif || 'Y']);
    } else {
      sheet.getRange(ex._r, 1, 1, 4).setValues([[id, nama, p.keterangan || '', p.aktif || 'Y']]);
    }
    cDel(CACHE_JENIS);
    return getActiveJenis();
  },
  jenisDel: (s, p) => {
    const sheet = ss().getSheetByName('MasterJenisData');
    if (!sheet) return getActiveJenis();
    const list = safeRows('MasterJenisData', null);
    const ex = list.find(x => x.id === p.id);
    if (ex) {
      sheet.deleteRow(ex._r);
      cDel(CACHE_JENIS);
    }
    return getActiveJenis();
  }
};

function logos() { return [img(CFG.LOGO_KIRI), img(CFG.LOGO_KANAN)]; }
function img(id) {
  if (!id) return '';
  const k = 'logo' + id;
  const v = cGet(k);
  if (v) return v;
  try {
    const b = DriveApp.getFileById(id).getBlob();
    const dataUrl = 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes());
    cPut(k, dataUrl, 21600);
    return dataUrl;
  } catch (e) {
    return '';
  }
}
