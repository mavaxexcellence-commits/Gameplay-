import express from "express";
import http from "http";
import { Server } from "socket.io";
import { createClient } from "redis";
import { createAdapter } from "@socket.io/redis-adapter";

const app=express(); const server=http.createServer(app);
const port=Number(process.env.PORT||process.env.GAME_SERVER_PORT||3001);
const io=new Server(server,{cors:{origin:process.env.CLIENT_ORIGIN||"*"}});
const players=new Map();

async function boot(){
 if(process.env.REDIS_URL){
  const pub=createClient({url:process.env.REDIS_URL}), sub=pub.duplicate();
  await Promise.all([pub.connect(),sub.connect()]); io.adapter(createAdapter(pub,sub));
 }
 app.get("/health",(_q,r)=>r.json({ok:true,service:"game-server",players:players.size}));
 io.on("connection",s=>{
  const room=String(s.handshake.auth?.room||s.handshake.query?.room||"lobby").slice(0,64);
  s.join(room); players.set(s.id,{id:s.id,x:Math.random()*5000,y:Math.random()*5000,room,score:0});
  s.on("input",input=>{const p=players.get(s.id); if(!p)return; const x=Number(input?.x),y=Number(input?.y); if(Number.isFinite(x)&&Number.isFinite(y)){p.x=Math.max(0,Math.min(5000,x));p.y=Math.max(0,Math.min(5000,y));}});
  s.on("disconnect",()=>players.delete(s.id));
 });
 setInterval(()=>{for(const p of players.values())io.to(p.room).emit("state",{players:[...players.values()].filter(x=>x.room===p.room)});},50);
 server.listen(port,"0.0.0.0",()=>console.log("game-server",port));
}
boot().catch(e=>{console.error(e);process.exit(1)});
