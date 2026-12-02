// ===== Data =====
var KUNCI = "papan-produksi-v1";
var TAHAP = ["Ide", "Take Video", "Editing", "Tayang"];
var konten = [];
var filter = { platform: "Semua", status: "Semua" };
var idDiubah = null; // null = tambah baru

// Tanggal hari ini + n hari, format YYYY-MM-DD
function tanggal(n) {
  var d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function dataContoh() {
  return [
    {
      id: 1,
      judul: "Review skincare X",
      platform: "TikTok",
      status: "Ide",
      tanggal: tanggal(9),
      brand: "Brand X",
    },
    {
      id: 2,
      judul: "Tips hemat bulanan",
      platform: "Reels",
      status: "Ide",
      tanggal: tanggal(12),
      brand: "",
    },
    {
      id: 3,
      judul: "Unboxing gadget",
      platform: "TikTok",
      status: "Take Video",
      tanggal: tanggal(3),
      brand: "",
    },
    {
      id: 4,
      judul: "Vlog ngopi",
      platform: "Reels",
      status: "Take Video",
      tanggal: tanggal(6),
      brand: "",
    },
    {
      id: 5,
      judul: "Review Brand Y",
      platform: "TikTok",
      status: "Editing",
      tanggal: tanggal(1),
      brand: "Brand Y",
    },
    {
      id: 6,
      judul: "OOTD kampus",
      platform: "Reels",
      status: "Editing",
      tanggal: tanggal(2),
      brand: "",
    },
    {
      id: 7,
      judul: "Haul belanja",
      platform: "TikTok",
      status: "Tayang",
      tanggal: tanggal(-2),
      brand: "Brand Z",
    },
  ];
}

// ===== Penyimpanan (localStorage) =====
function muat() {
  try {
    var simpanan = localStorage.getItem(KUNCI);
    if (simpanan) {
      konten = JSON.parse(simpanan);
      return;
    }
  } catch (e) {}
  konten = dataContoh();
}

function simpan() {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(konten));
  } catch (e) {}
}

// ===== Fungsi bantu =====
function esc(teks) {
  return String(teks).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}

function tglPendek(t) {
  return new Date(t).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  });
}

// Hitung sisa hari menuju tanggal tayang
function sisaHari(t) {
  var hariIni = new Date().setHours(0, 0, 0, 0);
  var target = new Date(t).setHours(0, 0, 0, 0);
  return Math.ceil((target - hariIni) / 86400000);
}

// Label deadline: merah <= 2 hari, kuning <= 5 hari, hijau selebihnya
function labelDeadline(n) {
  var kelas = n <= 2 ? "b-er" : n <= 5 ? "b-wr" : "b-ok";
  var teks =
    n < 0
      ? "Terlambat " + -n + " hari"
      : n === 0
        ? "Hari ini"
        : n + " hari lagi";
  return '<span class="badge ' + kelas + '">' + teks + "</span>";
}

function idBaru() {
  return (
    konten.reduce(function (maks, k) {
      return Math.max(maks, k.id);
    }, 0) + 1
  );
}

function cariKonten(id) {
  return konten.find(function (k) {
    return k.id === id;
  });
}

// ===== Tampilan papan =====
function render() {
  // Filter berdasarkan platform dan status
  var tampil = konten
    .filter(function (k) {
      return (
        (filter.platform === "Semua" || k.platform === filter.platform) &&
        (filter.status === "Semua" || k.status === filter.status)
      );
    })
    .sort(function (a, b) {
      return a.tanggal < b.tanggal ? -1 : 1;
    });

  document.getElementById("board").innerHTML = TAHAP.map(function (tahap, i) {
    var items = tampil.filter(function (k) {
      return k.status === tahap;
    });
    var kartu = items
      .map(function (k) {
        var info =
          k.platform +
          " · " +
          tglPendek(k.tanggal) +
          (k.brand ? " · " + esc(k.brand) : "");
        var label =
          k.status === "Tayang"
            ? '<span class="badge b-n">Sudah tayang</span>'
            : labelDeadline(sisaHari(k.tanggal));
        return (
          '<div class="card ' +
          (k.platform === "TikTok" ? "tt" : "ig") +
          '">' +
          "<p>" +
          esc(k.judul) +
          "</p>" +
          '<div class="meta">' +
          info +
          "</div>" +
          label +
          '<div class="acts">' +
          (i > 0
            ? '<button class="sm" data-geser="' +
              k.id +
              '" data-arah="-1" aria-label="Mundur satu tahap">‹</button>'
            : "") +
          (i < 3
            ? '<button class="sm" data-geser="' +
              k.id +
              '" data-arah="1" aria-label="Maju satu tahap">›</button>'
            : "") +
          '<button class="sm" data-ubah="' +
          k.id +
          '">Ubah</button>' +
          '<button class="sm" data-hapus="' +
          k.id +
          '">Hapus</button>' +
          "</div></div>"
        );
      })
      .join("");
    return (
      '<div class="col"><h3>' +
      tahap +
      '<span class="meta">' +
      items.length +
      "</span></h3>" +
      (kartu || '<div class="empty">Belum ada konten di tahap ini.</div>') +
      "</div>"
    );
  }).join("");
}

// ===== Form tambah / ubah =====
var dialog = document.getElementById("dialogForm");
var form = document.getElementById("formKonten");

function bukaForm(k) {
  idDiubah = k ? k.id : null;
  document.getElementById("judulForm").textContent = k
    ? "Ubah konten"
    : "Konten baru";
  form.judul.value = k ? k.judul : "";
  form.platform.value = k ? k.platform : "TikTok";
  form.status.value = k ? k.status : "Ide";
  form.tanggal.value = k ? k.tanggal : tanggal(7);
  form.brand.value = k ? k.brand : "";
  dialog.showModal();
}

form.onsubmit = function () {
  var isi = {
    judul: form.judul.value.trim(),
    platform: form.platform.value,
    status: form.status.value,
    tanggal: form.tanggal.value,
    brand: form.brand.value.trim(),
  };
  if (idDiubah) {
    Object.assign(cariKonten(idDiubah), isi);
  } else {
    isi.id = idBaru();
    konten.push(isi);
  }
  simpan();
  render();
};

// ===== Event =====
document.getElementById("btnTambah").onclick = function () {
  bukaForm(null);
};
document.getElementById("btnBatal").onclick = function () {
  dialog.close();
};

// Tombol filter platform
document.querySelectorAll("[data-platform]").forEach(function (tombol) {
  tombol.onclick = function () {
    filter.platform = tombol.dataset.platform;
    document.querySelectorAll("[data-platform]").forEach(function (t) {
      t.classList.toggle("on", t === tombol);
    });
    render();
  };
});

// Filter status
document.getElementById("filterStatus").onchange = function (e) {
  filter.status = e.target.value;
  render();
};

// Tombol di dalam kartu (geser, ubah, hapus)
document.getElementById("board").onclick = function (e) {
  var t = e.target;
  if (t.dataset.geser) {
    var k = cariKonten(+t.dataset.geser);
    k.status = TAHAP[TAHAP.indexOf(k.status) + +t.dataset.arah];
    simpan();
    render();
  } else if (t.dataset.ubah) {
    bukaForm(cariKonten(+t.dataset.ubah));
  } else if (t.dataset.hapus) {
    if (confirm("Hapus konten ini?")) {
      konten = konten.filter(function (x) {
        return x.id !== +t.dataset.hapus;
      });
      simpan();
      render();
    }
  }
};

// ===== Mulai =====
muat();
render();
