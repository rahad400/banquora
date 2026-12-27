"use client"
import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Minus, Plus, ShieldCheck } from "lucide-react"
import { useSession } from "@/lib/auth-client"
import { createBooking } from "@/lib/services/bookings-api"
import { useToast } from "@/components/shared/toast"

type Props={serviceId:string;pricePerPerson:number;minGuests:number;maxGuests?:number;isAvailable:boolean}
export function PackageBookingCard({serviceId,pricePerPerson,minGuests,maxGuests,isAvailable}:Props){
 const {data:session,isPending}=useSession(); const router=useRouter(); const toast=useToast()
 const [eventDate,setEventDate]=React.useState(""); const [venue,setVenue]=React.useState("")
 const [guests,setGuests]=React.useState(minGuests); const [notes,setNotes]=React.useState(""); const [saving,setSaving]=React.useState(false)
 const role=session?.user?.role; const cannotBook=role==="manager"||role==="admin"; const total=pricePerPerson*guests
 const today=new Date().toISOString().slice(0,10)
 async function submit(e:React.FormEvent){e.preventDefault()
  if(!session?.user){router.push("/login");return}
  if(cannotBook){toast.error("Managers and admins cannot place bookings. Only customers can book.");return}
  if(!eventDate){toast.error("Please choose an event date.");return}
  if(!venue.trim()){toast.error("Please add the venue location.");return}
  setSaving(true)
  try{await createBooking({serviceId,eventDate,totalGuests:guests,eventLocation:venue.trim(),notes:notes.trim()||undefined});toast.success("Booking request sent successfully.");router.push("/dashboard/customer/bookings")}
  catch(err){toast.error(err instanceof Error?err.message:"Could not send booking request.")}
  finally{setSaving(false)}
 }
 const input="h-11 w-full rounded-lg border border-border bg-[#FAF5ED] px-3 text-sm outline-none focus:border-[#C8A46A] dark:bg-muted/40"
 return <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-6 shadow-sm lg:sticky lg:top-24">
  <div className="flex items-end justify-between border-b border-border pb-4"><p><span className="font-serif text-4xl font-bold text-[#541C2C] dark:text-[#E5C77B]">${pricePerPerson}</span> <span className="text-sm text-muted-foreground">/ person</span></p><p className="text-xs font-semibold text-[#9A7B45]">Min. {minGuests} guests</p></div>
  <div className="mt-5 space-y-4">
   <label className="block text-sm font-semibold">Event date<input type="date" min={today} value={eventDate} onChange={e=>setEventDate(e.target.value)} className={`${input} mt-1.5`}/></label>
   <label className="block text-sm font-semibold">Venue location<input value={venue} onChange={e=>setVenue(e.target.value)} placeholder="e.g., Grand Ballroom, New York" className={`${input} mt-1.5`}/></label>
   <div><div className="flex justify-between text-sm"><span className="font-semibold">Guest count</span><span className="text-xs text-muted-foreground">Minimum {minGuests}{maxGuests?` · Maximum ${maxGuests}`:""}</span></div>
    <div className="mt-1.5 grid grid-cols-[44px_1fr_44px] overflow-hidden rounded-lg border border-border bg-[#FAF5ED] dark:bg-muted/40">
     <button type="button" aria-label="Decrease guests" onClick={()=>setGuests(g=>Math.max(minGuests,g-1))} className="flex items-center justify-center hover:bg-muted"><Minus className="size-4"/></button>
     <input type="number" min={minGuests} max={maxGuests} value={guests} onChange={e=>setGuests(Math.max(minGuests,Math.min(maxGuests??9999,Number(e.target.value)||minGuests)))} className="h-11 bg-transparent text-center font-semibold outline-none"/>
     <button type="button" aria-label="Increase guests" onClick={()=>setGuests(g=>Math.min(maxGuests??9999,g+1))} className="flex items-center justify-center hover:bg-muted"><Plus className="size-4"/></button>
    </div></div>
   <label className="block text-sm font-semibold">Special requirements<textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={3} placeholder="Dietary preferences, spice level, or venue access notes..." className="mt-1.5 w-full rounded-lg border border-border bg-[#FAF5ED] px-3 py-2.5 text-sm outline-none focus:border-[#C8A46A] dark:bg-muted/40"/></label>
   <div className="rounded-xl bg-[#FAF5ED] p-4 dark:bg-muted/40"><div className="flex justify-between text-sm text-muted-foreground"><span>${pricePerPerson} × {guests} guests</span><span>Fixed rate</span></div><div className="mt-2 flex justify-between border-t border-border pt-2 font-semibold"><span>Estimated Total</span><span className="font-serif text-2xl text-[#541C2C] dark:text-[#E5C77B]">${total.toLocaleString()}</span></div></div>
   <button disabled={saving||isPending||cannotBook||!isAvailable} className="h-12 w-full rounded-lg bg-[#541C2C] text-sm font-semibold text-[#FAF5ED] transition hover:bg-[#6B2438] disabled:cursor-not-allowed disabled:opacity-60">{!isAvailable?"Currently Paused":cannotBook?"Book This Package":saving?"Sending Request...":"Book This Package"}</button>
   {cannotBook?<p className="rounded-lg border border-[#C8A46A]/40 bg-[#FAF5ED] px-4 py-3 text-center text-sm font-medium text-[#541C2C] dark:bg-[#C8A46A]/10 dark:text-[#E5C77B]">Managers and admins cannot place bookings. Only customers can book catering packages.</p>:null}
   {!session?.user&&!isPending?<p className="text-center text-sm text-muted-foreground">New here? <Link href="/register" className="font-semibold text-[#541C2C] underline dark:text-[#E5C77B]">Create an account</Link></p>:null}
   <p className="flex gap-2 rounded-xl border border-[#C8A46A]/40 bg-[#F7EBD2] p-4 text-sm text-[#541C2C] dark:bg-[#C8A46A]/10 dark:text-[#E5C77B]"><ShieldCheck className="mt-0.5 size-4 shrink-0"/>No advance payment required. Pay in full only after event completion.</p>
  </div>
 </form>
}
