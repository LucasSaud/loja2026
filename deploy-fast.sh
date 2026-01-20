#!/bin/bash

# Script de deploy rápido - versão simplificada
# Para uso quando você já tem os arquivos na VM

echo "🚀 Iniciando deploy rápido do Loja2026..."

# Verificar se é root
if [[ $EUID -ne 0 ]]; then
   echo "❌ Este script precisa ser executado como root" 
   exit 1
fi

# Definir variáveis
DOMAIN="landpag.flowinzap.com.br"
APP_DIR="/var/www/loja2026"

# Atualizar sistema
echo "🔄 Atualizando sistema..."
apt update && apt upgrade -y

# Instalar dependências essenciais
echo "📦 Instalando dependências..."
apt install -y curl git nginx certbot python3-certbot-nginx ufw

# Instalar Node.js 20
echo "🔧 Instalando Node.js..."
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
npm install -g pm2

# Configurar firewall
echo "🛡️ Configurando firewall..."
ufw allow OpenSSH
ufw allow 'Nginx Full'
echo "y" | ufw enable

# Preparar diretório da aplicação
echo "📂 Preparando diretório..."
mkdir -p $APP_DIR
cd $APP_DIR

# Clonar repositório do GitHub
echo "📥 Clonando repositório..."
read -p "Usuário GitHub: " GITHUB_USER
read -sp "Token de acesso pessoal: " GITHUB_TOKEN
echo ""

if [ -z "$GITHUB_USER" ] || [ -z "$GITHUB_TOKEN" ]; then
   echo "❌ Usuário e token são obrigatórios"
   exit 1
fi

REPO_URL="https://${GITHUB_USER}:${GITHUB_TOKEN}@github.com/LucasSaud/loja2026.git"

git clone $REPO_URL .

# Limpar credenciais
unset GITHUB_USER GITHUB_TOKEN

# Instalar dependências e buildar
echo "🏗️ Construindo aplicação..."
npm ci --only=production
npm run build

# Criar arquivo .env básico
cat > .env << EOF
NODE_ENV=production
PORT=3000
HOST=0.0.0.0
NEXT_PUBLIC_APP_URL=https://$DOMAIN
# Configure suas chaves abaixo:
# NEXT_PUBLIC_FIREBASE_API_KEY=
# GOOGLE_GENAI_API_KEY=
EOF

# Configurar PM2
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'loja2026-app',
    script: 'node_modules/.bin/next',
    args: 'start -p 3000',
    cwd: '$APP_DIR',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: '3000'
    }
  }]
}
EOF

# Iniciar com PM2
pm2 start ecosystem.config.js
pm2 startup systemd -u www-data --hp /home/www-data
pm2 save

# Configurar Nginx
cat > /etc/nginx/sites-available/loja2026 << EOF
server {
    listen 80;
    server_name $DOMAIN;
    return 301 https://\$server_name\$request_uri;
}

server {
    listen 443 ssl http2;
    server_name $DOMAIN;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

ln -sf /etc/nginx/sites-available/loja2026 /etc/nginx/sites-enabled/
nginx -t && systemctl restart nginx

# Obter certificado SSL
echo "🔐 Obtendo certificado SSL..."
certbot --nginx -d $DOMAIN --non-interactive --agree-tos --email admin@$DOMAIN

echo "✅ Deploy concluído!"
echo "Acesse: https://$DOMAIN"
echo "Configure suas variáveis de ambiente em: $APP_DIR/.env"
echo "Depois execute: pm2 restart loja2026-app"