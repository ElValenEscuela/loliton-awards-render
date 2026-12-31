'use client';
import { useEffect, useState } from 'react';
type Nominee={id:string;category_id:string;name:string;image_url:string|null;clip_url:string|null};
type Category={id:string;name:string;sort_order:number;nominees:Nominee[]};
type Me={user:{id:string;username:string;avatar:string|null;admin:boolean}|null};
export default function Home(){
 const [categories,setCategories]=useState<Category[]>([]);
 const [me,setMe]=useState<Me>({user:null});
 const [votes,setVotes]=useState<Record<string,string>>({});
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 async function load(){
  const [c,m]=await Promise.all([fetch('/api/categories').then(r=>r.json()),fetch('/api/me').then(r=>r.json())]);
  setCategories(c.categories||[]);
  setMe(m);
  if(m.user){
   const vr=await fetch('/api/vote');
   if(vr.ok){
    const vd=await vr.json();
    setVotes(Object.fromEntries((vd.votes||[]).map((v:{category_id:string;nominee_id:string})=>[v.category_id,v.nominee_id] as [string,string])));
   }
  }
 }
 useEffect(()=>{load().catch(()=>setMessage('No se pudo cargar la página. Revisá la configuración del servidor.'));},[]);
 async function vote(categoryId:string,nomineeId:string){
  if(!me.user){location.href='/api/auth/discord';return;}
  const changing=!!votes[categoryId];
  setBusy(true);setMessage('');
  try{
   const r=await fetch('/api/vote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({category_id:categoryId,nominee_id:nomineeId})});
   const d=await r.json();
   if(!r.ok)throw new Error(d.error||'No se pudo registrar el voto.');
   setVotes(v=>({...v,[categoryId]:nomineeId}));
   setMessage(changing?'Tu voto se cambió correctamente.':'¡Tu voto fue registrado!');
  }catch(e){setMessage(e instanceof Error?e.message:'Error al votar.');}
  finally{setBusy(false);}
 }
 async function removeVote(categoryId:string){
  setBusy(true);setMessage('');
  try{
   const r=await fetch('/api/vote',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({category_id:categoryId})});
   const d=await r.json();
   if(!r.ok)throw new Error(d.error||'No se pudo quitar el voto.');
   setVotes(v=>{const next={...v};delete next[categoryId];return next;});
   setMessage('Tu voto se quitó correctamente. Ahora podés votar de nuevo en esa categoría.');
  }catch(e){setMessage(e instanceof Error?e.message:'Error al quitar el voto.');}
  finally{setBusy(false);}
 }
 return <main className="shell"><header className="top"><div className="brand">LOLITON <span>AWARDS</span></div><div className="login">{me.user?<><span className="pill">Conectado como {me.user.username}</span><a className="btn secondary" href="/api/auth/logout">Cerrar sesión</a>{me.user.admin&&<a className="adminlink" href="/admin">Panel admin ↗</a>}</>:<a className="btn" href="/api/auth/discord">Ingresar con Discord</a>}</div></header>
 <section className="hero"><div className="eyebrow">La comunidad elige</div><h1>LOLITON <em>AWARDS</em><br/>2026</h1><p>Celebramos a las personas, los momentos y las historias que hicieron especial este año en la comunidad.</p>{!me.user&&<a className="btn" href="/api/auth/discord">Entrar con Discord para votar</a>}<div className="notice">Podés votar una vez por categoría. Si te equivocás, podés quitar tu voto o cambiarlo por otro nominado cuando quieras. La votación es exclusiva para miembros del servidor de Discord de Loliton.</div></section>
 <div className="section-head"><div><h2>Las categorías</h2><p>Elegí un nominado en cada categoría.</p></div><span className="pill">8 categorías</span></div>
 {message&&<div className="notice" role="status">{message}</div>}
 <section className="grid">{categories.map((c,i)=><article className="category" key={c.id}><h3><span className="num">0{i+1}</span>{c.name}</h3><div className="nominees">{c.nominees.map(n=><div className={'nominee '+(votes[c.id]===n.id?'selected':'')} key={n.id}><div className="nominee-info">{n.image_url?<img className="nominee-avatar" src={n.image_url} alt={'Foto de '+n.name} loading="lazy"/>:<div className="nominee-avatar placeholder">{n.name.slice(0,1).toUpperCase()}</div>}<div><strong>{n.name}</strong>{n.clip_url&&<a className="clip" href={n.clip_url} target="_blank" rel="noreferrer">▶ Ver clip</a>}</div></div><button className="vote" disabled={busy} onClick={()=>votes[c.id]===n.id?removeVote(c.id):vote(c.id,n.id)}>{votes[c.id]===n.id?'Quitar voto':votes[c.id]?'Cambiar voto':'Votar'}</button></div>)}</div></article>)}</section>
 <footer className="footer">Loliton Awards 2026 · Hecho para la comunidad</footer></main>;
}
