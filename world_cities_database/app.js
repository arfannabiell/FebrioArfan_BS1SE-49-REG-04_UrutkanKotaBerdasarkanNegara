const ALGO = {
  selection: { nama: "Selection Sort",    buat: () => new SelectionSort(), warna: "#B4442F" },
  quick:     { nama: "Quick Sort",        buat: () => new QuickSort(),     warna: "#0F4C5C" },
  quick3:    { nama: "Quick Sort 3-Way",  buat: () => new QuickSort3Way(), warna: "#6B8F3A" },
};
const UKURAN_UJI = [100, 200, 400, 600, 800, 1000];
const SKENARIO_UJI = ["best", "average", "worst"];
const ULANGAN = 15;
const BARIS_TAMPIL = 10;

let kota = null;
let hasilUji = [];
const $ = (id) => document.getElementById(id);

function setStatus(id, teks, jenis) {
  const el = $(id);
  el.textContent = teks;
  el.className = "status" + (jenis ? " " + jenis : "");
}

function fmt(angka, desimal) {
  return angka.toLocaleString("id-ID", { minimumFractionDigits: desimal || 0, maximumFractionDigits: desimal || 0 });
}

// Median tanpa Array.sort(): insertion sort kecil untuk 15 angka.
function median(angka) {
  const a = angka.slice();
  for (let i = 1; i < a.length; i++) {
    const x = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }
    a[j + 1] = x;
  }
  const m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

function sudahTerurut(data) {
  for (let i = 1; i < data.length; i++) {
    if (data[i - 1].country > data[i].country) return false;
  }
  return true;
}

function urutkanSekali(strategi, data) {
  const salinan = data.slice();
  const perbandingan = strategi.sort(salinan);
  return { perbandingan, hasil: salinan };
}

// Timer browser kasar
function ukurBatch(strategi, data, k) {
  const salinan = [];
  for (let i = 0; i < k; i++) salinan.push(data.slice());
  const mulai = performance.now();
  for (let i = 0; i < k; i++) strategi.sort(salinan[i]);
  const selesai = performance.now();
  return (selesai - mulai) / k;
}

// Mencari k terkecil
function kalibrasi(strategi, data) {
  let k = 1;
  while (k < 2048 && ukurBatch(strategi, data, k) * k < 10) k *= 2;
  return k;
}

// Median dari beberapa kali ukur
function ukurWaktu(strategi, data, ulangan) {
  const k = kalibrasi(strategi, data);
  const waktu = [];
  for (let i = 0; i < ulangan; i++) waktu.push(ukurBatch(strategi, data, k));
  return median(waktu);
}

// - Muat dataset -
function terapkanDataset(teks, sumber) {
  try {
    kota = muatKota(teks);
    if (kota.length === 0) throw new Error("Tidak ada baris data yang terbaca.");
    setStatus("statusData", fmt(kota.length) + " kota dari " + sumber + " siap dipakai.", "ok");
    $("tombolUrut").disabled = false;
    $("tombolUji").disabled = false;
  } catch (err) {
    kota = null;
    $("tombolUrut").disabled = true;
    $("tombolUji").disabled = true;
    setStatus("statusData", "Gagal memuat dataset. " + err.message, "galat");
  }
}

// Pilih file manual
$("berkas").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  setStatus("statusData", "Membaca " + file.name + "...");
  terapkanDataset(await file.text(), file.name);
});

// Muat otomatis CSV dari folder yang sama
async function muatOtomatis() {
  if (location.protocol !== "http:" && location.protocol !== "https:") return;
  setStatus("statusData", "Memuat worldcities.csv...");
  try {
    const res = await fetch("worldcities.csv");
    if (!res.ok) throw new Error("HTTP " + res.status);
    terapkanDataset(await res.text(), "worldcities.csv");
  } catch (err) {
    setStatus("statusData", "worldcities.csv tidak ditemukan di folder ini. Letakkan file di folder yang sama dengan index.html, atau pilih file secara manual.", "galat");
  }
}
muatOtomatis();

