import { SiteNavbar } from "@/components/site-navbar"
import { SiteFooter } from "@/components/site-footer"
import { NotFoundContent } from "@/components/not-found-content"

export default function NotFound() {
  return (
    <>
      <SiteNavbar />
      <NotFoundContent />
      <SiteFooter />
    </>
  )
}
