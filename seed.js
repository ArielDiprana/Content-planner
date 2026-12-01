/* ===== Data ===== */
const KEY = "endorsement-data";

const contoh = [
  { id: 1, brand: "Brand X", nilai: 2500000, deadline: tambahHari(9),  pay: "Belum dibayar" },
  { id: 2, brand: "Brand Y", nilai: 1800000, deadline: tambahHari(1),  pay: "DP" },
  { id: 3, brand: "Brand Z", nilai: 3000000, deadline: tambahHari(-3), pay: "Lunas" }
];

let endo = muat();
let editId = null; // null = tambah baru, angka = mengubah

/* ===== Elemen ===== */
const list   = document.getElementById("endo");
const dialog = document.getElementById("dE");
const judul  = document.getElementById("tE");
const form   = document.getElementById("fE");
const fBrand = document.getElementById("eBrand");
const fNilai = document.getElementById("eNilai");
const fDead  = document.getElementById("eDeadline");
const fPay   = document.getElementById("ePay");

/* ===== Helper ===== */
function tambahHari(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return fmtInput(d);
}

function fmtInput(d) {
  const p = (x) => String(x).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}

function muat() {
  try {
    const s = localStorage.getItem(KEY);
    if (s) return JSON.parse(s);
  } catch (e) { /* abaikan */ }
  return contoh;
}

function simpan() {
  try { localStorage.setItem(KEY, JSON.stringify(endo)); } catch (e) { /* abaikan */ }
}

function esc(t) {
  const d = document.createElement("div");
  d.textContent = t;
  return d.innerHTML;
}

/* Format rupiah: 2500000 -> Rp 2.500.000 */
function rp(n) {
  return "Rp " + Number(n).toLocaleString("id-ID");
}

/* Sisa hari menuju deadline */
function sisa(deadline) {
  const a = new Date(); a.setHours(0, 0, 0, 0);
  const b = new Date(deadline + "T00:00:00");
  return Math.round((b - a) / 86400000);
}

/* Label badge: deadline atau "Sudah lunas" */
function badge(e) {
  if (e.pay === "Lunas") return '<span class="badge ok">Sudah lunas</span>';
  const s = sisa(e.deadline);
  if (s < 0)  return '<span class="badge warn">Lewat ' + Math.abs(s) + " hari</span>";
  if (s === 0) return '<span class="badge warn">Hari ini</span>';
  if (s <= 3) return '<span class="badge warn">' + s + " hari lagi</span>";
  return '<span class="badge ok">' + s + " hari lagi</span>";
}

function tglPendek(deadline) {
  return new Date(deadline + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

/* Cari endorsement berdasarkan id */
function endoOf(id) {
  return endo.find((e) => e.id === Number(id));
}

/* ===== Tampilkan daftar ===== */
function render() {
  if (!endo.length) {
    list.innerHTML = '<div class="empty">Belum ada endorsement. Klik Tambah untuk mulai.</div>';
    return;
  }

  list.innerHTML = endo.map((e) => `
    <div class="row">
      <div>
        <b>${esc(e.brand)}</b>
        <div class="meta">Deadline ${tglPendek(e.deadline)}</div>
      </div>
      <div class="nilai">${rp(e.nilai)}</div>
      ${badge(e)}
      <select data-pay="${e.id}" aria-label="Status bayar ${esc(e.brand)}">
        ${["Belum dibayar", "DP", "Lunas"].map((p) =>
          `<option value="${p}"${p === e.pay ? " selected" : ""}>${p}</option>`).join("")}
      </select>
      <div class="aksi">
        <button type="button" class="btn sm" data-ee="${e.id}">Ubah</button>
        <button type="button" class="btn sm danger" data-de="${e.id}">Hapus</button>
      </div>
    </div>
  `).join("");
}

/* Ganti status bayar */
function setPay(id, nilai) {
  const e = endoOf(id);
  if (!e) return;
  e.pay = nilai;
  simpan();
  render();
}

/* Buka form (tambah / ubah) */
function openE(id) {
  editId = id == null ? null : Number(id);
  const e = editId ? endoOf(editId) : null;

  judul.textContent = e ? "Ubah endorsement" : "Endorsement baru";
  fBrand.value = e ? e.brand : "";
  fNilai.value = e ? e.nilai : "";
  fDead.value  = e ? e.deadline : fmtInput(new Date());
  fPay.value   = e ? e.pay : "Belum dibayar";

  dialog.showModal();
  fBrand.focus();
}

/* ===== Event ===== */
document.getElementById("addE").addEventListener("click", () => openE());
document.getElementById("cancelE").addEventListener("click", () => dialog.close());

// Klik di luar kotak dialog = tutup
dialog.addEventListener("click", (ev) => {
  if (ev.target === dialog) dialog.close();
});

// Aksi pada daftar: ubah status, Ubah, Hapus
list.addEventListener("change", (ev) => {
  const id = ev.target.dataset.pay;
  if (id) setPay(id, ev.target.value);
});

list.addEventListener("click", (ev) => {
  const ubah = ev.target.closest("[data-ee]");
  const hapus = ev.target.closest("[data-de]");

  if (ubah) openE(ubah.dataset.ee);

  if (hapus) {
    const e = endoOf(hapus.dataset.de);
    if (e && confirm('Hapus endorsement "' + e.brand + '"?')) {
      endo = endo.filter((x) => x.id !== e.id);
      simpan();
      render();
    }
  }
});

// Simpan form
form.addEventListener("submit", (ev) => {
  ev.preventDefault();

  const data = {
    brand: fBrand.value.trim(),
    nilai: Number(fNilai.value),
    deadline: fDead.value,
    pay: fPay.value
  };
  if (!data.brand) return;

  if (editId) {
    Object.assign(endoOf(editId), data);
  } else {
    const id = endo.length ? Math.max(...endo.map((e) => e.id)) + 1 : 1;
    endo.push({ id, ...data });
  }

  simpan();
  render();
  dialog.close();
});

render();
