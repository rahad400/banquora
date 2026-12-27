"use client"
import * as React from "react"
type Photo={src:string;alt:string}
export function PackageGallery({photos,title}:{photos:Photo[];title:string}){
 const [active,setActive]=React.useState(0); const current=photos[active]
 if(!current) return <div className="flex aspect-[16/10] items-center justify-center rounded-2xl bg-[#541C2C] px-8 text-center font-serif text-4xl font-bold text-[#FAF5ED]">{title}</div>
 return <div>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={current.src} alt={current.alt} className="aspect-[16/10] w-full rounded-2xl border-4 border-card object-cover shadow-sm"/>
 {photos.length>1?<div className="mt-3 grid grid-cols-4 gap-3">{photos.slice(0,4).map((p,i)=><button key={p.src+i} type="button" onClick={()=>setActive(i)} aria-label={`Show photo ${i+1}`} className={`overflow-hidden rounded-xl border-2 ${i===active?"border-[#541C2C]":"border-transparent"}`}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={p.src} alt={p.alt} className="aspect-[4/3] w-full object-cover"/></button>)}</div>:null}</div>
}
