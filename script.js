/* =========================================================
   KANORA DIGITAL — INTERAKSI WEBSITE
   Data kependudukan terintegrasi di bagian akhir file ini
   Batas desa: data/batas-desa-kanor.geojson (GeoJSON EPSG:4326)
   ========================================================= */

const TAHUN = [2022, 2023, 2024, 2025, 2026];
let tahunDipilih = 2026;
let desaDipilih = null;
let batasDesa = null;
let scene3D = null;
let autoRotate = true;
let dragState = null;

const $ = id => document.getElementById(id);
const angka = value => new Intl.NumberFormat('id-ID').format(value || 0);
const dataTahun = year => DATA_KEPENDUDUKAN[String(year)] || [];
const dataDesa = (name, year = tahunDipilih) =>
    dataTahun(year).find(row => row.name.toLocaleLowerCase('id') === name.toLocaleLowerCase('id'));
const totalTahun = year => dataTahun(year).reduce((sum, row) => ({
    male: sum.male + row.male,
    female: sum.female + row.female,
    total: sum.total + row.total
}), { male: 0, female: 0, total: 0 });
const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

function toast(message) {
    const node = $('toast');
    if (!node) return;
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => node.classList.remove('show'), 3200);
}

/* ---------------------------
   DASBOR DAN GRAFIK
---------------------------- */
function perbaruiDasbor(year) {
    tahunDipilih = Number(year);
    const total = totalTahun(tahunDipilih);
    const malePct = total.total ? total.male / total.total * 100 : 0;
    const femalePct = total.total ? total.female / total.total * 100 : 0;

    $('activeYearStamp').textContent = tahunDipilih;
    $('totalValue').textContent = angka(total.total);
    $('totalYear').textContent = `Jumlah pada ${tahunDipilih}`;
    $('maleValue').textContent = angka(total.male);
    $('femaleValue').textContent = angka(total.female);
    $('maleShare').textContent = `${malePct.toFixed(1).replace('.', ',')}% dari total`;
    $('femaleShare').textContent = `${femalePct.toFixed(1).replace('.', ',')}% dari total`;
    $('maleShareBar').style.width = `${malePct}%`;
    $('femaleShareBar').style.width = `${femalePct}%`;
    $('compositionYear').textContent = tahunDipilih;
    $('donutTotal').textContent = angka(total.total);
    $('legendMale').textContent = angka(total.male);
    $('legendFemale').textContent = angka(total.female);
    $('genderDonut').style.background = `conic-gradient(var(--blue) 0 ${malePct}%, var(--rose) ${malePct}% 100%)`;

    document.querySelectorAll('[data-year]').forEach(button => {
        button.classList.toggle('selected', Number(button.dataset.year) === tahunDipilih);
    });
    $('directoryYear').value = String(tahunDipilih);
    gambarGrafik();
    tampilkanDaftarDesa();
    tampilkanWawasan();
    if (desaDipilih) tampilkanDetailDesa(desaDipilih);
}

function gambarGrafik() {
    const canvas = $('populationChart');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = rect.width * dpr;
    canvas.height = Math.max(180, rect.height || 230) * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = rect.width, h = canvas.height / dpr;
    const values = TAHUN.map(y => totalTahun(y).total);
    const min = Math.min(...values) - 120, max = Math.max(...values) + 120;
    const pad = { left: 42, right: 16, top: 18, bottom: 34 };
    const x = i => pad.left + i * (w - pad.left - pad.right) / (values.length - 1);
    const y = v => pad.top + (max - v) / (max - min) * (h - pad.top - pad.bottom);
    ctx.clearRect(0, 0, w, h);
    ctx.font = '10px DM Mono, monospace';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 4; i++) {
        const gy = pad.top + i * (h - pad.top - pad.bottom) / 3;
        ctx.strokeStyle = 'rgba(220,235,218,.10)';
        ctx.beginPath(); ctx.moveTo(pad.left, gy); ctx.lineTo(w - pad.right, gy); ctx.stroke();
        ctx.fillStyle = '#809080'; ctx.textAlign = 'right';
        ctx.fillText(`${((max - i * (max - min) / 3) / 1000).toFixed(1)}k`, pad.left - 8, gy);
    }
    const fill = ctx.createLinearGradient(0, pad.top, 0, h - pad.bottom);
    fill.addColorStop(0, 'rgba(166,196,155,.24)'); fill.addColorStop(1, 'rgba(166,196,155,0)');
    ctx.beginPath(); values.forEach((v, i) => i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v)));
    ctx.lineTo(x(values.length - 1), h - pad.bottom); ctx.lineTo(x(0), h - pad.bottom); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    ctx.beginPath(); values.forEach((v, i) => i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v)));
    ctx.strokeStyle = '#a6c49b'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();
    values.forEach((v, i) => {
        ctx.beginPath(); ctx.arc(x(i), y(v), TAHUN[i] === tahunDipilih ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#d4e5c8'; ctx.fill();
        ctx.fillStyle = '#9eaa9c'; ctx.textAlign = 'center'; ctx.fillText(TAHUN[i], x(i), h - 13);
    });
    const growth = values[4] - values[0];
    $('trendSummary').textContent = `2022—2026 · ${growth >= 0 ? '+' : ''}${angka(growth)} jiwa`;
}

/* ---------------------------
   DIREKTORI DAN DETAIL DESA
---------------------------- */
function tampilkanDaftarDesa() {
    const list = $('villageList');
    if (!list) return;
    const query = $('villageSearch').value.trim().toLocaleLowerCase('id');
    const rows = dataTahun(tahunDipilih).filter(row => row.name.toLocaleLowerCase('id').includes(query));
    $('villageCount').textContent = rows.length;
    $('directoryHint').textContent = `Menampilkan ${rows.length} dari 25 desa`;
    list.innerHTML = rows.map((row, index) => `
        <button class="village-row ${desaDipilih === row.name ? 'is-active' : ''}" type="button" data-village="${safe(row.name)}">
            <span class="village-number">${String(index + 1).padStart(2, '0')}</span>
            <span class="village-row-name">${safe(row.name)}</span>
            <span class="village-row-total">${angka(row.total)} <small>JIWA</small></span>
            <span class="village-row-arrow">↗</span>
        </button>`).join('') || '<p class="directory-empty">Nama desa tidak ditemukan.</p>';
}

