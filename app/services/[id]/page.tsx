import { SiteNavbar } from "@/components/site-navbar"
import { SiteFooter } from "@/components/site-footer"
import { ServiceDetail } from "@/components/service-detail"
export default async function ServicePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <>
      <SiteNavbar />
      <ServiceDetail key={id} id={id} />
      <SiteFooter />
    </>
  )
}
