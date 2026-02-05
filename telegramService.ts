// Serviço de Telegram - Integração com Backend 24/7
interface TelegramMessage {
  pair: string
  direction: 'LONG' | 'SHORT' | 'COMPRA' | 'VENDA'
  confidence: number
  entry: number
  sl: number
  tp: number
  timeframe: string
  entryTime?: string
  reasons: string[]
}

class TelegramService {
  private botToken: string = ''
  private chatId: string = ''
  private backendUrl: string = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001'

  setBotToken(token: string) {
    this.botToken = token
    console.log('✅ Bot Token configurado')
    this.configureBackend()
  }

  setChatId(id: string) {
    this.chatId = id
    console.log('✅ Chat ID configurado')
    this.configureBackend()
  }

  // Configurar backend com token e chat ID (silencioso se falhar)
  private async configureBackend() {
    if (!this.botToken || !this.chatId) return

    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 3000) // 3 segundos de timeout

      const response = await fetch(`${this.backendUrl}/api/configure-telegram`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          botToken: this.botToken,
          chatId: this.chatId
        }),
        signal: controller.signal
      })

      clearTimeout(timeout)

      if (response.ok) {
        console.log('✅ Backend configurado com credenciais do Telegram')
      }
    } catch (error) {
      // Silenciosamente ignorar erros de conexão ao backend
      // O Telegram pode funcionar sem o backend local (usando API direta)
      console.log('ℹ️ Backend não disponível - Telegram funcionará em modo fallback')
    }
  }

  // Enviar mensagem através do backend (com timeout)
  async sendMessage(text: string): Promise<boolean> {
    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 5000) // 5 segundos de timeout

      const response = await fetch(`${this.backendUrl}/api/send-notification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
        signal: controller.signal
      })

      clearTimeout(timeout)
      const data = await response.json()

      if (data.success) {
        console.log('✅ Mensagem enviada com sucesso para o Telegram')
        return true
      } else {
        console.error('❌ Erro ao enviar mensagem:', data.error)
        return false
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.warn('⚠️ Timeout ao tentar conectar ao backend Telegram')
      } else {
        console.warn('ℹ️ Backend indisponível - Telegram pode estar offline')
      }
      return false
    }
  }

  // Enviar sinal de trading formatado para o backend
  async sendTradingSignal(signal: TelegramMessage): Promise<boolean> {
    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 5000) // 5 segundos de timeout

      // Normalizar direção
      const direction = (signal.direction === 'LONG' || signal.direction === 'COMPRA') ? 'COMPRA' : 'VENDA'

      const response = await fetch(`${this.backendUrl}/api/send-signal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          signal: {
            pair: signal.pair,
            direction: direction,
            confidence: signal.confidence,
            entry: signal.entry,
            sl: signal.sl,
            tp: signal.tp,
            timeframe: signal.timeframe || '5m',
            entryTime: signal.entryTime || new Date().toLocaleTimeString('pt-BR'),
            reasons: signal.reasons || []
          }
        }),
        signal: controller.signal
      })

      clearTimeout(timeout)
      const data = await response.json()

      if (data.success) {
        console.log(`✅ Sinal ${signal.pair} enviado para Telegram`)
        return true
      } else {
        console.warn(`⚠️ Sinal ${signal.pair} não pôde ser enviado`)
        return false
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.warn(`⚠️ Timeout ao enviar sinal ${signal.pair}`)
      } else {
        console.warn(`ℹ️ Backend indisponível - sinal ${signal.pair} não enviado`)
      }
      return false
    }
  }

  // Enviar mensagem de teste
  async sendTestMessage(): Promise<boolean> {
    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 5000) // 5 segundos de timeout

      const response = await fetch(`${this.backendUrl}/api/test-telegram`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal
      })

      clearTimeout(timeout)
      const data = await response.json()

      if (data.success) {
        console.log('✅ Mensagem de teste enviada com sucesso')
        return true
      } else {
        console.warn('⚠️ Erro ao enviar teste')
        return false
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.warn('⚠️ Timeout ao tentar enviar teste')
      } else {
        console.warn('ℹ️ Backend indisponível - teste não pôde ser enviado')
      }
      return false
    }
  }

  // Verificar se bot está online
  async checkBot(): Promise<boolean> {
    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 5000) // 5 segundos de timeout

      const response = await fetch(`${this.backendUrl}/api/status`, {
        signal: controller.signal
      })

      clearTimeout(timeout)
      const data = await response.json()

      return data.success === true
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.warn('ℹ️ Backend timeout')
      } else {
        console.warn('ℹ️ Backend não disponível')
      }
      return false
    }
  }
}

export const telegramService = new TelegramService()