function tampilkanDetailDesa(name) {
    desaDipilih = name;
    const current = dataDesa(name, tahunDipilih);
    if (!current) return;
    const history = TAHUN.map(year => ({ year, ...dataDesa(name, year) }));
    const delta = history[4].total - history[0].total;
    $('villageDetail').innerHTML = `
        <div class="village-detail-head">
            <div><span class="card-kicker">RINCIAN DESA / KECAMATAN KANOR</span><h3>${safe(name)}</h3><p>Ringkasan kependudukan dan visualisasi wilayah terpilih.</p></div>
            <span class="detail-period">TAHUN ${tahunDipilih}</span>
        </div>
        <div class="detail-metrics">
            <div><span>TOTAL PENDUDUK</span><strong>${angka(current.total)}</strong><small>jiwa</small></div>
            <div><span>LAKI-LAKI</span><strong>${angka(current.male)}</strong><small>jiwa</small></div>
            <div><span>PEREMPUAN</span><strong>${angka(current.female)}</strong><small>jiwa</small></div>
            <div><span>PERUBAHAN 2022–2026</span><strong>${delta >= 0 ? '+' : ''}${angka(delta)}</strong><small>jiwa</small></div>
        </div>
        <div class="detail-history"><div class="detail-subhead"><div><span class="card-kicker">PERBANDINGAN TAHUNAN</span><h4>Jumlah penduduk ${safe(name)}</h4></div><span class="unit-chip">JIWA</span></div>
            <div class="history-bars">${history.map(item => `<div class="history-bar-item"><span>${item.year}</span><div><i style="width:${item.total / Math.max(...history.map(h => h.total)) * 100}%"></i></div><b>${angka(item.total)}</b></div>`).join('')}</div>
        </div>
        <div class="village-3d-section">
            <div class="village-3d-heading"><div><span class="card-kicker">MODEL 3D ILUSTRATIF INTERAKTIF</span><h4>Visualisasi 3D wilayah ${safe(name)}</h4><p>Lanskap 3D ilustratif yang dibuat khusus untuk desa terpilih.</p></div><div class="model-status" id="modelStatus">MENYIAPKAN LANSKAP</div></div>
            <div class="village-3d-stage" id="village3DStage"><canvas id="village3DCanvas" aria-label="Model 3D ilustratif lanskap desa"></canvas><div class="model-loading" id="modelLoading"><span class="model-loading-mark">⌂</span><b>Membangun lanskap desa</b><p>Menyiapkan sawah, jalan, sungai, pepohonan, dan permukiman ilustratif.</p></div><div class="model-controls"><button type="button" id="modelRotate" aria-label="Jeda atau lanjutkan rotasi">Ⅱ</button><button type="button" id="modelReset" aria-label="Atur ulang model">↺</button></div><div class="model-hint">GESER UNTUK MEMUTAR · SCROLL UNTUK MEMPERBESAR</div></div>
            <div class="model-source-note" id="modelSourceNote">Sumber batas: belum dimuat.</div>
        </div>`;
    tampilkanDaftarDesa();
    inisialisasiModelDesa(name);
}

/* ---------------------------
   WAWASAN DATA
---------------------------- */
function tampilkanWawasan() {
    const rows = dataTahun(tahunDipilih);
    const sorted = [...rows].sort((a, b) => b.total - a.total);
    const totalFirst = totalTahun(2022).total;
    const totalLast = totalTahun(2026).total;
    const growth = totalLast - totalFirst;
    const currentTotal = totalTahun(tahunDipilih);
    const gap = Math.abs(currentTotal.male - currentTotal.female);
    $('fiveYearChange').textContent = `${growth >= 0 ? '+' : ''}${angka(growth)}`;
    $('fiveYearText').textContent = `Jumlah penduduk dalam dataset ${growth >= 0 ? 'bertambah' : 'berkurang'} ${angka(Math.abs(growth))} jiwa antara 2022 dan 2026.`;
    $('largestVillage').textContent = sorted[0]?.name || '—';
    $('largestValue').textContent = `${angka(sorted[0]?.total)} JIWA · ${tahunDipilih}`;
    $('smallestVillage').textContent = sorted[sorted.length - 1]?.name || '—';
    $('smallestValue').textContent = `${angka(sorted[sorted.length - 1]?.total)} JIWA · ${tahunDipilih}`;
    $('genderGap').textContent = angka(gap);
    $('genderGapText').textContent = `${currentTotal.male >= currentTotal.female ? 'Laki-laki' : 'Perempuan'} lebih banyak ${angka(gap)} jiwa pada tahun ${tahunDipilih}.`;
    $('rankingYear').textContent = tahunDipilih;
    const top = sorted.slice(0, 5), max = top[0]?.total || 1;
    $('rankingBars').innerHTML = top.map((row, i) => `<div class="ranking-row"><span class="ranking-rank">0${i + 1}</span><b>${safe(row.name)}</b><div class="ranking-track"><i style="width:${row.total / max * 100}%"></i></div><strong>${angka(row.total)}</strong></div>`).join('');
    $('insightSparkline').innerHTML = TAHUN.map(year => `<span title="${year}: ${angka(dataDesa(sorted[0]?.name || '', year)?.total || 0)} jiwa"></span>`).join('');
}

/* ---------------------------
   VISUALISASI 3D DESA ILUSTRATIF
   Bentuk dan tata letak dibuat secara prosedural.
   BUKAN representasi batas administratif atau peta akurat.
---------------------------- */
function seedDesa(name) {
    let seed = 2166136261;
    for (const char of name) {
        seed ^= char.charCodeAt(0);
        seed = Math.imul(seed, 16777619);
    }
    return (seed >>> 0) || 1;
}

