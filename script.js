
/* =====================================================
   KANORA DIGITAL
   PORTAL INFORMASI DAN ANALISIS KEPENDUDUKAN
   Data: file Excel pengolahan penduduk Kecamatan Kanor
   Periode: 2022–2026
   ===================================================== */


/* -----------------------------------------------------
   1. DATA KEPENDUDUKAN
   Format:
   [Nama Desa, Laki-laki, Perempuan]
----------------------------------------------------- */

const DATA = {
    2022: [
        ["Semambung", 1092, 1118],
        ["Kanor", 1712, 1696],
        ["Tambahrejo", 1519, 1542],
        ["Piyak", 555, 567],
        ["Kabalan", 1157, 1104],
        ["Cangaan", 1218, 1199],
        ["Sarangan", 605, 605],
        ["Tejo", 1113, 1068],
        ["Simbatan", 1033, 1064],
        ["Pesen", 568, 586],
        ["Samberan", 1123, 1093],
        ["Palembon", 1239, 1213],
        ["Sedeng", 1370, 1317],
        ["Caruban", 771, 792],
        ["Sumberwangi", 1129, 1143],
        ["Prigi", 1447, 1483],
        ["Pilang", 977, 965],
        ["Gedongarum", 1356, 1330],
        ["Kedungprimpen", 1453, 1444],
        ["Temu", 1935, 1874],
        ["Simorejo", 1850, 1789],
        ["Bungur", 1482, 1443],
        ["Bakung", 2106, 2081],
        ["Nglarangan", 1701, 1602],
        ["Sroyo", 731, 733]
    ],

    2023: [
        ["Semambung", 1099, 1109],
        ["Kanor", 1732, 1683],
        ["Tambahrejo", 1528, 1548],
        ["Piyak", 553, 566],
        ["Kabalan", 1178, 1117],
        ["Cangaan", 1226, 1198],
        ["Sarangan", 610, 603],
        ["Tejo", 1122, 1092],
        ["Simbatan", 1044, 1094],
        ["Pesen", 576, 601],
        ["Samberan", 1124, 1100],
        ["Palembon", 1251, 1226],
        ["Sedeng", 1362, 1320],
        ["Caruban", 779, 796],
        ["Sumberwangi", 1156, 1161],
        ["Prigi", 1481, 1502],
        ["Pilang", 975, 974],
        ["Gedongarum", 1366, 1327],
        ["Kedungprimpen", 1473, 1444],
        ["Temu", 1961, 1905],
        ["Simorejo", 1873, 1803],
        ["Bungur", 1477, 1443],
        ["Bakung", 2125, 2102],
        ["Nglarangan", 1714, 1630],
        ["Sroyo", 728, 726]
    ],

    2024: [
        ["Semambung", 1095, 1112],
        ["Kanor", 1734, 1669],
        ["Tambahrejo", 1516, 1553],
        ["Piyak", 566, 574],
        ["Kabalan", 1173, 1116],
        ["Cangaan", 1218, 1191],
        ["Sarangan", 612, 607],
        ["Tejo", 1133, 1087],
        ["Simbatan", 1049, 1099],
        ["Pesen", 577, 600],
        ["Samberan", 1134, 1097],
        ["Palembon", 1263, 1234],
        ["Sedeng", 1363, 1329],
        ["Caruban", 778, 789],
        ["Sumberwangi", 1152, 1162],
        ["Prigi", 1470, 1494],
        ["Pilang", 985, 992],
        ["Gedongarum", 1388, 1338],
        ["Kedungprimpen", 1461, 1441],
        ["Temu", 1953, 1896],
        ["Simorejo", 1869, 1803],
        ["Bungur", 1463, 1445],
        ["Bakung", 2139, 2112],
        ["Nglarangan", 1712, 1646],
        ["Sroyo", 732, 705]
    ],

    2025: [
        ["Semambung", 1084, 1122],
        ["Kanor", 1733, 1691],
        ["Tambahrejo", 1525, 1553],
        ["Piyak", 557, 575],
        ["Kabalan", 1179, 1126],
        ["Cangaan", 1224, 1184],
        ["Sarangan", 602, 615],
        ["Tejo", 1136, 1073],
        ["Simbatan", 1059, 1102],
        ["Pesen", 574, 602],
        ["Samberan", 1126, 1094],
        ["Palembon", 1260, 1238],
        ["Sedeng", 1375, 1316],
        ["Caruban", 784, 789],
        ["Sumberwangi", 1147, 1156],
        ["Prigi", 1474, 1500],
        ["Pilang", 993, 1007],
        ["Gedongarum", 1392, 1350],
        ["Kedungprimpen", 1473, 1459],
        ["Temu", 1969, 1905],
        ["Simorejo", 1873, 1837],
        ["Bungur", 1465, 1451],
        ["Bakung", 2150, 2130],
        ["Nglarangan", 1727, 1651],
        ["Sroyo", 738, 713]
    ],

    2026: [
        ["Semambung", 1088, 1137],
        ["Kanor", 1729, 1698],
        ["Tambahrejo", 1522, 1544],
        ["Piyak", 555, 570],
        ["Kabalan", 1176, 1129],
        ["Cangaan", 1231, 1188],
        ["Sarangan", 597, 614],
        ["Tejo", 1138, 1079],
        ["Simbatan", 1060, 1100],
        ["Pesen", 583, 607],
        ["Samberan", 1123, 1092],
        ["Palembon", 1262, 1246],
        ["Sedeng", 1370, 1313],
        ["Caruban", 777, 792],
        ["Sumberwangi", 1150, 1162],
        ["Prigi", 1478, 1505],
        ["Pilang", 1000, 1009],
        ["Gedongarum", 1394, 1347],
        ["Kedungprimpen", 1474, 1458],
        ["Temu", 1975, 1899],
        ["Simorejo", 1874, 1842],
        ["Bungur", 1453, 1447],
        ["Bakung", 2176, 2125],
        ["Nglarangan", 1734, 1649],
        ["Sroyo", 741, 712]
    ]
};


