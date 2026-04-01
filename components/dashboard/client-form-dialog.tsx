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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import type { Client, ClientStatus } from "@/lib/demo-data"

const clientStatuses = ["Activo", "En seguimiento", "En riesgo"] as const

const clientSchema = z.object({
  nombre: z.string().min(3, "Ingresa el nombre completo."),
  documento: z.string().min(6, "Ingresa un documento válido."),
  telefono: z.string().min(7, "Ingresa un teléfono válido."),
  email: z.string().email("Ingresa un correo válido."),
  ciudad: z.string().min(2, "Ingresa una ciudad."),
  score: z.coerce
    .number()
    .min(0, "El score debe ser mayor o igual a 0.")
    .max(100, "El score no puede superar 100."),
  estado: z.enum(clientStatuses),
  aceptaRecordatorios: z.boolean(),
  notas: z.string().max(280, "Mantén la nota debajo de 280 caracteres.").optional(),
})

type ClientFormInput = z.input<typeof clientSchema>
type ClientFormValues = z.output<typeof clientSchema>

function getDefaultValues(client?: Client): ClientFormInput {
  return {
    nombre: client?.nombre ?? "",
    documento: client?.documento ?? "",
    telefono: client?.telefono ?? "",
    email: client?.email ?? "",
    ciudad: client?.ciudad ?? "",
    score: client?.score ?? 75,
    estado: client?.estado ?? "Activo",
    aceptaRecordatorios: client?.aceptaRecordatorios ?? true,
    notas: client?.notas ?? "",
  }
}

export function ClientFormDialog({
  client,
  trigger,
}: {
  client?: Client
  trigger: React.ReactNode
}) {
  const { addClient, updateClient } = useDemoData()
  const [open, setOpen] = React.useState(false)
  const [isPending, startTransition] = React.useTransition()
  const form = useForm<ClientFormInput, undefined, ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: getDefaultValues(client),
  })

  React.useEffect(() => {
    if (open) {
      form.reset(getDefaultValues(client))
    }
  }, [client, form, open])

  function handleSubmit(values: ClientFormValues) {
    startTransition(() => {
      if (client) {
        updateClient(client.id, values)
        toast.success("Cliente actualizado", {
          description: "La ficha quedó lista para seguimiento.",
        })
      } else {
        addClient(values)
        toast.success("Cliente agregado", {
          description: "La nueva ficha ya aparece en cartera.",
        })
      }

      setOpen(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{client ? "Editar cliente" : "Nuevo cliente"}</DialogTitle>
          <DialogDescription>
            Guarda una ficha clara para cobranza, contacto y score operativo.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          <FieldGroup className="grid gap-4 md:grid-cols-2">
            <Field data-invalid={Boolean(form.formState.errors.nombre)}>
              <FieldLabel htmlFor="cliente-nombre">Nombre</FieldLabel>
              <FieldContent>
                <Input
                  id="cliente-nombre"
                  placeholder="María Fernanda Rojas"
                  aria-invalid={Boolean(form.formState.errors.nombre)}
                  {...form.register("nombre")}
                />
                <FieldError errors={[form.formState.errors.nombre]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.documento)}>
              <FieldLabel htmlFor="cliente-documento">Documento</FieldLabel>
              <FieldContent>
                <Input
                  id="cliente-documento"
                  placeholder="DNI 73458219"
                  aria-invalid={Boolean(form.formState.errors.documento)}
                  {...form.register("documento")}
                />
                <FieldError errors={[form.formState.errors.documento]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.telefono)}>
              <FieldLabel htmlFor="cliente-telefono">Teléfono</FieldLabel>
              <FieldContent>
                <Input
                  id="cliente-telefono"
                  placeholder="+51 999 000 111"
                  aria-invalid={Boolean(form.formState.errors.telefono)}
                  {...form.register("telefono")}
                />
                <FieldError errors={[form.formState.errors.telefono]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.email)}>
              <FieldLabel htmlFor="cliente-email">Correo</FieldLabel>
              <FieldContent>
                <Input
                  id="cliente-email"
                  type="email"
                  placeholder="cliente@demo.pe"
                  aria-invalid={Boolean(form.formState.errors.email)}
                  {...form.register("email")}
                />
                <FieldError errors={[form.formState.errors.email]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.ciudad)}>
              <FieldLabel htmlFor="cliente-ciudad">Ciudad</FieldLabel>
              <FieldContent>
                <Input
                  id="cliente-ciudad"
                  placeholder="Lima"
                  aria-invalid={Boolean(form.formState.errors.ciudad)}
                  {...form.register("ciudad")}
                />
                <FieldError errors={[form.formState.errors.ciudad]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.score)}>
              <FieldLabel htmlFor="cliente-score">Score</FieldLabel>
              <FieldContent>
                <Input
                  id="cliente-score"
                  type="number"
                  min={0}
                  max={100}
                  aria-invalid={Boolean(form.formState.errors.score)}
                  {...form.register("score")}
                />
                <FieldError errors={[form.formState.errors.score]} />
              </FieldContent>
            </Field>
          </FieldGroup>

          <Field data-invalid={Boolean(form.formState.errors.estado)}>
            <FieldLabel>Estado de seguimiento</FieldLabel>
            <FieldContent>
              <Controller
                control={form.control}
                name="estado"
                render={({ field }) => (
                  <RadioGroup
                    value={field.value}
                    onValueChange={(value) => field.onChange(value as ClientStatus)}
                    className="grid gap-2 md:grid-cols-3"
                  >
                    {clientStatuses.map((status) => (
                      <label
                        key={status}
                        className="flex items-center gap-3 rounded-3xl border border-border/60 bg-muted/20 px-4 py-3 text-sm font-medium"
                      >
                        <RadioGroupItem value={status} />
                        <span>{status}</span>
                      </label>
                    ))}
                  </RadioGroup>
                )}
              />
              <FieldError errors={[form.formState.errors.estado]} />
            </FieldContent>
          </Field>

          <Controller
            control={form.control}
            name="aceptaRecordatorios"
            render={({ field }) => (
              <Field orientation="horizontal" className="items-center rounded-4xl border border-border/60 bg-muted/20 px-4 py-3">
                <Switch checked={field.value} onCheckedChange={field.onChange} />
                <FieldContent>
                  <FieldLabel>Acepta recordatorios automáticos</FieldLabel>
                  <FieldDescription>
                    Útil para el flujo demo de agenda y seguimiento.
                  </FieldDescription>
                </FieldContent>
              </Field>
            )}
          />

          <Field data-invalid={Boolean(form.formState.errors.notas)}>
            <FieldLabel htmlFor="cliente-notas">Notas de seguimiento</FieldLabel>
            <FieldContent>
              <Textarea
                id="cliente-notas"
                placeholder="Contexto comercial, acuerdos o alertas de cobranza."
                aria-invalid={Boolean(form.formState.errors.notas)}
                {...form.register("notas")}
              />
              <FieldError errors={[form.formState.errors.notas]} />
            </FieldContent>
          </Field>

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
                : client
                  ? "Guardar cambios"
                  : "Crear cliente"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