function buatModelIlustratifDesa(name, canvas) {
    if (!window.THREE) throw new Error('Pustaka 3D tidak berhasil dimuat.');
    if (scene3D) { scene3D.dispose(); scene3D = null; }

    let seed = seedDesa(name);
    const random = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
    };

    const width = canvas.clientWidth || 640;
    const height = canvas.clientHeight || 420;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x14231b);
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    const root = new THREE.Group();
    scene.add(root);
    // Pencahayaan alami dengan intensitas lebih lembut
scene.add(
    new THREE.HemisphereLight(
        0xe5eadc,
        0x354438,
        1.0
    )
);

const sun = new THREE.DirectionalLight(
    0xffe8c9,
    1.2
);
    sun.position.set(-8, 13, 7);
    sun.castShadow = true;
    root.add(sun);

    const groundMat = new THREE.MeshStandardMaterial({
    color: 0x748365,
    roughness: 1
});

const soilMat = new THREE.MeshStandardMaterial({
    color: 0x515e49,
    roughness: 1
});
    const base = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.2, 0.5, 80), soilMat);
    base.position.y = -0.42;
    base.receiveShadow = true;
    root.add(base);

    // Setiap desa memiliki kontur pulau ilustratif berbeda, bukan batas asli.
    const sides = 9 + Math.floor(random() * 5);
    const points = [];
    for (let i = 0; i < sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        const r = 5.0 + random() * 1.35;
        points.push(new THREE.Vector2(Math.cos(a) * r * (0.9 + random() * 0.18),
                                      Math.sin(a) * r * (0.78 + random() * 0.25)));
    }
    const shape = new THREE.Shape(points);
    const landGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.48, bevelEnabled: true, bevelSegments: 3,
        steps: 1, bevelSize: 0.12, bevelThickness: 0.1
    });
    landGeo.rotateX(-Math.PI / 2);
    landGeo.translate(0, -0.08, 0);
    const land = new THREE.Mesh(landGeo, [
    new THREE.MeshStandardMaterial({
        color: 0x81916b,
        roughness: 0.96
    }),

    new THREE.MeshStandardMaterial({
        color: 0x53634a,
        roughness: 1
    })
]);
    land.castShadow = true;
    land.receiveShadow = true;
    root.add(land);

    // Grid sawah berupa petak-petak kecil dengan variasi warna.
    const fieldColors = [
    0x829568,
    0x71865b,
    0x929b70,
    0x687d55,
    0x9b9970
];
    for (let i = 0; i < 34; i++) {
        const x = (random() - 0.5) * 8.5;
        const z = (random() - 0.5) * 7.2;
        if ((x * x) / 29 + (z * z) / 21 > 0.83) continue;
        const w = 0.42 + random() * 0.8;
        const d = 0.32 + random() * 0.7;
        const field = new THREE.Mesh(
            new THREE.BoxGeometry(w, 0.035, d),
            new THREE.MeshStandardMaterial({ color: fieldColors[Math.floor(random() * fieldColors.length)], roughness: 1 })
        );
        field.position.set(x, 0.22, z);
        field.rotation.y = (random() - 0.5) * 0.4;
        field.receiveShadow = true;
        root.add(field);
    }

    // Sungai berkelok dan jalan utama membelah lanskap.
    const riverPoints = [
        new THREE.Vector3(-6.1, 0.25, -2.7),
        new THREE.Vector3(-3.5, 0.27, -1.9),
        new THREE.Vector3(-1.0, 0.28, -2.4),
        new THREE.Vector3(1.7, 0.28, -1.3),
        new THREE.Vector3(4.0, 0.27, -1.6),
        new THREE.Vector3(6.0, 0.25, -0.5)
    ];
    const riverCurve = new THREE.CatmullRomCurve3(riverPoints);
    const river = new THREE.Mesh(
        new THREE.TubeGeometry(riverCurve, 70, 0.23, 8, false),
        new THREE.MeshStandardMaterial({ color: 0x6da8ad, roughness: 0.28, metalness: 0.12 })
    );
    river.position.y = 0.27;
    root.add(river);

    const roadCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-5.4, 0.31, 3.0),
        new THREE.Vector3(-2.7, 0.32, 2.0),
        new THREE.Vector3(0.0, 0.32, 2.35),
        new THREE.Vector3(2.5, 0.32, 1.4),
        new THREE.Vector3(5.2, 0.31, 2.1)
    ]);
    const road = new THREE.Mesh(
        new THREE.TubeGeometry(roadCurve, 60, 0.16, 7, false),
        new THREE.MeshStandardMaterial({ color: 0xc7b58b, roughness: 1 })
    );
    root.add(road);

    // Permukiman dengan rumah-rumah kecil yang tata letaknya unik per desa.
    const roofColors = [0x8c5c48, 0x9a6b50, 0x6f5144, 0xb07a54];
    const houseMat = new THREE.MeshStandardMaterial({ color: 0xe0d2ad, roughness: 1 });
    for (let i = 0; i < 15; i++) {
        const x = (random() - 0.5) * 7.2;
        const z = (random() - 0.5) * 5.8;
        const house = new THREE.Group();
        const w = 0.28 + random() * 0.18;
        const body = new THREE.Mesh(new THREE.BoxGeometry(w, 0.28, w * 0.85), houseMat);
        body.position.y = 0.43;
        const roof = new THREE.Mesh(
            new THREE.ConeGeometry(w * 0.78, 0.25, 4),
            new THREE.MeshStandardMaterial({ color: roofColors[Math.floor(random() * roofColors.length)], roughness: 1 })
        );
        roof.position.y = 0.68;
        roof.rotation.y = Math.PI / 4;
        house.add(body, roof);
        house.position.set(x, 0, z);
        house.rotation.y = random() * Math.PI;
        house.traverse(o => { if (o.isMesh) o.castShadow = true; });
        root.add(house);
    }

    // Pohon-pohon sebagai elemen lanskap dekoratif.
    const treeGroups = [];
    for (let i = 0; i < 27; i++) {
        const x = (random() - 0.5) * 9.5;
        const z = (random() - 0.5) * 7.5;
        if ((x * x) / 31 + (z * z) / 23 > 0.92) continue;
        const tree = new THREE.Group();
        const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.045, 0.06, 0.35, 6),
            new THREE.MeshStandardMaterial({ color: 0x795b3c, roughness: 1 })
        );
        trunk.position.y = 0.42;
        const crown = new THREE.Mesh(
            new THREE.SphereGeometry(0.22 + random() * 0.12, 8, 7),
            new THREE.MeshStandardMaterial({ color: [0x315b3d, 0x426c42, 0x547847][Math.floor(random() * 3)], roughness: 1 })
        );
        crown.position.y = 0.72;
        tree.add(trunk, crown);
        tree.position.set(x, 0, z);
        root.add(tree);
        treeGroups.push(tree);
    }

    // Garis kontur dan titik penanda memberi kesan maket wilayah.
    const outlinePts = points.map(p => new THREE.Vector3(p.x, 0.27, p.y));
    outlinePts.push(outlinePts[0].clone());
    const outline = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(outlinePts),
        new THREE.LineBasicMaterial({ color: 0xd4e2a6, transparent: true, opacity: 0.75 })
    );
    root.add(outline);

    const grid = new THREE.GridHelper(14, 28, 0x70845e, 0x3b513d);
    grid.position.y = -0.12;
    grid.material.transparent = true;
    grid.material.opacity = 0.16;
    root.add(grid);

    const controls = { targetY: 0, targetX: -0.18, zoom: 15.5 };
    let dragging = false;
    let previous = { x: 0, y: 0 };
    let auto = true;
    canvas.onpointerdown = event => {
        dragging = true;
        previous = { x: event.clientX, y: event.clientY };
        canvas.setPointerCapture(event.pointerId);
    };
    canvas.onpointermove = event => {
        if (!dragging) return;
        controls.targetY += (event.clientX - previous.x) * 0.008;
        controls.targetX = Math.max(-0.75, Math.min(0.45, controls.targetX + (event.clientY - previous.y) * 0.006));
        previous = { x: event.clientX, y: event.clientY };
    };
    canvas.onpointerup = () => dragging = false;
    canvas.onpointercancel = () => dragging = false;
    canvas.onwheel = event => {
        event.preventDefault();
        controls.zoom = Math.max(10, Math.min(23, controls.zoom + event.deltaY * 0.012));
    };
    canvas.style.touchAction = 'none';

    const resize = () => {
        const w = canvas.clientWidth || 640;
        const h = canvas.clientHeight || 420;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    let frame;
    const animate = () => {
        frame = requestAnimationFrame(animate);
        if (auto && !dragging) controls.targetY += 0.002;
        root.rotation.y += (controls.targetY - root.rotation.y) * 0.045;
        root.rotation.x += (controls.targetX - root.rotation.x) * 0.045;
        treeGroups.forEach((tree, i) => {
            tree.rotation.z = Math.sin(performance.now() * 0.0008 + i) * 0.025;
        });
        camera.position.set(0, controls.zoom * 0.62, controls.zoom);
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
    };
    animate();

    const dispose = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        canvas.onpointerdown = canvas.onpointermove = canvas.onpointerup = canvas.onpointercancel = canvas.onwheel = null;
        renderer.dispose();
        scene.traverse(obj => {
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(m => m.dispose());
        });
    };
    return {
        dispose,
        toggleRotate() { auto = !auto; return auto; },
        reset() {
            controls.targetY = 0;
            controls.targetX = -0.18;
            controls.zoom = 15.5;
        }
    };
}