/* -----------------------------------------------------
   2. PENGATURAN DASAR
----------------------------------------------------- */

const TAHUN = [2022, 2023, 2024, 2025, 2026];

let tahunAktif = 2026;
let desaAktif = null;

const formatAngka = value => {
    return new Intl.NumberFormat("id-ID").format(value);
};

const persen = value => {
    return value.toFixed(1).replace(".", ",") + "%";
};

function dataDesa(tahun) {
    return DATA[tahun].map(row => ({
        name: row[0],
        male: row[1],
        female: row[2],
        total: row[1] + row[2]
    }));
}

function totalPenduduk(tahun) {
    return dataDesa(tahun).reduce((result, row) => {
        result.male += row.male;
        result.female += row.female;
        result.total += row.total;

        return result;
    }, {
        male: 0,
        female: 0,
        total: 0
    });
}


/* -----------------------------------------------------
   3. PEMBARUAN STATISTIK
----------------------------------------------------- */

function perbaruiStatistik() {
    const total = totalPenduduk(tahunAktif);

    const malePercent = total.male / total.total * 100;
    const femalePercent = total.female / total.total * 100;

    document.getElementById("totalPopulation").textContent =
        formatAngka(total.total);

    document.getElementById("totalYear").textContent =
        `Jiwa pada tahun ${tahunAktif}`;

    document.getElementById("malePopulation").textContent =
        formatAngka(total.male);

    document.getElementById("femalePopulation").textContent =
        formatAngka(total.female);

    document.getElementById("malePercentage").textContent =
        persen(malePercent) + " dari total";

    document.getElementById("femalePercentage").textContent =
        persen(femalePercent) + " dari total";

    document.getElementById("maleBar").style.width =
        malePercent + "%";

    document.getElementById("femaleBar").style.width =
        femalePercent + "%";

    document.getElementById("maleLegend").textContent =
        formatAngka(total.male);

    document.getElementById("femaleLegend").textContent =
        formatAngka(total.female);

    document.getElementById("compositionYear").textContent =
        tahunAktif;
}


/* -----------------------------------------------------
   4. GRAFIK PERKEMBANGAN PENDUDUK
----------------------------------------------------- */

