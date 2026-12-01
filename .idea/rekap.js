/* =====================================================
   ANGGOTA 5: REKAP PEMASUKAN DAN DATA
   Isi: KEY, S, seed(), load(), save(), iso(), render()
   ===================================================== */

/* ----- 1. Data dan penyimpanan (localStorage) ----- */
var KEY = "cp-multi-v1"; // harus sama di semua halaman
var TAHAP = ["Ide", "Take Video", "Editing", "Tayang"];
var STATUS = ["Belum bayar", "DP", "Lunas"];
var NAMA_BULAN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
var BULAN_TAMPIL = ["Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
// Pemasukan bulan-bulan lalu (data contoh). Nov dan Des dihitung dari endorsement.
var RIWAYAT = { Jul: 1000000, Agu: 1500000, Sep: 1200000, Okt: 1300000 };

// Tanggal lokal YYYY-MM-DD. toISOString() dihindari karena memakai UTC
// sehingga tanggal bisa mundur sehari pada pukul 00.00-07.00 WIB.
function iso(d) {
  var bulan = String(d.getMonth() + 1).padStart(2, "0");
  var hari = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + bulan + "-" + hari;
}

function geser(hari) {
  var d = new Date();
  d.setDate(d.getDate() + hari);
  return iso(d);
}

function seed() {
  return {
    c: [
      { id: 1, t: "Review skincare 7 hari", p: "TikTok", s: 0, d: geser(12) },
      { id: 2, t: "Tips outfit kuliah", p: "Reels", s: 0, d: geser(20) },
      { id: 3, t: "Unboxing headset", p: "TikTok", s: 1, d: geser(3) },
      { id: 4, t: "Vlog day in my life", p: "Reels", s: 2, d: geser(1) },
      { id: 5, t: "Resep sarapan cepat", p: "TikTok", s: 2, d: geser(-1) },
      { id: 6, t: "Haul belanja bulanan", p: "TikTok", s: 3, d: geser(-8) },
      { id: 7, t: "Tutorial makeup natural", p: "Reels", s: 3, d: geser(-12) },
    ],
    e: [
      { id: 1, b: "Brand A", d: "2026-12-10", n: 2000000, st: 0 },
      { id: 2, b: "Brand B", d: "2026-11-28", n: 3500000, st: 2 },
      { id: 3, b: "Brand C", d: "2026-12-03", n: 1200000, st: 1 },
    ],
    nid: 20,
  };
}

function load() {
  try {
    var data = JSON.parse(localStorage.getItem(KEY));
    if (data && data.c && data.e) {
      return data;
    }
  } catch (err) {
    /* data rusak: pakai data contoh */
  }
  return seed();
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (err) {
    /* penyimpanan penuh atau diblokir */
  }
}

var S = load();

/* ----- 2. Fungsi bantu bersama ----- */
function rp(angka) {
  return "Rp " + Number(angka).toLocaleString("id-ID");
}

function juta(angka) {
  return "Rp " + (angka / 1000000).toFixed(1).replace(".", ",") + " jt";
}

// Bulan diambil dari teks tanggal (bukan new Date) supaya bebas bug zona waktu UTC
function bulanDari(tanggal) {
  return NAMA_BULAN[parseInt(tanggal.slice(5, 7), 10) - 1];
}

function tgl(tanggal) {
  return (
    parseInt(tanggal.slice(8, 10), 10) +
    " " +
    bulanDari(tanggal) +
    " " +
    tanggal.slice(0, 4)
  );
}

// Membuat elemen: buat(tag, kelas, teks)
function buat(tag, kelas, teks) {
  var e = document.createElement(tag);
  if (kelas) {
    e.className = kelas;
  }
  if (teks !== undefined) {
    e.textContent = teks;
  }
  return e;
}

function kosongkan(elemen) {
  while (elemen.firstChild) {
    elemen.removeChild(elemen.firstChild);
  }
}

/* ----- 3. Perhitungan rekap ----- */
function hitungRekap() {
  var m = {}; // m: pemasukan per bulan
  BULAN_TAMPIL.forEach(function (b) {
    m[b] = { lunas: RIWAYAT[b] || 0, menunggu: 0 };
  });

  var lunas = 0,
    menunggu = 0,
    total = 0;
  S.e.forEach(function (x) {
    var b = bulanDari(x.d);
    total += x.n;
    if (x.st === 2) {
      lunas += x.n;
      if (m[b]) {
        m[b].lunas += x.n;
      }
    } else {
      menunggu += x.n; // Belum bayar dan DP dianggap belum masuk
      if (m[b]) {
        m[b].menunggu += x.n;
      }
    }
  });

  var riwayat = 0;
  BULAN_TAMPIL.forEach(function (b) {
    riwayat += RIWAYAT[b] || 0;
  });

  return { m: m, lunas: lunas + riwayat, menunggu: menunggu, total: total };
}

/* ----- 4. Tampilan ----- */
function tampilRingkasan(h) {
  var tayang = S.c.filter(function (c) {
    return c.s === 3;
  }).length;
  document.getElementById("sLunas").textContent = juta(h.lunas);
  document.getElementById("sPend").textContent = juta(h.menunggu);
  document.getElementById("sTotal").textContent = juta(h.total);
  document.getElementById("sTayang").textContent = tayang;
}

function tampilGrafikBulan(h) {
  var wadah = document.getElementById("bars");
  kosongkan(wadah);

  var mx = 1; // mx: nilai terbesar, patokan tinggi batang
  BULAN_TAMPIL.forEach(function (b) {
    mx = Math.max(mx, h.m[b].lunas + h.m[b].menunggu);
  });

  BULAN_TAMPIL.forEach(function (b) {
    var d = h.m[b];
    var jumlah = d.lunas + d.menunggu;

    var kolom = buat("div", "bar-col");
    kolom.appendChild(
      buat(
        "span",
        "",
        jumlah ? (jumlah / 1000000).toFixed(1).replace(".", ",") : "",
      ),
    );

    var tumpuk = buat("div", "stack");
    tumpuk.style.height = (jumlah / mx) * 150 + "px";
    if (d.menunggu) {
      var atas = buat("div", "seg-wa");
      atas.style.flex = d.menunggu;
      tumpuk.appendChild(atas);
    }
    if (d.lunas) {
      var bawah = buat("div", "seg-ok");
      bawah.style.flex = d.lunas;
      tumpuk.appendChild(bawah);
    }
    kolom.appendChild(tumpuk);
    kolom.appendChild(buat("span", "", b));
    wadah.appendChild(kolom);
  });
}

function tampilPerBrand() {
  var daftar = document.getElementById("brands");
  kosongkan(daftar);

  var urut = S.e.slice().sort(function (a, b) {
    return b.n - a.n;
  });
  if (urut.length === 0) {
    daftar.appendChild(buat("li", "kosong", "Belum ada endorsement."));
    return;
  }

  var warna = ["#5b3df5", "#e2438f", "#0ea5c6", "#12a36b", "#f59e0b"];
  urut.forEach(function (x, i) {
    var baris = buat("li");
    var atas = buat("div", "top");
    atas.appendChild(buat("span", "", x.b));
    atas.appendChild(buat("strong", "", rp(x.n)));

    var jalur = buat("div", "track");
    var isi = buat("i");
    isi.style.width = (x.n / urut[0].n) * 100 + "%";
    isi.style.background = warna[i % warna.length];
    jalur.appendChild(isi);

    baris.appendChild(atas);
    baris.appendChild(jalur);
    daftar.appendChild(baris);
  });
}

function sel(teks) {
  return buat("td", "", teks);
}

function selTag(kelas, teks) {
  var td = buat("td");
  td.appendChild(buat("span", "tag " + kelas, teks));
  return td;
}

function tampilTabel() {
  var tbKonten = document.getElementById("tbKonten");
  var tbEndo = document.getElementById("tbEndo");
  kosongkan(tbKonten);
  kosongkan(tbEndo);

  if (S.c.length === 0) {
    var k = buat("tr");
    var tk = buat("td", "kosong", "Belum ada konten.");
    tk.colSpan = 4;
    k.appendChild(tk);
    tbKonten.appendChild(k);
  }
  S.c.forEach(function (c) {
    var tr = buat("tr");
    tr.appendChild(sel(c.t));
    tr.appendChild(selTag(c.p, c.p));
    tr.appendChild(sel(TAHAP[c.s]));
    tr.appendChild(sel(tgl(c.d)));
    tbKonten.appendChild(tr);
  });

  if (S.e.length === 0) {
    var e = buat("tr");
    var te = buat("td", "kosong", "Belum ada endorsement.");
    te.colSpan = 4;
    e.appendChild(te);
    tbEndo.appendChild(e);
  }
  S.e.forEach(function (x) {
    var tr = buat("tr");
    tr.appendChild(sel(x.b));
    tr.appendChild(sel(tgl(x.d)));
    tr.appendChild(sel(rp(x.n)));
    tr.appendChild(
      selTag(x.st === 2 ? "ok" : x.st === 1 ? "wa" : "er", STATUS[x.st]),
    );
    tbEndo.appendChild(tr);
  });
}

function render() {
  var h = hitungRekap();
  tampilRingkasan(h);
  tampilGrafikBulan(h);
  tampilPerBrand();
  tampilTabel();
}

/* ----- 5. Tombol reset ----- */
document.getElementById("reset").addEventListener("click", function () {
  if (confirm("Kembalikan semua data ke contoh awal?")) {
    S = seed();
    save();
    render();
  }
});

render();