function inisialisasiModelDesa(name) {
    const status = $('modelStatus');
    const loading = $('modelLoading');
    const note = $('modelSourceNote');
    const canvas = $('village3DCanvas');
    if (!status || !loading || !canvas) return;
    if (scene3D) { scene3D.dispose(); scene3D = null; }
    autoRotate = true;
    status.textContent = 'MODEL ILUSTRATIF AKTIF';
    loading.classList.add('is-hidden');
    note.textContent = 'Visualisasi konseptual: bentuk kontur, sawah, sungai, jalan, rumah, dan pepohonan dibuat secara ilustratif. Bukan batas administratif atau peta geografis resmi.';
    try {
        scene3D = buatModelIlustratifDesa(name, canvas);
        $('modelRotate').onclick = () => {
            const running = scene3D ? scene3D.toggleRotate() : false;
            autoRotate = running;
            $('modelRotate').textContent = running ? 'Ⅱ' : '▶';
        };
        $('modelReset').onclick = () => {
            if (scene3D) scene3D.reset();
        };
    } catch (error) {
        status.textContent = 'MODEL TIDAK DAPAT DIMUAT';
        loading.classList.remove('is-hidden');
        loading.innerHTML = `<span class="model-loading-mark">!</span><b>Visualisasi 3D gagal dimuat</b><p>${safe(error.message)}</p>`;
        note.textContent = 'Pastikan koneksi internet tersedia untuk memuat pustaka 3D.';
    }
}


/* ---------------------------
   VISUALISASI 3D LANSKAP UTAMA
---------------------------- */
let terrainScene = null;