function gambarGrafik() {
    const canvas = document.getElementById("populationChart");

    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();

    if (!rect.width) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext("2d");

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const width = rect.width;
    const height = rect.height;

    const values = TAHUN.map(year =>
        totalPenduduk(year).total
    );

    const minimum = Math.min(...values) - 150;
    const maximum = Math.max(...values) + 150;

    const padding = {
        left: 48,
        right: 15,
        top: 20,
        bottom: 35
    };

    const plotWidth =
        width - padding.left - padding.right;

    const plotHeight =
        height - padding.top - padding.bottom;

    const x = index =>
        padding.left +
        index * plotWidth / (values.length - 1);

    const y = value =>
        padding.top +
        (maximum - value) /
        (maximum - minimum) *
        plotHeight;

    ctx.clearRect(0, 0, width, height);

    ctx.font = "10px DM Sans";
    ctx.textBaseline = "middle";

    // Garis bantu
    for (let i = 0; i < 4; i++) {
        const lineY =
            padding.top + i * plotHeight / 3;

        ctx.strokeStyle = "#e7ece7";
        ctx.beginPath();
        ctx.moveTo(padding.left, lineY);
        ctx.lineTo(width - padding.right, lineY);
        ctx.stroke();

        const value =
            maximum - i * (maximum - minimum) / 3;

        ctx.fillStyle = "#839087";
        ctx.textAlign = "right";

        ctx.fillText(
            (value / 1000).toFixed(1) + "k",
            padding.left - 8,
            lineY
        );
    }

    // Garis grafik
    ctx.beginPath();

    values.forEach((value, index) => {
        if (index === 0) {
            ctx.moveTo(x(index), y(value));
        } else {
            ctx.lineTo(x(index), y(value));
        }
    });

    ctx.strokeStyle = "#397653";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Titik data
    values.forEach((value, index) => {
        ctx.beginPath();

        ctx.arc(
            x(index),
            y(value),
            5,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#397653";
        ctx.fill();

        ctx.fillStyle = "#69786e";
        ctx.textAlign = "center";

        ctx.fillText(
            TAHUN[index],
            x(index),
            height - 15
        );
    });

    const perubahan =
        values[values.length - 1] - values[0];

    document.getElementById("trendSummary").textContent =
        `Perubahan 2022–2026: ${perubahan >= 0 ? "+" : ""}${formatAngka(perubahan)} jiwa.`;
}


/* -----------------------------------------------------
   5. ANALISIS DATA
----------------------------------------------------- */

function perbaruiAnalisis() {
    const awal = totalPenduduk(2022);
    const akhir = totalPenduduk(2026);

    const perubahan = akhir.total - awal.total;

    const perubahanPersen =
        perubahan / awal.total * 100;

    document.getElementById("populationChange").textContent =
        (perubahan >= 0 ? "+" : "") + formatAngka(perubahan);

    document.getElementById("populationChangeText").textContent =
        `Perubahan sebesar ${persen(Math.abs(perubahanPersen))} dari jumlah penduduk tahun 2022.`;

    const rows = dataDesa(tahunAktif).sort(
        (a, b) => b.total - a.total
    );

    const tertinggi = rows[0];
    const terendah = rows[rows.length - 1];

    document.getElementById("highestVillage").textContent =
        tertinggi.name;

    document.getElementById("highestValue").textContent =
        formatAngka(tertinggi.total) + " jiwa";

    document.getElementById("lowestVillage").textContent =
        terendah.name;

    document.getElementById("lowestValue").textContent =
        formatAngka(terendah.total) + " jiwa";

    const total = totalPenduduk(tahunAktif);

    const selisih = Math.abs(
        total.male - total.female
    );

    document.getElementById("genderDifference").textContent =
        formatAngka(selisih);

    document.getElementById("genderDifferenceText").textContent =
        total.male >= total.female
            ? "Penduduk laki-laki lebih banyak."
            : "Penduduk perempuan lebih banyak.";

    document.getElementById("rankingYear").textContent =
        tahunAktif;

    const ranking = document.getElementById("rankingList");

    const limaTeratas = rows.slice(0, 5);

    const nilaiMaksimum = limaTeratas[0].total;

    ranking.innerHTML = limaTeratas.map((row, index) => {
        const lebar = row.total / nilaiMaksimum * 100;

        return `
            <div class="ranking-row">

                <span class="ranking-number">
                    ${String(index + 1).padStart(2, "0")}
                </span>

                <span class="ranking-name">
                    ${row.name}
                </span>

                <div class="ranking-track">
                    <span style="width:${lebar}%"></span>
                </div>

                <span class="ranking-value">
                    ${formatAngka(row.total)}
                </span>

            </div>
        `;
    }).join("");
}


/* -----------------------------------------------------
   6. DIREKTORI DATA DESA
----------------------------------------------------- */

function tampilkanTabelDesa() {
    const keyword = document
        .getElementById("villageSearch")
        .value
        .trim()
        .toLowerCase();

    const rows = dataDesa(tahunAktif).filter(row =>
        row.name.toLowerCase().includes(keyword)
    );

    document.getElementById("villageCount").textContent =
        `${rows.length} desa ditemukan`;

    const tbody = document.getElementById("villageTable");

    tbody.innerHTML = rows.map((row, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${row.name}</td>
            <td>${formatAngka(row.male)}</td>
            <td>${formatAngka(row.female)}</td>
            <td><strong>${formatAngka(row.total)}</strong></td>
            <td>
                <button
                    class="detail-button"
                    data-detail="${row.name}"
                    type="button"
                >
                    Lihat detail
                </button>
            </td>
        </tr>
    `).join("");

    if (rows.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6">
                    Nama desa tidak ditemukan.
                </td>
            </tr>
        `;
    }
}


/* -----------------------------------------------------
   7. DETAIL DESA
----------------------------------------------------- */

function tampilkanDetailDesa(nama) {
    const rows = dataDesa(tahunAktif);

    const desa = rows.find(row =>
        row.name === nama
    );

    if (!desa) return;

    desaAktif = nama;

    const detail = document.getElementById("villageDetail");

    detail.classList.remove("hidden");

    detail.innerHTML = `
        <span class="eyebrow">
            DETAIL DATA DESA
        </span>

        <h3>${desa.name}</h3>

        <p>
            Kecamatan Kanor · Tahun ${tahunAktif}
        </p>

        <div class="detail-grid">

            <div class="detail-item">
                <span>Total penduduk</span>
                <strong>${formatAngka(desa.total)}</strong>
            </div>

            <div class="detail-item">
                <span>Laki-laki</span>
                <strong>${formatAngka(desa.male)}</strong>
            </div>

            <div class="detail-item">
                <span>Perempuan</span>
                <strong>${formatAngka(desa.female)}</strong>
            </div>

        </div>

        <p class="source-note">
            Sumber: data olahan Excel kependudukan Kecamatan Kanor.
        </p>
    `;

    detail.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}


/* -----------------------------------------------------
   8. PETA KECAMATAN KANOR
----------------------------------------------------- */

function inisialisasiPeta() {
    const mapElement = document.getElementById("kanorMap");

    if (!mapElement || !window.L) return;

    const koordinatKanor = [
        -7.116397,
        112.030319
    ];

    const map = L.map("kanorMap").setView(
        koordinatKanor,
        12
    );

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }
    ).addTo(map);

    L.marker(koordinatKanor)
        .addTo(map)
        .bindPopup(`
            <strong>Referensi lokasi Kecamatan Kanor</strong><br>
            -7.116397, 112.030319
        `)
        .openPopup();

    setTimeout(() => map.invalidateSize(), 300);
}


