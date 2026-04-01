"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { useDemoData } from "@/components/demo-data-provider"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import type { InventoryItem } from "@/lib/demo-data"

const inventoryCategories = [
  "Tecnología",
  "Papelería",
  "Cobranza",
  "Sucursal",
] as const

const inventorySchema = z.object({
  nombre: z.string().min(3, "Ingresa un nombre claro."),
  categoria: z.enum(inventoryCategories),
  sku: z.string().min(3, "Ingresa un SKU."),
  stock: z.coerce.number().min(0, "El stock no puede ser negativo."),
  stockMinimo: z.coerce.number().min(0, "El mínimo no puede ser negativo."),
  valorUnitario: z.coerce.number().positive("Ingresa un valor unitario válido."),
  ubicacion: z.string().min(2, "Ingresa una ubicación."),
  autoReposicion: z.boolean(),
})

type InventoryFormInput = z.input<typeof inventorySchema>
type InventoryFormValues = z.output<typeof inventorySchema>

function getDefaultValues(item?: InventoryItem): InventoryFormInput {
  return {
    nombre: item?.nombre ?? "",
    categoria: item?.categoria ?? "Tecnología",
    sku: item?.sku ?? "",
    stock: item?.stock ?? 0,
    stockMinimo: item?.stockMinimo ?? 1,
    valorUnitario: item?.valorUnitario ?? 1,
    ubicacion: item?.ubicacion ?? "",
    autoReposicion: item?.autoReposicion ?? true,
  }
}

export function InventoryFormDialog({
  item,
  trigger,
}: {
  item?: InventoryItem
  trigger: React.ReactNode
}) {
  const { addInventoryItem, updateInventoryItem } = useDemoData()
  const [open, setOpen] = React.useState(false)
  const [isPending, startTransition] = React.useTransition()
  const form = useForm<InventoryFormInput, undefined, InventoryFormValues>({
    resolver: zodResolver(inventorySchema),
    defaultValues: getDefaultValues(item),
  })

  React.useEffect(() => {
    if (open) {
      form.reset(getDefaultValues(item))
    }
  }, [form, item, open])

  function handleSubmit(values: InventoryFormValues) {
    startTransition(() => {
      if (item) {
        updateInventoryItem(item.id, values)
        toast.success("Activo actualizado", {
          description: "El inventario refleja el cambio de stock y reposición.",
        })
      } else {
        addInventoryItem(values)
        toast.success("Activo agregado", {
          description: "El nuevo activo ya forma parte del inventario demo.",
        })
      }

      setOpen(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {item ? "Editar inventario" : "Nuevo activo de inventario"}
          </DialogTitle>
          <DialogDescription>
            Registra stock, ubicación y política de reposición para el equipo de
            operación.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          <FieldGroup className="grid gap-4 md:grid-cols-2">
            <Field data-invalid={Boolean(form.formState.errors.nombre)}>
              <FieldLabel htmlFor="item-nombre">Nombre</FieldLabel>
              <FieldContent>
                <Input
                  id="item-nombre"
                  placeholder="Terminal POS inalámbrico"
                  aria-invalid={Boolean(form.formState.errors.nombre)}
                  {...form.register("nombre")}
                />
                <FieldError errors={[form.formState.errors.nombre]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.categoria)}>
              <FieldLabel>Categoría</FieldLabel>
              <FieldContent>
                <Controller
                  control={form.control}
                  name="categoria"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecciona una categoría" />
                      </SelectTrigger>
                      <SelectContent>
                        {inventoryCategories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[form.formState.errors.categoria]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.sku)}>
              <FieldLabel htmlFor="item-sku">SKU</FieldLabel>
              <FieldContent>
                <Input
                  id="item-sku"
                  placeholder="POS-001"
                  aria-invalid={Boolean(form.formState.errors.sku)}
                  {...form.register("sku")}
                />
                <FieldError errors={[form.formState.errors.sku]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.ubicacion)}>
              <FieldLabel htmlFor="item-ubicacion">Ubicación</FieldLabel>
              <FieldContent>
                <Input
                  id="item-ubicacion"
                  placeholder="Sede Lima"
                  aria-invalid={Boolean(form.formState.errors.ubicacion)}
                  {...form.register("ubicacion")}
                />
                <FieldError errors={[form.formState.errors.ubicacion]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.stock)}>
              <FieldLabel htmlFor="item-stock">Stock actual</FieldLabel>
              <FieldContent>
                <Input
                  id="item-stock"
                  type="number"
                  min={0}
                  aria-invalid={Boolean(form.formState.errors.stock)}
                  {...form.register("stock")}
                />
                <FieldError errors={[form.formState.errors.stock]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.stockMinimo)}>
              <FieldLabel htmlFor="item-stock-minimo">Stock mínimo</FieldLabel>
              <FieldContent>
                <Input
                  id="item-stock-minimo"
                  type="number"
                  min={0}
                  aria-invalid={Boolean(form.formState.errors.stockMinimo)}
                  {...form.register("stockMinimo")}
                />
                <FieldError errors={[form.formState.errors.stockMinimo]} />
              </FieldContent>
            </Field>

            <Field
              className="md:col-span-2"
              data-invalid={Boolean(form.formState.errors.valorUnitario)}
            >
              <FieldLabel htmlFor="item-valor">Valor unitario</FieldLabel>
              <FieldContent>
                <Input
                  id="item-valor"
                  type="number"
                  min={0}
                  step="0.01"
                  aria-invalid={Boolean(form.formState.errors.valorUnitario)}
                  {...form.register("valorUnitario")}
                />
                <FieldError errors={[form.formState.errors.valorUnitario]} />
              </FieldContent>
            </Field>
          </FieldGroup>

          <Controller
            control={form.control}
            name="autoReposicion"
            render={({ field }) => (
              <Field orientation="horizontal" className="items-center rounded-4xl border border-border/60 bg-muted/20 px-4 py-3">
                <Switch checked={field.value} onCheckedChange={field.onChange} />
                <FieldContent>
                  <FieldLabel>Auto reposición</FieldLabel>
                  <FieldDescription>
                    Marca este activo para priorizar alertas en el dashboard.
                  </FieldDescription>
                </FieldContent>
              </Field>
            )}
          />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending
                ? "Guardando..."
                : item
                  ? "Actualizar activo"
                  : "Crear activo"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
