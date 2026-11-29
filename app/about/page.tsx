import Link from "next/link"
import { CheckCircle2, ClipboardList, CreditCard, Search, Wrench } from "lucide-react"
import { SiteNavbar } from "@/components/site-navbar"
import { SiteFooter } from "@/components/site-footer"

const steps = [
  [Search, "Find a service", "Browse approved repair services by category, area, service mode and starting price."],
  [ClipboardList, "Send a request", "Share your address, preferred date, phone number and a clear description of the problem."],
  [Wrench, "Technician fixes it", "Your technician accepts the job, updates its status and completes the repair."],
  [CreditCard, "Pay after completion", "Once the job is complete, pay securely through Stripe Checkout."],
]

export default function AboutPage() {
  return (
    <>
      <SiteNavbar />
      <main>
        <section className="page-hero">
          <div className="eyebrow">A BETTER WAY TO GET IT FIXED</div>
          <h1>Repair, with a little more peace of mind.</h1>
          <p>
            FixMate brings local technicians and customers together with clear
            steps, visible starting prices and payment after the work is done.
          </p>
        </section>
        <section className="content-wrap">
          <div className="about-steps">
            {steps.map(([Icon, title, description], index) => (
              <article className="about-step" key={String(title)}>
                <span>0{index + 1}</span>
                <h3>
                  <Icon size={17} aria-hidden="true" /> {String(title)}
                </h3>
                <p>{String(description)}</p>
              </article>
            ))}
          </div>
          <div className="data-panel about-trust-panel">
            <h2>Good work should be easy to trust.</h2>
            <p className="muted">
              Every service listing is reviewed before customers can book. You
              see the starting price up front and stay in control of your repair
              request. Technicians update the job as they work, and payment is
              collected through Stripe after the job is complete.
            </p>
            <ul className="about-list">
              <li><CheckCircle2 /> Reviewed service listings</li>
              <li><CheckCircle2 /> Clear job status from request to completion</li>
              <li><CheckCircle2 /> Payment only after repair completion</li>
            </ul>
            <Link className="button button-primary" href="/services">
              Find a service <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
