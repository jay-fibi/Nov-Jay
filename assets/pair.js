// The public PeerServer introduces the phones. Only accept the selected friend's ID.
const prefix='ludolink14-';let service,wanted='',ready=false,link,retry,timeout;
function register(attempt=0){out=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0');
 const p=service=new Peer(prefix+out,{secure:true});p.on('open',()=>{ready=true;$('issued').textContent='Your code: '+out;$('share').disabled=$('use').disabled=false;statusLine('Ready. Exchange codes with your friend.');});
 p.on('connection',c=>{if(!wanted||out<wanted||c.peer!==prefix+wanted||link){c.close();return;}bind(c);});
 p.on('error',e=>{if(p!==service)return;if(e.type==='unavailable-id'&&attempt<8){service=null;p.destroy();register(attempt+1);return;}if(e.type==='peer-unavailable')return;statusLine('Pairing service: '+e.message+' · Tap Start over to retry.');});
 p.on('disconnected',()=>{if(p!==service||ch?.readyState==='open')return;ready=false;$('share').disabled=$('use').disabled=true;statusLine('Pairing service disconnected. Start over to reconnect.');});
}
async function description(d){await pc.setLocalDescription(d);for(let i=0;i<80&&pc.iceGatheringState!=='complete';i++)await new Promise(r=>setTimeout(r,100));return pc.localDescription.toJSON();}
function bind(c){link=c;let accepted=false;
 c.on('open',()=>{if(c!==link)return;if(out>wanted)c.send({kind:'accepted'});});
 c.on('data',async m=>{if(c!==link||!m)return;try{
  if(m.kind==='accepted'&&out<wanted&&!pc){accepted=true;clearInterval(retry);peer(0);c.send(await description(await pc.createOffer()));}
  else if(m.type==='offer'&&out>wanted&&!pc){accepted=true;peer(1);await pc.setRemoteDescription(m);for(const t of pc.getTransceivers())t.direction='sendrecv';c.send(await description(await pc.createAnswer()));}
  else if(m.type==='answer'&&out<wanted&&pc?.signalingState==='have-local-offer')await pc.setRemoteDescription(m);
 }catch(e){statusLine('Connection failed: '+e.message+' · Tap Start over.');}});
 c.on('close',()=>{if(c===link&&!accepted)link=null;});
}
$('share').onclick=()=>{if(ready)Phone.share(out);};
$('use').onclick=()=>guard(async()=>{const code=$('code').value.trim();if(!ready||wanted)return;if(!/^\d{6}$/.test(code)||code===out)throw Error('Enter your friend’s six digits, not your own.');wanted=code;$('use').disabled=$('code').disabled=true;statusLine('Waiting for your friend to enter your code…');
 if(out<wanted){const dial=()=>{if(pc)return;if(link){const old=link;link=null;old.close();}bind(service.connect(prefix+wanted,{serialization:'json',reliable:true}));};dial();retry=setInterval(dial,12000);}
 timeout=setTimeout(()=>{clearInterval(retry);if(ch?.readyState!=='open'){service.destroy();pc?.close();statusLine('Connection timed out. Check both codes or try another network, then tap Start over.');}},120000);
});
function showSettings(open){
 $('settings').hidden=!open;$('play').hidden=open;window.scrollTo(0,0);
 if(open&&!service)register();
}
$('settingsButton').onclick=()=>showSettings(true);
$('backGame').onclick=()=>showSettings(false);
draw();