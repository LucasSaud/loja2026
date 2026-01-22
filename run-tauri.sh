#!/bin/bash

# Script para executar o aplicativo Loja2026 PDV com Tauri
# Este script inicializa o Next.js em background e depois executa o Tauri

echo "🚀 Iniciando Loja2026 PDV com Tauri..."

# Verificar se estamos no diretório correto
if [ ! -f "package.json" ] || [ ! -d "src-tauri" ]; then
    echo "❌ Execute este script do diretório raiz do projeto"
    exit 1
fi

# Verificar se o banco está inicializado
if [ ! -f ".database/loja2026.db" ]; then
    echo "📊 Banco de dados não encontrado. Inicializando..."
    npm run db:init
    if [ $? -ne 0 ]; then
        echo "❌ Falha ao inicializar banco de dados"
        exit 1
    fi
fi

# Verificar se Tauri CLI está instalado
if ! command -v tauri &> /dev/null; then
    echo "⚠️ Tauri CLI não encontrado. Instalando..."
    npm install -g @tauri-apps/cli
fi

# Verificar se as dependências estão instaladas
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependências..."
    npm install
fi

# Iniciar Next.js em background
echo "🌐 Iniciando servidor Next.js..."
npm run dev > nextjs.log 2>&1 &
NEXTJS_PID=$!

# Aguardar Next.js inicializar
echo "⏳ Aguardando servidor Next.js iniciar..."
sleep 5

# Verificar se Next.js está rodando
if ! curl -s http://localhost:9002/api/health > /dev/null; then
    echo "❌ Servidor Next.js não iniciou corretamente"
    kill $NEXTJS_PID 2>/dev/null || true
    exit 1
fi

echo "✅ Servidor Next.js iniciado com sucesso"

# Função para cleanup ao sair
cleanup() {
    echo ""
    echo "🛑 Encerrando aplicação..."
    kill $NEXTJS_PID 2>/dev/null || true
    exit 0
}

# Capturar sinais de interrupção
trap cleanup INT TERM

# Executar Tauri
echo "🖥️ Iniciando aplicação Tauri..."
cd src-tauri && tauri dev

# Cleanup quando Tauri terminar
cleanup