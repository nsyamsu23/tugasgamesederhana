const fs = require('fs');
const path = require('path');
const { Packager, loadProject } = require('@turbowarp/packager');

const SB3_MAP = {
  1: 'Kelas 9A - Kelompok Bumblebee (Nurma Elisya Mukarromah).sb3',
  2: 'Kelas 9B - flipflop (Ikram yakub).sb3',
  3: 'Kelas 9B - 4 (alvinodimasprasetya).sb3',
  4: 'Kelas 9B - Spaceman (Ahmad reza kurniawan).sb3',
  5: 'Kelas 9B - SAGA (Qaizher arfa faeyza pamungkas).sb3',
  6: 'Kelas 9B - SPL(smart peopel it (vincent christian meydra khosasi).sb3',
  7: 'Kelas 9B - TUNGTUNG (Imanuel Duta Pasassa).sb3',
  8: 'Kelas 9C - Black Feast (Fawwaz mulya rohim).sb3',
  9: 'Kelas 9C - Nexus (Elsha Fitriani).sb3',
  11: 'Kelas 9C - Clover Cafe Food Drop (Grace Mesya Riana).sb3',
  12: 'Kelas 9D - Katek (Muhammad putra mahkota).sb3',
  13: 'Kelas 9D - Kelompok 1 (Muhammad Ramadhan Hidayatullah).sb3',
  14: 'Kelas 9D - Cactch the fruit (Muhammad faiz sanadi).sb3',
  15: 'Kelas 9D - solidarity (Aurellia dwi putri r.).sb3',
  16: 'Kelas 9E - Infinite Geometry (Thalia Raisya Putri).sb3',
  17: 'Kelas 9E - game makers (Karina melati Taradiva).sb3',
  18: 'Kelas 9E - kreatif (keren dan aktif) (Rizky Nur Syawal).sb3',
  19: 'Kelas 9E - om botak (Maulida mujalifah).sb3',
  20: 'Kelas 9F - Eightventure (Muhammad Reihan Pratama).sb3',
  21: 'Kelas 9F - basketball (atikah tsurayya).sb3',
  22: 'Kelas 9F - Kelompok NAXUS (Carisa Putri Anggriani).sb3',
  26: 'Kelas 9H - halloween team (alamhaq tata pangeran).sb3',
  27: 'Kelas 9H - Perkumpulan Lelakiwanita enggak jelas eksistensinya real (marco antonio raharjo).sb3',
  28: 'Kelas 9H - Kelompok game (zalsa nurul istiqomah ar).sb3',
  29: 'Kelas 9H - Kelompok orang Have (jarab) (Arva Pradita Faradian).sb3',
  30: 'Kelas 9I - fortis (Shelomita cinta).sb3',
  31: 'Kelas 9I - Tiki (Aswaril Imran Azmain).sb3',
  32: 'Kelas 9I - Lemon (Putri Aisyah).sb3',
  33: 'Kelas 9I - meraih mimpi (Ayutri Aprilia Jannah).sb3',
  34: 'Kelas 9A - Lamaru (Zainal Fanani).sb3',
  35: 'Kelas 9A - The golden Eagle (Matthew jansen mintje).sb3',
  38: 'Kelas 9E - kelompok alfa (Michiyo Andromeda Sabirina Cahyono Putri).sb3',
  41: 'Kelas 9D - Kelompok 8 (Cahaya Andini).sb3',
  42: 'Kelas 9C - Above and beyond (Aushara Kaylila).sb3',
  43: 'Kelas 9H - for students (Risda Hasnawati).sb3',
  44: 'Kelas 9I - logic lab (Aprilio Gumilang).sb3',
  45: 'Kelas 9H - kelompok strawberry (Shifa Clarinta Bilqis).sb3',
  46: 'Kelas 9B - bubur di aduk (Kel 5) (Aurel).sb3',
  47: 'Kelas 9H - bigbom (nayla syafa mufida).sb3',
  48: 'Kelas 9F - smart generation (Ananda Sarita Putri).sb3',
  49: 'Kelas 9D - cakrawala baru (muhammad raffi rizaldi).sb3',
  50: 'Kelas 9F - Mainframe (Nugy Aprilio Irawan).sb3',
  52: 'Kelas 9A - Tiki (Nafeeza zhyan ghazyah).sb3',
  53: 'Kelas 9B - aidin spacemen (M. Arya Nediyandi).sb3',
  51: 'Kelas 9A - Elmanuk (Nadiva).sb3',
  54: 'Kelas 9G - paladin (muhammad devky alvaro).sb3',
  55: 'Kelas 9D - Kelompok 3 (Hasan).sb3',
  56: 'Kelas 9G - N.A.A.R.N (Muhammad nanda triwiguna).sb3',
  57: 'Kelas 9E - junior tim (Rafi ramadhan).sb3'
};

async function buildAll() {
  const sb3Dir = path.join(__dirname, 'kumpulan_game_sb3');
  const outDir = path.join(__dirname, 'kumpulan_game_html');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  // Clean old game-*.html files
  const existing = fs.readdirSync(outDir);
  existing.forEach(f => {
    if (f.startsWith('game-')) {
      fs.unlinkSync(path.join(outDir, f));
    }
  });

  const ids = Object.keys(SB3_MAP).map(Number);
  console.log(`Packaging ${ids.length} games into exact-named HTML files...`);

  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    const filename = SB3_MAP[id];
    const filePath = path.join(sb3Dir, filename);

    if (!fs.existsSync(filePath)) {
      console.warn(`[SKIP] File not found for ID ${id}: ${filename}`);
      continue;
    }

    try {
      const htmlFilename = filename.replace(/\.sb3$/i, '.html');
      const outFile = path.join(outDir, htmlFilename);

      console.log(`[${i + 1}/${ids.length}] Packaging: ${htmlFilename}...`);
      const buffer = fs.readFileSync(filePath);
      const loaded = await loadProject(buffer);
      
      const packager = new Packager();
      packager.project = loaded;
      packager.options.turbo = false;
      packager.options.autoplay = true;
      packager.options.controls.greenFlag = true;
      packager.options.controls.stop = true;
      packager.options.controls.fullscreen = true;

      const result = await packager.package();
      fs.writeFileSync(outFile, result.data);
      console.log(`  -> OK: ${htmlFilename} (${(result.data.length / 1024 / 1024).toFixed(2)} MB)`);
    } catch (err) {
      console.error(`  -> ERROR packaging ${filename}:`, err.message);
    }
  }

  console.log('Finished packaging all games with exact SB3 names!');
}

buildAll().catch(console.error);
