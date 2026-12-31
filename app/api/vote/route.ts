import {NextRequest,NextResponse} from 'next/server';
import {getSession,supabase} from '@/lib/server';

export async function GET(){
  const user=await getSession();
  if(!user)return NextResponse.json({votes:[]},{status:401});
  try{
    const {data,error}=await supabase().from('votes').select('category_id,nominee_id').eq('discord_user_id',user.id);
    if(error)throw error;
    return NextResponse.json({votes:data||[]});
  }catch(e){
    return NextResponse.json({error:e instanceof Error?e.message:'No se pudieron cargar tus votos.'},{status:500});
  }
}

export async function POST(req:NextRequest){
  const user=await getSession();
  if(!user)return NextResponse.json({error:'Ingresá con Discord para votar.'},{status:401});
  try{
    const body=await req.json() as {category_id?:string;nominee_id?:string};
    if(!body.category_id||!body.nominee_id)return NextResponse.json({error:'Falta seleccionar un nominado.'},{status:400});
    const db=supabase();
    const {data:n,error:ne}=await db.from('nominees').select('id,category_id').eq('id',body.nominee_id).single();
    if(ne||!n||n.category_id!==body.category_id)return NextResponse.json({error:'El nominado no pertenece a esta categoría.'},{status:400});
    const {error}=await db.from('votes').upsert(
      {discord_user_id:user.id,category_id:body.category_id,nominee_id:body.nominee_id},
      {onConflict:'discord_user_id,category_id'}
    );
    if(error)throw error;
    return NextResponse.json({ok:true});
  }catch(e){
    return NextResponse.json({error:e instanceof Error?e.message:'No se pudo guardar el voto.'},{status:500});
  }
}

export async function DELETE(req:NextRequest){
  const user=await getSession();
  if(!user)return NextResponse.json({error:'Ingresá con Discord para votar.'},{status:401});
  try{
    const body=await req.json() as {category_id?:string};
    if(!body.category_id)return NextResponse.json({error:'Falta indicar la categoría.'},{status:400});
    const {error}=await supabase().from('votes').delete().eq('discord_user_id',user.id).eq('category_id',body.category_id);
    if(error)throw error;
    return NextResponse.json({ok:true});
  }catch(e){
    return NextResponse.json({error:e instanceof Error?e.message:'No se pudo quitar el voto.'},{status:500});
  }
}
