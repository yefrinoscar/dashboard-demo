import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  format,
  isSameDay,
  parseISO,
  startOfDay,
  subDays,
  subMonths,
} from "date-fns"
import { es } from "date-fns/locale"

export type ClientStatus = "Activo" | "En seguimiento" | "En riesgo"
export type LoanStatus = "Al día" | "Pendiente" | "Vencido" | "En mora" | "Pagado"
export type InstallmentStatus = "Pendiente" | "Pagada" | "Vencida"
export type InventoryStatus = "Disponible" | "Stock bajo" | "Sin stock"
export type PaymentFrequency = "Mensual" | "Quincenal"

export type Client = {
  id: string
  nombre: string
  documento: string
  telefono: string
  email: string
  estado: ClientStatus
  score: number
  ciudad: string
  ultimaActividad: string
  notas?: string
  aceptaRecordatorios: boolean
}

export type Installment = {
  id: string
  numero: number
  monto: number
  fechaVencimiento: string
  estado: InstallmentStatus
  fechaPago?: string | null
}

export type Loan = {
  id: string
  codigo: string
  clientId: string
  monto: number
  tasa: number
  cuotas: number
  valorCuota: number
  saldoPendiente: number
  fechaInicio: string
  proximaFechaPago: string
  estado: LoanStatus
  frecuencia: PaymentFrequency
  recordatorios: boolean
  garantia?: string
  notas?: string
  cuotasPagadas: number
  cuotasVencidas: number
  installments: Installment[]
}

export type InventoryCategory =
  | "Tecnología"
  | "Papelería"
  | "Cobranza"
  | "Sucursal"

export type InventoryItem = {
  id: string
  nombre: string
  categoria: InventoryCategory
  sku: string
  stock: number
  stockMinimo: number
  valorUnitario: number
  estado: InventoryStatus
  ubicacion: string
  autoReposicion: boolean
}

export type DemoState = {
  clients: Client[]
  loans: Loan[]
  inventory: InventoryItem[]
}

export type CreateClientInput = Omit<Client, "id" | "ultimaActividad">
export type UpdateClientInput = Partial<CreateClientInput> & {
  ultimaActividad?: string
}

export type CreateInventoryInput = Omit<InventoryItem, "id" | "estado">
export type UpdateInventoryInput = Partial<CreateInventoryInput>

export type CreateLoanInput = {
  clientId: string
  monto: number
  tasa: number
  cuotas: number
  fechaInicio: string
  frecuencia: PaymentFrequency
  recordatorios: boolean
  garantia?: string
  notas?: string
  primeraCuotaPagada: boolean
}

type SeedLoanConfig = {
  code: string
  clientId: string
  amount: number
  rate: number
  installments: number
  startOffsetDays: number
  frequency: PaymentFrequency
  paymentPattern: Array<"paid" | "pending" | "overdue">
  reminders: boolean
  collateral?: string
  notes?: string
}

let runningId = 0

function nextId(prefix: string) {
  runningId += 1
  return `${prefix}-${runningId.toString(36)}`
}

function roundCurrency(value: number) {
  return Math.round(value * 100) / 100
}

function nextInventoryStatus(stock: number, stockMinimo: number): InventoryStatus {
  if (stock <= 0) {
    return "Sin stock"
  }

  if (stock <= stockMinimo) {
    return "Stock bajo"
  }

  return "Disponible"
}

function buildInstallments(config: SeedLoanConfig, referenceDate: Date) {
  const startDate = addDays(referenceDate, config.startOffsetDays)
  const total = config.amount * (1 + config.rate / 100)
  const installmentValue = roundCurrency(total / config.installments)

  const installments: Installment[] = config.paymentPattern.map(
    (pattern, index) => {
      const dueDate =
        config.frequency === "Mensual"
          ? addMonths(startDate, index + 1)
          : addDays(startDate, (index + 1) * 15)

      const paidAt =
        pattern === "paid"
          ? format(addDays(dueDate, index % 2 === 0 ? -2 : 0), "yyyy-MM-dd")
          : null

      return {
        id: nextId("cuota"),
        numero: index + 1,
        monto: installmentValue,
        fechaVencimiento: format(dueDate, "yyyy-MM-dd"),
        estado:
          pattern === "paid"
            ? "Pagada"
            : pattern === "overdue"
              ? "Vencida"
              : "Pendiente",
        fechaPago: paidAt,
      }
    }
  )

  return {
    startDate: format(startDate, "yyyy-MM-dd"),
    installmentValue,
    installments,
  }
}

