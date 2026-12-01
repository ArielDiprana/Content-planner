/* ============================================================
   script.js  -  BAGIAN ANGGOTA 1 (Dashboard dan header)

   Tugas JavaScript Anggota 1: mengisi 4 kartu ringkasan (#stats)
   di dalam render(): lunas, pend, urg, tay.
   Header (judul, tahapan, tombol) tidak butuh JavaScript.
   ============================================================ */


/* ============================================================
   A. BAGIAN BERSAMA  (sudah ada di kode kelompok)
   Yang ada di bagian A ini hanya contoh minimal supaya file ini
   bisa dites sendiri. SAAT DIGABUNG: hapus bagian A, lalu pakai
   data dan fungsi asli dari kode kelompok.

   Nama field yang saya anggap dipakai kode kelompok:
     S.konten[]  : { judul, platform, status, tgl, ... }
                   status: 'ide' | 'take' | 'edit' | 'tayang'
     S.endo[]    : { brand, nilai, deadline, bayar }
                   bayar : 'belum' | 'dp' | 'lunas'
   Kalau nama field di kode kelompok beda, cukup ubah di fungsi
   hitungRingkasan() di bagian B.
   ============================================================ */

const $ = (selektor) => document.querySelector(selektor);

// Ubah angka jadi format rupiah: 3000000 -> "Rp 3.000.000"
function rp(n) {
  return 'Rp ' + Number(n || 0).toLocaleString('id-ID');
}

// Sisa hari dari hari ini sampai tanggal 'YYYY-MM-DD' (hasil bisa negatif kalau sudah lewat).
// Tanggal dibaca sebagai tanggal LOKAL (bukan UTC) supaya tidak meleset di jam 00.00-07.00 WIB.
function sisa(tgl) {
  if (!tgl) return null;
  const [y, m, d] = tgl.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const hariIni = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - hariIni) / 86400000);
}

// Data contoh. tglDari(n) = tanggal n hari dari sekarang, jadi contoh selalu relevan.
function tglDari(n) {
  const t = new Date();
  t.setDate(t.getDate() + n);
  const p = (x) => String(x).padStart(2, '0');
  return t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(t.getDate());
}

const S = {
  konten: [
    { judul: 'Review skincare X', platform: 'TikTok', status: 'ide',    tgl: tglDari(9) },
    { judul: 'Tips hemat bulanan', platform: 'Reels',  status: 'ide',    tgl: tglDari(12) },
    { judul: 'Unboxing gadget',    platform: 'TikTok', status: 'take',   tgl: tglDari(3) },
    { judul: 'Vlog ngopi',         platform: 'Reels',  status: 'take',   tgl: tglDari(6) },
    { judul: 'Review Brand Y',     platform: 'TikTok', status: 'edit',   tgl: tglDari(1) },
    { judul: 'OOTD kampus',        platform: 'Reels',  status: 'edit',   tgl: tglDari(2) },
    { judul: 'Haul belanja',       platform: 'TikTok', status: 'tayang', tgl: tglDari(-2) }
  ],
  endo: [
    { brand: 'Brand X', nilai: 2500000, deadline: tglDari(9),  bayar: 'belum' },
    { brand: 'Brand Y', nilai: 1800000, deadline: tglDari(1),  bayar: 'dp' },
    { brand: 'Brand Z', nilai: 3000000, deadline: tglDari(-2), bayar: 'lunas' }
  ]
};


/* ============================================================
   B. BAGIAN ANGGOTA 1  -  RINGKASAN DASHBOARD
   ============================================================ */

// Konten dianggap "mendesak" kalau tenggatnya tinggal segini hari atau kurang
const BATAS_MENDESAK = 2;

// Format rupiah khusus kartu: "Rp" dibungkus <span class="rp"> supaya bisa dikecilkan lewat CSS.
// Hasil: 3000000 -> '<span class="rp">Rp</span> 3.000.000'
function rpKartu(n) {
  return '<span class="rp">Rp</span> ' + rp(n).replace('Rp ', '');
}

// Daftar 4 kartu. Menambah / mengubah kartu cukup lewat daftar ini.
//   id    : nama kunci di hasil hitungRingkasan()
//   kelas : class warna di style.css
//   label : tulisan di kartu
//   ikon  : id ikon di sprite index.html
//   tampil: fungsi untuk menampilkan angkanya (rupiah atau angka biasa)
const KARTU = [
  { id: 'lunas', kelas: 'k-lunas', label: 'Sudah lunas',     ikon: 'i-cek',  tampil: rpKartu },
  { id: 'pend',  kelas: 'k-pend',  label: 'Belum masuk',     ikon: 'i-jam',  tampil: rpKartu },
  { id: 'urg',   kelas: 'k-urg',   label: 'Konten mendesak', ikon: 'i-awas', tampil: String },
  { id: 'tay',   kelas: 'k-tay',   label: 'Sudah tayang',    ikon: 'i-play', tampil: String }
];

