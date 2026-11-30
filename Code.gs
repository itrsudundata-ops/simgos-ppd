// ===== KONFIGURASI =====
const CFG = {
  SALT: 'GANTI-DENGAN-KATA-RAHASIA',   // ganti sebelum dipakai (jangan ubah jika sudah ada user tersimpan)
  LOGO_KIRI: '1HB04HnTLm_IwQMlky_5zuisA5P8IHSBe',   // logo Pemprov Sulteng (Drive)
  LOGO_KANAN: '1hItapw-S3KYdXW5CYEfhuGtEffS1NwOU',  // logo Berani Melayani (Drive)
  TZ: 'Asia/Makassar'
};
const UH = ['username', 'password', 'nama', 'ruangan', 'role', 'aktif'];
const RH = ['id', 'tanggal', 'username', 'nama', 'ruangan', 'jenis', 'data_lama', 'data_baru', 'alasan', 'status', 'kode', 'catatan', 'admin_u', 'admin_nama', 'tgl_selesai', 'kode_admin'];
const CACHE_USERS = 'users_v1';
const CACHE_REQS = 'reqs_v1';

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

function setup() { // jalankan sekali dari editor
  [['Users', UH], ['Requests', RH]].forEach(([n, h]) => {
    const s = ss().getSheetByName(n) || ss().insertSheet(n);
    s.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold');
    s.getRange('A:Z').setNumberFormat('@');
  });
  cDel(CACHE_USERS);
  cDel(CACHE_REQS);
  if (!rows('Users').length) {
    sh('Users').appendRow(['admin', hash('admin123'), 'Administrator SIMRS', 'SIMRS', 'admin', 'Y']);
    cDel(CACHE_USERS);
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

function getReqsFor(s, adm) {
  const list = rows('Requests', CACHE_REQS, 120);
  const res = [];
  for (let i = list.length - 1; i >= 0; i--) {
    if (adm || list[i].username === s.u) res.push(list[i]);
  }
  return res;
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

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.page === 'verify') {
    const r = rows('Requests', CACHE_REQS, 120).find(x => x.id === p.id);
    const isAdminQR = p.role === 'admin';
    const ok = r && (isAdminQR
      ? r.status === 'Selesai' && ((r.kode_admin && r.kode_admin === p.k) || (!r.kode_admin && r.kode === p.k))
      : r.kode === p.k);
    let info = '<p>Data tidak ditemukan atau kode tidak cocok.</p>';
    if (ok) {
      info = '<p>No: <b>' + escHtml(r.id) + '</b><br>Pemohon: <b>' + escHtml(r.nama) + '</b> (' + escHtml(r.ruangan) + ')' +
        '<br>Diajukan: ' + escHtml(r.tanggal) + '<br>Status: <b>' + escHtml(r.status) + '</b>' +
        (r.status === 'Selesai' && r.admin_nama ? '<br>Diselesaikan oleh: <b>' + escHtml(r.admin_nama) + '</b>' + (r.tgl_selesai ? ' (' + escHtml(r.tgl_selesai) + ')' : '') : '') +
        '</p><p>' + (isAdminQR ? 'Diselesaikan dan divalidasi oleh Admin SIMRS melalui akun terautentikasi.' : 'Dibuat langsung oleh pemohon melalui akun terautentikasi.') + '</p>';
    }
    return HtmlService.createHtmlOutput(
      '<body style="font-family:Arial;padding:24px;max-width:520px;margin:auto"><h2 style="color:' + (ok ? '#2e8b57' : '#c0392b') + '">' +
      (ok ? (isAdminQR ? '✔ Validasi Admin SIMRS VALID' : '✔ Dokumen VALID') : '✖ Dokumen TIDAK VALID') + '</h2>' + info + '</body>'
    ).setTitle('Verifikasi');
  }

  const isAdmin = p.page === 'admin';
  const t = HtmlService.createTemplateFromFile(isAdmin ? 'Admin' : 'User');
  t.base = ScriptApp.getService().getUrl() || '';
  return t.evaluate()
    .setTitle(isAdmin ? 'Admin · Permintaan Perubahan Data SIMGOS' : 'Permintaan Perubahan Data SIMGOS')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function login(u, pw, mode) {
  try {
    const uname = String(u || '').trim();
    const passHash = hash(String(pw || ''));
    const x = rows('Users', CACHE_USERS, 300).find(
      r => r.username.trim() === uname && r.aktif.trim().toUpperCase() === 'Y' && r.password === passHash
    );
    if (!x) return { ok: false, err: 'Username atau password salah / akun nonaktif' };
    if (mode === 'admin' && x.role !== 'admin') return { ok: false, err: 'Akun ini bukan admin' };

    const t = Utilities.getUuid();
    const s = { u: x.username, role: x.role, nama: x.nama, ruangan: x.ruangan };
    cPut(t, s, 21600);

    const reqs = mode === 'admin' ? getReqsFor(s, true) : null;
    return { ok: true, token: t, user: s, reqs: reqs };
  } catch (e) {
    return { ok: false, err: e.message };
  }
}

function api(t, a, p) {
  try {
    if (!t) return { ok: false, err: 'Sesi habis, silakan login ulang', expired: true };
    const raw = cGet(t);
    if (!raw) return { ok: false, err: 'Sesi habis, silakan login ulang', expired: true };
    const s = JSON.parse(raw), adm = s.role === 'admin';
    if (a.indexOf('user') === 0 || a === 'reqStatus') if (!adm) throw new Error('Hanya admin');
    if (!ACT[a]) throw new Error('Aksi tidak dikenali');
    return { ok: true, data: ACT[a](s, p || {}, adm) };
  } catch (e) {
    return { ok: false, err: e.message };
  }
}

const ACT = {
  me: s => s,
  boot: (s, p, adm) => {
    const isAdminPage = p && p.mode === 'admin';
    if (isAdminPage && !adm) throw new Error('Akun ini bukan admin');
    return { user: s, reqs: isAdminPage ? getReqsFor(s, true) : null };
  },
  reqList: (s, p, adm) => {
    if (p && p.fresh) cDel(CACHE_REQS);
    return getReqsFor(s, adm);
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
    const admU = done ? s.u : '';
    const admNama = done ? s.nama : '';
    const kdAdm = done ? kode(r.id + '|ADMIN', s.u, tglSelesai) : '';
    sheet.getRange(r._r, 10, 1, 7).setValues([[p.status, r.kode, cat, admU, admNama, tglSelesai, kdAdm]]);
    cDel(CACHE_REQS);
    return {
      id: r.id, status: p.status, catatan: cat,
      admin_u: admU, admin_nama: admNama, tgl_selesai: tglSelesai, kode_admin: kdAdm
    };
  },
  reqGet: (s, p, adm) => {
    const r = rows('Requests', CACHE_REQS, 120).find(x => x.id === p.id);
    if (!r || (!adm && r.username !== s.u)) throw new Error('Tidak ditemukan');
    return { r: r, base: ScriptApp.getService().getUrl() || '' };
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
