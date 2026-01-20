#!/bin/bash

# Script de correção para o erro de TypeScript no build
# Executar este script no servidor onde está ocorrendo o erro

echo "🔧 Corrigindo erro de build do Next.js..."

# Ir para o diretório da aplicação
cd /var/www/loja2026

# Remover node_modules e package-lock.json para reinstalar tudo
echo "🗑️ Limpando dependências..."
rm -rf node_modules package-lock.json

# Instalar todas as dependências (incluindo devDependencies)
echo "📥 Instalando todas as dependências..."
npm install

# Tentar build novamente
echo "🏗️ Reconstruindo aplicação..."
npm run build

echo "✅ Correção concluída!"

# Se quiser iniciar a aplicação
echo "🚀 Para iniciar a aplicação:"
echo "pm2 restart loja2026-app"