export function recalculateLoan(loan: Loan): Loan {
  const today = startOfDay(new Date())

  const installments = loan.installments
    .map((installment): Installment => {
      if (installment.estado === "Pagada") {
        return installment
      }

      const dueDate = parseISO(installment.fechaVencimiento)
      const shouldBeOverdue = differenceInCalendarDays(today, dueDate) > 0

      return {
        ...installment,
        estado: shouldBeOverdue ? "Vencida" : "Pendiente",
      }
    })
    .sort((left, right) => left.numero - right.numero)

  const cuotasPagadas = installments.filter(
    (installment) => installment.estado === "Pagada"
  ).length
  const cuotasVencidas = installments.filter(
    (installment) => installment.estado === "Vencida"
  ).length
  const saldoPendiente = roundCurrency(
    installments
      .filter((installment) => installment.estado !== "Pagada")
      .reduce((sum, installment) => sum + installment.monto, 0)
  )
  const nextInstallment =
    installments.find((installment) => installment.estado !== "Pagada") ??
    installments.at(-1)

  let estado: LoanStatus = "Pendiente"

  if (saldoPendiente <= 0) {
    estado = "Pagado"
  } else if (cuotasVencidas > 1) {
    estado = "En mora"
  } else if (cuotasVencidas === 1) {
    estado = "Vencido"
  } else if (cuotasPagadas > 0) {
    estado = "Al día"
  }

  return {
    ...loan,
    installments,
    saldoPendiente,
    cuotasPagadas,
    cuotasVencidas,
    proximaFechaPago:
      nextInstallment?.fechaVencimiento ??
      installments.at(-1)?.fechaVencimiento ??
      loan.fechaInicio,
    estado,
  }
}

function buildSeedLoan(config: SeedLoanConfig, referenceDate: Date): Loan {
  const { startDate, installmentValue, installments } = buildInstallments(
    config,
    referenceDate
  )

  return recalculateLoan({
    id: nextId("prestamo"),
    codigo: config.code,
    clientId: config.clientId,
    monto: config.amount,
    tasa: config.rate,
    cuotas: config.installments,
    valorCuota: installmentValue,
    saldoPendiente: 0,
    fechaInicio: startDate,
    proximaFechaPago: startDate,
    estado: "Pendiente",
    frecuencia: config.frequency,
    recordatorios: config.reminders,
    garantia: config.collateral,
    notas: config.notes,
    cuotasPagadas: 0,
    cuotasVencidas: 0,
    installments,
  })
}

