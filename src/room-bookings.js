// Add this handler to the existing Cloudflare Worker router.
// Required D1 binding name: DB. Protect admin routes with Cloudflare Access.
// Keep the existing /api/permohonan handler unchanged.
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const adminEmail=request=>request.headers.get("Cf-Access-Authenticated-User-Email")||"";
const id=()=>crypto.randomUUID();
export async function handleRoomBookings(request,env){
  if(!env.DB)return json({error:"D1 binding DB belum dikonfigurasikan."},503);
  const url=new URL(request.url),path=url.pathname.replace(/^\/api\/bilik-tempahan\/?/,"").split("/").filter(Boolean);
  const isAdmin=!!adminEmail(request);
  try{
    if(request.method==="GET"&&path.length===0){
      const q=(url.searchParams.get("q")||"").slice(0,100);
      const status=url.searchParams.get("status")||"";
      let sql="SELECT * FROM room_bookings WHERE 1=1",args=[];
      if(!isAdmin)sql+=" AND status='Lulus'";
      if(q){sql+=" AND (applicant_name LIKE ? OR room LIKE ? OR purpose LIKE ? OR pic LIKE ?)";args.push(...Array(4).fill("%"+q+"%"));}
      if(status&&isAdmin){sql+=" AND status=?";args.push(status);}
      sql+=" ORDER BY booking_date DESC,start_time DESC LIMIT 500";
      const {results=[]}=await env.DB.prepare(sql).bind(...args).all();
      const stats=await env.DB.prepare("SELECT COUNT(*) AS pending FROM room_bookings WHERE status='Menunggu Kelulusan'").first();
      return json({records:results,is_admin:isAdmin,stats:{pending:stats?.pending||0}});
    }
    if(request.method==="POST"&&path.length===0){
      const b=await request.json();
      const room=b.room,cap=room==="Bilik Seminar"?30:room==="Bilik Mesyuarat"?50:0;
      if(!b.applicant_name||!b.purpose||!b.booking_date||!b.start_time||!b.end_time||!b.pic||!b.approver||!cap)return json({error:"Sila lengkapkan semua maklumat wajib."},400);
      if(!Number.isInteger(Number(b.attendees))||Number(b.attendees)<1||Number(b.attendees)>cap)return json({error:"Bilangan peserta melebihi kapasiti bilik."},400);
      if(b.end_time<=b.start_time)return json({error:"Masa tamat mesti selepas masa mula."},400);
      if(!/^\d{4}-\d{2}-\d{2}$/.test(b.booking_date)||b.booking_date<new Date().toISOString().slice(0,10))return json({error:"Tarikh tempahan tidak sah atau telah berlalu."},400);
      const conflict=await env.DB.prepare("SELECT id,status FROM room_bookings WHERE room=? AND booking_date=? AND status IN ('Menunggu Kelulusan','Lulus') AND start_time < ? AND end_time > ? LIMIT 1").bind(room,b.booking_date,b.end_time,b.start_time).first();
      if(conflict)return json({error:"Slot ini telah mempunyai tempahan menunggu atau diluluskan. Sila pilih masa lain."},409);
      const bookingId=id();
      await env.DB.batch([
        env.DB.prepare("INSERT INTO room_bookings (id,applicant_name,room,purpose,booking_date,start_time,end_time,attendees,pic,approver,notes) VALUES (?,?,?,?,?,?,?,?,?,?,?)").bind(bookingId,String(b.applicant_name).slice(0,180),room,String(b.purpose).slice(0,1000),b.booking_date,b.start_time,b.end_time,Number(b.attendees),String(b.pic).slice(0,180),String(b.approver).slice(0,180),String(b.notes||"").slice(0,1000)),
        env.DB.prepare("INSERT INTO room_booking_history (booking_id,action,details,changed_by) VALUES (?,?,?,?)").bind(bookingId,"Permohonan dihantar", "Status: Menunggu Kelulusan",String(b.applicant_name).slice(0,180))
      ]);
      return json({ok:true,id:bookingId,status:"Menunggu Kelulusan"},201);
    }
    if(path.length===2&&path[1]==="decision"&&request.method==="POST"){
      if(!isAdmin)return json({error:"Akses admin diperlukan melalui Cloudflare Access."},403);
      const bookingId=path[0],b=await request.json();
      if(!["Lulus","Gagal"].includes(b.status))return json({error:"Keputusan tidak sah."},400);
      const current=await env.DB.prepare("SELECT * FROM room_bookings WHERE id=?").bind(bookingId).first();
      if(!current)return json({error:"Permohonan tidak ditemui."},404);
      if(b.status==="Lulus"){
        const conflict=await env.DB.prepare("SELECT id FROM room_bookings WHERE id<>? AND room=? AND booking_date=? AND status='Lulus' AND start_time < ? AND end_time > ? LIMIT 1").bind(bookingId,current.room,current.booking_date,current.end_time,current.start_time).first();
        if(conflict)return json({error:"Tidak boleh diluluskan kerana bertindih dengan tempahan yang telah diluluskan."},409);
      }
      const who=adminEmail(request);
      await env.DB.batch([
        env.DB.prepare("UPDATE room_bookings SET status=?,decision_note=?,decided_by=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(b.status,String(b.decision_note||"").slice(0,1000),who,bookingId),
        env.DB.prepare("INSERT INTO room_booking_history (booking_id,action,details,changed_by) VALUES (?,?,?,?)").bind(bookingId,"Keputusan admin",b.status+(b.decision_note?": "+String(b.decision_note).slice(0,900):""),who)
      ]);
      return json({ok:true,status:b.status});
    }
    if(path.length===1&&request.method==="GET"){
      if(!isAdmin)return json({error:"Akses admin diperlukan."},403);
      const booking=await env.DB.prepare("SELECT * FROM room_bookings WHERE id=?").bind(path[0]).first();
      if(!booking)return json({error:"Permohonan tidak ditemui."},404);
      const {results=[]}=await env.DB.prepare("SELECT * FROM room_booking_history WHERE booking_id=? ORDER BY changed_at DESC").bind(path[0]).all();
      return json({booking,history:results});
    }
    return json({error:"Laluan tidak ditemui."},404);
  }catch(e){return json({error:"Ralat pelayan: "+e.message},500);}
}
