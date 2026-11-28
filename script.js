            {id: 1, judul: "Tips hemat bulanan", platform: "Reels", status: "Ide", tanggal: iso(12), endoId: null},
            {id: 2, judul: "Review skincare X", platform: "TikTok", status: "Ide", tanggal: iso(9), endoId: 1},
            {id: 3, judul: "Unboxing gadget", platform: "TikTok", status: "Take Video", tanggal: iso(3), endoId: null},
            {id: 4, judul: "Vlog ngopi", platform: "Reels", status: "Take Video", tanggal: iso(6), endoId: null},
            {id: 5, judul: "Review Brand Y", platform: "TikTok", status: "Editing", tanggal: iso(1), endoId: 2},
            {id: 6, judul: "OOTD kampus", platform: "Reels", status: "Editing", tanggal: iso(2), endoId: null},
            {id: 7, judul: "Haul belanja", platform: "TikTok", status: "Tayang", tanggal: iso(-2), endoId: 3}],
            {id: 2, brand: "Brand Y", nilai: 1800000, deadline: iso(1), statusBayar: "DP", tanggalBayar: null},

function render() {


    document.getElementById("board").innerHTML = STAT.map(function (s, i) {
        return '<div class="col"><h3>' + s + '<span class="meta">' + items.length + '</span></h3>' + (items.length ? items.map(function (k) {
            var e = k.endoId ? endoOf(k.endoId) : null;
            return '<div class="card ' + (k.platform === "TikTok" ? "tt" : "ig") + '"><p>' + esc(k.judul) + '</p><div class="meta">' + k.platform + ' · ' + tgl(k.tanggal) + (e ? ' · ' + esc(e.brand) : '') + '</div>' +
                (k.status === "Tayang" ? '<span class="badge b-n">Sudah tayang</span>' : badge(sisa(k.tanggal))) +

    document.getElementById("endo").innerHTML = S.endo.length ? S.endo.map(function (e) {
        return '<div class="row"><div><b>' + esc(e.brand) + '</b><div class="meta">Deadline ' + tgl(e.deadline) + '</div></div><div>' + rp(e.nilai) + '</div><div>' + (e.statusBayar === "Lunas" ? '<span class="badge b-ok" style="margin:0">Sudah lunas</span>' : badge(sisa(e.deadline))) + '</div>' +

    var bn = Object.keys(bt);
}


