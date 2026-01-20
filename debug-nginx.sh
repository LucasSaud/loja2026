#!/bin/bash

# Script de diagnóstico e correção do Nginx
# Para identificar e resolver problemas de inicialização

echo "🔍 Diagnosticando problema do Nginx..."

# Verificar status detalhado
echo "📋 Status do Nginx:"
systemctl status nginx.service --no-pager -l

echo ""
echo "📝 Logs recentes do Nginx:"
journalctl -xeu nginx.service --no-pager | tail -20

echo ""
echo "📂 Verificando configurações:"
ls -la /etc/nginx/sites-enabled/
ls -la /etc/nginx/sites-available/

echo ""
echo "🧪 Testando configuração:"
nginx -t

# Verificar portas em uso
echo ""
echo "🔌 Portas em uso:"
netstat -tlnp | grep -E ':(80|443)' || echo "Nenhuma aplicação usando portas 80 ou 443"

# Verificar se há processos do Nginx rodando
echo ""
echo "🏃 Processos Nginx:"
ps aux | grep nginx | grep -v grep

# Verificar permissões dos arquivos de configuração
echo ""
echo "🔐 Permissões dos sites:"
ls -la /etc/nginx/sites-available/loja2026 2>/dev/null || echo "Arquivo de configuração não encontrado"
ls -la /etc/nginx/sites-enabled/loja2026 2>/dev/null || echo "Link simbólico não encontrado"

# Verificar conteúdo da configuração
echo ""
echo "📄 Conteúdo da configuração:"
cat /etc/nginx/sites-available/loja2026 2>/dev/null || echo "Arquivo de configuração vazio ou inexistente"

echo ""
echo "🔧 Tentando resolver..."

# Parar qualquer processo do Nginx
echo "🛑 Parando processos Nginx..."
pkill -f nginx 2>/dev/null || echo "Nenhum processo Nginx encontrado"

# Remover locks
echo "🔓 Removendo locks..."
rm -f /var/run/nginx.pid 2>/dev/null || echo "Nenhum PID lock encontrado"

# Testar novamente
echo "🧪 Testando configuração novamente:"
nginx -t

if [ $? -eq 0 ]; then
    echo "✅ Configuração OK, tentando iniciar..."
    systemctl start nginx
    
    if [ $? -eq 0 ]; then
        echo "✅ Nginx iniciado com sucesso!"
        echo "🌐 Status atual:"
        systemctl status nginx --no-pager
    else
        echo "❌ Falha ao iniciar Nginx"
        echo "💡 Comandos úteis:"
        echo "   sudo nginx -T  # Mostrar toda configuração"
        echo "   sudo journalctl -f -u nginx  # Logs em tempo real"
    fi
else
    echo "❌ Erro na configuração do Nginx"
    echo "💡 Verifique o conteúdo do arquivo de configuração"
fi