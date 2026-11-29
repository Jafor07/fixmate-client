"use client"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import { ServiceCard, type Service } from "@/components/service-card"

type FeaturedResponse = { items: Service[] }

export function FeaturedServices() {
  const [items, setItems] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    api<FeaturedResponse>("/api/services?sort=newest&page=1&limit=6")
      .then((result) => active && setItems(result.items))
      .catch((reason: Error) => active && setError(reason.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [attempt])

  return (
    <section className="section-wrap popular-section">
      <div className="section-heading">
        <div>
          <div className="eyebrow">A GOOD PLACE TO START</div>
          <h2>Recently listed repairs</h2>
          <p>Explore the latest services approved by the FixMate team.</p>
        </div>
      </div>
      {loading ? (
        <div className="service-grid" aria-label="Loading featured services">
          {Array.from({ length: 3 }, (_, index) => (
            <div className="service-card" key={index}>
              <div className="skeleton-image" />
              <div className="service-body">
                <div className="skeleton-line" />
                <div className="skeleton-line short" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="empty-state">
          <h3>We couldn’t load featured services</h3>
          <p>{error}</p>
          <button
            className="button button-outline"
            onClick={() => {
              setLoading(true)
              setError("")
              setAttempt((value) => value + 1)
            }}
          >
            Try again
          </button>
        </div>
      ) : items.length ? (
        <div className="service-grid">
          {items.map((service) => (
            <ServiceCard key={service._id} service={service} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h3>New services are on the way</h3>
          <p>Approved local technicians’ listings will appear here.</p>
        </div>
      )}
    </section>
  )
}
