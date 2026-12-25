function parseCSV(teks) {
  if (teks.charCodeAt(0) === 0xFEFF) teks = teks.slice(1); // buang BOM
  const baris = [];
  let rec = [], sel = "", dalamKutip = false;
  for (let i = 0; i < teks.length; i++) {
    const ch = teks[i];
    if (dalamKutip) {
      if (ch === '"') {
        if (teks[i + 1] === '"') { sel += '"'; i++; }
        else dalamKutip = false;
      } else sel += ch;
    } else if (ch === '"') dalamKutip = true;
    else if (ch === ",") { rec.push(sel); sel = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && teks[i + 1] === "\n") i++;
      rec.push(sel); sel = "";
      baris.push(rec); rec = [];
    } else sel += ch;
  }
  if (sel !== "" || rec.length > 0) { rec.push(sel); baris.push(rec); }
  return baris;
}

// Mengubah teks CSV menjadi array
function muatKota(teks) {
  const baris = parseCSV(teks);
  const header = baris[0].map(h => h.trim());
  const idx = {};
  for (const k of ["city", "country", "lat", "lng"]) {
    idx[k] = header.indexOf(k);
    if (idx[k] === -1) throw new Error('Kolom "' + k + '" tidak ditemukan. Pastikan file ini worldcities.csv.');
  }
  const hasil = [];
  for (let i = 1; i < baris.length; i++) {
    const r = baris[i];
    if (!r[idx.country]) continue;
    hasil.push({
      city: r[idx.city],
      country: r[idx.country],
      lat: parseFloat(r[idx.lat]),
      lng: parseFloat(r[idx.lng]),
    });
  }
  return hasil;
}

// Pembangkit acak dengan seed, agar sampel bisa diulang persis
function buatRng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Sampling tanpa pengembalian
function ambilSampel(kota, n, seed = 42) {
  const rng = buatRng(seed);
  const hasil = [];
  if (n <= kota.length) {
    const salinan = kota.slice();
    for (let i = 0; i < n; i++) { // Fisher-Yates parsial
      const j = i + Math.floor(rng() * (salinan.length - i));
      const tmp = salinan[i]; salinan[i] = salinan[j]; salinan[j] = tmp;
      hasil.push(salinan[i]);
    }
  } else {
    for (let i = 0; i < n; i++) hasil.push(kota[Math.floor(rng() * kota.length)]);
  }
  return hasil;
}

// Menyusun data agar pivot terakhir selalu jatuh di tengah
function susunBest(urut) {
  if (urut.length <= 1) return urut.slice();
  const tengah = Math.floor(urut.length / 2);
  let m = -1;
  for (let i = 0; i < urut.length; i++) {
    const akhirKelompok = i === urut.length - 1 || urut[i].country !== urut[i + 1].country;
    if (akhirKelompok && (m === -1 || Math.abs(i - tengah) < Math.abs(m - tengah))) m = i;
  }
  const kiri = susunBest(urut.slice(0, m));
  let kanan = susunBest(urut.slice(m + 1));
  if (kanan.length > 0) {
    kanan = [kanan[kanan.length - 1]].concat(kanan.slice(0, kanan.length - 1));
  }
  return kiri.concat(kanan, [urut[m]]);
}

function buatSkenario(sampel, skenario) {
  if (skenario === "average") return sampel.slice();
  const urut = sampel.slice();
  new QuickSort3Way().sort(urut);
  if (skenario === "worst") return urut;
  if (skenario === "best") return susunBest(urut);
  throw new Error("skenario harus best, average, atau worst");
}