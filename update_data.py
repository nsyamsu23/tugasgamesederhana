"""Bangun data.js dari projects_data.json.

projects_data.json tetap menjadi sumber kebenaran lengkap (termasuk
timestamp, catatan status, dan proyek yang ditolak). data.js hanya
berisi yang tampil di situs, dengan kolom seadanya — payload yang
dikirim ke pengunjung jadi lebih kecil dan entri yang ditolak tidak
ikut terbawa ke halaman publik.

Jalankan:  python update_data.py
"""

import json
import re

SOURCE = "projects_data.json"
TARGET = "data.js"

# Kolom yang benar-benar dipakai app.js.
PUBLIC_FIELDS = (
    "id", "kelas", "kelompok", "ketua", "anggota",
    "link", "platform", "scratch_id", "deskripsi",
)

STATUS_NOTE = {
    "scratch": "Proyek Scratch (disematkan langsung via iframe)",
    "pictoblox": "Proyek Pemrograman Visual Block",
}

with open(SOURCE, "r", encoding="utf-8") as f:
    projects = json.load(f)

for p in projects:
    kelompok = re.sub(r'[\\/*?:"<>|]', "", p["kelompok"]).strip()
    ketua = re.sub(r'[\\/*?:"<>|]', "", p["ketua"]).strip()
    p["suggested_filename"] = f"Kelas {p['kelas']} - {kelompok} ({ketua}).sb3"
    if p["platform"] in STATUS_NOTE:
        p["status_note"] = STATUS_NOTE[p["platform"]]

with open(SOURCE, "w", encoding="utf-8") as f:
    json.dump(projects, f, indent=2, ensure_ascii=False)
    f.write("\n")

public = [
    {k: p[k] for k in PUBLIC_FIELDS if k in p}
    for p in projects
    if p.get("status") == "approved" and p.get("platform") != "canva"
]

# Satu proyek per baris: tetap bisa dibaca/di-diff, tanpa lekukan boros.
rows = ",\n".join(
    "  " + json.dumps(p, ensure_ascii=False, separators=(",", ":")) for p in public
)

with open(TARGET, "w", encoding="utf-8") as f:
    f.write("// Dibuat otomatis oleh update_data.py — jangan diubah manual.\n")
    f.write("// Sumber: projects_data.json\n")
    f.write("const PROJECTS_DATA = [\n" + rows + "\n];\n")

skipped = len(projects) - len(public)
print(f"data.js: {len(public)} karya ditulis, {skipped} entri dilewati (ditolak/non-game).")