export function createDemoState(referenceDate = new Date()): DemoState {
  runningId = 0

  const clients: Client[] = [
    {
      id: nextId("cliente"),
      nombre: "María Fernanda Rojas",
      documento: "DNI 73458219",
      telefono: "+51 991 204 118",
      email: "maria.rojas@demo.pe",
      estado: "Activo",
      score: 92,
      ciudad: "Lima",
      ultimaActividad: format(subDays(referenceDate, 1), "yyyy-MM-dd"),
      notas: "Paga puntualmente y suele adelantar una cuota.",
      aceptaRecordatorios: true,
    },
    {
      id: nextId("cliente"),
      nombre: "Carlos Gutiérrez",
      documento: "DNI 48290154",
      telefono: "+51 964 900 211",
      email: "carlos.gutierrez@demo.pe",
      estado: "En seguimiento",
      score: 74,
      ciudad: "Arequipa",
      ultimaActividad: format(subDays(referenceDate, 2), "yyyy-MM-dd"),
      notas: "Solicita refinanciamiento si acumula dos cuotas atrasadas.",
      aceptaRecordatorios: true,
    },
    {
      id: nextId("cliente"),
      nombre: "Rosa Palomino",
      documento: "DNI 61542387",
      telefono: "+51 987 451 993",
      email: "rosa.palomino@demo.pe",
      estado: "En riesgo",
      score: 58,
      ciudad: "Cusco",
      ultimaActividad: format(subDays(referenceDate, 4), "yyyy-MM-dd"),
      notas: "Acumula mora recurrente desde el trimestre anterior.",
      aceptaRecordatorios: false,
    },
    {
      id: nextId("cliente"),
      nombre: "Juan Diego Pérez",
      documento: "DNI 41320876",
      telefono: "+51 955 004 001",
      email: "juan.perez@demo.pe",
      estado: "Activo",
      score: 81,
      ciudad: "Piura",
      ultimaActividad: format(subDays(referenceDate, 5), "yyyy-MM-dd"),
      notas: "Cliente corporativo de ticket medio alto.",
      aceptaRecordatorios: true,
    },
    {
      id: nextId("cliente"),
      nombre: "Lucía Salazar",
      documento: "DNI 76219903",
      telefono: "+51 950 345 670",
      email: "lucia.salazar@demo.pe",
      estado: "En seguimiento",
      score: 69,
      ciudad: "Trujillo",
      ultimaActividad: format(subDays(referenceDate, 3), "yyyy-MM-dd"),
      notas: "Prefiere pagos quincenales y contacto por WhatsApp.",
      aceptaRecordatorios: true,
    },
    {
      id: nextId("cliente"),
      nombre: "Miguel Ángel León",
      documento: "DNI 55900218",
      telefono: "+51 940 887 445",
      email: "miguel.leon@demo.pe",
      estado: "Activo",
      score: 88,
      ciudad: "Chiclayo",
      ultimaActividad: format(subDays(referenceDate, 7), "yyyy-MM-dd"),
      notas: "Ya liquidó un préstamo anterior sin mora.",
      aceptaRecordatorios: true,
    },
  ]

  const inventory: InventoryItem[] = [
    {
      id: nextId("inventario"),
      nombre: "Terminal POS inalámbrico",
      categoria: "Tecnología",
      sku: "POS-001",
      stock: 5,
      stockMinimo: 2,
      valorUnitario: 1450,
      estado: "Disponible",
      ubicacion: "Sede Lima",
      autoReposicion: true,
    },
    {
      id: nextId("inventario"),
      nombre: "Impresora térmica",
      categoria: "Tecnología",
      sku: "IMP-204",
      stock: 2,
      stockMinimo: 2,
      valorUnitario: 590,
      estado: "Stock bajo",
      ubicacion: "Sede Arequipa",
      autoReposicion: true,
    },
    {
      id: nextId("inventario"),
      nombre: "Formularios de contrato",
      categoria: "Papelería",
      sku: "DOC-330",
      stock: 18,
      stockMinimo: 10,
      valorUnitario: 6.5,
      estado: "Disponible",
      ubicacion: "Archivo central",
      autoReposicion: false,
    },
    {
      id: nextId("inventario"),
      nombre: "Sellos de cobranza",
      categoria: "Cobranza",
      sku: "COB-102",
      stock: 1,
      stockMinimo: 3,
      valorUnitario: 48,
      estado: "Stock bajo",
      ubicacion: "Sede Trujillo",
      autoReposicion: true,
    },
    {
      id: nextId("inventario"),
      nombre: "Archivadores metálicos",
      categoria: "Sucursal",
      sku: "ARC-221",
      stock: 0,
      stockMinimo: 1,
      valorUnitario: 220,
      estado: "Sin stock",
      ubicacion: "Sede Cusco",
      autoReposicion: false,
    },
  ]

  const loans = [
    buildSeedLoan(
      {
        code: "PR-2401",
        clientId: clients[0].id,
        amount: 5400,
        rate: 12,
        installments: 6,
        startOffsetDays: -120,
        frequency: "Mensual",
        paymentPattern: [
          "paid",
          "paid",
          "paid",
          "pending",
          "pending",
          "pending",
        ],
        reminders: true,
        collateral: "Laptop HP EliteBook",
        notes: "Crédito comercial para capital de trabajo.",
      },
      referenceDate
    ),
    buildSeedLoan(
      {
        code: "PR-2402",
        clientId: clients[1].id,
        amount: 3200,
        rate: 18,
        installments: 8,
        startOffsetDays: -110,
        frequency: "Quincenal",
        paymentPattern: [
          "paid",
          "paid",
          "paid",
          "overdue",
          "pending",
          "pending",
          "pending",
          "pending",
        ],
        reminders: true,
        collateral: "Motocicleta lineal",
        notes: "Cliente pidió contacto antes del vencimiento.",
      },
      referenceDate
    ),
    buildSeedLoan(
      {
        code: "PR-2403",
        clientId: clients[2].id,
        amount: 4700,
        rate: 22,
        installments: 7,
        startOffsetDays: -150,
        frequency: "Mensual",
        paymentPattern: [
          "paid",
          "paid",
          "overdue",
          "overdue",
          "pending",
          "pending",
          "pending",
        ],
        reminders: false,
        collateral: "Equipo de sonido profesional",
        notes: "Se requiere seguimiento cercano esta semana.",
      },
      referenceDate
    ),
    buildSeedLoan(
      {
        code: "PR-2404",
        clientId: clients[3].id,
        amount: 2800,
        rate: 10,
        installments: 4,
        startOffsetDays: -90,
        frequency: "Mensual",
        paymentPattern: ["paid", "paid", "paid", "paid"],
        reminders: true,
        collateral: "Sin garantía",
        notes: "Préstamo ya liquidado.",
      },
      referenceDate
    ),
    buildSeedLoan(
      {
        code: "PR-2405",
        clientId: clients[4].id,
        amount: 3900,
        rate: 16,
        installments: 6,
        startOffsetDays: -75,
        frequency: "Quincenal",
        paymentPattern: ["paid", "paid", "pending", "pending", "pending", "pending"],
        reminders: true,
        collateral: "Celular de gama alta",
        notes: "Cliente cumplidor, prefiere pagos después de quincena.",
      },
      referenceDate
    ),
    buildSeedLoan(
      {
        code: "PR-2406",
        clientId: clients[5].id,
        amount: 6100,
        rate: 14,
        installments: 8,
        startOffsetDays: -45,
        frequency: "Mensual",
        paymentPattern: [
          "paid",
          "pending",
          "pending",
          "pending",
          "pending",
          "pending",
          "pending",
          "pending",
        ],
        reminders: true,
        collateral: "Pickup Toyota Hilux",
        notes: "Ticket alto, seguimiento prioritario.",
      },
      referenceDate
    ),
  ]

  return {
    clients,
    loans,
    inventory: inventory.map((item) => ({
      ...item,
      estado: nextInventoryStatus(item.stock, item.stockMinimo),
    })),
  }
}

