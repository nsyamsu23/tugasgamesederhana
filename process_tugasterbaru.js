const fs = require('fs');
const path = require('path');

function parseCSV(text) {
  const lines = [];
  let row = [];
  let inQuotes = false;
  let curr = '';

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i+1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        curr += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push(curr.trim());
      curr = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && next === '\n') {
        i++;
      }
      row.push(curr.trim());
      if (row.some(c => c.length > 0)) {
        lines.push(row);
      }
      row = [];
      curr = '';
    } else {
      curr += char;
    }
  }
  if (curr || row.length > 0) {
    row.push(curr.trim());
    if (row.some(c => c.length > 0)) {
      lines.push(row);
    }
  }
  return lines;
}

function cleanFilename(str) {
  return str.replace(/[\\/*?:"<>|]/g, '').trim();
}

function extractScratchId(link) {
  const match = link.match(/scratch\.mit\.edu\/projects\/(\d+)/i);
  return match ? match[1] : '';
}

function detectPlatform(link) {
  if (/scratch\.mit\.edu/i.test(link)) return 'scratch';
  if (/canva/i.test(link)) return 'canva';
  return 'pictoblox';
}

const csvRaw = fs.readFileSync(path.join(__dirname, 'tugasterbaru.csv'), 'utf8');
const rows = parseCSV(csvRaw);
const dataRows = rows.slice(1);

const existingJsonPath = path.join(__dirname, 'projects_data.json');
let existingProjects = JSON.parse(fs.readFileSync(existingJsonPath, 'utf8'));

// Deduplicate CSV rows if same group submitted multiple times, keep latest
const groupMap = new Map();
dataRows.forEach(r => {
  const [timestamp, kelas, kelompok, ketua, m1, m2, m3, m4, m5, link, deskripsi] = r;
  const key = `${kelas.trim().toUpperCase()}__${kelompok.trim().toLowerCase()}`;
  groupMap.set(key, r);
});

const uniqueDataRows = Array.from(groupMap.values());
console.log(`Processing ${uniqueDataRows.length} unique group submissions from tugasterbaru.csv...`);

// Existing SB3 and HTML files in directory
const htmlFiles = fs.existsSync(path.join(__dirname, 'kumpulan_game_html')) 
  ? fs.readdirSync(path.join(__dirname, 'kumpulan_game_html')) 
  : [];

let maxId = existingProjects.reduce((max, p) => Math.max(max, p.id || 0), 0);

uniqueDataRows.forEach(r => {
  const [timestamp, rawKelas, rawKelompok, rawKetua, m1, m2, m3, m4, m5, rawLink, rawDeskripsi] = r;
  const kelas = rawKelas.trim();
  const kelompok = rawKelompok.trim();
  const ketua = rawKetua.trim();
  const link = rawLink.trim();
  const deskripsi = rawDeskripsi.trim();

  const rawAnggota = [m1, m2, m3, m4, m5]
    .map(m => m ? m.trim() : '')
    .filter(m => m.length > 0 && m !== '-' && m.toLowerCase() !== 'tidak ada');
  const anggota = [...new Set(rawAnggota)].filter(m => m.toLowerCase() !== ketua.toLowerCase());

  const platform = detectPlatform(link);
  const scratchId = extractScratchId(link);
  let status = 'approved';
  let statusNote = 'Proyek Pemrograman Visual Block';
  if (platform === 'scratch') {
    statusNote = 'Proyek Scratch (disematkan langsung via iframe)';
  } else if (platform === 'canva') {
    status = 'rejected';
    statusNote = 'Ditolak: Menggunakan Canva (Bukan pemrograman visual Scratch/PictoBlox)';
  }

  const cleanKelp = cleanFilename(kelompok);
  const cleanKet = cleanFilename(ketua);
  const suggestedFilename = `Kelas ${kelas} - ${cleanKelp} (${cleanKet}).sb3`;

  // Find matching existing project by (kelas and kelompok) or (suggested filename)
  let existingIndex = existingProjects.findIndex(p => 
    p.kelas.toLowerCase() === kelas.toLowerCase() && 
    p.kelompok.toLowerCase() === kelompok.toLowerCase()
  );

  // If not matched by exact name, try matching by ketua
  if (existingIndex === -1) {
    existingIndex = existingProjects.findIndex(p =>
      p.kelas.toLowerCase() === kelas.toLowerCase() &&
      p.ketua.toLowerCase() === ketua.toLowerCase()
    );
  }

  // Check if an HTML file matches
  let htmlFile = '';
  const expectedHtmlName = suggestedFilename.replace(/\.sb3$/i, '.html');
  const matchedHtml = htmlFiles.find(f => 
    f.toLowerCase() === expectedHtmlName.toLowerCase() ||
    (f.toLowerCase().includes(kelas.toLowerCase()) && f.toLowerCase().includes(cleanKelp.toLowerCase()))
  );

  if (matchedHtml) {
    htmlFile = `kumpulan_game_html/${encodeURIComponent(matchedHtml)}`;
  }

  if (existingIndex !== -1) {
    // Update existing project
    const p = existingProjects[existingIndex];
    console.log(`[UPDATE] ID ${p.id}: ${kelas} - ${kelompok}`);
    p.timestamp = timestamp;
    p.kelas = kelas;
    p.kelompok = kelompok;
    p.ketua = ketua;
    p.anggota = anggota;
    p.link = link;
    p.platform = platform;
    p.scratch_id = scratchId;
    p.status = status;
    p.status_note = statusNote;
    p.deskripsi = deskripsi;
    p.suggested_filename = suggestedFilename;
    if (htmlFile) {
      p.html_file = htmlFile;
    }
  } else {
    // Add new project
    maxId++;
    const newProject = {
      id: maxId,
      timestamp,
      kelas,
      kelompok,
      ketua,
      anggota,
      link,
      platform,
      scratch_id: scratchId,
      status,
      status_note: statusNote,
      deskripsi,
      suggested_filename: suggestedFilename,
      html_file: htmlFile
    };
    console.log(`[ADD NEW] ID ${newProject.id}: ${kelas} - ${kelompok} (${ketua}) [${platform}]`);
    existingProjects.push(newProject);
  }
});

// Sort projects by ID or class
existingProjects.sort((a, b) => a.id - b.id);

// Write projects_data.json
fs.writeFileSync(existingJsonPath, JSON.stringify(existingProjects, null, 2), 'utf8');
console.log(`\nSaved ${existingProjects.length} projects to projects_data.json`);

// Build data.js
const PUBLIC_FIELDS = [
  'id', 'kelas', 'kelompok', 'ketua', 'anggota',
  'link', 'platform', 'scratch_id', 'deskripsi', 'suggested_filename', 'html_file'
];

const publicProjects = existingProjects
  .filter(p => p.status === 'approved' && p.platform !== 'canva')
  .map(p => {
    const obj = {};
    PUBLIC_FIELDS.forEach(k => {
      if (p[k] !== undefined) obj[k] = p[k];
    });
    return obj;
  });

const rowsStr = publicProjects.map(p => '  ' + JSON.stringify(p)).join(',\n');
const jsContent = `// Dibuat otomatis dari tugasterbaru.csv & projects_data.json
// Total game aktif: ${publicProjects.length}
const PROJECTS_DATA = [
${rowsStr}
];

if (typeof window !== 'undefined') {
  window.PROJECTS_DATA = PROJECTS_DATA;
}
`;

fs.writeFileSync(path.join(__dirname, 'data.js'), jsContent, 'utf8');
console.log(`Saved ${publicProjects.length} public projects to data.js`);
