"use client";import {Suspense,useEffect,useState} from "react";import {useSearchParams} from "next/navigation";import {products} from "@/lib/site-data";import {Grid} from "@/components/Store";import Link from "next/link";import {FiSliders,FiX} from "react-icons/fi";
function ShopInner(){const sp=useSearchParams();const VALID=["Shop All Women","Women","New Arrivals","Bestsellers","Sale","Footwear","Heels","Mules","Flats & Loafers","Sneakers & Sandals","Handbags","Shoulder Bags","Top Handle","Totes & Satchels"];const rawCat=sp.get("cat")||"Shop All Women";const cat=VALID.includes(rawCat)?rawCat:"Shop All Women";const q=(sp.get("q")||"").trim().toLowerCase();
const [sort,setSort]=useState("Featured");const [color,setColor]=useState("");const [size,setSize]=useState("");const [open,setOpen]=useState(false);const [visible,setVisible]=useState(48);
useEffect(()=>{setColor("");setSize("");setSort("Featured");setVisible(48);setOpen(false)},[cat,q]);
useEffect(()=>{setVisible(48)},[color,size,sort]);
// Base collection for this category/search. Filter options come ONLY from these actual products.
const base=products.filter(p=>{
 if(q){const hay=(p.name+" "+p.brand+" "+p.category+" "+p.subcategory+" "+p.color+" "+p.details).toLowerCase();return q.split(/\s+/).every(w=>hay.includes(w))}
 if(cat==="Shop All Women"||cat==="Women")return true;
 if(cat==="New Arrivals")return p.badge==="New";
 if(cat==="Bestsellers")return p.badge==="Bestseller";
 if(cat==="Sale")return !!p.compareAt;
 return p.category===cat||p.subcategory===cat});
const colourOptions=[...new Set(base.map(p=>p.color).filter(Boolean))].sort();
const sizeOptions=[...new Set(base.flatMap(p=>p.sizes))].sort((a,b)=>parseFloat(a)-parseFloat(b)||a.localeCompare(b));
let items=base.filter(p=>(!color||p.color===color)&&(!size||p.sizes.includes(size)));
items=[...items].sort((a,b)=>sort==="Price: Low to High"?a.price-b.price:sort==="Price: High to Low"?b.price-a.price:sort==="Alphabetically, A-Z"?a.name.localeCompare(b.name):sort==="Best Selling"?(a.badge==="Bestseller"?0:1)-(b.badge==="Bestseller"?0:1)||a.id-b.id:a.id-b.id);
const isSale=cat==="Sale";
const Filters=<div className="space-y-6 text-sm"><div className="flex justify-between"><b className="text-lg">Filters</b><span>{items.length} items</span></div>
{colourOptions.length>0&&<label className="block"><b>Colour</b><select value={color} onChange={e=>setColor(e.target.value)} className="border w-full p-2 mt-2"><option value="">All colours in this collection</option>{colourOptions.map(c=><option key={c} value={c}>{c} ({base.filter(p=>p.color===c).length})</option>)}</select></label>}
<label className="block"><b>Size</b><select value={size} onChange={e=>setSize(e.target.value)} className="border w-full p-2 mt-2"><option value="">All sizes in this collection</option>{sizeOptions.map(c=><option key={c} value={c}>{c} ({base.filter(p=>p.sizes.includes(c)).length})</option>)}</select></label>
<button onClick={()=>{setColor("");setSize("")}} className="underline">Clear all filters</button></div>;
const pills=["Shop All Women","New Arrivals","Bestsellers","Footwear","Heels","Mules","Flats & Loafers","Sneakers & Sandals","Handbags","Shoulder Bags","Top Handle","Totes & Satchels","Sale"];
return <div className="max-w-7xl mx-auto px-4 py-10"><h1 className="text-3xl sm:text-4xl font-bold break-words">{q?`Search: ${sp.get("q")}`:cat}</h1>
<p className="text-neutral-600 max-w-3xl mt-3">{isSale?"Sale products will appear here when a sale starts.":q?`${base.length} result${base.length===1?"":"s"} for your search.`:cat==="Handbags"||["Shoulder Bags","Top Handle","Totes & Satchels"].includes(cat)?"Handbags, shoulder bags, totes and purses for every occasion. Free next-day delivery across the UAE.":cat==="Footwear"||["Heels","Mules","Flats & Loafers","Sneakers & Sandals"].includes(cat)?"Women heels, mules, flats, sandals and sneakers, sizes 36-41. Free next-day delivery across the UAE.":"Discover our women collection, with heels, mules, flats, bags and purses made for every occasion."}</p>
<nav aria-label="Categories" className="flex flex-wrap gap-2 sm:gap-3 py-6">{pills.map(c=><Link key={c} href={`/shop?cat=${encodeURIComponent(c)}`} aria-current={cat===c&&!q?"page":undefined} className={`whitespace-nowrap rounded-full border px-4 py-2.5 sm:px-5 sm:py-3 text-sm font-semibold transition hover:border-black ${cat===c&&!q?"bg-black text-white border-black":"bg-white"}`}>{c}</Link>)}</nav>
{isSale?<div className="border py-20 px-6 text-center"><h2 className="text-3xl font-bold">No sale yet</h2><p className="text-neutral-600 mt-3">There is no sale right now. Please check back later.</p><a href="/shop" className="inline-block bg-black text-white px-8 py-3 mt-8 uppercase font-bold">Shop All Women</a></div>:<>
<div className="flex justify-between items-center gap-3 border-y py-3 mb-8"><button onClick={()=>setOpen(true)} aria-label="Open filters" className="lg:hidden flex gap-2 items-center font-semibold shrink-0"><FiSliders/> Filters</button><span className="hidden lg:block text-sm">{items.length} items</span>
<label className="text-sm">Sort by <select value={sort} onChange={e=>setSort(e.target.value)} className="border p-2 ml-2 max-w-[55vw]">{["Featured","Best Selling","Price: Low to High","Price: High to Low","Alphabetically, A-Z"].map(x=><option key={x}>{x}</option>)}</select></label></div>
<div className="grid lg:grid-cols-[240px_1fr] gap-10"><aside className="hidden lg:block">{Filters}</aside><div>{items.length?<><Grid items={items.slice(0,visible)}/>{visible<items.length&&<div className="text-center mt-12"><p className="text-sm text-neutral-500 mb-3">Showing {Math.min(visible,items.length)} of {items.length} items</p><button onClick={()=>setVisible(v=>v+48)} className="border border-black px-8 py-3 uppercase font-bold hover:bg-black hover:text-white transition">Load More</button></div>}</>:<div className="py-16 text-center"><p className="text-neutral-500">No products match your search or filters.</p><button onClick={()=>{setColor("");setSize("")}} className="underline font-semibold mt-3">Clear all filters</button><Link href="/shop" className="block underline font-semibold mt-2">Shop All Women</Link></div>}</div></div>
{open&&<div className="fixed inset-0 z-[60] bg-black/50" onClick={()=>setOpen(false)}><div className="bg-white h-full w-80 max-w-[85vw] p-5 overflow-auto" onClick={e=>e.stopPropagation()}><button className="float-right text-2xl" onClick={()=>setOpen(false)}><FiX/></button>{Filters}<button onClick={()=>setOpen(false)} className="bg-black text-white w-full py-3 mt-6 uppercase">Apply Filters</button></div></div>}
</>}
</div>}
export default function Shop(){return <Suspense><ShopInner/></Suspense>}
