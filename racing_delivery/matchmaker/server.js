import express from "express"; const app=express(); app.use(express.json()); const port=Number(process.env.PORT||3010); const rooms=new Map();
app.get("/health",(_q,r)=>r.json({ok:true,rooms:rooms.size}));
app.post("/match",(q,r)=>{const cap=Number(process.env.ROOM_CAPACITY||150); let room=[...rooms.values()].find(x=>x.count<cap); if(!room){room={id:"room-"+Math.random().toString(36).slice(2),count:0,gameServer:process.env.GAME_SERVER_URL||"http://localhost:3001"};rooms.set(room.id,room)} room.count++; r.json(room)}); app.listen(port,"0.0.0.0",()=>console.log("matchmaker",port));
