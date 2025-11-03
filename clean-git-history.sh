#!/bin/bash

# Script untuk membersihkan Hugging Face token dari git history
# HATI-HATI: Script ini akan mengubah git history!

echo "⚠️  PENTING: Script ini akan mengubah git history!"
echo "Pastikan Anda sudah backup repository atau siap untuk force push"
echo ""
read -p "Lanjutkan? (y/N): " confirm

if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
    echo "Dibatalkan."
    exit 1
fi

# Backup current branch
CURRENT_BRANCH=$(git branch --show-current)
echo "Current branch: $CURRENT_BRANCH"

echo ""
echo "Membersihkan token dari git history..."

# Gunakan git filter-branch untuk mengganti token di file-file tertentu
# Kita akan mengganti pattern token Hugging Face dengan placeholder yang aman

git filter-branch --force --tree-filter '
  # Ganti token di .cursor/rules/deployment-architecture.mdc jika ada
  if [ -f .cursor/rules/deployment-architecture.mdc ]; then
    sed -i "s/HUGGINGFACE_API_KEY=[^ ]*/HUGGINGFACE_API_KEY=<your-api-key-here>/g" .cursor/rules/deployment-architecture.mdc || true
    sed -i "s/hf_[a-zA-Z0-9]\{37,\}/<your-api-key-here>/g" .cursor/rules/deployment-architecture.mdc || true
  fi
  
  # Ganti token di file route.ts jika ada
  if [ -f app/api/design/generate/route.ts ]; then
    sed -i "s/hf_[a-zA-Z0-9]\{37,\}/process.env.HUGGINGFACE_API_KEY/g" app/api/design/generate/route.ts || true
  fi
  
  if [ -f app/api/design/generate-simple/route.ts ]; then
    sed -i "s/hf_[a-zA-Z0-9]\{37,\}/process.env.HUGGINGFACE_API_KEY/g" app/api/design/generate-simple/route.ts || true
  fi
' --prune-empty --tag-name-filter cat -- --all

# Hapus backup refs yang dibuat oleh filter-branch
echo ""
echo "Membersihkan backup refs..."
git for-each-ref --format="%(refname)" refs/original/ | xargs -n 1 git update-ref -d 2>/dev/null || true

# Garbage collect
echo ""
echo "Menjalankan garbage collection..."
git reflog expire --expire=now --all
git gc --prune=now --aggressive

echo ""
echo "✅ Git history telah dibersihkan!"
echo ""
echo "⚠️  LANGKAH SELANJUTNYA:"
echo "1. Commit perubahan file yang sudah diperbaiki:"
echo "   git add .cursor/rules/deployment-architecture.mdc"
echo "   git commit -m 'Fix: Remove token placeholder from documentation'"
echo ""
echo "2. Force push ke repository (HATI-HATI!):"
echo "   git push origin $CURRENT_BRANCH --force"
echo ""
echo "Catatan: Force push akan mengubah history di remote. Pastikan tidak ada orang lain yang bekerja dengan repository ini!"

