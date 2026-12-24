const $=id=>document.getElementById(id);
const camera=$('camera'),canvas=$('fx'),ctx=canvas.getContext('2d');
const guns={pulse:{name:'Pulse Blaster',damage:12,delay:500,cost:0},rapid:{name:'Rapid SMG',damage:7,delay:220,cost:120},heavy:{name:'Heavy Cannon',damage:25,delay:1100,cost:260},sniper:{name:'Photon Sniper',damage:40,delay:1800,cost:450}};
let peer=null,host=false,room='',name='PLAYER',mode=2,myId='',connections=new Map(),players=[],coins=0,unlocked=new Set(['pulse']),gun='pulse',lastShot=0,blueScore=0,redScore=0,gameStarted=false,stream=null,roomOpen=false;
function status(t,on=false){$('statusText').textContent=t;$('statusDot').style.background=on?'#4df6ff':'#65717d'}
function error(t){$('error').textContent=t}
function toast(t){let e=$('toast');e.textContent=t;e.classList.remove('show');void e.offsetWidth;e.classList.add('show')}
function resize(){canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0)}addEventListener('resize',resize);resize();
document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>{mode=+b.dataset.mode;document.querySelectorAll('.mode').forEach(x=>x.classList.toggle('active',x===b))});
async function cameraOn(){try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});camera.srcObject=stream;camera.classList.add('active')}catch(e){toast('CAMERA PERMISSION NOT GRANTED')}}
function sendAll(data,except){for(const [id,c] of connections){if(id!==except&&c.open)c.send(data)}}
function myPlayer(){return players.find(p=>p.id===myId)}
function assignTeam(){let b=players.filter(p=>p.team==='BLUE').length,r=players.filter(p=>p.team==='RED').length;return b<=r?'BLUE':'RED'}
function updateHud(){
 const blue=players.filter(p=>p.team==='BLUE'),red=players.filter(p=>p.team==='RED');
 $('blueTeam').innerHTML=blue.map(p=>`${p.name}${p.id===myId?' (YOU)':''} · ${p.hp}HP`).join('<br>')||'Waiting...';
 $('redTeam').innerHTML=red.map(p=>`${p.name}${p.id===myId?' (YOU)':''} · ${p.hp}HP`).join('<br>')||'Waiting...';
 $('blueScore').textContent=String(blueScore).padStart(2,'0');$('redScore').textContent=String(redScore).padStart(2,'0');$('coinCount').textContent=coins;
 $('gunName').textContent= guns[gun].name.toUpperCase();$('gunSelect').value=gun;
}
function startGame(){ $('lobby').hidden=true;$('gameHud').hidden=false;$('roomCodeHud').textContent=room;cameraOn();gameStarted=true;updateHud(); }
function makePeer(id){return new Promise((resolve,reject)=>{peer=new Peer(id,{debug:1});peer.on('open',resolve);peer.on('error',reject)})}
function addPlayer(p){if(players.some(x=>x.id===p.id))return;players.push(p);updateHud();sendAll({type:'players',players});}
function setupHostConn(c){
 c.on('open',()=>{if(players.length>=mode*2){c.send({type:'full'});c.close();return}
 const p={id:c.peer,name:'FRIEND',team:assignTeam(),hp:100,score:0};connections.set(c.peer,c);players.push(p);
 c.send({type:'welcome',id:c.peer,room,mode,players,coins:0});sendAll({type:'players',players},c.peer);updateHud();if(players.length===mode*2)toast('SQUADS FULL — BATTLE!');else toast('PLAYER JOINED');});
 c.on('data',d=>hostData(c.peer,d));c.on('close',()=>{connections.delete(c.peer);players=players.filter(p=>p.id!==c.peer);sendAll({type:'players',players});updateHud()});
}
function hostData(from,d){
 if(!d||!d.type)return;
 if(d.type==='hello'){let p=players.find(p=>p.id===from);if(p){p.name=(d.name||'FRIEND').slice(0,14);sendAll({type:'players',players});updateHud()}}
 if(d.type==='shoot'){
   let shooter=players.find(p=>p.id===from);if(!shooter||!shooter.hp)return;
   let targets=players.filter(p=>p.team!==shooter.team&&p.hp>0);if(!targets.length)return;
   let target=targets[Math.floor(Math.random()*targets.length)];target.hp=Math.max(0,target.hp-d.damage);
   if(target.hp===0){if(shooter.team==='BLUE')blueScore++;else redScore++}
   sendAll({type:'players',players,blueScore,redScore,hitBy:shooter.name,hit:target.id});
   if(target.hp===0)sendAll({type:'toast',text:target.name+' ELIMINATED'});
   const blueAlive=players.some(p=>p.team==='BLUE'&&p.hp>0),redAlive=players.some(p=>p.team==='RED'&&p.hp>0);
   if(!blueAlive||!redAlive){const winner=blueAlive?'BLUE':'RED';sendAll({type:'finish',winner});}
 }
}
function clientData(d){
 if(!d)return;if(d.type==='full'){error('This room is full.');status('ROOM FULL');return}
 if(d.type==='welcome'){myId=d.id;room=d.room;mode=d.mode;players=d.players;coins=d.coins||coins;startGame();conn.send({type:'hello',name});}
 if(d.type==='players'){players=d.players;blueScore=d.blueScore??blueScore;redScore=d.redScore??redScore;updateHud();if(d.hit===myId)toast('YOU WERE TAGGED');}
 if(d.type==='toast')toast(d.text);
 if(d.type==='finish'){finish(d.winner===myPlayer()?.team);}
}
let conn=null;
$('createBtn').onclick=async()=>{
 error('');name=($('playerName').value.trim()||'PLAYER').toUpperCase();room=Math.random().toString(36).slice(2,8).toUpperCase();host=true;status('CREATING');
 $('createBtn').disabled=true;
 try{await makePeer('lb-ar-'+room.toLowerCase());myId=peer.id;players=[{id:myId,name,team:'BLUE',hp:100,score:0}];peer.on('connection',setupHostConn);$('roomInfo').hidden=false;$('roomInfo').innerHTML=`ROOM CODE<br><b style="font-size:26px">${room}</b><br><span style="font:11px Rajdhani">Share this code with ${mode*2-1} friends</span>`;status('ROOM OPEN',true);startGame();}catch(e){error('Could not create room. Try again.');status('OFFLINE');$('createBtn').disabled=false}
};
$('joinBtn').onclick=async()=>{
 error('');name=($('playerName').value.trim()||'PLAYER').toUpperCase();room=$('roomInput').value.trim().toUpperCase();if(room.length<4){error('Enter the room code.');return}
 status('CONNECTING');$('joinBtn').disabled=true;
 try{await makePeer();conn=peer.connect('lb-ar-'+room.toLowerCase(),{reliable:true});conn.on('open',()=>{status('CONNECTED',true);conn.on('data',clientData);});conn.on('error',()=>error('Connection failed. Check room code.'));conn.on('close',()=>status('DISCONNECTED'));setTimeout(()=>{if(!myId){error('Could not join. Check code and try again.');$('joinBtn').disabled=false;status('OFFLINE')}},12000)}catch(e){error('Could not connect.');$('joinBtn').disabled=false;status('OFFLINE')}
};
$('fireBtn').onclick=()=>{
 if(!gameStarted||!myPlayer())return;let p=myPlayer();if(p.hp<=0){toast('YOU ARE ELIMINATED');return}
 let now=Date.now();if(now-lastShot<guns[gun].delay)return;lastShot=now;drawShot();
 const damage=guns[gun].damage;
 if(host){let targets=players.filter(x=>x.team!==p.team&&x.hp>0);if(!targets.length){toast('WAITING FOR OPPONENTS');return}let t=targets[Math.floor(Math.random()*targets.length)];t.hp=Math.max(0,t.hp-damage);if(t.hp===0){if(p.team==='BLUE')blueScore++;else redScore++}sendAll({type:'players',players,blueScore,redScore,hit:t.id});updateHud();toast('TAG CONFIRMED');if(!players.some(x=>x.team==='BLUE'&&x.hp>0)||!players.some(x=>x.team==='RED'&&x.hp>0)){const winner=players.some(x=>x.team==='BLUE'&&x.hp>0)?'BLUE':'RED';sendAll({type:'finish',winner});finish(winner===p.team);}}
 else if(conn?.open)conn.send({type:'shoot',damage});
};
function drawShot(){let w=innerWidth,h=innerHeight,cx=w/2,cy=h/2;ctx.clearRect(0,0,w,h);ctx.strokeStyle='#62f5ff';ctx.lineWidth=5;ctx.shadowBlur=24;ctx.shadowColor='#4df6ff';ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+(Math.random()-.5)*w*.45,cy-h*.4);ctx.stroke();ctx.shadowBlur=0;setTimeout(()=>ctx.clearRect(0,0,w,h),130)}
function finish(win){if(!gameStarted)return;gameStarted=false;let reward=win?100:30;coins+=reward;$('gameHud').hidden=true;$('result').hidden=false;$('resultTitle').textContent=win?'VICTORY':'DEFEAT';$('resultTitle').style.color=win?'#4df6ff':'#ff557e';$('resultText').textContent=(win?'Your squad won!':'Your squad lost.')+' Coins are earned for playing.';$('rewardCoins').textContent='+'+reward;updateHud()}
$('gunSelect').onchange=e=>{if(unlocked.has(e.target.value)){gun=e.target.value;updateHud()}else{toast('UNLOCK THIS WEAPON IN WEAPON BAY');e.target.value=gun}};
function renderShop(){let box=$('weaponList');box.innerHTML='';Object.entries(guns).forEach(([id,g])=>{let row=document.createElement('div');row.className='weapon-row';let info=document.createElement('div');info.innerHTML=`<b>${g.name}</b><small>${g.damage} damage · ${g.delay}ms fire rate</small>`;let btn=document.createElement('button');btn.textContent=unlocked.has(id)?(gun===id?'EQUIPPED':'EQUIP'):'◈ '+g.cost;btn.disabled=unlocked.has(id)&&gun===id;btn.onclick=()=>{if(unlocked.has(id)){gun=id}else if(coins>=g.cost){coins-=g.cost;unlocked.add(id);gun=id}else{toast('NOT ENOUGH COINS')}renderShop();updateHud()};row.append(info,btn);box.append(row)})}
$('shopBtn').onclick=()=>{renderShop();$('shop').hidden=false};$('closeShop').onclick=()=>$('shop').hidden=true;
$('againBtn').onclick=()=>{if(peer)peer.destroy();peer=null;conn=null;connections.clear();players=[];myId='';host=false;gameStarted=false;room='';blueScore=redScore=0;$('result').hidden=true;$('gameHud').hidden=true;$('lobby').hidden=false;$('roomInfo').hidden=true;$('createBtn').disabled=false;$('joinBtn').disabled=false;status('OFFLINE')};
