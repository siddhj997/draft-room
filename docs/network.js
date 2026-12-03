'use strict';
window.DraftNetwork=(()=>{
 const E=window.DraftEngine, PREFIX='draftroom-v1-';
 let peer=null,conn=null,room=null,role=null,seq=0, generation=0;
 const pending=new Map();
 const error=(s,status=503)=>Object.assign(new Error(s),{status});
 function rejectPending(reason){for(const p of pending.values()){clearTimeout(p.timer);p.reject(reason);}pending.clear();}
 function close(){generation++;rejectPending(error('Room closed.',404));const c=conn,p=peer;conn=null;peer=null;role=null;if(room)E.rooms.delete(room.code);room=null;try{c?.close();p?.destroy()}catch{}}
 function waitOpen(obj,ms=16000){return new Promise((resolve,reject)=>{let finished=false;const timer=setTimeout(()=>finish(error('Connection timed out. Check your network and try again.')),ms);function finish(err){if(finished)return;finished=true;clearTimeout(timer);err?reject(err):resolve();}obj.on('open',()=>finish());obj.on('error',e=>finish(error(e?.message||'Connection failed.')));obj.on('close',()=>finish(error('Connection closed.')));if(obj.open)finish();});}
 function available(){if(!window.Peer)throw error('The multiplayer library did not load. Refresh the page.');if(!window.crypto?.subtle)throw error('Use an HTTPS website in a modern browser.');}
 function send(c,m){if(!c?.open)throw error('Your friend is disconnected.',404);c.send(m);}
 function bindHost(c,g){
   if(g!==generation||role!=='host'){c.close();return;}
   if(conn){c.on('open',()=>{try{send(c,{kind:'refused',error:'This room already has two players.'});}catch{}setTimeout(()=>c.close(),300)});return;}
   conn=c;
   let joined=false;
   c.on('data',m=>{
    if(g!==generation||conn!==c||!m||m.kind!=='request'||!Number.isInteger(m.id))return;
    try{
      let value;const b=m.body;
      if(!b||typeof b!=='object')throw error('Invalid request.',400);
      if(b.code!==room.code)throw error('Room not found.',404);
      if(m.endpoint==='join'){
        if(joined||room.players.length!==1||room.phase!=='lobby')throw error('This room is full or has started.',400);
        const name=E.clean(b.name);if(!name)throw error('Enter a player name.',400);
        room.players.push(E.player(name));room.version++;joined=true;
        value={token:room.players[1].token,state:E.view(room,1)};
      }else{
        if(!joined||b.token!==room.players[1]?.token)throw error('Join the room first.',403);
        if(m.endpoint==='action')E.action(room,1,b);
        else if(m.endpoint!=='state')throw error('Unknown request.',400);
        value=E.view(room,1);
      }
      send(c,{kind:'response',id:m.id,value});
    }catch(e){try{send(c,{kind:'response',id:m.id,error:e.message,status:e.status||400})}catch{}}
   });
   const lost=()=>{if(g!==generation||conn!==c)return;conn=null;if(joined){if(room.phase==='lobby'){room.players.pop();room.version++;}else if(room.phase!=='finished'){room.abandoned=true;}}};
   c.on('close',lost);c.on('error',lost);
   setTimeout(()=>{if(g===generation&&conn===c&&!joined){conn=null;c.close();}},20000);
 }
 function bindGuest(c,g){
   c.on('data',m=>{if(g!==generation||conn!==c||!m)return;if(m.kind==='refused'){rejectPending(error(m.error||'Room is full.',400));return;}if(m.kind!=='response')return;const p=pending.get(m.id);if(!p)return;pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(error(m.error,m.status)):p.resolve(m.value);});
   const lost=()=>{if(g===generation&&conn===c){conn=null;rejectPending(error('Host disconnected. Create or join a new room.',404));}};
   c.on('close',lost);c.on('error',lost);
 }
 function request(endpoint,body){return new Promise((resolve,reject)=>{if(!conn?.open)return reject(error('Host disconnected. Create or join a new room.',404));const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(error('Host is not responding.'));},10000);pending.set(id,{resolve,reject,timer});try{send(conn,{kind:'request',id,endpoint,body})}catch(e){clearTimeout(timer);pending.delete(id);reject(e);}});}
 async function api(endpoint,b){
   if(endpoint==='categories')return E.categories();
   if(endpoint==='create'||endpoint==='join'){
     close();available();const g=generation;
     try{
      if(endpoint==='create'){
       room=await E.create(b);role='host';
       peer=new Peer(PREFIX+room.code,{secure:true,debug:0});
       peer.on('connection',c=>bindHost(c,g));await waitOpen(peer);
       return {token:room.players[0].token,state:E.view(room,0)};
      }
      const code=E.clean(b.code).toUpperCase();
      if(!/^[A-HJ-NP-Z2-9]{6}$/.test(code))throw error('Enter a valid six-character room code.',400);
      role='guest';peer=new Peer(undefined,{secure:true,debug:0});await waitOpen(peer);
      conn=peer.connect(PREFIX+code,{reliable:true,serialization:'json'});bindGuest(conn,g);
      peer.on('error',e=>{if(g===generation&&e.type==='peer-unavailable')rejectPending(error('Room not found. Ask the host for a fresh code.',404));});
      await waitOpen(conn);return await request('join',{...b,code});
     }catch(e){close();throw e;}
   }
   if(role==='guest')return request(endpoint,b);
   if(role!=='host'||!room||b.code!==room.code||b.token!==room.players[0].token)throw error('Room closed. Create or join a new room.',404);
   if(room.abandoned)throw error('Your friend disconnected. Start a new room to play again.',404);
   if(endpoint==='action')E.action(room,0,b);
   else if(endpoint!=='state')throw error('Unknown request.',400);
   return E.view(room,0);
 }
 return {api,close};
})();
