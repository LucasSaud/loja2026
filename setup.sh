#!/bin/bash

# Script de setup para Loja2026 - Sistema de Gestão Empresarial
# Domínio: landpag.flowinzap.com.br
# Sistema Operacional: Ubuntu 20.04 LTS

set -e  # Sair imediatamente se algum comando falhar

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Variáveis de configuração
DOMAIN="landpag.flowinzap.com.br"
APP_NAME="loja2026"
APP_DIR="/var/www/$APP_NAME"
NODE_VERSION="20"
PM2_APP_NAME="loja2026-app"

# Funções utilitárias
log() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

success() {
    echo -e "${GREEN}[SUCESSO]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[AVISO]${NC} $1"
}

error() {
    echo -e "${RED}[ERRO]${NC} $1"
}

check_root() {
    if [[ $EUID -ne 0 ]]; then
        error "Este script precisa ser executado como root (sudo)"
        exit 1
    fi
}

cleanup_previous_install() {
    log "Limpando instalação anterior (se existir)..."
    
    # Parar serviços em execução
    pm2 delete $PM2_APP_NAME 2>/dev/null || true
    systemctl stop nginx 2>/dev/null || true
    
    # Remover diretórios de instalação anteriores
    rm -rf $APP_DIR
    rm -f /etc/nginx/sites-available/$APP_NAME
    rm -f /etc/nginx/sites-enabled/$APP_NAME
    
    # Remover certificados SSL antigos
    certbot delete --cert-name $DOMAIN 2>/dev/null || true
    
    # Limpar PM2
    sudo -u www-data pm2 delete $PM2_APP_NAME 2>/dev/null || true
    
    # Remover arquivos temporários
    rm -rf /tmp/loja2026_* 2>/dev/null || true
    
    # Recarregar daemon do Nginx
    systemctl daemon-reload 2>/dev/null || true
    
    success "Limpeza concluída"
}

update_system() {
    log "Atualizando sistema..."
    apt update && apt upgrade -y
    success "Sistema atualizado"
}

install_dependencies() {
    log "Instalando dependências do sistema..."
    
    # Instalar dependências básicas
    apt install -y \
        curl \
        git \
        build-essential \
        nginx \
        certbot \
        python3-certbot-nginx
    
    success "Dependências do sistema instaladas"
}

install_nodejs() {
    log "Instalando Node.js $NODE_VERSION..."
    
    # Remover versões antigas
    apt remove -y nodejs npm
    
    # Instalar NodeSource repository
    curl -fsSL https://deb.nodesource.com/setup_$NODE_VERSION.x | bash -
    apt install -y nodejs
    
    # Verificar versão
    node_version=$(node --version)
    npm_version=$(npm --version)
    
    log "Node.js instalado: $node_version"
    log "NPM instalado: $npm_version"
    
    # Instalar PM2 globalmente
    npm install -g pm2
    success "Node.js e PM2 instalados"
}

setup_firewall() {
    log "Configurando firewall..."
    
    # Permitir SSH, HTTP e HTTPS
    ufw allow ssh
    ufw allow http
    ufw allow https
    
    # Habilitar firewall
    echo "y" | ufw enable
    
    success "Firewall configurado"
}

clone_repository() {
    log "Clonando repositório do GitHub..."
    
    # Solicitar credenciais do GitHub
    echo ""
    log "Digite suas credenciais do GitHub para clonar o repositório"
    read -p "Usuário GitHub: " GITHUB_USER
    read -sp "Token de acesso pessoal: " GITHUB_TOKEN
    echo ""
    
    if [ -z "$GITHUB_USER" ] || [ -z "$GITHUB_TOKEN" ]; then
        error "Usuário e token são obrigatórios"
        exit 1
    fi
    
    # Criar diretório da aplicação
    mkdir -p $APP_DIR
    
    # Se já existe, fazer backup
    if [ -d "$APP_DIR/.git" ]; then
        warning "Diretório já existe, fazendo backup..."
        mv $APP_DIR "${APP_DIR}_backup_$(date +%Y%m%d_%H%M%S)"
        mkdir -p $APP_DIR
    fi
    
    # Clonar repositório usando credenciais
    log "Clonando https://github.com/LucasSaud/loja2026.git"
    
    # Criar URL com credenciais
    REPO_URL="https://${GITHUB_USER}:${GITHUB_TOKEN}@github.com/LucasSaud/loja2026.git"
    
    if ! git clone $REPO_URL $APP_DIR; then
        error "Falha ao clonar repositório. Verifique suas credenciais."
        exit 1
    fi
    
    # Verificar se o clone foi bem sucedido
    if [ ! -d "$APP_DIR/.git" ] || [ ! -d "$APP_DIR/src" ]; then
        error "Clone incompleto ou falhou"
        exit 1
    fi
    
    cd $APP_DIR
    chown -R www-data:www-data $APP_DIR
    chmod -R 755 $APP_DIR
    
    # Limpar credenciais da memória
    unset GITHUB_USER GITHUB_TOKEN
    
    success "Repositório clonado com sucesso"
}

install_app_dependencies() {
    log "Instalando dependências da aplicação..."
    
    cd $APP_DIR
    
    # Instalar dependências do Node.js
    npm ci
    
    # Build da aplicação
    npm run build
    
    success "Dependências da aplicação instaladas"
}

setup_environment() {
    log "Configurando variáveis de ambiente..."
    
    cd $APP_DIR
    
    # Criar arquivo .env se não existir
    if [ ! -f ".env" ]; then
        cat > .env << EOF
# Configurações do Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Configurações do Google AI
GOOGLE_GENAI_API_KEY=

# Configurações do servidor
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Configurações do domínio
NEXT_PUBLIC_APP_URL=https://$DOMAIN
EOF
        warning "Arquivo .env criado. Configure suas variáveis de ambiente!"
    fi
    
    success "Variáveis de ambiente configuradas"
}

