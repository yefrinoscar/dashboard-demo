"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BellRingIcon,
  BoxesIcon,
  CommandIcon,
  LayoutDashboardIcon,
  ReceiptTextIcon,
  UsersIcon,
} from "lucide-react"

import { useDemoData } from "@/components/demo-data-provider"
import { StatusBadge } from "@/components/dashboard/status-badge"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar"

const modules = [
  {
    title: "Resumen",
    href: "/dashboard",
    icon: LayoutDashboardIcon,
  },
  {
    title: "Clientes",
    href: "/dashboard/clientes",
    icon: UsersIcon,
  },
  {
    title: "Inventario",
    href: "/dashboard/inventario",
    icon: BoxesIcon,
  },
  {
    title: "Préstamos",
    href: "/dashboard/prestamos",
    icon: ReceiptTextIcon,
  },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const { cuotasVencidas, inventory, loans } = useDemoData()

  const stockBajo = inventory.filter(
    (item) => item.estado === "Stock bajo" || item.estado === "Sin stock"
  ).length
  const prestamosActivos = loans.filter((loan) => loan.estado !== "Pagado").length

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg" isActive tooltip="Inicio">
              <Link href="/dashboard">
                <div className="flex size-8 items-center justify-center rounded-3xl bg-primary text-primary-foreground">
                  <CommandIcon className="size-4" />
                </div>
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate font-semibold">Trylabs</span>
                  <span className="truncate text-xs text-muted-foreground">
                    Centro de cartera
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Operación</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {modules.map((item) => {
                const isActive =
                  item.href === "/dashboard"
                    ? pathname === item.href
                    : pathname.startsWith(item.href)

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                    >
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                    {item.title === "Inventario" && stockBajo > 0 && (
                      <SidebarMenuBadge>{stockBajo}</SidebarMenuBadge>
                    )}
                    {item.title === "Préstamos" && cuotasVencidas > 0 && (
                      <SidebarMenuBadge>{cuotasVencidas}</SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>Seguimiento</SidebarGroupLabel>
          <SidebarGroupContent className="space-y-3">
            <div className="rounded-4xl border border-border/60 bg-background/60 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Cartera viva
                </span>
                <BellRingIcon className="size-4 text-muted-foreground" />
              </div>
              <p className="text-2xl font-semibold">{prestamosActivos}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                préstamos con seguimiento activo
              </p>
            </div>
            <div className="rounded-4xl border border-border/60 bg-background/60 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Riesgo actual
                </span>
                <StatusBadge status={cuotasVencidas > 0 ? "En mora" : "Al día"} />
              </div>
              <p className="text-sm text-muted-foreground">
                {cuotasVencidas > 0
                  ? `${cuotasVencidas} cuota(s) vencida(s) requieren acción hoy.`
                  : "La cartera se mantiene estable esta jornada."}
              </p>
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="rounded-4xl border border-border/60 bg-background/60 p-4 text-sm">
          <p className="font-medium">Laura Campos</p>
          <p className="text-muted-foreground">Analista de cobranza</p>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