// Menghitung 4 angka dari data S
function hitungRingkasan() {
  let lunas = 0;   // total uang endorsement yang sudah lunas
  let pend = 0;    // total uang endorsement yang belum masuk (belum dibayar atau DP)
  let urg = 0;     // jumlah konten mendesak
  let tay = 0;     // jumlah konten yang sudah tayang

  S.endo.forEach((e) => {
    const nilai = Number(e.nilai) || 0;
    if (e.bayar === 'lunas') lunas += nilai;
    else pend += nilai;
  });

  S.konten.forEach((k) => {
    if (k.status === 'tayang') {
      tay++;
    } else {
      const hari = sisa(k.tgl);
      if (hari !== null && hari <= BATAS_MENDESAK) urg++;
    }
  });

  return { lunas, pend, urg, tay };
}

// Menggambar 4 kartu ke dalam <div id="stats">
function renderRingkasan() {
  const hasil = hitungRingkasan();

  $('#stats').innerHTML = KARTU.map((k) => `
    <article class="stat ${k.kelas}">
      <span class="stat-ico"><svg aria-hidden="true"><use href="#${k.ikon}"/></svg></span>
      <span class="stat-lab">${k.label}</span>
      <strong class="stat-num">${k.tampil(hasil[k.id])}</strong>
      <svg class="ghost" aria-hidden="true"><use href="#${k.ikon}"/></svg>
    </article>
  `).join('');
}


/* ============================================================
   B2. NAVBAR  (Anggota 1)
   Dua hal: (1) tombol menu untuk HP, (2) tandai tautan aktif saat di-scroll.
   Semua tautan selalu tampil, termasuk yang menuju bagian Anggota 3, 4, dan 5.
   Bagian itu baru ada setelah kode digabung dan id-nya (#papan, #endorsement,
   #rekap) dipasang. Sebelum itu, tautannya hanya belum menggulir ke mana-mana.
   Dipanggil sekali saat halaman dimuat (bukan di render()).
   ============================================================ */
function setupNavbar() {
  const nav = $('#nav');
  const toggle = $('#navToggle');
  if (!nav || !toggle) return;

  const tautan = Array.from(nav.querySelectorAll('.nav-links a'));

  // 1. Menu HP: buka / tutup
  function setMenu(buka) {
    nav.classList.toggle('terbuka', buka);
    toggle.setAttribute('aria-expanded', String(buka));
    toggle.setAttribute('aria-label', buka ? 'Tutup menu' : 'Buka menu');
  }
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('terbuka')));
  tautan.forEach((a) => a.addEventListener('click', () => setMenu(false)));      // klik tautan: menu menutup
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) setMenu(false); });  // klik di luar: menutup

  // 2. Tandai tautan aktif sesuai bagian yang sedang terlihat
  function tandai(id) {
    tautan.forEach((a) => {
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  if ('IntersectionObserver' in window) {
    const terlihat = new Set();
    const pengamat = new IntersectionObserver((daftar) => {
      daftar.forEach((d) => (d.isIntersecting ? terlihat.add(d.target.id) : terlihat.delete(d.target.id)));
      // Pakai bagian paling atas (urutan di menu) di antara yang sedang terlihat
      const aktif = tautan.find((a) => terlihat.has(a.getAttribute('href').slice(1)));
      if (aktif) tandai(aktif.getAttribute('href').slice(1));
    }, { rootMargin: '-30% 0px -60% 0px' });   // garis pantau berada di sekitar 30-40% dari atas layar

    tautan.forEach((a) => {
      const bagian = document.getElementById(a.getAttribute('href').slice(1));
      if (bagian) pengamat.observe(bagian);
    });
  }
}


/* ============================================================
   C. render()
   Di kode kelompok, render() sudah ada dan dipanggil setiap data
   berubah (tambah, ubah, hapus, pindah tahap, ganti status bayar).
   Anggota 1 cukup menambahkan SATU baris: renderRingkasan();
   Anggota 2-5 menambahkan bagian mereka masing-masing.
   ============================================================ */
function render() {
  renderRingkasan();          // <- Anggota 1
  // renderPapan();           // <- Anggota 3
  // renderEndorsement();     // <- Anggota 4
  // renderRekap();           // <- Anggota 5
}

render();
setupNavbar();   // <- Anggota 1 (cukup dipanggil sekali, setelah semua bagian ada di halaman)