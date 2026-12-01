// ===== Data =====
const KUNCI = "kelola-konten";
const BRAND = ["Tanpa endorsement", "Brand X", "Brand Y", "Brand Z"];

const contohAwal = [
  {
    id: 1,
    judul: "Review Brand Y",
    platform: "TikTok",
    status: "Editing",
    tgl: "2026-12-01",
    brand: "Brand Y",
  },
  {
    id: 2,
    judul: "Vlog ngopi",
    platform: "YouTube",
    status: "Ide",
    tgl: "2026-12-10",
    brand: "Tanpa endorsement",
  },
  {
    id: 3,
    judul: "OOTD kampus",
    platform: "Instagram",
    status: "Take video",
    tgl: "2026-12-15",
    brand: "Brand X",
  },
];

let konten = muat();

function muat() {
  try {
    const data = JSON.parse(localStorage.getItem(KUNCI));
    if (Array.isArray(data)) return data;
  } catch (e) {}
  return contohAwal;
}

function simpanData() {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(konten));
  } catch (e) {}
}

// ===== Elemen =====
const dK = document.getElementById("dK");
const tK = document.getElementById("tK");
const fK = document.getElementById("fK");
const selE = document.getElementById("selE");
const listK = document.getElementById("listK");
const kosongK = document.getElementById("kosongK");
const errK = document.getElementById("errK");
const addK = document.getElementById("addK");

const f = {
  id: document.getElementById("idK"),
  judul: document.getElementById("judulK"),
  platform: document.getElementById("platformK"),
  status: document.getElementById("statusK"),
  tgl: document.getElementById("tglK"),
};

// ===== Tampilan daftar =====
function esc(teks) {
  const d = document.createElement("div");
  d.textContent = teks;
  return d.innerHTML;
}

function formatTanggal(iso) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function render() {
  kosongK.hidden = konten.length > 0;
  // Tombol Ubah dan Hapus dibuat oleh JavaScript
  listK.innerHTML = konten
    .map(
      (k) => `
    <article class="kartu">
      <h3>${esc(k.judul)}</h3>
      <p class="meta">${esc(k.platform)} · Tayang ${formatTanggal(k.tgl)}</p>
      <span class="badge">${esc(k.status)}</span>
      <p class="meta">Endorsement: ${esc(k.brand)}</p>
      <div class="aksi">
        <button type="button" class="sm" data-ek="${k.id}">Ubah</button>
        <button type="button" class="sm bahaya" data-dk="${k.id}">Hapus</button>
      </div>
    </article>
  `,
    )
    .join("");
}

// ===== Buka form (tambah / ubah) =====
function openK(id) {
  const k = konten.find((x) => x.id === id);

  // Bagian 1: ganti judul jendela
  tK.textContent = k ? "Ubah konten" : "Tambah konten";

  // Bagian 2: isi daftar brand dan nilai form
  selE.innerHTML = BRAND.map((b) => `<option>${esc(b)}</option>`).join("");
  fK.reset();
  errK.hidden = true;
  f.id.value = k ? k.id : "";
  if (k) {
    f.judul.value = k.judul;
    f.platform.value = k.platform;
    f.status.value = k.status;
    f.tgl.value = k.tgl;
    selE.value = k.brand;
  }

  dK.showModal();
}

// ===== Event =====
addK.addEventListener("click", () => openK());

// Aksi Ubah dan Hapus pada kartu
listK.addEventListener("click", (e) => {
  const ubah = e.target.closest("[data-ek]");
  const hapus = e.target.closest("[data-dk]");

  if (ubah) openK(Number(ubah.dataset.ek));

  if (hapus) {
    const id = Number(hapus.dataset.dk);
    const k = konten.find((x) => x.id === id);
    if (k && confirm(`Hapus konten "${k.judul}"?`)) {
      konten = konten.filter((x) => x.id !== id);
      simpanData();
      render();
    }
  }
});

// Tombol Batal ([data-close])
dK.addEventListener("click", (e) => {
  if (e.target.closest("[data-close]")) dK.close();
});

// Simpan form (onsubmit)
fK.addEventListener("submit", (e) => {
  e.preventDefault();

  const judul = f.judul.value.trim();
  if (!judul) {
    errK.textContent = "Judul wajib diisi.";
    errK.hidden = false;
    f.judul.focus();
    return;
  }
  if (!f.tgl.value) {
    errK.textContent = "Tanggal tayang wajib diisi.";
    errK.hidden = false;
    f.tgl.focus();
    return;
  }

  const data = {
    judul,
    platform: f.platform.value,
    status: f.status.value,
    tgl: f.tgl.value,
    brand: selE.value,
  };

  if (f.id.value) {
    const k = konten.find((x) => x.id === Number(f.id.value));
    Object.assign(k, data);
  } else {
    const idBaru = konten.reduce((maks, x) => Math.max(maks, x.id), 0) + 1;
    konten.push({ id: idBaru, ...data });
  }

  simpanData();
  render();
  dK.close();
});

render();