// - Urutkan satu kali -
function isiTabel(idTbody, data) {
  const tb = $(idTbody);
  tb.innerHTML = "";
  for (let i = 0; i < Math.min(BARIS_TAMPIL, data.length); i++) {
    const tr = document.createElement("tr");
    const c1 = document.createElement("td");
    const c2 = document.createElement("td");
    c1.textContent = data[i].city;
    c2.textContent = data[i].country;
    tr.append(c1, c2);
    tb.appendChild(tr);
  }
}

$("tombolUrut").addEventListener("click", () => {
  const n = parseInt($("ukuranN").value, 10);
  if (!Number.isInteger(n) || n < 2 || n > 5000) {
    setStatus("statusUrut", "Isi n dengan bilangan bulat antara 2 dan 5000.", "galat");
    return;
  }
  const kunci = $("algoritma").value;
  const skenario = $("skenario").value;
  const data = buatSkenario(ambilSampel(kota, n), skenario);
  const strategi = ALGO[kunci].buat();
  const r = urutkanSekali(strategi, data);
  const valid = sudahTerurut(r.hasil);

  $("outWaktu").textContent = fmt(ukurWaktu(strategi, data, 5), 4);
  $("outBanding").textContent = fmt(r.perbandingan);
  $("outValid").textContent = valid ? "Terurut" : "Belum terurut";
  $("outValid").parentElement.classList.toggle("bad", !valid);
  $("ringkasan").hidden = false;

  isiTabel("tabelSebelum", data);
  isiTabel("tabelSesudah", r.hasil);
  $("hasilTabel").hidden = false;
  $("catatanTabel").hidden = false;
  $("catatanTabel").textContent = "Menampilkan " + Math.min(BARIS_TAMPIL, n) + " baris pertama dari " + fmt(n) + ". Urutan kota di dalam satu negara bisa berbeda antar algoritma karena kedua algoritma tidak stabil.";
  setStatus("statusUrut", ALGO[kunci].nama + " selesai untuk n = " + fmt(n) + ".", "ok");
});

// - Uji running time -
function jeda() { return new Promise((r) => setTimeout(r, 0)); }

$("tombolUji").addEventListener("click", async () => {
  $("tombolUji").disabled = true;
  $("tombolUrut").disabled = true;
  $("tombolUnduh").disabled = true;
  hasilUji = [];
  const total = UKURAN_UJI.length * SKENARIO_UJI.length * Object.keys(ALGO).length;
  let selesai = 0;

  for (const n of UKURAN_UJI) {
    const sampel = ambilSampel(kota, n);
    for (const skenario of SKENARIO_UJI) {
      const data = buatSkenario(sampel, skenario);
      for (const kunci of Object.keys(ALGO)) {
        const strategi = ALGO[kunci].buat();
        const ms = ukurWaktu(strategi, data, ULANGAN);
        const banding = urutkanSekali(strategi, data).perbandingan;
        hasilUji.push({ algoritma: kunci, skenario, n, ms, perbandingan: banding });
        selesai++;
        setStatus("statusUji", "Menguji... " + selesai + " dari " + total);
        await jeda();
      }
    }
  }

  isiTabelUji();
  isiLegenda();
  gambarSemua();
  $("areaGrafik").hidden = false;
  $("areaTabelUji").hidden = false;
  setStatus("statusUji", "Selesai. " + total + " kombinasi diuji.", "ok");
  $("tombolUji").disabled = false;
  $("tombolUrut").disabled = false;
  $("tombolUnduh").disabled = false;
});

function isiTabelUji() {
  const tb = $("tabelUji");
  tb.innerHTML = "";
  for (const h of hasilUji) {
    const tr = document.createElement("tr");
    const sel = [ALGO[h.algoritma].nama, h.skenario, fmt(h.n), fmt(h.ms, 4), fmt(h.perbandingan)];
    sel.forEach((teks, i) => {
      const td = document.createElement("td");
      td.textContent = teks;
      if (i >= 2) td.className = "num";
      tr.appendChild(td);
    });
    tb.appendChild(tr);
  }
}