export function createLoanFromInput(input: CreateLoanInput): Loan {
  const startDate = parseISO(input.fechaInicio)
  const total = input.monto * (1 + input.tasa / 100)
  const installmentAmount = roundCurrency(total / input.cuotas)

  const installments = Array.from({ length: input.cuotas }, (_, index) => {
    const dueDate =
      input.frecuencia === "Mensual"
        ? addMonths(startDate, index + 1)
        : addDays(startDate, (index + 1) * 15)

    const isPaid = input.primeraCuotaPagada && index === 0

    return {
      id: nextId("cuota"),
      numero: index + 1,
      monto: installmentAmount,
      fechaVencimiento: format(dueDate, "yyyy-MM-dd"),
      estado: isPaid ? "Pagada" : "Pendiente",
      fechaPago: isPaid ? format(startDate, "yyyy-MM-dd") : null,
    } satisfies Installment
  })

  const monthCode = format(new Date(), "MMyy")

  return recalculateLoan({
    id: nextId("prestamo"),
    codigo: `PR-${monthCode}-${runningId.toString(36).toUpperCase()}`,
    clientId: input.clientId,
    monto: input.monto,
    tasa: input.tasa,
    cuotas: input.cuotas,
    valorCuota: installmentAmount,
    saldoPendiente: 0,
    fechaInicio: input.fechaInicio,
    proximaFechaPago: input.fechaInicio,
    estado: "Pendiente",
    frecuencia: input.frecuencia,
    recordatorios: input.recordatorios,
    garantia: input.garantia,
    notas: input.notas,
    cuotasPagadas: 0,
    cuotasVencidas: 0,
    installments,
  })
}