configure_pm2() {
    log "Configurando PM2 para gerenciamento da aplicação..."
    
    cd $APP_DIR
    
    # Criar arquivo de configuração do PM2
    cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: '$PM2_APP_NAME',
    script: 'node_modules/.bin/next',
    args: 'start -p 3000',
    cwd: '$APP_DIR',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: '3000'
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
}
EOF
    
    # Criar diretório de logs
    mkdir -p logs
    
    # Iniciar aplicação com PM2
    pm2 start ecosystem.config.js
    
    # Configurar PM2 para iniciar automaticamente
    pm2 startup systemd -u www-data --hp /home/www-data
    env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u www-data --hp /home/www-data
    
    # Salvar configuração do PM2
    pm2 save
    
    success "PM2 configurado"
}

configure_nginx_temp() {
    log "Configurando Nginx temporário (HTTP apenas)..."
    
    # Criar configuração HTTP temporária para obter certificado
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
    
    # Logs
    access_log /var/log/nginx/${APP_NAME}_access.log;
    error_log /var/log/nginx/${APP_NAME}_error.log;
}
EOF
    
    # Habilitar site
    ln -sf /etc/nginx/sites-available/$APP_NAME /etc/nginx/sites-enabled/
    
    # Testar configuração do Nginx
    nginx -t
    
    # Reiniciar Nginx
    systemctl restart nginx
    
    success "Nginx temporário configurado"
}

configure_nginx() {
    log "Configurando Nginx com SSL..."
    
    # Criar arquivo de configuração do site com SSL
    cat > /etc/nginx/sites-available/$APP_NAME << EOF
server {
    listen 80;
    server_name $DOMAIN;

    # Redirecionar HTTP para HTTPS
    return 301 https://\$server_name\$request_uri;
}

server {
    listen 443 ssl http2;
    server_name $DOMAIN;

    # Configurações SSL
    ssl_certificate /etc/letsencrypt/live/$DOMAIN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$DOMAIN/privkey.pem;
    
    # Configurações de segurança SSL
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-RSA-AES128-SHA256:ECDHE-RSA-AES256-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Configurações de proxy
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
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Configurações de segurança
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
    
    # Logs
    access_log /var/log/nginx/${APP_NAME}_access.log;
    error_log /var/log/nginx/${APP_NAME}_error.log;
}
EOF
    
    # Testar configuração do Nginx
    nginx -t
    
    # Reiniciar Nginx
    systemctl restart nginx
    
    success "Nginx com SSL configurado"
}

setup_ssl() {
    log "Configurando certificado SSL..."
    
    # Obter certificado SSL com Let's Encrypt
    certbot --nginx -d $DOMAIN --non-interactive --agree-tos --email admin@$DOMAIN
    
    success "Certificado SSL configurado"
}

setup_monitoring() {
    log "Configurando monitoramento..."
    
    # Criar script de health check
    cat > /usr/local/bin/health-check.sh << 'EOF'
#!/bin/bash
APP_NAME="loja2026-app"
DOMAIN="landpag.flowinzap.com.br"

# Verificar se PM2 está rodando
if ! pm2 list | grep -q "$APP_NAME"; then
    echo "$(date): Aplicação não está rodando" >> /var/log/health-check.log
    pm2 restart $APP_NAME
fi

# Verificar resposta HTTP
if ! curl -f http://localhost:3000/ >/dev/null 2>&1; then
    echo "$(date): Aplicação não responde" >> /var/log/health-check.log
    pm2 restart $APP_NAME
fi
EOF
    
    chmod +x /usr/local/bin/health-check.sh
    
    # Adicionar ao crontab para checar a cada 5 minutos
    (crontab -l 2>/dev/null; echo "*/5 * * * * /usr/local/bin/health-check.sh") | crontab -
    
    success "Monitoramento configurado"
}

final_setup() {
    log "Finalizando setup..."
    
    # Reiniciar serviços
    systemctl restart nginx
    pm2 restart all
    
    # Status final
    echo ""
    echo "==================== SETUP CONCLUÍDO ===================="
    echo "Aplicação: $APP_NAME"
    echo "Domínio: https://$DOMAIN"
    echo "Porta interna: 3000"
    echo ""
    echo "Comandos úteis:"
    echo "- pm2 list                    # Ver status das aplicações"
    echo "- pm2 logs $PM2_APP_NAME      # Ver logs da aplicação"
    echo "- pm2 restart $PM2_APP_NAME   # Reiniciar aplicação"
    echo "- systemctl status nginx      # Status do Nginx"
    echo "- certbot renew               # Renovar certificado SSL"
    echo ""
    echo "Para configurar as variáveis de ambiente:"
    echo "nano $APP_DIR/.env"
    echo "pm2 restart $PM2_APP_NAME"
    echo "========================================================="
    
    success "Setup concluído com sucesso!"
}

# Main execution
main() {
    log "Iniciando setup do sistema Loja2026..."
    log "Domínio: $DOMAIN"
    
    check_root
    cleanup_previous_install
    update_system
    install_dependencies
    install_nodejs
    setup_firewall
    clone_repository
    install_app_dependencies
    setup_environment
    configure_pm2
    # Configurar Nginx temporário (HTTP apenas) para obter certificado
    configure_nginx_temp
    setup_ssl
    # Reconfigurar Nginx com SSL
    configure_nginx
    setup_monitoring
    final_setup
}

# Executar main function
main "$@"