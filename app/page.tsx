import Link from "next/link"
import {
  AirVent,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  CreditCard,
  Refrigerator,
  Search,
  ShieldCheck,
  Smartphone,
  Star,
  Tv,
  WashingMachine,
  Wrench,
  Zap,
  Laptop,
  ClipboardList,
} from "lucide-react"
import { SiteNavbar } from "@/components/site-navbar"
import { SiteFooter } from "@/components/site-footer"
import { FeaturedServices } from "@/components/featured-services"

const categories = [
  { name: "Smartphone", Icon: Smartphone, line: "Screen, battery and water damage" },
  { name: "Laptop & PC", Icon: Laptop, line: "Repairs, tune-ups and data" },
  { name: "AC", Icon: AirVent, line: "Cooling, cleaning and gas refill" },
  { name: "Refrigerator", Icon: Refrigerator, line: "Cooling and compressor repair" },
  { name: "TV", Icon: Tv, line: "Display, sound and setup" },
  { name: "Washing Machine", Icon: WashingMachine, line: "Drainage, spin and installation" },
  { name: "Electrical", Icon: Zap, line: "Wiring, switches and safety" },
]

const steps = [
  { Icon: Search, title: "Find a service", text: "Compare approved services, areas and starting prices." },
  { Icon: ClipboardList, title: "Send a request", text: "Share the repair details and choose a preferred date." },
  { Icon: Wrench, title: "Technician fixes it", text: "Follow the job as your technician accepts and completes the work." },
  { Icon: CreditCard, title: "Pay after completion", text: "Pay securely once the repair is marked complete." },
]

export default function HomePage() {
  return (
    <>
      <SiteNavbar />
      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" /> DHAKA’S LOCAL REPAIR NETWORK
            </div>
            <h1>
              Good repair.
              <br />
              <em>Good as new.</em>
            </h1>
            <p>
              Trusted hands for the devices and appliances you count on every
              day. Clear pricing, real local pros, and payment after the work is
              done.
            </p>
            <div className="hero-buttons">
              <Link className="button button-primary" href="/services">
                Find a technician <ArrowUpRight size={17} />
              </Link>
              <Link className="text-link" href="/about">
                How FixMate works <ArrowRight size={16} />
              </Link>
            </div>
            <div className="hero-proof">
              <div className="proof-avatars" aria-hidden="true">
                <span>F</span>
                <span>M</span>
                <span>+</span>
              </div>
              <div>
                <div className="stars"><ShieldCheck size={16} /> <b>Reviewed services</b></div>
                <small>Listings are approved before customers can book</small>
              </div>
            </div>
          </div>
          <div className="hero-art">
            <div
              className="hero-photo"
              role="img"
              aria-label="Technician repairing a home appliance"
            />
            <div className="photo-shade" />
            <div className="hero-stamp">
              <Wrench size={18} />
              <span>FIXED<br />WITH CARE</span>
            </div>
            <div className="floating-note">
              <span className="note-check"><Check size={15} /></span>
              <div><b>Payment after the repair</b><small>Always in your control</small></div>
            </div>
            <div className="hero-caption">
              <span>FIXMATE</span><span>Repairs that feel easy</span><span>↗</span>
            </div>
          </div>
        </section>
        <section className="trust-strip">
          <div><ShieldCheck /><span><b>Reviewed service listings</b><small>Admin-approved before booking</small></span></div>
          <div><Clock3 /><span><b>At a time that works</b><small>Choose a preferred date</small></span></div>
          <div><Zap /><span><b>No payment up front</b><small>Pay only when the job is complete</small></span></div>
          <div><Star /><span><b>Clear starting prices</b><small>See the price before requesting</small></span></div>
        </section>
        <section className="section-wrap category-section">
          <div className="section-heading">
            <div>
              <div className="eyebrow">THE RIGHT HELP, RIGHT HERE</div>
              <h2>What needs a little care?</h2>
            </div>
            <Link href="/services" className="text-link">Browse all services <ArrowRight size={16} /></Link>
          </div>
          <div className="category-grid">
            {categories.map(({ name, Icon, line }) => (
              <Link className="category-tile" href={`/services?category=${encodeURIComponent(name)}`} key={name}>
                <span className="category-icon"><Icon size={22} aria-hidden="true" /></span>
                <span><b>{name}</b><small>{line}</small></span>
                <ArrowUpRight className="tile-arrow" size={18} />
              </Link>
            ))}
          </div>
        </section>
        <FeaturedServices />
        <section className="trust-stats" aria-label="FixMate service facts">
          <div><b>7</b><span>repair categories</span></div>
          <div><b>2</b><span>service options: home visit or drop-off</span></div>
          <div><b>After</b><span>payment is due when the repair is complete</span></div>
        </section>
        <section className="how-band">
          <div className="how-copy how-copy-wide">
            <div className="eyebrow">REPAIRS, WITHOUT THE RUNAROUND</div>
            <h2>From the first search to a finished repair.</h2>
            <div className="home-steps">
              {steps.map(({ Icon, title, text }, index) => (
                <article key={title}>
                  <span className="home-step-number">0{index + 1}</span>
                  <Icon size={21} aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
            <Link className="button button-light" href="/about">See how it works <ArrowRight size={16} /></Link>
          </div>
        </section>
        <section className="cta-section">
          <div className="eyebrow">GOOD WITH YOUR HANDS?</div>
          <h2>Make your craft<br />work for you.</h2>
          <p>Join local technicians on FixMate. Publish your services and manage repair requests in one place.</p>
          <Link href="/sign-up" className="button button-primary">Join as a technician <ArrowUpRight size={17} /></Link>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
