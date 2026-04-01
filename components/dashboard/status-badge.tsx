import {
  CircleAlertIcon,
  CircleCheckBigIcon,
  Clock3Icon,
  PackageSearchIcon,
  ShieldAlertIcon,
  WalletCardsIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type {
  ClientStatus,
  InventoryStatus,
  LoanStatus,
} from "@/lib/demo-data"

type StatusValue = ClientStatus | InventoryStatus | LoanStatus

export function StatusBadge({ status }: { status: StatusValue }) {
  const config = {
    "Activo": {
      icon: CircleCheckBigIcon,
      className:
        "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    },
    "En seguimiento": {
      icon: Clock3Icon,
      className:
        "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    },
    "En riesgo": {
      icon: ShieldAlertIcon,
      className:
        "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    },
    "Disponible": {
      icon: PackageSearchIcon,
      className:
        "border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-300",
    },
    "Stock bajo": {
      icon: CircleAlertIcon,
      className:
        "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    },
    "Sin stock": {
      icon: ShieldAlertIcon,
      className:
        "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    },
    "Al día": {
      icon: CircleCheckBigIcon,
      className:
        "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    },
    Pendiente: {
      icon: Clock3Icon,
      className:
        "border-zinc-500/20 bg-zinc-500/10 text-zinc-700 dark:text-zinc-300",
    },
    Vencido: {
      icon: CircleAlertIcon,
      className:
        "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    },
    "En mora": {
      icon: ShieldAlertIcon,
      className:
        "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    },
    Pagado: {
      icon: WalletCardsIcon,
      className:
        "border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-300",
    },
  } satisfies Record<
    StatusValue,
    { icon: React.ComponentType<{ className?: string }>; className: string }
  >

  const { icon: Icon, className } = config[status]

  return (
    <Badge variant="outline" className={className}>
      <Icon className="size-3.5" />
      {status}
    </Badge>
  )
}
