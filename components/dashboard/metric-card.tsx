"use client"

import type { LucideIcon } from "lucide-react"
import { InfoIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type MetricCardProps = {
  title: string
  value: string
  description: string
  icon: LucideIcon
  badge?: string
  tooltip?: string
}

export function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  badge,
  tooltip,
}: MetricCardProps) {
  return (
    <Card
      size="sm"
      className="h-full border border-border/60 bg-card/90 shadow-lg shadow-black/5"
    >
      <CardHeader className="gap-4">
        <div className="flex items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-4xl bg-muted/60">
            <Icon className="size-5 text-muted-foreground" />
          </div>
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <CardDescription className="min-w-0 flex-1 text-sm leading-5 text-balance">
                {title}
              </CardDescription>
              {badge ? <Badge variant="outline">{badge}</Badge> : null}
              {tooltip ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      className="rounded-full p-1 text-muted-foreground transition hover:text-foreground"
                    >
                      <InfoIcon className="size-4" />
                      <span className="sr-only">Más información</span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="left">{tooltip}</TooltipContent>
                </Tooltip>
              ) : null}
            </div>
            <CardTitle className="min-w-0 whitespace-normal break-all font-sans text-[clamp(1.65rem,2vw,2.35rem)] leading-[0.92] font-semibold tracking-[-0.05em] tabular-nums">
              {value}
            </CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0 text-sm text-muted-foreground">
        {description}
      </CardContent>
    </Card>
  )
}
