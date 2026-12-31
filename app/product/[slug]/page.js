
"use client";import Link from "next/link";import {useState} from "react";import {products,money} from "@/lib/site-data";import {Grid,useStore,Perks} from "@/components/Store";
export default function Product({params}){const p=products.find(x=>x.slug===params.slug)||products[0];const s=useStore();const [size,setSize]=useState(p.sizes[Math.min(2,p.sizes.length-1)]);
return <div className="max-w-7xl mx-auto px-4 py-8"><p className="text-sm text-neutral-500"><Link href="/">Home</Link> / <Link href={`/shop?cat=${p.category}`}>{p.category}</Link> / {p.name}</p>
<div className="grid md:grid-cols-2 gap-10 mt-6"><div className="bg-[#f3f1ee]"><img src={p.image} className="w-full aspect-[4/5] object-cover"/></div>
<div><h1 className="text-3xl font-bold uppercase">{p.name}</h1><p className="text-neutral-500 mt-1">{p.subcategory} · {p.color}</p><p className="text-2xl font-bold mt-4">{money(p.price)} {p.compareAt&&<span className="line-through text-neutral-400 text-lg">{money(p.compareAt)}</span>}</p>
<p className="text-sm mt-2">Colour: <b>{p.color}</b> <span className="text-neutral-500">(as shown in picture)</span></p>
<p className="font-semibold mt-6 mb-2">{p.category==="Footwear"?"Select Size (EU)":"Size"}</p><div className="flex flex-wrap gap-2">{p.sizes.map(x=><button key={x} onClick={()=>setSize(x)} className={`border px-4 py-2 ${size===x?"bg-black text-white":""}`}>{x}</button>)}</div>
<button onClick={()=>s.add(p,size)} className="bg-[#5b3df5] text-white w-full py-4 uppercase font-bold mt-7">Add to Bag</button>

<div className="border-t mt-8 pt-5 space-y-4 text-sm"><details open><summary className="font-bold cursor-pointer">Product Details</summary><p className="text-neutral-600 mt-2">{p.details}</p></details>
<details><summary className="font-bold cursor-pointer">Shipping & Returns</summary><p className="text-neutral-600 mt-2">Free delivery above AED 150. Free returns within 14 days. Cash on delivery available at checkout.</p></details></div>
<Perks/></div></div>
<h2 className="text-3xl font-bold mt-14 mb-6">You Might Like</h2><Grid items={products.filter(x=>x.category===p.category&&x.id!==p.id).slice(0,4)}/></div>}
