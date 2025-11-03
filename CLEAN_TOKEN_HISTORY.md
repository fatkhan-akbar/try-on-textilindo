# Cara Membersihkan Token dari Git History

GitHub Push Protection mendeteksi Hugging Face token di commit history Anda. Ikuti langkah-langkah berikut untuk membersihkannya.

## ⚠️ PENTING

- Proses ini akan **mengubah git history**
- Anda perlu melakukan **force push** setelahnya
- Pastikan **tidak ada orang lain** yang sedang bekerja dengan repository ini
- **Backup repository** terlebih dahulu jika perlu

## Metode 1: Menggunakan Script (Recommended)

1. Berikan permission execute pada script:
```bash
chmod +x clean-git-history.sh
```

2. Jalankan script:
```bash
./clean-git-history.sh
```

3. Script akan meminta konfirmasi. Ketik `y` untuk melanjutkan.

4. Setelah selesai, commit perubahan yang sudah diperbaiki:
```bash
git add .cursor/rules/deployment-architecture.mdc .gitignore
git commit -m "Fix: Remove token placeholder and update gitignore"
```

5. Force push ke repository:
```bash
git push origin master --force
```

## Metode 2: Menggunakan BFG Repo Cleaner (Lebih Cepat)

1. Download BFG Repo Cleaner:
```bash
# Di WSL/Ubuntu
wget https://repo1.maven.org/maven2/com/madgag/bfg/1.14.0/bfg-1.14.0.jar
```

2. Buat file `tokens.txt` yang berisi token yang ingin dihapus (satu token per baris):
```
hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

3. Jalankan BFG:
```bash
java -jar bfg-1.14.0.jar --replace-text tokens.txt
```

4. Bersihkan repository:
```bash
git reflog expire --expire=now --all
git gc --prune=now --aggressive
```

5. Force push:
```bash
git push origin master --force
```

## Metode 3: Menggunakan git filter-repo (Modern Alternative)

1. Install git-filter-repo:
```bash
pip install git-filter-repo
```

2. Jalankan filter-repo untuk mengganti token:
```bash
git filter-repo --replace-text <(echo 'hf_==>REMOVED_TOKEN<==') --force
```

3. Force push:
```bash
git push origin master --force
```

## Setelah Membersihkan History

1. **Segera revoke token yang ter-expose** di Hugging Face:
   - Login ke https://huggingface.co/settings/tokens
   - Hapus token yang ter-expose
   - Buat token baru

2. **Verifikasi** bahwa token sudah tidak ada di history:
```bash
git log -p --all | grep -i "hf_"
```

3. **Tambah .env.local** untuk menyimpan token (jika belum ada):
```bash
# .env.local (JANGAN commit file ini!)
HUGGINGFACE_API_KEY=your_actual_token_here
```

## Pencegahan di Masa Depan

1. ✅ Selalu gunakan environment variables untuk API keys
2. ✅ Tambahkan `.env*` ke `.gitignore` (sudah dilakukan)
3. ✅ Jangan hardcode token di file kode
4. ✅ Gunakan GitHub Secrets untuk CI/CD
5. ✅ Review perubahan sebelum commit menggunakan `git diff`

## Troubleshooting

### Error: "remote: error: GH013: Repository rule violations"
- Token masih ada di history, ulangi proses pembersihan
- Pastikan semua commit sudah dibersihkan

### Error saat force push: "You are not allowed to force push"
- Cek repository settings di GitHub
- Pastikan Anda memiliki permission untuk force push

### Masih terdeteksi setelah pembersihan
- Token mungkin ada di branch lain
- Jalankan pembersihan untuk semua branch: `-- --all`
- Atau gunakan BFG yang otomatis membersihkan semua branch

