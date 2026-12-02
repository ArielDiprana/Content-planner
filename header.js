const $ = (selektor) => document.querySelector(selektor);

function rp(n) {
  return "Rp " + Number(n || 0).toLocaleString("id-ID");
}

function sisa(tgl) {
  if (!tgl) return null;
  const [y, m, d] = tgl.split("-").map(Number);
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const hariIni = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - hariIni) / 86400000);
}

const S = {
  konten: [],
  endo: [],
};

const BATAS_MENDESAK = 2;

function rpKartu(n) {
  return '<span class="rp">Rp</span> ' + rp(n).replace("Rp ", "");
}

const KARTU = [
  {
    id: "lunas",
    kelas: "k-lunas",
    label: "Sudah lunas",
    ikon: "i-cek",
    tampil: rpKartu,
  },
  {
    id: "pend",
    kelas: "k-pend",
    label: "Belum masuk",
    ikon: "i-jam",
    tampil: rpKartu,
  },
  {
    id: "urg",
    kelas: "k-urg",
    label: "Konten mendesak",
    ikon: "i-awas",
    tampil: String,
  },
  {
    id: "tay",
    kelas: "k-tay",
    label: "Sudah tayang",
    ikon: "i-play",
    tampil: String,
  },
];

function hitungRingkasan() {
  let lunas = 0;
  let pend = 0;
  let urg = 0;
  let tay = 0;

  S.endo.forEach((e) => {
    const nilai = Number(e.nilai) || 0;
    if (e.bayar === "lunas") lunas += nilai;
    else pend += nilai;
  });

  S.konten.forEach((k) => {
    if (k.status === "tayang") {
      tay++;
    } else {
      const hari = sisa(k.tgl);
      if (hari !== null && hari <= BATAS_MENDESAK) urg++;
    }
  });

  return { lunas, pend, urg, tay };
}

function renderRingkasan() {
  const hasil = hitungRingkasan();
  const target = $("#stats");
  if (!target) return;

  target.innerHTML = KARTU.map(
    (k) => `
    <article class="stat ${k.kelas}">
      <span class="stat-ico"><svg aria-hidden="true"><use href="#${k.ikon}"/></svg></span>
      <span class="stat-lab">${k.label}</span>
      <strong class="stat-num">${k.tampil(hasil[k.id])}</strong>
      <svg class="ghost" aria-hidden="true"><use href="#${k.ikon}"/></svg>
    </article>
  `,
  ).join("");
}

function renderAlurProduksi() {
  const hitungan = { ide: 0, take: 0, edit: 0, tayang: 0 };

  S.konten.forEach((k) => {
    if (Object.prototype.hasOwnProperty.call(hitungan, k.status)) {
      hitungan[k.status]++;
    }
  });

  Object.entries(hitungan).forEach(([tahap, jumlah]) => {
    const badge = document.querySelector(`[data-stage-count="${tahap}"]`);
    if (badge) badge.textContent = String(jumlah);
  });
}

function setupNavbar() {
  const nav = $("#nav");
  const toggle = $("#navToggle");
  if (!nav || !toggle) return;

  const tautan = Array.from(nav.querySelectorAll(".nav-links a"));

  function setMenu(buka) {
    nav.classList.toggle("terbuka", buka);
    toggle.setAttribute("aria-expanded", String(buka));
    toggle.setAttribute("aria-label", buka ? "Tutup menu" : "Buka menu");
  }

  toggle.addEventListener("click", () =>
    setMenu(!nav.classList.contains("terbuka")),
  );
  tautan.forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });
  document.addEventListener("click", (e) => {
    if (!nav.contains(e.target)) setMenu(false);
  });

  function tandai(id) {
    tautan.forEach((a) => {
      if (a.getAttribute("href") === "#" + id)
        a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window) {
    const terlihat = new Set();
    const pengamat = new IntersectionObserver(
      (daftar) => {
        daftar.forEach((d) =>
          d.isIntersecting
            ? terlihat.add(d.target.id)
            : terlihat.delete(d.target.id),
        );
        const aktif = tautan.find((a) =>
          terlihat.has(a.getAttribute("href").slice(1)),
        );
        if (aktif) tandai(aktif.getAttribute("href").slice(1));
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );

    tautan.forEach((a) => {
      const bagian = document.getElementById(a.getAttribute("href").slice(1));
      if (bagian) pengamat.observe(bagian);
    });
  }
}

function render() {
  renderRingkasan();
  renderAlurProduksi();
}
// Memuat isi navbar.html ke dalam wadah #navbar-slot tanpa menggabung file
async function muatNavbar() {
  const slot = $('#navbar-slot');
  if (!slot) return;

  try {
    const res = await fetch('navbar.html');
    if (!res.ok) throw new Error('Gagal memuat navbar.html');
    slot.innerHTML = await res.text();
  } catch (err) {
    console.error(err);
  }
}

muatNavbar().then(() => {
  render();
  setupNavbar();
});
// render();
// setupNavbar();
