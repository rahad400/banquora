import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronRight, Star, Store, Users } from "lucide-react"
import { getServiceById } from "@/lib/services/services-api"
import type { CateringService } from "@/lib/api-types"
import { PackageBookingCard } from "@/components/packages/PackageBookingCard"
import { PackageGallery } from "@/components/packages/PackageGallery"

export const metadata: Metadata = { title: "Package Details | BANQUORA", description: "View menu, pricing, and booking details for this BANQUORA package." }
const COURSE_ORDER=["Starter","Starters","Main Course","Side Dish","Dessert","Desserts","Beverage","Beverages"]

export default async function PackageDetailsPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params
 let service:CateringService
 try{service=await getServiceById(id)}catch(error){
  const message=error instanceof Error?error.message.toLowerCase():""
  if(message.includes("not found")) notFound()
  return <section className="mx-auto max-w-3xl px-4 py-20 text-center"><h1 className="font-serif text-4xl font-bold">Package could not be loaded</h1><p className="mt-3 text-muted-foreground">{error instanceof Error?error.message:"Please try again in a moment."}</p><Link href="/packages" className="mt-6 inline-flex h-11 items-center rounded-lg bg-[#541C2C] px-5 text-sm font-semibold text-[#FAF5ED]">Back to Packages</Link></section>
 }
 const menuItems=service.menuItems??[]
 const photos=[...(service.imageUrl?[{src:service.imageUrl,alt:service.serviceName}]:[]),...menuItems.filter(i=>i.imageUrl||i.photo).map(i=>({src:(i.imageUrl??i.photo)!,alt:i.name}))]
 const courses=[...new Set(menuItems.map(i=>i.category||"Menu"))].sort((a,b)=>{const ai=COURSE_ORDER.indexOf(a),bi=COURSE_ORDER.indexOf(b);return (ai<0?99:ai)-(bi<0?99:bi)})
 return <section className="w-full bg-[#FAF5ED] pb-16 dark:bg-background">
  <div className="border-b border-border/70"><div className="mx-auto flex max-w-7xl flex-wrap items-center gap-1.5 px-4 py-3 text-sm sm:px-6 lg:px-8"><Link href="/" className="font-medium hover:underline">Home</Link><ChevronRight className="size-4 text-muted-foreground"/><Link href="/packages" className="font-medium hover:underline">Packages</Link><ChevronRight className="size-4 text-muted-foreground"/><span className="font-semibold">{service.serviceName}</span></div></div>
  <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:px-8">
   <div className="min-w-0">
    <PackageGallery photos={photos} title={service.serviceName}/>
    <div className="mt-8 flex flex-wrap items-center gap-3"><span className="rounded-full bg-[#F1DFC2] px-3 py-1 text-xs font-semibold text-[#7A5A24]">{service.category}</span><span className="flex items-center gap-1.5 text-sm text-muted-foreground"><Users className="size-4"/>Min. {service.minGuests} guests{service.maxGuests?` · Max. ${service.maxGuests}`:""}</span><span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">{service.isAvailable?"Available for booking":"Currently paused"}</span>{service.totalReviews ? <span className="flex items-center gap-1 text-sm font-semibold text-[#7A5A24]"><Star className="size-4 fill-[#C8A46A] text-[#C8A46A]"/>{service.averageRating?.toFixed(1)} ({service.totalReviews} {service.totalReviews === 1 ? "review" : "reviews"})</span> : <span className="flex items-center gap-1 text-sm text-muted-foreground"><Star className="size-4 text-[#C8A46A]"/>No rating yet</span>}</div>
    <h1 className="mt-3 font-serif text-4xl font-bold tracking-tight sm:text-5xl">{service.serviceName}</h1>
    <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">{service.description}</p>
    <div className="mt-8 flex items-center gap-4 rounded-2xl border border-border bg-card p-5"><span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#541C2C] text-[#FAF5ED]"><Store className="size-6"/></span><div><p className="font-serif text-xl font-bold">BANQUORA Catering Partner</p><p className="text-sm text-muted-foreground">Verified catering partner · Payment only after event completion</p></div><span className="ml-auto flex shrink-0 items-center gap-1.5 rounded-full bg-[#FAF5ED] px-3 py-1 text-xs font-semibold text-[#7A5A24] dark:bg-muted">{service.businessTotalReviews ? <><Star className="size-3.5 fill-[#C8A46A] text-[#C8A46A]"/>{service.businessAverageRating?.toFixed(1)} ({service.businessTotalReviews} {service.businessTotalReviews===1?"review":"reviews"})</> : "No rating yet"}</span></div>
    <div className="mt-10"><p className="text-xs font-bold tracking-[0.2em] text-[#9A7B45] uppercase">Included Courses</p><h2 className="mt-1 font-serif text-3xl font-bold">Complete Banquet Menu</h2>
    {menuItems.length?courses.map(course=><div key={course} className="mt-8"><h3 className="border-b border-border pb-2 font-serif text-2xl font-bold text-[#541C2C] dark:text-[#E5C77B]">{course}</h3><div className="mt-4 space-y-3">{menuItems.filter(i=>(i.category||"Menu")===course).map(item=><article key={item.name} className="flex gap-4 rounded-xl border border-border bg-card p-4">{item.imageUrl||item.photo?/* eslint-disable-next-line @next/next/no-img-element */<img src={item.imageUrl??item.photo} alt={item.name} className="size-20 shrink-0 rounded-lg object-cover"/>:null}<div className="min-w-0"><h4 className="font-semibold">{item.name}</h4>{item.description?<p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.description}</p>:null}</div></article>)}</div></div>):<p className="mt-4 text-muted-foreground">Menu details will be confirmed by the catering partner.</p>}
    </div>
   </div>
   <aside><PackageBookingCard serviceId={service._id} pricePerPerson={service.pricePerPerson} minGuests={service.minGuests} maxGuests={service.maxGuests} isAvailable={service.isAvailable}/></aside>
  </div>
 </section>
}
