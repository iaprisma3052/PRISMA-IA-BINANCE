@echo off
echo.
echo 🚀 Iniciando PRISMA IA Backend...
echo.

REM Verificar se Node.js está instalado
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js não está instalado!
    echo Instale Node.js em https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js encontrado: 
node --version

REM Verificar se as dependências estão instaladas
if not exist "node_modules" (
    echo.
    echo 📦 Instalando dependências...
    call npm install express cors axios
    echo ✅ Dependências instaladas
)

echo.
echo 🤖 Configuração do Telegram:
echo.

REM Verificar se .env existe
if not exist ".env" (
    echo ⚠️  Arquivo .env não encontrado!
    echo Criando a partir do .env.example...
    copy .env.example .env
    echo ✅ Arquivo .env criado
    echo.
    echo ⚠️  Abra o arquivo .env e configure:
    echo    - TELEGRAM_BOT_TOKEN
    echo    - TELEGRAM_CHAT_ID
    echo.
    pause
) else (
    echo ✅ Arquivo .env encontrado
)

echo.
echo 📱 Iniciando servidor na porta 3001...
echo.

REM Iniciar o servidor
node server.js

pause
