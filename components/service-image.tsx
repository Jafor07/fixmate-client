"use client"

import { useState } from "react"
import {
  AirVent,
  Laptop,
  Refrigerator,
  Smartphone,
  Tv,
  WashingMachine,
  Wrench,
  Zap,
} from "lucide-react"

const categoryIcons = {
  Smartphone,
  "Laptop & PC": Laptop,
  AC: AirVent,
  Refrigerator,
  TV: Tv,
  "Washing Machine": WashingMachine,
  Electrical: Zap,
}

export function ServiceImage({
  src,
  alt,
  category,
  className,
}: {
  src?: string
  alt: string
  category: string
  className?: string
}) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>()
  const Icon = categoryIcons[category as keyof typeof categoryIcons] || Wrench

  if (!src || failedSrc === src)
    return (
      <span
        role="img"
        aria-label={alt}
        className={`service-image-fallback${className ? ` ${className}` : ""}`}
      >
        <Icon aria-hidden="true" />
      </span>
    )

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailedSrc(src)}
    />
  )
}
