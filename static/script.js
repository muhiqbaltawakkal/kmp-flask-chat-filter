// =======================================
// NORMALISASI TEKS
// - lower case
// - ganti semua selain huruf/angka jadi spasi
// - rapikan spasi
// =======================================
function normalizeText(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// =======================================
// ALGORITMA KMP
// =======================================
function computeLPS(pattern) {
  const lps = new Array(pattern.length).fill(0);
  let length = 0;
  let i = 1;

  while (i < pattern.length) {
    if (pattern[i] === pattern[length]) {
      length++;
      lps[i] = length;
      i++;
    } else {
      if (length !== 0) {
        length = lps[length - 1];
      } else {
        lps[i] = 0;
        i++;
      }
    }
  }
  return lps;
}

function kmpSearch(text, pattern) {
  if (!pattern || pattern.length === 0) return false;

  const lps = computeLPS(pattern);
  let i = 0, j = 0;

  while (i < text.length) {
    if (text[i] === pattern[j]) { i++; j++; }

    if (j === pattern.length) return true;
    else if (i < text.length && text[i] !== pattern[j]) {
      if (j !== 0) j = lps[j - 1];
      else i++;
    }
  }
  return false;
}

// =======================================
// DATASET 100 KATA/FRASA TERLARANG
// (hindari slur identitas; fokus kata kasar/toxic umum)
// =======================================
const forbiddenWords = [
  // 1–20
  "bodoh","tolol","goblok","idiot","dungu","bebal","lemot","kampret","bangsat","bajingan",
  "sialan","keparat","laknat","brengsek","kurang ajar","tidak sopan","menjijikkan","menyebalkan","menyakitkan","hina",

  // 21–40
  "menghina","merendahkan","melecehkan","kasar","jahat","kejam","sadis","licik","penipu","curang",
  "culas","egois","sombong","angkuh","arogan","sok pintar","sok jago","toxic","negatif","provokatif",

  // 41–60
  "menyerang","menghujat","menghina orang","memaki","memfitnah","kotor","cabul","mesum","tidak bermoral","tidak etis",
  "memalukan","payah","parah","buruk","jelek","sampah","hinaan","penghinaan","pelecehan","kebencian",

  // 61–80 (tambahan)
  "bego","gila","sinting","ngaco","rese","bacot","nyinyir","julid","songong","mulut besar",
  "menyindir","mengancam","ancaman","menakut nakuti","intimidasi","mengintimidasi","fitnah","hasut","menghasut","rusuh",

  // 81–100 (tambahan)
  "memprovokasi","provokasi","mengganggu","gangguan","spam","penyebar hoaks","hoaks","bohong","pembohong","munafik",
  "jahil","usil","jahat banget","menjengkelkan","brengsek banget","tidak pantas","konten terlarang","kata kotor","ucapan kasar","toxic banget"
];

// cache normalized patterns (biar lebih cepat)
const forbiddenNormalized = forbiddenWords.map(w => normalizeText(w));

// =======================================
// UI helpers
// =======================================
const messageEl = document.getElementById("message");
const charCountEl = document.getElementById("charCount");
const wordCountEl = document.getElementById("wordCount");

function updateCounters() {
  const raw = messageEl.value || "";
  charCountEl.textContent = raw.length.toString();

  const normalized = normalizeText(raw);
  const wc = normalized ? normalized.split(" ").length : 0;
  wordCountEl.textContent = wc.toString();
}

messageEl.addEventListener("input", updateCounters);
updateCounters();

// =======================================
// LOGIKA APLIKASI
// - Normalisasi dulu
// - Padding spasi agar frasa lebih aman dicari
// =======================================
function cekPesan() {
  const raw = messageEl.value || "";
  const result = document.getElementById("result");

  const normalized = normalizeText(raw);
  if (!normalized) {
    result.innerHTML = `
      <div class="alert danger">
        <div class="title">⚠️ Pesan kosong</div>
        <p class="desc">Tulis pesan dulu, baru klik <b>Cek Pesan</b>.</p>
      </div>
    `;
    return;
  }

  const safeText = ` ${normalized} `;

  for (let idx = 0; idx < forbiddenNormalized.length; idx++) {
    const word = forbiddenWords[idx];
    const patt = forbiddenNormalized[idx];
    const safePattern = ` ${patt} `;

    if (kmpSearch(safeText, safePattern)) {
      result.innerHTML = `
        <div class="alert danger">
          <div class="title">❗ Pesan ditolak</div>
          <p class="desc">
            Terdeteksi kata/frasal terlarang: <span class="kword">${word}</span><br/>
            Silakan edit pesan agar lebih sopan.
          </p>
        </div>
      `;
      return;
    }
  }

  result.innerHTML = `
    <div class="alert success">
      <div class="title">✅ Pesan aman</div>
      <p class="desc">Tidak ada kata terlarang terdeteksi. Pesan dapat dikirim.</p>
    </div>
  `;
}

function resetPesan() {
  messageEl.value = "";
  updateCounters();
  document.getElementById("result").innerHTML = "";
}