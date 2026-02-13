import React, { createContext, useContext, useState, useCallback } from 'react'

export interface Signal {
  id: string
  timestamp: string
  pair: string
  direction: 'LONG' | 'SHORT'
  entry: number
  sl: number
  tp: number
  confidence: number
  timeframe: string
  status: 'OPEN' | 'WIN' | 'LOSS' | 'ACTIVE'
  pnl?: number
  exitPrice?: number
  exitTime?: string
  reason?: string
}

export interface Position {
  id: string
  signal: Signal
  entryTime: Date
  currentPrice: number
  pnl: number
  pnlPercent: number
  status: 'ACTIVE' | 'TAKE_PROFIT' | 'STOP_LOSS' | 'CLOSED'
  isForceChanging?: boolean
  forceChangeReason?: string
}

interface SignalContextType {
  signals: Signal[]
  openPositions: Position[]
  addSignal: (signal: Signal) => void
  enterPosition: (signal: Signal) => void
  closePosition: (positionId: string, exitPrice: number, reason: string) => void
  updatePositionPrice: (positionId: string, currentPrice: number) => void
  updateSignalStatus: (signalId: string, status: Signal['status'], pnl?: number) => void
}

const SignalContext = createContext<SignalContextType | undefined>(undefined)

export const SignalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [signals, setSignals] = useState<Signal[]>([
    {
      id: '1',
      timestamp: new Date().toISOString().substring(0, 19).replace('T', ' '),
      pair: 'BTCUSDT',
      direction: 'LONG',
      entry: 43200.50,
      sl: 43150.00,
      tp: 43350.00,
      confidence: 87,
      timeframe: '5m',
      status: 'OPEN',
      reason: 'Nova oportunidade detectada'
    },
    {
      id: '2',
      timestamp: new Date(Date.now() - 600000).toISOString().substring(0, 19).replace('T', ' '),
      pair: 'ETHUSDT',
      direction: 'SHORT',
      entry: 2635.80,
      sl: 2650.00,
      tp: 2620.00,
      confidence: 82,
      timeframe: '15m',
      status: 'OPEN',
      reason: 'Suporte rompido'
    },
    {
      id: '3',
      timestamp: new Date(Date.now() - 1800000).toISOString().substring(0, 19).replace('T', ' '),
      pair: 'BNBUSDT',
      direction: 'LONG',
      entry: 312.45,
      sl: 311.00,
      tp: 315.50,
      confidence: 79,
      timeframe: '5m',
      status: 'WIN',
      pnl: 3.05,
      exitPrice: 315.50,
      exitTime: new Date(Date.now() - 900000).toISOString().substring(0, 19).replace('T', ' '),
      reason: 'TP atingido'
    }
  ])
  
  const [openPositions, setOpenPositions] = useState<Position[]>([])

  const addSignal = useCallback((signal: Signal) => {
    setSignals(prev => [signal, ...prev])
  }, [])

  const enterPosition = useCallback((signal: Signal) => {
    const position: Position = {
      id: `pos_${Date.now()}`,
      signal: { ...signal, status: 'ACTIVE' },
      entryTime: new Date(),
      currentPrice: signal.entry,
      pnl: 0,
      pnlPercent: 0,
      status: 'ACTIVE'
    }
    setOpenPositions(prev => [position, ...prev])
    
    // Atualizar status do sinal para ACTIVE
    setSignals(prev =>
      prev.map(s => s.id === signal.id ? { ...s, status: 'ACTIVE' as const } : s)
    )
  }, [])

  const updatePositionPrice = useCallback((positionId: string, currentPrice: number) => {
    setOpenPositions(prev =>
      prev.map(pos => {
        if (pos.id === positionId) {
          const pnl = pos.signal.direction === 'LONG'
            ? currentPrice - pos.signal.entry
            : pos.signal.entry - currentPrice
          const pnlPercent = (pnl / pos.signal.entry) * 100

          let newStatus = pos.status
          if (pos.signal.direction === 'LONG' && currentPrice >= pos.signal.tp) {
            newStatus = 'TAKE_PROFIT'
          } else if (pos.signal.direction === 'SHORT' && currentPrice <= pos.signal.tp) {
            newStatus = 'TAKE_PROFIT'
          } else if (pos.signal.direction === 'LONG' && currentPrice <= pos.signal.sl) {
            newStatus = 'STOP_LOSS'
          } else if (pos.signal.direction === 'SHORT' && currentPrice >= pos.signal.sl) {
            newStatus = 'STOP_LOSS'
          }

          return {
            ...pos,
            currentPrice,
            pnl,
            pnlPercent,
            status: newStatus
          }
        }
        return pos
      })
    )
  }, [])

  const closePosition = useCallback((positionId: string, exitPrice: number, reason: string) => {
    setOpenPositions(prev =>
      prev.map(pos => {
        if (pos.id === positionId) {
          const pnl = pos.signal.direction === 'LONG'
            ? exitPrice - pos.signal.entry
            : pos.signal.entry - exitPrice
          const pnlPercent = (pnl / pos.signal.entry) * 100

          const status = pnlPercent > 0 ? 'WIN' : 'LOSS'
          
          // Atualizar sinal correspondente
          setSignals(prev =>
            prev.map(s =>
              s.id === pos.signal.id
                ? {
                    ...s,
                    status: status as any,
                    pnl: pnlPercent,
                    exitPrice,
                    exitTime: new Date().toISOString().substring(0, 19).replace('T', ' '),
                    reason
                  }
                : s
            )
          )

          return {
            ...pos,
            status: 'CLOSED' as const,
            currentPrice: exitPrice
          }
        }
        return pos
      })
    )
  }, [])

  const updateSignalStatus = useCallback((signalId: string, status: Signal['status'], pnl?: number) => {
    setSignals(prev =>
      prev.map(s =>
        s.id === signalId ? { ...s, status, ...(pnl !== undefined && { pnl }) } : s
      )
    )
  }, [])

  return (
    <SignalContext.Provider
      value={{
        signals,
        openPositions,
        addSignal,
        enterPosition,
        closePosition,
        updatePositionPrice,
        updateSignalStatus
      }}
    >
      {children}
    </SignalContext.Provider>
  )
}

export const useSignals = () => {
  const context = useContext(SignalContext)
  if (!context) {
    throw new Error('useSignals deve ser usado dentro de SignalProvider')
  }
  return context
}
