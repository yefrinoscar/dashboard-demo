"use client"

import * as React from "react"

import {
  createDemoState,
  createLoanFromInput,
  getCollectionChartData,
  getInstallmentsForDate,
  getLoanCompletion,
  getUpcomingInstallments,
  recalculateLoan,
  updateLoanFromInput,
  type Client,
  type CreateClientInput,
  type CreateInventoryInput,
  type CreateLoanInput,
  type DemoState,
  type InventoryItem,
  type Loan,
  type UpdateClientInput,
  type UpdateInventoryInput,
} from "@/lib/demo-data"

type DemoDataContextValue = {
  clients: Client[]
  inventory: InventoryItem[]
  loans: Loan[]
  totalInventoryValue: number
  carteraActiva: number
  cobradoEsteMes: number
  cuotasVencidas: number
  totalPrestamosActivos: number
  clientesEnRiesgo: Client[]
  proximosPagos: Array<{
    loanId: string
    loanCode: string
    clientId: string
    installment: Loan["installments"][number]
  }>
  cobranzaChart: Array<{
    mes: string
    pagado: number
    proyectado: number
  }>
  getLoanCompletion: (loan: Loan) => number
  getInstallmentsForDate: (date: Date) => Array<{
    loanId: string
    loanCode: string
    clientId: string
    installment: Loan["installments"][number]
  }>
  addClient: (input: CreateClientInput) => void
  updateClient: (clientId: string, input: UpdateClientInput) => void
  addInventoryItem: (input: CreateInventoryInput) => void
  updateInventoryItem: (itemId: string, input: UpdateInventoryInput) => void
  deleteInventoryItem: (itemId: string) => void
  addLoan: (input: CreateLoanInput) => void
  updateLoan: (loanId: string, input: Partial<CreateLoanInput>) => void
  deleteLoan: (loanId: string) => void
  setInstallmentStatus: (
    loanId: string,
    installmentId: string,
    status: "Pagada" | "Pendiente"
  ) => void
}

const DemoDataContext = React.createContext<DemoDataContextValue | null>(null)

function normalizeInventoryState(item: InventoryItem): InventoryItem {
  if (item.stock <= 0) {
    return {
      ...item,
      estado: "Sin stock",
    }
  }

  if (item.stock <= item.stockMinimo) {
    return {
      ...item,
      estado: "Stock bajo",
    }
  }

  return {
    ...item,
    estado: "Disponible",
  }
}

