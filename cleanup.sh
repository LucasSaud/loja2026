#!/bin/bash

# Script para limpar instalação anterior do Loja2026
# Use este script antes de executar o setup.sh se houve falhas anteriores

echo "🧹 Limpando instalação anterior do Loja2026..."

# Variáveis
DOMAIN="landpag.flowinzap.com.br"
APP_NAME="loja2026"
APP_DIR="/var/www/$APP_NAME"
PM2_APP_NAME="loja2026-app"

# Parar serviços
echo "🛑 Parando serviços..."
pm2 delete $PM2_APP_NAME 2>/dev/null || echo "PM2 app não encontrado"
systemctl stop nginx 2>/dev/null || echo "Nginx não está rodando"

# Remover diretórios e arquivos
echo "🗑️ Removendo arquivos e diretórios..."
rm -rf $APP_DIR
rm -f /etc/nginx/sites-available/$APP_NAME
rm -f /etc/nginx/sites-enabled/$APP_NAME

# Remover certificados SSL
echo "🔐 Removendo certificados SSL..."
certbot delete --cert-name $DOMAIN 2>/dev/null || echo "Nenhum certificado encontrado"

# Limpar PM2 completamente
echo "🧹 Limpando PM2..."
sudo -u www-data pm2 delete $PM2_APP_NAME 2>/dev/null || true
pm2 kill 2>/dev/null || true

# Remover arquivos temporários
echo "📂 Limpando arquivos temporários..."
rm -rf /tmp/loja2026_* 2>/dev/null || true
rm -rf ~/.pm2 2>/dev/null || true

# Recarregar daemons
echo "🔄 Recarregando serviços..."
systemctl daemon-reload 2>/dev/null || true

echo "✅ Limpeza concluída!"
echo ""
echo "Agora você pode executar o setup.sh novamente:"
echo "sudo ./setup.sh"