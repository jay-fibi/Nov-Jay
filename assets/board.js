// Rotate one arm of the cross to obtain the complete clockwise track.
const arm=[[1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0]];
function rotate([x,y],times){while(times-->0)[x,y]=[14-y,x];return [x,y];}
const track=[0,1,2,3].flatMap(t=>arm.map(p=>rotate(p,t)));
const colors=['#bd3847','#28815d','#2969ae','#d99919'];
function spot(t,i,n){if(n<0)return rotate([1.5+2*(i%2),1.5+2*Math.floor(i/2)],2*t);if(n<51)return track[square(t,n)];return rotate([n-50,7],2*t);}
function draw(){
 const connected=ch?.readyState==='open',mine=connected&&s.turn===side,select=mine&&!!s.die&&s.win===null;
 $('turn').textContent=(s.win!==null?(s.win===side?'You won!':'Friend won!'):mine?(select?'Choose a highlighted pawn':'Your turn — roll the die'):'Friend’s turn')+' · You are '+(side?'blue':'red');
 $('dice').disabled=!mine||!!s.die||s.win!==null;$('dice').textContent='Roll die'+(s.last?' · '+s.last:'');
 if(!connected)$('turn').textContent='Connect with a friend in Settings to play.';
 const rect=(x,y,w,h,c)=>`<rect x="${20*x}" y="${20*y}" width="${20*w}" height="${20*h}" fill="${c}" stroke="#384951" stroke-width="0.7"/>`;
 const circle=(x,y,r,fill,line)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${line}" stroke-width="1.6"/>`;
 const label=(x,y,str,size,color)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="bold" text-anchor="middle" dominant-baseline="central">${str}</text>`;
 let svg=rect(0,0,15,15,'#fffaf0');
 for(let t=0;t<4;t++){
   const [x,y]=[[0,0],[9,0],[9,9],[0,9]][t];svg+=rect(x,y,6,6,colors[t])+rect(x+1,y+1,4,4,'#fffaf0');
   for(let i=0;i<4;i++)svg+=circle((x+2+2*(i%2))*20,(y+2+2*Math.floor(i/2))*20,8,'#eee8dc',colors[t]);
   for(let i=1;i<=5;i++){const [a,b]=rotate([i,7],t);svg+=rect(a,b,1,1,colors[t]);}
   const points=[[6,6],[6,9],[7.5,7.5]].map(([a,b])=>{for(let j=0;j<t;j++)[a,b]=[15-b,a];return `${20*a},${20*b}`;}).join(' ');svg+=`<polygon points="${points}" fill="${colors[t]}"/>`;
 }
 track.forEach(([x,y],i)=>{svg+=rect(x,y,1,1,i%13===0?colors[Math.floor(i/13)]:'#fffaf0');if(i%13===0||i%13===8)svg+=label(20*x+10,20*y+10,'★',14,i%13===0?'white':'#827753');});
 const groups=new Map();s.p.forEach((row,t)=>row.forEach((n,i)=>{const [x,y]=spot(t,i,n),key=x+','+y;if(!groups.has(key))groups.set(key,[]);groups.get(key).push({t,i,x,y});}));
 for(const group of groups.values())group.forEach(({t,i,x,y},j)=>{const cols=Math.ceil(Math.sqrt(group.length)),radius=8/cols,cx=20*x+10+(j%cols-(cols-1)/2)*2*radius,cy=20*y+10+(Math.floor(j/cols)-(Math.ceil(group.length/cols)-1)/2)*2*radius;const legal=select&&t===side&&allowed(s,i);svg+=`<g${legal?' data-pawn="'+i+'"':''}>`+circle(cx,cy,radius,colors[t*2],legal?'#ffe142':'#213340')+label(cx,cy,i+1,1.45*radius,'white')+'</g>';});
 $('board').innerHTML=svg;$('board').onclick=e=>{const pawn=e.target.closest('[data-pawn]');if(pawn)act('move',Number(pawn.dataset.pawn));};
 $('tokens').replaceChildren();for(let i=0;i<4;i++){const b=document.createElement('button');b.textContent='Pawn '+(i+1);b.disabled=!select||!allowed(s,i);b.onclick=()=>act('move',i);$('tokens').append(b);}
}