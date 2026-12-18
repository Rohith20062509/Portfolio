import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {wall} from '../worker/wall.ts'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('migrations/0000_wall.sql','utf8'))
const binding={prepare(sql){const q=db.prepare(sql);return {bind(...args){return {run(){return {meta:q.run(...args)}},all(){return {results:q.all(...args)}}}}}}}
const get=(cookie='',body)=>wall(new Request('https://localhost/api/wall',{method:body?'POST':'GET',headers:{cookie,'Content-Type':'application/json'},body:body&&JSON.stringify(body)}),binding)
const guest=async()=>(await get()).headers.get('set-cookie').split(';')[0]
const a=await guest(),b=await guest()
assert.equal((await get(a,{cell:15,pigment:2})).status,200)
assert.equal((await get(a,{cell:16,pigment:2})).status,409)
assert.equal((await get(b,{cell:15,pigment:4})).status,409)
assert.equal((await get(b,{cell:384,pigment:5})).status,400)
assert.equal((await (await get(a)).json()).marks[0].mine,1)
assert.equal((await (await get(b)).json()).marks[0].mine,0)
db.close()
for(let i=0;i<13;i++)for(const shift of [0,100])assert.ok(statSync('public/r'+(i+shift)+'.webp').size>5000)
assert.equal(statSync('public/room.bin').size,JSON.parse(readFileSync('public/room.json')).reduce((n,[,k])=>n+12*k,0))
console.log('Wall and room asset checks passed.')