function inisialisasiLanskapUtama() {
    const canvas = $('terrainCanvas');
    const frame = $('terrainFrame');
    const fallback = $('terrainFallback');

    if (!canvas || !frame || !window.THREE) {
        console.warn('Lanskap 3D belum dapat diinisialisasi.');
        return;
    }

    if (terrainScene) {
        terrainScene.dispose();
        terrainScene = null;
    }

    try {
        // =========================================
        // PENGATURAN SCENE DAN KAMERA
        // =========================================

        const scene = new THREE.Scene();

        scene.background = new THREE.Color(0x101916);

        const width = frame.clientWidth;
        const height = frame.clientHeight;

        if (!width || !height) return;

        const camera = new THREE.PerspectiveCamera(
            42,
            width / height,
            0.1,
            100
        );

        camera.position.set(10, 11, 15);
        camera.lookAt(0, 0, 0);

        const renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: true
        });

        renderer.setPixelRatio(
            Math.min(window.devicePixelRatio || 1, 2)
        );

        renderer.setSize(width, height, false);
        renderer.outputEncoding = THREE.sRGBEncoding;

        // =========================================
        // PENCAHAYAAN ALAMI
        // =========================================

        scene.add(
            new THREE.HemisphereLight(
                0xF0F0E6,
                0x626F58,
                0.8
            )
        );

        const sunlight = new THREE.DirectionalLight(
            0xFFF0D8,
            0.85
        );

        sunlight.position.set(-6, 12, 8);
        scene.add(sunlight);

        // =========================================
        // KELOMPOK UTAMA LANSKAP
        // =========================================

        const landscape = new THREE.Group();
        scene.add(landscape);

        // =========================================
        // PERMUKAAN TANAH
        // =========================================

        const ground = new THREE.Mesh(
            new THREE.BoxGeometry(13, 0.5, 10),
            new THREE.MeshStandardMaterial({
                color: 0x84966F,
                roughness: 1
            })
        );

        ground.position.y = -0.3;
        landscape.add(ground);

        // =========================================
        // PETAK-PETAK PERSAWAHAN
        // =========================================

        const fieldColors = [
            0x78945F,
            0x91A76E,
            0x6F8959,
            0xA1A875,
            0x849B67
        ];

        for (let i = 0; i < 48; i++) {
            const x = (Math.random() - 0.5) * 11;
            const z = (Math.random() - 0.5) * 8;

            const field = new THREE.Mesh(
                new THREE.BoxGeometry(
                    0.8 + Math.random() * 0.8,
                    0.05,
                    0.5 + Math.random() * 0.7
                ),
                new THREE.MeshStandardMaterial({
                    color: fieldColors[i % fieldColors.length],
                    roughness: 1
                })
            );

            field.position.set(x, 0.02, z);
            field.receiveShadow = true;

            landscape.add(field);
        }

        // =========================================
        // SUNGAI PEDESAAN
        // =========================================

        const riverPoints = [
            new THREE.Vector3(-7, 0.12, -2),
            new THREE.Vector3(-4, 0.14, -1),
            new THREE.Vector3(-1, 0.14, -2),
            new THREE.Vector3(2, 0.14, -1),
            new THREE.Vector3(5, 0.14, 0),
            new THREE.Vector3(7, 0.12, 1)
        ];

        const riverCurve = new THREE.CatmullRomCurve3(
            riverPoints
        );

        const river = new THREE.Mesh(
            new THREE.TubeGeometry(
                riverCurve,
                60,
                0.22,
                8,
                false
            ),
            new THREE.MeshStandardMaterial({
                color: 0x528F9C,
                roughness: 0.35,
                metalness: 0.05
            })
        );

        landscape.add(river);

        // =========================================
        // JALAN PEDESAAN
        // =========================================

        const roadPoints = [
            new THREE.Vector3(-5, 0.12, 3),
            new THREE.Vector3(-2, 0.13, 2),
            new THREE.Vector3(1, 0.13, 3),
            new THREE.Vector3(4, 0.13, 2),
            new THREE.Vector3(6, 0.12, 3)
        ];

        const roadCurve = new THREE.CatmullRomCurve3(
            roadPoints
        );

        const road = new THREE.Mesh(
            new THREE.TubeGeometry(
                roadCurve,
                50,
                0.14,
                7,
                false
            ),
            new THREE.MeshStandardMaterial({
                color: 0xB69B76,
                roughness: 1
            })
        );

        landscape.add(road);

        // =========================================
        // RUMAH-RUMAH PEDESAAN
        // =========================================

        const houseColors = [
            0xD8C6A4,
            0xCDBB9B,
            0xE0CFB2
        ];

        const roofColors = [
            0xA56E50,
            0x925D46,
            0xB47B59
        ];

        for (let i = 0; i < 18; i++) {
            const house = new THREE.Group();

            const body = new THREE.Mesh(
                new THREE.BoxGeometry(
                    0.55,
                    0.45,
                    0.5
                ),
                new THREE.MeshStandardMaterial({
                    color: houseColors[
                        i % houseColors.length
                    ],
                    roughness: 1
                })
            );

            body.position.y = 0.35;

            const roof = new THREE.Mesh(
                new THREE.ConeGeometry(
                    0.48,
                    0.35,
                    4
                ),
                new THREE.MeshStandardMaterial({
                    color: roofColors[
                        i % roofColors.length
                    ],
                    roughness: 1
                })
            );

            roof.position.y = 0.75;
            roof.rotation.y = Math.PI / 4;

            house.add(body, roof);

            house.position.set(
                (Math.random() - 0.5) * 9,
                0,
                (Math.random() - 0.5) * 6
            );

            house.rotation.y = Math.random() * Math.PI;

            landscape.add(house);
        }

        // =========================================
        // PEPOHONAN
        // =========================================

        const treeColors = [
            0x4F784A,
            0x5B824F,
            0x426B42
        ];

        const trees = [];

        for (let i = 0; i < 30; i++) {
            const tree = new THREE.Group();

            const trunk = new THREE.Mesh(
                new THREE.CylinderGeometry(
                    0.06,
                    0.08,
                    0.4,
                    7
                ),
                new THREE.MeshStandardMaterial({
                    color: 0x795B3C,
                    roughness: 1
                })
            );

            trunk.position.y = 0.2;

            const leaves = new THREE.Mesh(
                new THREE.SphereGeometry(
                    0.3,
                    9,
                    8
                ),
                new THREE.MeshStandardMaterial({
                    color: treeColors[
                        i % treeColors.length
                    ],
                    roughness: 1
                })
            );

            leaves.position.y = 0.55;

            tree.add(trunk, leaves);

            tree.position.set(
                (Math.random() - 0.5) * 12,
                0,
                (Math.random() - 0.5) * 9
            );

            landscape.add(tree);
            trees.push(tree);
        }

        // =========================================
        // PENGATURAN INTERAKSI MODEL 3D
        // =========================================

        let rotating = true;
        let dragging = false;

        let previousX = 0;
        let previousY = 0;

        let rotationX = -0.35;
        let rotationY = 0;

        let zoom = 17;
        let frameID;

        landscape.rotation.x = rotationX;

        // Memutar model menggunakan mouse
        canvas.onpointerdown = event => {
            dragging = true;

            previousX = event.clientX;
            previousY = event.clientY;

            canvas.setPointerCapture(event.pointerId);
        };

        canvas.onpointermove = event => {
            if (!dragging) return;

            rotationY +=
                (event.clientX - previousX) * 0.008;

            rotationX +=
                (event.clientY - previousY) * 0.005;

            rotationX = Math.max(
                -0.75,
                Math.min(0.45, rotationX)
            );

            previousX = event.clientX;
            previousY = event.clientY;
        };

        canvas.onpointerup = () => {
            dragging = false;
        };

        canvas.onpointercancel = () => {
            dragging = false;
        };

        // Memperbesar dan memperkecil model
        canvas.onwheel = event => {
            event.preventDefault();

            zoom = Math.max(
                12,
                Math.min(24, zoom + event.deltaY * 0.015)
            );
        };

        canvas.style.touchAction = 'none';

        // =========================================
        // RESPONSIVE UKURAN CANVAS
        // =========================================

        const resize = () => {
            const w = frame.clientWidth;
            const h = frame.clientHeight;

            if (!w || !h) return;

            renderer.setSize(w, h, false);

            camera.aspect = w / h;
            camera.updateProjectionMatrix();
        };

        const observer = new ResizeObserver(resize);
        observer.observe(frame);

        // =========================================
        // ANIMASI 3D
        // =========================================

        function animate() {
            frameID = requestAnimationFrame(animate);

            if (rotating && !dragging) {
                rotationY += 0.002;
            }

            landscape.rotation.y +=
                (rotationY - landscape.rotation.y) * 0.05;

            landscape.rotation.x +=
                (rotationX - landscape.rotation.x) * 0.05;

            // Gerakan alami pepohonan
            const time = performance.now() * 0.0008;

            trees.forEach((tree, index) => {
                tree.rotation.z =
                    Math.sin(time + index) * 0.018;
            });

            camera.position.set(
                0,
                zoom * 0.65,
                zoom
            );

            camera.lookAt(0, 0, 0);

            renderer.render(scene, camera);
        }

        animate();

        // =========================================
        // RESET DAN PEMBERSIHAN MODEL
        // =========================================

        terrainScene = {
            toggle() {
                rotating = !rotating;
                return rotating;
            },

            reset() {
                rotationX = -0.35;
                rotationY = 0;
                zoom = 17;
            },

            dispose() {
                cancelAnimationFrame(frameID);

                observer.disconnect();

                canvas.onpointerdown = null;
                canvas.onpointermove = null;
                canvas.onpointerup = null;
                canvas.onpointercancel = null;
                canvas.onwheel = null;

                scene.traverse(object => {
                    if (object.geometry) {
                        object.geometry.dispose();
                    }

                    if (object.material) {
                        const materials = Array.isArray(
                            object.material
                        )
                            ? object.material
                            : [object.material];

                        materials.forEach(material => {
                            material.dispose();
                        });
                    }
                });

                renderer.dispose();
            }
        };

        // =========================================
        // TOMBOL KONTROL
        // =========================================

        if (fallback) {
            fallback.style.display = 'none';
        }

        const rotateButton = $('rotateScene');
        const resetButton = $('resetScene');

        if (rotateButton) {
            rotateButton.textContent = 'Ⅱ';

            rotateButton.onclick = () => {
                const active = terrainScene.toggle();

                rotateButton.textContent =
                    active ? 'Ⅱ' : '▶';
            };
        }

        if (resetButton) {
            resetButton.onclick = () => {
                terrainScene.reset();

                if (rotateButton) {
                    rotateButton.textContent = 'Ⅱ';
                }
            };
        }

    } catch (error) {
        console.error(
            'Gagal membuat lanskap 3D:',
            error
        );

        if (fallback) {
            fallback.style.display = 'flex';
        }
    }
}

