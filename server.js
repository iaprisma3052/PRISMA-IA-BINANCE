const express = require('express');
const cors = require('cors');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Carregarbatidas do dotenv se disponível
try {
  require('dotenv').config();
} catch (e) {
  console.log('⚠️  dotenv não instalado, usando variáveis padrão');
}

const app = express();
app.use(cors());
app.use(express.json());

// Configurações do Telegram (carregam de .env ou valores padrão)
let TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '7441813085:AAFx5z_0iwEnjcmLU6PaTltg4KDLQLZxeUo';
let TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '7120558064';

// Arquivo para armazenar sinais já enviados
const signalsLogFile = path.join(__dirname, 'signals_sent.json');

// Função para enviar mensagem para Telegram
async function sendTelegramMessage(text, parseMode = 'HTML') {
  try {
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    
    const response = await axios.post(url, {
      chat_id: TELEGRAM_CHAT_ID,
      text: text,
      parse_mode: parseMode
    });
    
    if (response.data.ok) {
      console.log('✅ Mensagem enviada para Telegram');
      return true;
    } else {
      console.error('❌ Erro ao enviar:', response.data.description);
      return false;
    }
  } catch (error) {
    console.error('❌ Erro ao conectar com Telegram:', error.message);
    return false;
  }
}

// Função para formatar sinal
function formatSignalMessage(signal) {
  return `
🚨 <b>PRISMA IA - NOVO SINAL</b>

💰 <b>Par:</b> ${signal.pair}
📈 <b>Direção:</b> ${signal.direction === 'COMPRA' ? '🟢 COMPRA (LONG)' : '🔴 VENDA (SHORT)'}
⚡ <b>Confiança:</b> ${signal.confidence}%
📊 <b>Timeframe:</b> ${signal.timeframe || '5m'}

🎯 <b>ENTRADA:</b> $${typeof signal.entry === 'number' ? signal.entry.toFixed(2) : signal.entry}
🛑 <b>STOP LOSS:</b> $${typeof signal.sl === 'number' ? signal.sl.toFixed(2) : signal.sl}
✅ <b>TAKE PROFIT:</b> $${typeof signal.tp === 'number' ? signal.tp.toFixed(2) : signal.tp}

📋 <b>Razões da Análise:</b>
${(signal.reasons || []).map(r => `• ${r}`).join('\n')}

⏰ ${new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}
🤖 <b>PRISMA IA - Sistema Automático</b>
  `.trim();
}

// Função para enviar notificação de status
async function sendStatusNotification(message) {
  await sendTelegramMessage(`🤖 <b>PRISMA IA Status</b>\n\n${message}\n\n⏰ ${new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}`);
}

// API: Receber sinais do frontend e enviar para Telegram
app.post('/api/send-signal', async (req, res) => {
  const { signal } = req.body;
  
  if (!signal) {
    return res.status(400).json({ error: 'Signal is required' });
  }
  
  const signalId = `${signal.pair}_${signal.direction}_${Date.now()}`;
  
  // Verificar se sinal já foi enviado
  let sentSignals = [];
  if (fs.existsSync(signalsLogFile)) {
    sentSignals = JSON.parse(fs.readFileSync(signalsLogFile, 'utf8'));
  }
  
  if (sentSignals.some(s => s.id === signalId)) {
    return res.json({ success: true, message: 'Signal already sent' });
  }
  
  // Enviar para Telegram
  const messageText = formatSignalMessage(signal);
  const success = await sendTelegramMessage(messageText);
  
  if (success) {
    // Salvar no log
    sentSignals.push({
      id: signalId,
      pair: signal.pair,
      direction: signal.direction,
      timestamp: new Date().toISOString(),
      confidence: signal.confidence
    });
    
    fs.writeFileSync(signalsLogFile, JSON.stringify(sentSignals, null, 2));
    
    res.json({ success: true, message: 'Signal sent to Telegram' });
  } else {
    res.status(500).json({ success: false, error: 'Failed to send to Telegram' });
  }
});

// API: Enviar mensagem de teste
app.post('/api/test-telegram', async (req, res) => {
  const testMessage = `
🤖 <b>PRISMA IA - Teste de Conexão</b>

✅ Sistema conectado com sucesso!
⏰ ${new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}
🎯 Bot funcionando perfeitamente!

Este é um teste de conexão entre PRISMA IA e seu Telegram.
Todos os sinais serão enviados automaticamente aqui 24/7!
  `.trim();
  
  const success = await sendTelegramMessage(testMessage);
  
  if (success) {
    res.json({ success: true, message: 'Test message sent' });
  } else {
    res.status(500).json({ success: false, error: 'Failed to send test message' });
  }
});

// API: Configurar token e chat ID
app.post('/api/configure-telegram', (req, res) => {
  const { botToken, chatId } = req.body;
  
  if (!botToken || !chatId) {
    return res.status(400).json({ error: 'Bot token and chat ID are required' });
  }
  
  TELEGRAM_BOT_TOKEN = botToken;
  TELEGRAM_CHAT_ID = chatId;
  
  console.log('✅ Telegram configurado com sucesso');
  
  res.json({ success: true, message: 'Telegram configured successfully' });
});

// API: Verificar status
app.get('/api/status', (req, res) => {
  res.json({
    success: true,
    status: 'running',
    uptime: process.uptime(),
    timestamp: new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })
  });
});

// API: Enviar notificação customizada
app.post('/api/send-notification', async (req, res) => {
  const { message } = req.body;
  
  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }
  
  const success = await sendTelegramMessage(message);
  
  if (success) {
    res.json({ success: true });
  } else {
    res.status(500).json({ success: false, error: 'Failed to send message' });
  }
});

// Iniciar servidor
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log('🚀 PRISMA IA Backend Server rodando na porta', PORT);
  console.log('📡 24/7 Telegram Signal Sender ativo');
  console.log('✅ Pronto para receber sinais do PRISMA IA');
});