/* -----------------------------------------------------
   9. NAVIGASI MOBILE
----------------------------------------------------- */

function inisialisasiNavigasi() {
    const toggle = document.getElementById("menuToggle");
    const nav = document.getElementById("mainNav");

    toggle.addEventListener("click", () => {
        nav.classList.toggle("open");
    });

    nav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            nav.classList.remove("open");
        });
    });
}


/* -----------------------------------------------------
   10. PEMBARUAN TAHUN
----------------------------------------------------- */

function perbaruiTahun() {
    perbaruiStatistik();
    gambarGrafik();
    perbaruiAnalisis();
    tampilkanTabelDesa();

    const detail = document.getElementById("villageDetail");

    if (desaAktif && !detail.classList.contains("hidden")) {
        tampilkanDetailDesa(desaAktif);
    }
}


/* -----------------------------------------------------
   11. PEMERIKSAAN DATA
----------------------------------------------------- */

function periksaData() {
    TAHUN.forEach(tahun => {
        const rows = dataDesa(tahun);

        if (rows.length !== 25) {
            console.warn(
                `Jumlah desa tahun ${tahun} tidak sama dengan 25.`
            );
        }

        rows.forEach(row => {
            if (row.total !== row.male + row.female) {
                console.warn(
                    `Total tidak sesuai pada ${row.name}, ${tahun}.`
                );
            }
        });

        console.log(
            `Total ${tahun}:`,
            totalPenduduk(tahun)
        );
    });
}


/* -----------------------------------------------------
   12. INISIALISASI WEBSITE
----------------------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {

    const yearSelect = document.getElementById("yearSelect");

    yearSelect.addEventListener("change", event => {
        tahunAktif = Number(event.target.value);
        perbaruiTahun();
    });

    document
        .getElementById("villageSearch")
        .addEventListener("input", tampilkanTabelDesa);

    document
        .getElementById("villageTable")
        .addEventListener("click", event => {

            const button = event.target.closest("[data-detail]");

            if (!button) return;

            tampilkanDetailDesa(
                button.dataset.detail
            );
        });

    inisialisasiNavigasi();
    inisialisasiPeta();

    periksaData();
    perbaruiTahun();

    window.addEventListener("resize", gambarGrafik);
});

/* ==============================
   FUNGSI KEMBALI KE HALAMAN UTAMA
============================== */

const backToHome = document.getElementById("backTohome");

window.addEventListener("scroll", () => {
    if (window.scrollY > 300) {
        backToHome.classList.add("show");
    } else {
        backToHome.classList.remove("show");
    }
});

backToHome.addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

/* =========================================
   TOMBOL KEMBALI KE ATAS
========================================= */

const backToTop = document.getElementById("backToTop");

if (backToTop) {

    backToTop.addEventListener("click", function () {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

}

