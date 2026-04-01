"use client"

import * as React from "react"
import {
  ArrowUpRightIcon,
  FolderKanbanIcon,
  ReceiptTextIcon,
  SearchIcon,
  UsersIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"

import { useDemoData } from "@/components/demo-data-provider"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"

export function SearchCommand() {
  const router = useRouter()
  const { clients, proximosPagos } = useDemoData()
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((currentOpen) => !currentOpen)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  const clientsWithActivity = clients.filter((client) =>
    proximosPagos.some((payment) => payment.clientId === client.id)
  )

  return (
    <>
      <button
        type="button"
        className="hidden h-9 min-w-[320px] items-center justify-between gap-3 rounded-4xl border border-border bg-background px-3 text-sm text-muted-foreground shadow-sm ring-1 ring-transparent transition hover:text-foreground md:inline-flex lg:min-w-[360px]"
        onClick={() => setOpen(true)}
      >
        <span className="flex items-center gap-2">
          <SearchIcon className="size-4" />
          Buscar cliente, cuota o ruta
        </span>
        <kbd className="rounded-full bg-muted px-2 py-0.5 text-[11px]">⌘K</kbd>
      </button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Buscar"
        description="Navega por el dashboard o encuentra clientes con pagos próximos."
      >
        <Command>
          <CommandInput placeholder="Busca por módulo, cliente o alerta..." />
          <CommandList>
            <CommandEmpty>No encontramos resultados.</CommandEmpty>
            <CommandGroup heading="Navegación">
              <CommandItem
                onSelect={() => {
                  router.push("/dashboard")
                  setOpen(false)
                }}
              >
                <FolderKanbanIcon />
                Resumen ejecutivo
                <CommandShortcut>G R</CommandShortcut>
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  router.push("/dashboard/clientes")
                  setOpen(false)
                }}
              >
                <UsersIcon />
                Clientes
                <CommandShortcut>G C</CommandShortcut>
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  router.push("/dashboard/inventario")
                  setOpen(false)
                }}
              >
                <ReceiptTextIcon />
                Inventario
                <CommandShortcut>G I</CommandShortcut>
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  router.push("/dashboard/prestamos")
                  setOpen(false)
                }}
              >
                <ArrowUpRightIcon />
                Préstamos
                <CommandShortcut>G P</CommandShortcut>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Clientes con actividad">
              {clientsWithActivity.slice(0, 5).map((client) => (
                <CommandItem
                  key={client.id}
                  onSelect={() => {
                    router.push("/dashboard/prestamos")
                    setOpen(false)
                  }}
                >
                  <UsersIcon />
                  {client.nombre}
                  <CommandShortcut>{client.ciudad}</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}
