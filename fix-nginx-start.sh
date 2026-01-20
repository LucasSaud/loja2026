#!/bin/bash

# Script de correção específica para falha no start do Nginx
# Resolve problemas comuns de inicialização

echo "🔧 Corrigindo falha na inicialização do Nginx..."

# Parar serviços
echo "🛑 Parando serviços..."
systemctl stop nginx 2>/dev/null || true
pkill -f nginx 2>/dev/null || true

# Remover PID locks
echo "🔓 Removendo locks..."
rm -f /var/run/nginx.pid 2>/dev/null || true
rm -f /run/nginx.pid 2>/dev/null || true

# Verificar e corrigir permissões
echo "🔐 Corrigindo permissões..."
chown -R root:root /etc/nginx 2>/dev/null || true
chmod -R 755 /etc/nginx 2>/dev/null || true

# Verificar configuração principal
echo "🧪 Verificando configuração principal..."
nginx -t

if [ $? -ne 0 ]; then
    echo "❌ Erro na configuração principal do Nginx"
    echo "📄 Conteúdo do nginx.conf:"
    cat /etc/nginx/nginx.conf | head -20
    exit 1
fi

# Verificar sites habilitados
echo "📂 Verificando sites habilitados..."
if [ -d "/etc/nginx/sites-enabled" ]; then
    ls -la /etc/nginx/sites-enabled/
    
    # Verificar se há links quebrados
    for site in /etc/nginx/sites-enabled/*; do
        if [ -L "$site" ] && [ ! -e "$site" ]; then
            echo "🔗 Removendo link quebrado: $(basename $site)"
            rm "$site"
        fi
    done
fi

# Testar novamente
echo "🧪 Testando configuração completa..."
nginx -T 2>/dev/null | head -10

# Tentar iniciar
echo "🚀 Tentando iniciar Nginx..."
systemctl start nginx

if [ $? -eq 0 ]; then
    echo "✅ Nginx iniciado com sucesso!"
    echo "📋 Status:"
    systemctl status nginx --no-pager -l | head -10
    
    # Verificar portas
    echo "🔌 Portas em uso:"
    netstat -tlnp | grep -E ':(80|443)' || echo "Nenhuma aplicação nas portas 80/443"
    
else
    echo "❌ Falha ao iniciar Nginx"
    echo "📝 Logs detalhados:"
    journalctl -xeu nginx.service --no-pager | tail -15
    
    echo ""
    echo "💡 Soluções alternativas:"
    echo "1. Verificar se outra aplicação está usando as portas 80/443"
    echo "2. Validar sintaxe dos arquivos de configuração"
    echo "3. Verificar permissões dos diretórios"
    echo ""
    echo "🔧 Comandos úteis:"
    echo "sudo netstat -tlnp | grep ':80\|:443'"
    echo "sudo nginx -T | less"
    echo "sudo journalctl -f -u nginx"
fi