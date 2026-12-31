import {NextRequest,NextResponse} from 'next/server';
import {getSession,isAdmin,supabase} from '@/lib/server';
async function authorized(){const user=await getSession();return !!user&&isAdmin(user.id);}
export async function POST(req:NextRequest){
 if(!await authorized())return NextResponse.json({error:'No autorizado.'},{status:403});
 try{const b=await req.json() as {name?:string;category_id?:string;clip_url?:string|null;image_url?:string|null};if(!b.name?.trim()||!b.category_id)return NextResponse.json({error:'Completá nombre y categoría.'},{status:400});const {error}=await supabase().from('nominees').insert({name:b.name.trim(),category_id:b.category_id,clip_url:b.clip_url||null,image_url:b.image_url||null});if(error)throw error;return NextResponse.json({ok:true});}
 catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Error al guardar.'},{status:500});}
}
export async function PATCH(req:NextRequest){
 if(!await authorized())return NextResponse.json({error:'No autorizado.'},{status:403});
 try{const b=await req.json() as {nominee_id?:string;image_url?:string|null;clip_url?:string|null};if(!b.nominee_id)return NextResponse.json({error:'Falta seleccionar un nominado.'},{status:400});const updates:Record<string,string|null>={};if('image_url' in b){const url=b.image_url?.trim()||null;if(url&&!/^https?:\/\//i.test(url))return NextResponse.json({error:'La imagen debe tener una URL válida (https://...).'},{status:400});updates.image_url=url;}if('clip_url' in b){const url=b.clip_url?.trim()||null;if(url&&!/^https?:\/\//i.test(url))return NextResponse.json({error:'El clip debe tener una URL válida (https://...).'},{status:400});updates.clip_url=url;}if(!Object.keys(updates).length)return NextResponse.json({error:'No hay cambios para guardar.'},{status:400});const {error}=await supabase().from('nominees').update(updates).eq('id',b.nominee_id);if(error)throw error;return NextResponse.json({ok:true});}
 catch(e){console.error('[admin nominee photo update]',e);const message=e&&typeof e==='object'&&'message' in e?String((e as {message?:unknown}).message||''):e instanceof Error?e.message:'';return NextResponse.json({error:message||'Error al guardar la foto.'},{status:500});}
}