/* ---------------------------
   NAVIGASI DAN INISIALISASI
---------------------------- */
function initNavigation() {
    const toggle = $('menuToggle'), nav = $('mainNav');
    toggle?.addEventListener('click', () => {
        const open = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(open));
    });
    nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
        nav.classList.remove('is-open'); toggle?.setAttribute('aria-expanded', 'false');
    }));
}

function initReveal() {
    const nodes = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { nodes.forEach(node => node.classList.add('visible')); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), { threshold: 0.08 });
    nodes.forEach(node => observer.observe(node));
}

function init() {
    initNavigation();
    initReveal();

    // Menampilkan lanskap 3D utama
    inisialisasiLanskapUtama();

    $('yearTabs')?.addEventListener('click', event => {
        const button = event.target.closest('[data-year]');
        if (button) perbaruiDasbor(button.dataset.year);
    });

    $('directoryYear')?.addEventListener('change', event => {
        perbaruiDasbor(event.target.value);
    });

    $('villageSearch')?.addEventListener('input', tampilkanDaftarDesa);

    $('villageList')?.addEventListener('click', event => {
        const button = event.target.closest('[data-village]');
        if (button) tampilkanDetailDesa(button.dataset.village);
    });

    window.addEventListener('resize', () => {
        gambarGrafik();
    });

    perbaruiDasbor(2026);
}

document.addEventListener('DOMContentLoaded', init);