export function DemoDataProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [state, setState] = React.useState<DemoState>(() => createDemoState())

  const addClient = React.useCallback((input: CreateClientInput) => {
    setState((currentState) => ({
      ...currentState,
      clients: [
        {
          id: `cliente-${crypto.randomUUID()}`,
          ...input,
          estado: input.estado ?? "Activo",
          ultimaActividad: new Date().toISOString().slice(0, 10),
        },
        ...currentState.clients,
      ],
    }))
  }, [])

  const updateClient = React.useCallback(
    (clientId: string, input: UpdateClientInput) => {
      setState((currentState) => ({
        ...currentState,
        clients: currentState.clients.map((client) =>
          client.id === clientId
            ? {
                ...client,
                ...input,
                ultimaActividad:
                  input.ultimaActividad ?? new Date().toISOString().slice(0, 10),
              }
            : client
        ),
      }))
    },
    []
  )

  const addInventoryItem = React.useCallback((input: CreateInventoryInput) => {
    setState((currentState) => ({
      ...currentState,
      inventory: [
        normalizeInventoryState({
          id: `item-${crypto.randomUUID()}`,
          estado: "Disponible",
          ...input,
        }),
        ...currentState.inventory,
      ],
    }))
  }, [])

  const updateInventoryItem = React.useCallback(
    (itemId: string, input: UpdateInventoryInput) => {
      setState((currentState) => ({
        ...currentState,
        inventory: currentState.inventory.map((item) =>
          item.id === itemId
            ? normalizeInventoryState({
                ...item,
                ...input,
              })
            : item
        ),
      }))
    },
    []
  )

  const deleteInventoryItem = React.useCallback((itemId: string) => {
    setState((currentState) => ({
      ...currentState,
      inventory: currentState.inventory.filter((item) => item.id !== itemId),
    }))
  }, [])

  const addLoan = React.useCallback((input: CreateLoanInput) => {
    setState((currentState) => ({
      ...currentState,
      loans: [createLoanFromInput(input), ...currentState.loans],
    }))
  }, [])

  const updateLoan = React.useCallback(
    (loanId: string, input: Partial<CreateLoanInput>) => {
      setState((currentState) => ({
        ...currentState,
        loans: currentState.loans.map((loan) => {
          if (loan.id !== loanId) {
            return loan
          }

          return updateLoanFromInput(loan, input)
        }),
      }))
    },
    []
  )

  const deleteLoan = React.useCallback((loanId: string) => {
    setState((currentState) => ({
      ...currentState,
      loans: currentState.loans.filter((loan) => loan.id !== loanId),
    }))
  }, [])

  const setInstallmentStatus = React.useCallback(
    (loanId: string, installmentId: string, status: "Pagada" | "Pendiente") => {
      setState((currentState) => ({
        ...currentState,
        loans: currentState.loans.map((loan) => {
          if (loan.id !== loanId) {
            return loan
          }

          return recalculateLoan({
            ...loan,
            installments: loan.installments.map((installment) =>
              installment.id === installmentId
                ? {
                    ...installment,
                    estado: status,
                    fechaPago:
                      status === "Pagada"
                        ? new Date().toISOString().slice(0, 10)
                        : null,
                  }
                : installment
            ),
          })
        }),
      }))
    },
    []
  )

  const value = React.useMemo<DemoDataContextValue>(() => {
    const totalInventoryValue = state.inventory.reduce(
      (sum, item) => sum + item.stock * item.valorUnitario,
      0
    )

    const carteraActiva = state.loans
      .filter((loan) => loan.estado !== "Pagado")
      .reduce((sum, loan) => sum + loan.saldoPendiente, 0)

    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()

    const cobradoEsteMes = state.loans
      .flatMap((loan) => loan.installments)
      .filter((installment) => installment.fechaPago)
      .filter((installment) => {
        const paidAt = new Date(installment.fechaPago!)
        return (
          paidAt.getMonth() === currentMonth &&
          paidAt.getFullYear() === currentYear
        )
      })
      .reduce((sum, installment) => sum + installment.monto, 0)

    const cuotasVencidas = state.loans.reduce(
      (sum, loan) => sum + loan.cuotasVencidas,
      0
    )

    const clientIdsAtRisk = new Set(
      state.loans
        .filter((loan) => loan.estado === "Vencido" || loan.estado === "En mora")
        .map((loan) => loan.clientId)
    )

    return {
      clients: state.clients,
      inventory: state.inventory,
      loans: state.loans,
      totalInventoryValue,
      carteraActiva,
      cobradoEsteMes,
      cuotasVencidas,
      totalPrestamosActivos: state.loans.filter((loan) => loan.estado !== "Pagado")
        .length,
      clientesEnRiesgo: state.clients.filter((client) =>
        clientIdsAtRisk.has(client.id)
      ),
      proximosPagos: getUpcomingInstallments(state.loans).slice(0, 8),
      cobranzaChart: getCollectionChartData(state.loans),
      getLoanCompletion,
      getInstallmentsForDate: (date) => getInstallmentsForDate(state.loans, date),
      addClient,
      updateClient,
      addInventoryItem,
      updateInventoryItem,
      deleteInventoryItem,
      addLoan,
      updateLoan,
      deleteLoan,
      setInstallmentStatus,
    }
  }, [
    state,
    addClient,
    updateClient,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    addLoan,
    updateLoan,
    deleteLoan,
    setInstallmentStatus,
  ])

  return (
    <DemoDataContext.Provider value={value}>{children}</DemoDataContext.Provider>
  )
}

export function useDemoData() {
  const context = React.useContext(DemoDataContext)

  if (!context) {
    throw new Error("useDemoData must be used within DemoDataProvider.")
  }

  return context
}
