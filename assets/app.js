const $=id=>document.getElementById(id), statusLine=t=>$('status').textContent=t;
let pc,ch,side,s=fresh(),out='',stream,busy=false;
async function guard(fn){if(busy)return;busy=true;try{await fn();}catch(e){statusLine(e.message);}finally{busy=false;}}
let camera=null,cameraEpoch=0;
function stopVideo(){
 cameraEpoch++;
 if(camera){const {media,sender}=camera;camera=null;media.getTracks().forEach(t=>t.stop());sender.replaceTrack(null).catch(()=>{});if(ch?.readyState==='open')send({k:'camera',v:false});}
 $('preview').srcObject=null;$('preview').hidden=true;$('camera').textContent='Start video';
}
$('camera').onclick=()=>guard(async()=>{
 if(camera){stopVideo();return;}
 const trans=pc?.getTransceivers().find(t=>t.receiver.track.kind==='video');
 if(ch?.readyState!=='open'||trans?.currentDirection!=='sendrecv')throw Error('For video, update both phones and pair with a new invite.');
 const epoch=++cameraEpoch;
 const media=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'user'},width:{ideal:640},height:{ideal:480},frameRate:{ideal:15}}});
 try{
   if(epoch!==cameraEpoch||ch.readyState!=='open')return;
   await trans.sender.replaceTrack(media.getVideoTracks()[0]);
   if(epoch!==cameraEpoch||ch.readyState!=='open'){await trans.sender.replaceTrack(null);return;}
   camera={media,sender:trans.sender};media.getVideoTracks()[0].onended=stopVideo;
   $('preview').srcObject=media;$('preview').hidden=false;$('camera').textContent='Stop video';send({k:'camera',v:true});
 }finally{if(camera?.media!==media)media.getTracks().forEach(t=>t.stop());}
});
function note(t){$('log').textContent=($('log').textContent+'\n'+t).slice(-4000);}
function send(m){ch.send(JSON.stringify(m));}function apply(k,v){return k==='roll'?roll(s,v):k==='move'&&move(s,v);}function act(k,v){if(ch?.readyState==='open'&&s.turn===side&&apply(k,v)){send({k,v});draw();}}
function channel(c){ch=c;c.onopen=()=>{showSettings(false);$('comms').disabled=false;$('pair').hidden=true;statusLine('Friend online');draw();};c.onclose=()=>{stopVideo();$('remote').hidden=true;$('comms').disabled=true;draw();stream?.getTracks().forEach(t=>t.stop());statusLine('Friend disconnected. Start over to reconnect.');};c.onmessage=e=>{try{if(e.data.length>4096)return;let {k,v}=JSON.parse(e.data);if(k==='camera'&&typeof v==='boolean')$('remote').hidden=!v;else if(k==='text'&&typeof v==='string')note('Friend: '+v.slice(0,500));else if(k==='poke')note('🔔 Your friend poked you!');else if(s.turn!==side&&apply(k,v))draw();}catch{}};}
function peer(t){side=t;pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});pc.ontrack=e=>{const el=$(e.track.kind==='video'?'remote':'sound');el.srcObject=new MediaStream([e.track]);};pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')statusLine('Direct connection failed. Start over on another network.');};if(t===0){for(const kind of ['audio','video'])pc.addTransceiver(kind,{direction:'sendrecv'});channel(pc.createDataChannel('table'));}else pc.ondatachannel=e=>channel(e.channel);}
$('dice').onclick=()=>act('roll',1+Math.floor(Math.random()*6));$('poke').onclick=()=>{send({k:'poke'});note('Poke sent.');};$('send').onclick=()=>{let v=$('msg').value.trim();if(v){send({k:'text',v});note('You: '+v);$('msg').value='';}};
$('mic').onclick=()=>guard(async()=>{if(!stream){let media=await navigator.mediaDevices.getUserMedia({audio:true});try{await pc.getTransceivers().find(t=>t.receiver.track.kind==='audio').sender.replaceTrack(media.getAudioTracks()[0]);stream=media;}catch(e){media.getTracks().forEach(t=>t.stop());throw e;}}else{let t=stream.getAudioTracks()[0];t.enabled=!t.enabled;}$('mic').textContent=stream.getAudioTracks()[0].enabled?'Mute microphone':'Unmute microphone';});$('reset').onclick=()=>{stopVideo();stream?.getTracks().forEach(t=>t.stop());pc?.close();location.reload();};