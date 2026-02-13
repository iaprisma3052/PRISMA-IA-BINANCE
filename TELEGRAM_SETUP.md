# Setup do Telegram - PRISMA IA

## 📋 Pré-requisitos
- Node.js instalado
- Bot Token do Telegram
- Chat ID do Telegram

## 🤖 Como obter o Bot Token

1. Abra o Telegram e procure por **@BotFather**
2. Inicie a conversa com `/start`
3. Digite `/newbot`
4. Escolha um nome para seu bot (ex: PRISMA_IA_Bot)
5. Copie o **Token** gerado

## 📱 Como obter o Chat ID

1. Abra seu chat do Telegram onde quer receber os sinais
2. Procure por **@userinfobot**
3. Inicie a conversa
4. Copie o **ID** mostrado

## ⚙️ Configuração do Backend

### 1. Instalar dependências

```bash
npm install express cors axios
```

### 2. Configurar variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```
TELEGRAM_BOT_TOKEN=seu_token_aqui
TELEGRAM_CHAT_ID=seu_chat_id_aqui
PORT=3001
NODE_ENV=development
```

### 3. Iniciar o Backend

```bash
node server.js
```

Você deve ver:
```
🚀 PRISMA IA Backend Server rodando na porta 3001
📡 24/7 Telegram Signal Sender ativo
✅ Pronto para receber sinais do PRISMA IA
```

## 🌐 Configuração do Frontend

O frontend está configurado automaticamente para se conectar ao backend.

Quando você abrir o dashboard:
1. Vá para a aba "Telegram"
2. Cole o **Bot Token** e **Chat ID**
3. Clique em "Enviar Teste"
4. Você deve receber uma mensagem de teste no Telegram

## 🚀 Como funciona

### Modo Online (Dashboard Aberto)
- Sinais são gerados em tempo real
- Automaticamente enviados para o Telegram
- Você recebe notificação instantânea

### Modo Offline (Dashboard Fechado)
- Backend continua rodando
- Sinais são armazenados e enviados para Telegram
- Você recebe todas as notificações mesmo fora do app

## 📊 Formato das Mensagens

Cada sinal enviado contém:
- Par (ex: BTCUSDT)
- Direção (COMPRA ou VENDA)
- Confiança (0-100%)
- Preço de entrada
- Stop Loss
- Take Profit
- Razões da análise
- Detecção de baleias

## ❌ Troubleshooting

### "Failed to connect to backend"
- Verifique se o servidor está rodando: `node server.js`
- Verifique se a porta 3001 não está em uso

### "Bot token is invalid"
- Copie o token corretamente do @BotFather
- Certifique-se de não deixar espaços em branco

### "Chat ID is invalid"
- Envie uma mensagem para o bot (@seu_bot_name)
- Use @userinfobot para obter seu ID de chat correto

### Mensagens não chegam ao Telegram
- Verifique se iniciou conversa com o bot
- Certifique-se de que o Chat ID está correto
- Confirme que o Token está ativo

## 🔄 Fluxo de Funcionamento

```
TradingDashboard (Frontend)
    ↓ (gera sinais)
    ↓ Chama telegramService.sendTradingSignal()
    ↓
Backend (server.js)
    ↓ (recebe sinal)
    ↓ Formata mensagem
    ↓ Envia via API Telegram
    ↓
Telegram Bot
    ↓ (processa)
    ↓
Seu Chat no Telegram
    ↓
📱 Você recebe a mensagem!
```

## 💡 Dicas

- Mantenha o backend rodando 24/7 para não perder sinais
- Use um serviço como PM2 ou systemd para manter o processo ativo
- Verifique os logs do servidor regularmente

## 🎯 Próximas Melhorias

- [ ] Persistência de sinais em banco de dados
- [ ] Dashboard do backend com histórico
- [ ] Múltiplos chats do Telegram
- [ ] Filtros de sinais (por confiança, timeframe, etc)
- [ ] Webhooks para automação
