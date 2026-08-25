const fs = require('fs');
const path = require('path');
const { Packager, loadProject } = require('@turbowarp/packager');

async function test() {
  const sb3Path = path.join(__dirname, 'kumpulan_game_sb3', 'Kelas 9A - Kelompok Bumblebee (Nurma Elisya Mukarromah).sb3');
  const buffer = fs.readFileSync(sb3Path);
  
  console.log('Loading project data...');
  const loaded = await loadProject(buffer);
  
  const packager = new Packager();
  packager.project = loaded;
  
  console.log('Packaging Bumblebee...');
  const result = await packager.package();
  
  const outDir = path.join(__dirname, 'kumpulan_game_html');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  
  const outFile = path.join(outDir, 'game-1.html');
  fs.writeFileSync(outFile, result.data);
  console.log(`Success! Written to ${outFile} (${result.data.length} bytes)`);
}

test().catch(console.error);
