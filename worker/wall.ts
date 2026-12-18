export async function wall(req: Request, db?: D1Database) {
 const headers=new Headers({'Cache-Control':'no-store'})
 function json(data:unknown,status=200){return Response.json(data,{headers,status})}
 if(!db)return json({error:'Wall storage is unavailable.'},503)
 const account = null // Independent deployment uses an anonymous visitor cookie.
 let key=req.headers.get('Cookie')?.match(/(?:^|;\s*)rr_visit=([a-f0-9-]{36})(?:;|$)/)?.[1]
 if(!account&&!key){
  if(req.method!=='GET')return json({error:'Refresh the wall before placing a pixel.'},403)
  key=crypto.randomUUID()
  headers.set('Set-Cookie','rr_visit='+key+'; HttpOnly; SameSite=Lax; Max-Age=31536000; Path=/'+(new URL(req.url).protocol==='https:'?'; Secure':''))
 }
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('rohith-room-wall/'+(account?'user/'+account:'browser/'+key)))
 const who=Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
 if(req.method==='POST'){
  if(req.headers.get('Sec-Fetch-Site')==='cross-site'||!req.headers.get('content-type')?.includes('application/json'))return json({error:'Unsupported request.'},403)
  const data=await req.json<{cell:number,pigment:number}>().catch(()=>null)
  if(!data||!Number.isInteger(data.cell)||data.cell<0||data.cell>=384||!Number.isInteger(data.pigment)||data.pigment<0||data.pigment>=8)return json({error:'Choose a valid empty pixel and color.'},400)
  const result=await db.prepare('INSERT OR IGNORE INTO marks(cell,pigment,visitor) VALUES(?,?,?)').bind(data.cell,data.pigment,who).run()
  if(!result.meta.changes)return json({error:'That cell or your contribution is already saved.'},409)
 }else if(req.method!=='GET')return json({error:'Unsupported method.'},405)
 const {results}=await db.prepare('SELECT cell,pigment,visitor=? AS mine FROM marks ORDER BY cell').bind(who).all()
 return json({marks:results})
}
