import Link from "next/link"
import { Wrench } from "lucide-react"

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <Link className="brand" href="/">
            <span className="brand-mark"><Wrench size={19} /></span>
            <span>fixmate<span className="brand-dot">.</span></span>
          </Link>
          <p>Good repair starts with<br />the right person.</p>
          <div className="social-links">
            <a href="https://www.facebook.com/" aria-label="Facebook" rel="noreferrer" target="_blank">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v2.1H7v3.2h2.8V21h3.7Z" fill="currentColor" /></svg>
            </a>
            <a href="https://www.instagram.com/" aria-label="Instagram" rel="noreferrer" target="_blank">
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="17.5" cy="6.7" r="1.2" fill="currentColor" /></svg>
            </a>
            <a href="https://x.com/" aria-label="X" rel="noreferrer" target="_blank">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.5 22H2.3l7.3-8.4L1.8 2h6.5l4.5 6.8L18.9 2Zm-1.1 17.8h1.7L7.2 4.1H5.4l12.4 15.7Z" fill="currentColor" /></svg>
            </a>
          </div>
        </div>
        <div>
          <b>Explore</b>
          <Link href="/">Home</Link>
          <Link href="/services">Find a service</Link>
          <Link href="/about">How it works</Link>
        </div>
        <div>
          <b>Popular categories</b>
          <Link href="/services?category=AC">AC repair</Link>
          <Link href="/services?category=Smartphone">Phone repair</Link>
          <Link href="/services?category=Laptop%20%26%20PC">Laptop service</Link>
        </div>
        <div>
          <b>Here to help</b>
          <a href="mailto:hello@fixmate.bd">hello@fixmate.bd</a>
          <a href="tel:+8801700000000">+880 1700 000 000</a>
          <span>Gulshan, Dhaka, Bangladesh</span>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} FixMate. Made for a home that works.</span>
        <span>Carefully fixed, locally trusted.</span>
      </div>
    </footer>
  )
}
