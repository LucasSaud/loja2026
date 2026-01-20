#!/bin/bash

# Script de correção para o erro de certificado SSL no Nginx
# Executar este script no servidor onde está ocorrendo o erro

echo "🔧 Corrigindo erro de configuração do Nginx..."

# Variáveis
DOMAIN="landpag.flowinzap.com.br"
APP_NAME="loja2026"

# Parar serviços temporariamente
echo "🛑 Parando serviços..."
systemctl stop nginx

# Remover configuração problemática
echo "🗑️ Removendo configuração atual..."
rm -f /etc/nginx/sites-enabled/$APP_NAME
rm -f /etc/nginx/sites-available/$APP_NAME

# Criar configuração HTTP temporária
echo "🔧 Criando configuração HTTP temporária..."
cat > /etc/nginx/sites-available/$APP_NAME << EOF
server {
    listen 80;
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
    
    access_log /var/log/nginx/${APP_NAME}_access.log;
    error_log /var/log/nginx/${APP_NAME}_error.log;
}
EOF

# Habilitar site
ln -sf /etc/nginx/sites-available/$APP_NAME /etc/nginx/sites-enabled/

# Testar configuração
echo "🧪 Testando configuração do Nginx..."
if nginx -t; then
    echo "✅ Configuração OK"
    
    # Reiniciar Nginx
    systemctl start nginx
    echo "🚀 Nginx reiniciado"
    
    # Obter certificado SSL
    echo "🔐 Obtendo certificado SSL..."
    certbot --nginx -d $DOMAIN --non-interactive --agree-tos --email admin@$DOMAIN
    
    if [ $? -eq 0 ]; then
        echo "✅ Certificado SSL obtido com sucesso!"
        echo "🔄 Reiniciando Nginx com SSL..."
        systemctl restart nginx
        echo "✅ Servidor pronto em https://$DOMAIN"
    else
        echo "❌ Falha ao obter certificado SSL"
        echo "💡 Tente manualmente: certbot --nginx -d $DOMAIN"
    fi
else
    echo "❌ Erro na configuração do Nginx"
    nginx -t
fi