/* ---------------------------
   DATA KEPENDUDUKAN TERPADU
   Data disatukan di file ini agar proyek cukup memakai HTML, CSS, dan JS.
---------------------------- */
const RAW_DATA = {
    "2026": [
        { no: 1, desa: "Semambung", laki: 1088, perempuan: 1137, total: 2225 },
        { no: 2, desa: "Kanor", laki: 1729, perempuan: 1698, total: 3427 },
        { no: 3, desa: "Tambahrejo", laki: 1522, perempuan: 1544, total: 3066 },
        { no: 4, desa: "Piyak", laki: 555, perempuan: 570, total: 1125 },
        { no: 5, desa: "Kabalan", laki: 1176, perempuan: 1129, total: 2305 },
        { no: 6, desa: "Cangaan", laki: 1231, perempuan: 1188, total: 2419 },
        { no: 7, desa: "Sarangan", laki: 597, perempuan: 614, total: 1211 },
        { no: 8, desa: "Tejo", laki: 1138, perempuan: 1079, total: 2217 },
        { no: 9, desa: "Simbatan", laki: 1060, perempuan: 1100, total: 2160 },
        { no: 10, desa: "Pesen", laki: 583, perempuan: 607, total: 1190 },
        { no: 11, desa: "Samberan", laki: 1123, perempuan: 1092, total: 2215 },
        { no: 12, desa: "Palembon", laki: 1262, perempuan: 1246, total: 2508 },
        { no: 13, desa: "Sedeng", laki: 1370, perempuan: 1313, total: 2683 },
        { no: 14, desa: "Caruban", laki: 777, perempuan: 792, total: 1569 },
        { no: 15, desa: "Sumberwangi", laki: 1150, perempuan: 1162, total: 2312 },
        { no: 16, desa: "Prigi", laki: 1478, perempuan: 1505, total: 2983 },
        { no: 17, desa: "Pilang", laki: 1000, perempuan: 1009, total: 2009 },
        { no: 18, desa: "Gedongarum", laki: 1394, perempuan: 1347, total: 2741 },
        { no: 19, desa: "Kedungprimpen", laki: 1474, perempuan: 1458, total: 2932 },
        { no: 20, desa: "Temu", laki: 1975, perempuan: 1899, total: 3874 },
        { no: 21, desa: "Simorejo", laki: 1874, perempuan: 1842, total: 3716 },
        { no: 22, desa: "Bungur", laki: 1453, perempuan: 1447, total: 2900 },
        { no: 23, desa: "Bakung", laki: 2176, perempuan: 2125, total: 4301 },
        { no: 24, desa: "Nglarangan", laki: 1734, perempuan: 1649, total: 3383 },
        { no: 25, desa: "Sroyo", laki: 741, perempuan: 712, total: 1453 }
    ],

    "2025": [
        { no: 1, desa: "Semambung", laki: 1084, perempuan: 1122, total: 2206 },
        { no: 2, desa: "Kanor", laki: 1733, perempuan: 1691, total: 3424 },
        { no: 3, desa: "Tambahrejo", laki: 1525, perempuan: 1553, total: 3078 },
        { no: 4, desa: "Piyak", laki: 557, perempuan: 575, total: 1132 },
        { no: 5, desa: "Kabalan", laki: 1179, perempuan: 1126, total: 2305 },
        { no: 6, desa: "Cangaan", laki: 1224, perempuan: 1184, total: 2408 },
        { no: 7, desa: "Sarangan", laki: 602, perempuan: 615, total: 1217 },
        { no: 8, desa: "Tejo", laki: 1136, perempuan: 1073, total: 2209 },
        { no: 9, desa: "Simbatan", laki: 1059, perempuan: 1102, total: 2161 },
        { no: 10, desa: "Pesen", laki: 574, perempuan: 602, total: 1176 },
        { no: 11, desa: "Samberan", laki: 1126, perempuan: 1094, total: 2220 },
        { no: 12, desa: "Palembon", laki: 1260, perempuan: 1238, total: 2498 },
        { no: 13, desa: "Sedeng", laki: 1375, perempuan: 1316, total: 2691 },
        { no: 14, desa: "Caruban", laki: 784, perempuan: 789, total: 1573 },
        { no: 15, desa: "Sumberwangi", laki: 1147, perempuan: 1156, total: 2303 },
        { no: 16, desa: "Prigi", laki: 1474, perempuan: 1500, total: 2974 },
        { no: 17, desa: "Pilang", laki: 993, perempuan: 1007, total: 2000 },
        { no: 18, desa: "Gedongarum", laki: 1392, perempuan: 1350, total: 2742 },
        { no: 19, desa: "Kedungprimpen", laki: 1473, perempuan: 1459, total: 2932 },
        { no: 20, desa: "Temu", laki: 1969, perempuan: 1905, total: 3874 },
        { no: 21, desa: "Simorejo", laki: 1873, perempuan: 1837, total: 3710 },
        { no: 22, desa: "Bungur", laki: 1465, perempuan: 1451, total: 2916 },
        { no: 23, desa: "Bakung", laki: 2150, perempuan: 2130, total: 4280 },
        { no: 24, desa: "Nglarangan", laki: 1727, perempuan: 1651, total: 3378 },
        { no: 25, desa: "Sroyo", laki: 738, perempuan: 713, total: 1451 }
    ],

    "2024": [
        { no: 1, desa: "Semambung", laki: 1095, perempuan: 1112, total: 2207 },
        { no: 2, desa: "Kanor", laki: 1734, perempuan: 1669, total: 3403 },
        { no: 3, desa: "Tambahrejo", laki: 1516, perempuan: 1553, total: 3069 },
        { no: 4, desa: "Piyak", laki: 566, perempuan: 574, total: 1140 },
        { no: 5, desa: "Kabalan", laki: 1173, perempuan: 1116, total: 2289 },
        { no: 6, desa: "Cangaan", laki: 1218, perempuan: 1191, total: 2409 },
        { no: 7, desa: "Sarangan", laki: 612, perempuan: 607, total: 1219 },
        { no: 8, desa: "Tejo", laki: 1133, perempuan: 1087, total: 2220 },
        { no: 9, desa: "Simbatan", laki: 1049, perempuan: 1099, total: 2148 },
        { no: 10, desa: "Pesen", laki: 577, perempuan: 600, total: 1177 },
        { no: 11, desa: "Samberan", laki: 1134, perempuan: 1097, total: 2231 },
        { no: 12, desa: "Palembon", laki: 1263, perempuan: 1234, total: 2497 },
        { no: 13, desa: "Sedeng", laki: 1363, perempuan: 1329, total: 2692 },
        { no: 14, desa: "Caruban", laki: 778, perempuan: 789, total: 1567 },
        { no: 15, desa: "Sumberwangi", laki: 1152, perempuan: 1162, total: 2314 },
        { no: 16, desa: "Prigi", laki: 1470, perempuan: 1494, total: 2964 },
        { no: 17, desa: "Pilang", laki: 985, perempuan: 992, total: 1977 },
        { no: 18, desa: "Gedongarum", laki: 1388, perempuan: 1338, total: 2726 },
        { no: 19, desa: "Kedungprimpen", laki: 1461, perempuan: 1441, total: 2902 },
        { no: 20, desa: "Temu", laki: 1953, perempuan: 1896, total: 3849 },
        { no: 21, desa: "Simorejo", laki: 1869, perempuan: 1803, total: 3672 },
        { no: 22, desa: "Bungur", laki: 1463, perempuan: 1445, total: 2908 },
        { no: 23, desa: "Bakung", laki: 2139, perempuan: 2112, total: 4251 },
        { no: 24, desa: "Nglarangan", laki: 1712, perempuan: 1646, total: 3358 },
        { no: 25, desa: "Sroyo", laki: 732, perempuan: 705, total: 1437 }
    ],

    "2023": [
        { no: 1, desa: "Semambung", laki: 1099, perempuan: 1109, total: 2208 },
        { no: 2, desa: "Kanor", laki: 1732, perempuan: 1683, total: 3415 },
        { no: 3, desa: "Tambahrejo", laki: 1528, perempuan: 1548, total: 3076 },
        { no: 4, desa: "Piyak", laki: 553, perempuan: 566, total: 1119 },
        { no: 5, desa: "Kabalan", laki: 1178, perempuan: 1117, total: 2295 },
        { no: 6, desa: "Cangaan", laki: 1226, perempuan: 1198, total: 2424 },
        { no: 7, desa: "Sarangan", laki: 610, perempuan: 603, total: 1213 },
        { no: 8, desa: "Tejo", laki: 1122, perempuan: 1092, total: 2214 },
        { no: 9, desa: "Simbatan", laki: 1044, perempuan: 1094, total: 2138 },
        { no: 10, desa: "Pesen", laki: 576, perempuan: 601, total: 1177 },
        { no: 11, desa: "Samberan", laki: 1124, perempuan: 1100, total: 2224 },
        { no: 12, desa: "Palembon", laki: 1251, perempuan: 1226, total: 2477 },
        { no: 13, desa: "Sedeng", laki: 1362, perempuan: 1320, total: 2682 },
        { no: 14, desa: "Caruban", laki: 779, perempuan: 796, total: 1575 },
        { no: 15, desa: "Sumberwangi", laki: 1156, perempuan: 1161, total: 2317 },
        { no: 16, desa: "Prigi", laki: 1481, perempuan: 1502, total: 2983 },
        { no: 17, desa: "Pilang", laki: 975, perempuan: 974, total: 1949 },
        { no: 18, desa: "Gedongarum", laki: 1366, perempuan: 1327, total: 2693 },
        { no: 19, desa: "Kedungprimpen", laki: 1473, perempuan: 1444, total: 2917 },
        { no: 20, desa: "Temu", laki: 1961, perempuan: 1905, total: 3866 },
        { no: 21, desa: "Simorejo", laki: 1873, perempuan: 1803, total: 3676 },
        { no: 22, desa: "Bungur", laki: 1477, perempuan: 1443, total: 2920 },
        { no: 23, desa: "Bakung", laki: 2125, perempuan: 2102, total: 4227 },
        { no: 24, desa: "Nglarangan", laki: 1714, perempuan: 1630, total: 3344 },
        { no: 25, desa: "Sroyo", laki: 728, perempuan: 726, total: 1454 }
    ],

    "2022": [
        { no: 1, desa: "Semambung", laki: 1092, perempuan: 1118, total: 2210 },
        { no: 2, desa: "Kanor", laki: 1712, perempuan: 1696, total: 3408 },
        { no: 3, desa: "Tambahrejo", laki: 1519, perempuan: 1542, total: 3061 },
        { no: 4, desa: "Piyak", laki: 555, perempuan: 567, total: 1122 },
        { no: 5, desa: "Kabalan", laki: 1157, perempuan: 1104, total: 2261 },
        { no: 6, desa: "Cangaan", laki: 1218, perempuan: 1199, total: 2417 },
        { no: 7, desa: "Sarangan", laki: 605, perempuan: 605, total: 1210 },
        { no: 8, desa: "Tejo", laki: 1113, perempuan: 1068, total: 2181 },
        { no: 9, desa: "Simbatan", laki: 1033, perempuan: 1064, total: 2097 },
        { no: 10, desa: "Pesen", laki: 568, perempuan: 586, total: 1154 },
        { no: 11, desa: "Samberan", laki: 1123, perempuan: 1093, total: 2216 },
        { no: 12, desa: "Palembon", laki: 1239, perempuan: 1213, total: 2452 },
        { no: 13, desa: "Sedeng", laki: 1370, perempuan: 1317, total: 2687 },
        { no: 14, desa: "Caruban", laki: 771, perempuan: 792, total: 1563 },
        { no: 15, desa: "Sumberwangi", laki: 1129, perempuan: 1143, total: 2272 },
        { no: 16, desa: "Prigi", laki: 1447, perempuan: 1483, total: 2930 },
        { no: 17, desa: "Pilang", laki: 977, perempuan: 965, total: 1942 },
        { no: 18, desa: "Gedongarum", laki: 1356, perempuan: 1330, total: 2686 },
        { no: 19, desa: "Kedungprimpen", laki: 1453, perempuan: 1444, total: 2897 },
        { no: 20, desa: "Temu", laki: 1935, perempuan: 1874, total: 3809 },
        { no: 21, desa: "Simorejo", laki: 1850, perempuan: 1789, total: 3639 },
        { no: 22, desa: "Bungur", laki: 1482, perempuan: 1443, total: 2925 },
        { no: 23, desa: "Bakung", laki: 2106, perempuan: 2081, total: 4187 },
        { no: 24, desa: "Nglarangan", laki: 1701, perempuan: 1602, total: 3303 },
        { no: 25, desa: "Sroyo", laki: 731, perempuan: 733, total: 1464 }
    ]
};

const DATA_KEPENDUDUKAN = Object.fromEntries(
    Object.entries(RAW_DATA).map(([year, rows]) => [
        year,
        rows.map(({ desa, laki, perempuan, total }) => ({
            name: desa,
            male: laki,
            female: perempuan,
            total
        }))
    ])
);