export function updateLoanFromInput(
  currentLoan: Loan,
  input: Partial<CreateLoanInput>
) {
  const nextValues = {
    clientId: input.clientId ?? currentLoan.clientId,
    monto: input.monto ?? currentLoan.monto,
    tasa: input.tasa ?? currentLoan.tasa,
    cuotas: input.cuotas ?? currentLoan.cuotas,
    fechaInicio: input.fechaInicio ?? currentLoan.fechaInicio,
    frecuencia: input.frecuencia ?? currentLoan.frecuencia,
    recordatorios: input.recordatorios ?? currentLoan.recordatorios,
    garantia: input.garantia ?? currentLoan.garantia,
    notas: input.notas ?? currentLoan.notas,
  }

  const startDate = parseISO(nextValues.fechaInicio)
  const total = nextValues.monto * (1 + nextValues.tasa / 100)
  const installmentAmount = roundCurrency(total / nextValues.cuotas)

  const installments = Array.from({ length: nextValues.cuotas }, (_, index) => {
    const dueDate =
      nextValues.frecuencia === "Mensual"
        ? addMonths(startDate, index + 1)
        : addDays(startDate, (index + 1) * 15)

    const existingInstallment = currentLoan.installments.find(
      (installment) => installment.numero === index + 1
    )

    const isPaid =
      index === 0 && input.primeraCuotaPagada !== undefined
        ? input.primeraCuotaPagada
        : existingInstallment?.estado === "Pagada"

    return {
      id: existingInstallment?.id ?? nextId("cuota"),
      numero: index + 1,
      monto: installmentAmount,
      fechaVencimiento: format(dueDate, "yyyy-MM-dd"),
      estado: isPaid ? "Pagada" : "Pendiente",
      fechaPago: isPaid
        ? existingInstallment?.fechaPago ?? format(startDate, "yyyy-MM-dd")
        : null,
    } satisfies Installment
  })

  return recalculateLoan({
    ...currentLoan,
    clientId: nextValues.clientId,
    monto: nextValues.monto,
    tasa: nextValues.tasa,
    cuotas: nextValues.cuotas,
    valorCuota: installmentAmount,
    fechaInicio: nextValues.fechaInicio,
    frecuencia: nextValues.frecuencia,
    recordatorios: nextValues.recordatorios,
    garantia: nextValues.garantia,
    notas: nextValues.notas,
    installments,
  })
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    maximumFractionDigits: 2,
  })
    .format(value)
    .replaceAll("\u00A0", " ")
    .replaceAll("\u202F", " ")
}

export function formatShortDate(date: string | Date) {
  const currentDate = typeof date === "string" ? parseISO(date) : date
  return format(currentDate, "d MMM", { locale: es })
}

export function formatLongDate(date: string | Date) {
  const currentDate = typeof date === "string" ? parseISO(date) : date
  return format(currentDate, "d 'de' MMMM, yyyy", { locale: es })
}

export function daysUntil(date: string | Date) {
  const currentDate = typeof date === "string" ? parseISO(date) : date
  return differenceInCalendarDays(startOfDay(currentDate), startOfDay(new Date()))
}

export function getCollectionChartData(loans: Loan[]) {
  return Array.from({ length: 6 }, (_, index) => {
    const monthDate = subMonths(new Date(), 5 - index)
    const label = format(monthDate, "MMM", { locale: es })

    const pagado = roundCurrency(
      loans
        .flatMap((loan) => loan.installments)
        .filter(
          (installment) =>
            installment.fechaPago &&
            parseISO(installment.fechaPago).getMonth() === monthDate.getMonth() &&
            parseISO(installment.fechaPago).getFullYear() === monthDate.getFullYear()
        )
        .reduce((sum, installment) => sum + installment.monto, 0)
    )

    const proyectado = roundCurrency(
      loans
        .flatMap((loan) => loan.installments)
        .filter((installment) => {
          const dueDate = parseISO(installment.fechaVencimiento)
          return (
            dueDate.getMonth() === monthDate.getMonth() &&
            dueDate.getFullYear() === monthDate.getFullYear()
          )
        })
        .reduce((sum, installment) => sum + installment.monto, 0)
    )

    return {
      mes: label,
      pagado,
      proyectado,
    }
  })
}

export function getLoanCompletion(loan: Loan) {
  if (loan.cuotas <= 0) {
    return 0
  }

  return Math.round((loan.cuotasPagadas / loan.cuotas) * 100)
}

export function getUpcomingInstallments(loans: Loan[]) {
  return loans
    .flatMap((loan) =>
      loan.installments
        .filter((installment) => installment.estado !== "Pagada")
        .map((installment) => ({
          loanId: loan.id,
          loanCode: loan.codigo,
          clientId: loan.clientId,
          installment,
        }))
    )
    .sort(
      (left, right) =>
        parseISO(left.installment.fechaVencimiento).getTime() -
        parseISO(right.installment.fechaVencimiento).getTime()
    )
}

export function getInstallmentsForDate(loans: Loan[], date: Date) {
  return loans.flatMap((loan) =>
    loan.installments
      .filter((installment) =>
        isSameDay(parseISO(installment.fechaVencimiento), date)
      )
      .map((installment) => ({
        loanId: loan.id,
        loanCode: loan.codigo,
        clientId: loan.clientId,
        installment,
      }))
  )
}
