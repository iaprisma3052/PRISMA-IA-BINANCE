#!/bin/bash

echo "🚀 Iniciando PRISMA IA Backend..."
echo ""

# Verificar se Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não está instalado!"
    echo "Instale Node.js em https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js encontrado: $(node --version)"

# Verificar se as dependências estão instaladas
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependências..."
    npm install express cors axios
    echo "✅ Dependências instaladas"
fi

echo ""
echo "🤖 Configuração do Telegram:"
echo ""

# Verificar se .env existe
if [ ! -f ".env" ]; then
    echo "⚠️  Arquivo .env não encontrado!"
    echo "Criando a partir do .env.example..."
    cp .env.example .env
    echo "✅ Arquivo .env criado"
    echo ""
    echo "⚠️  Abra o arquivo .env e configure:"
    echo "   - TELEGRAM_BOT_TOKEN"
    echo "   - TELEGRAM_CHAT_ID"
    echo ""
else
    echo "✅ Arquivo .env encontrado"
fi

echo ""
echo "📱 Iniciando servidor na porta 3001..."
echo ""

# Iniciar o servidor
node server.js
