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
  }

  setChatId(id: string) {
    this.chatId = id
    console.log('✅ Chat ID configurado')
  }

  // Método auxiliar seguro para POST (NUNCA lança erros)
  private safePost(url: string, data: any): Promise<any> {
    return new Promise((resolve) => {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 3000)

        fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
          signal: controller.signal
        })
          .then((response) => {
            clearTimeout(timeoutId)
            resolve(response)
          })
          .catch(() => {
            clearTimeout(timeoutId)
            resolve(null)
          })
      } catch (error) {
        resolve(null)
      }
    })
  }

  // Método auxiliar seguro para GET (NUNCA lança erros)
  private safeGet(url: string): Promise<any> {
    return new Promise((resolve) => {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 3000)

        fetch(url, {
          signal: controller.signal
        })
          .then((response) => {
            clearTimeout(timeoutId)
            resolve(response)
          })
          .catch(() => {
            clearTimeout(timeoutId)
            resolve(null)
          })
      } catch (error) {
        resolve(null)
      }
    })
  }

  // Enviar mensagem através do backend (SEGURO)
  async sendMessage(text: string): Promise<boolean> {
    const response = await this.safePost(`${this.backendUrl}/api/send-notification`, { message: text })
    if (!response) return false

    try {
      const data = await response.json()
      if (data.success) {
        console.log('✅ Mensagem enviada para Telegram')
        return true
      }
    } catch {
      // Ignorar erro de parsing
    }
    return false
  }

  // Enviar sinal de trading (SEGURO)
  async sendTradingSignal(signal: TelegramMessage): Promise<boolean> {
    const direction = (signal.direction === 'LONG' || signal.direction === 'COMPRA') ? 'COMPRA' : 'VENDA'
    
    const response = await this.safePost(`${this.backendUrl}/api/send-signal`, {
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
    })

    if (!response) return false

    try {
      const data = await response.json()
      if (data.success) {
        console.log(`✅ Sinal ${signal.pair} enviado para Telegram`)
        return true
      }
    } catch {
      // Ignorar erro de parsing
    }
    return false
  }

  // Enviar mensagem de teste (SEGURO)
  async sendTestMessage(): Promise<boolean> {
    const response = await this.safePost(`${this.backendUrl}/api/test-telegram`, {})
    if (!response) return false

    try {
      const data = await response.json()
      if (data.success) {
        console.log('✅ Mensagem de teste enviada')
        return true
      }
    } catch {
      // Ignorar erro de parsing
    }
    return false
  }

  // Verificar se bot está online (SEGURO)
  async checkBot(): Promise<boolean> {
    const response = await this.safeGet(`${this.backendUrl}/api/status`)
    if (!response) return false

    try {
      const data = await response.json()
      return data.success === true
    } catch {
      return false
    }
  }
}

export const telegramService = new TelegramService()