$("tombolUnduh").addEventListener("click", () => {
  let csv = "algoritma,skenario,n,waktu_ms,perbandingan\n";
  for (const h of hasilUji) {
    csv += ALGO[h.algoritma].nama + "," + h.skenario + "," + h.n + "," + h.ms.toFixed(4) + "," + h.perbandingan + "\n";
  }
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "hasil_uji.csv";
  a.click();
  URL.revokeObjectURL(url);
});

// - Grafik (digambar sendiri dengan canvas, tanpa library) -
function angkaBulat(v) {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const m = v / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}

function gambarGrafik(canvas, judul, series, yMax) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const c = canvas.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);

  const kiri = 52, kanan = 14, atas = 34, bawah = 42;
  const pw = w - kiri - kanan, ph = h - atas - bawah;
  const xMin = UKURAN_UJI[0], xMax = UKURAN_UJI[UKURAN_UJI.length - 1];
  const px = (x) => kiri + ((x - xMin) / (xMax - xMin)) * pw;
  const py = (y) => atas + ph - (y / yMax) * ph;

  c.font = "12px system-ui, sans-serif";
  c.fillStyle = "#16262B";
  c.textAlign = "left";
  c.font = "600 14px system-ui, sans-serif";
  c.fillText(judul, kiri, 20);
  c.font = "12px system-ui, sans-serif";

  c.strokeStyle = "#E3E9EB";
  c.fillStyle = "#5B6B70";
  c.lineWidth = 1;
  c.textAlign = "right";
  const langkah = yMax / 5;
  const desimal = langkah >= 1 ? 0 : langkah >= 0.1 ? 1 : 2;
  for (let i = 0; i <= 5; i++) {
    const y = langkah * i;
    c.beginPath(); c.moveTo(kiri, py(y)); c.lineTo(kiri + pw, py(y)); c.stroke();
    c.fillText(y.toFixed(desimal), kiri - 6, py(y) + 4);
  }
  c.textAlign = "center";
  let labelTerakhir = -100;
  for (const x of UKURAN_UJI) { // lewati label yang terlalu rapat
    if (px(x) - labelTerakhir >= 30) { c.fillText(String(x), px(x), atas + ph + 16); labelTerakhir = px(x); }
  }
  c.fillText("Ukuran data (n)", kiri + pw / 2, atas + ph + 32);
  c.save();
  c.translate(13, atas + ph / 2);
  c.rotate(-Math.PI / 2);
  c.fillText("Waktu (ms)", 0, 0);
  c.restore();

  for (const s of series) {
    c.strokeStyle = s.warna;
    c.fillStyle = s.warna;
    c.lineWidth = 2;
    c.beginPath();
    s.titik.forEach((t, i) => (i ? c.lineTo(px(t.x), py(t.y)) : c.moveTo(px(t.x), py(t.y))));
    c.stroke();
    for (const t of s.titik) { c.beginPath(); c.arc(px(t.x), py(t.y), 3, 0, Math.PI * 2); c.fill(); }
  }
}

function isiLegenda() {
  const el = $("legenda");
  el.innerHTML = "";
  for (const kunci of Object.keys(ALGO)) {
    const span = document.createElement("span");
    const kotak = document.createElement("i");
    kotak.style.background = ALGO[kunci].warna;
    span.append(kotak, ALGO[kunci].nama);
    el.appendChild(span);
  }
}

function gambarSemua() {
  if (hasilUji.length === 0) return;
  let maks = 0;
  for (const h of hasilUji) if (h.ms > maks) maks = h.ms;
  const yMax = angkaBulat(maks * 1.05);
  const peta = { best: "gBest", average: "gAverage", worst: "gWorst" };
  const judul = { best: "Best case", average: "Average case", worst: "Worst case" };
  for (const sk of SKENARIO_UJI) {
    const series = Object.keys(ALGO).map((kunci) => ({
      nama: ALGO[kunci].nama,
      warna: ALGO[kunci].warna,
      titik: hasilUji.filter((h) => h.algoritma === kunci && h.skenario === sk).map((h) => ({ x: h.n, y: h.ms })),
    }));
    gambarGrafik($(peta[sk]), judul[sk], series, yMax);
  }
}

window.addEventListener("resize", gambarSemua);