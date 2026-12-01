// Progress is relative to each player's entry square. 51..56 form a private home lane.
const fresh=()=>({p:[[-1,-1,-1,-1],[-1,-1,-1,-1]],turn:0,die:0,win:null,last:0});
const square=(side,n)=>(side*26+n)%52;
function allowed(s,i){let n=s.p[s.turn][i];return s.win===null && !!s.die && Number.isInteger(i)&&i>=0&&i<4&&(n===-1?s.die===6:n+s.die<=56);}
function end(s){if(s.die!==6)s.turn=1-s.turn;s.die=0;}
function roll(s,d){if(s.win!==null||s.die||!Number.isInteger(d)||d<1||d>6)return false;s.last=s.die=d;if(!s.p[s.turn].some((_,i)=>allowed(s,i)))end(s);return true;}
function move(s,i){if(!allowed(s,i))return false;let t=s.turn,n=s.p[t][i];n=s.p[t][i]=n<0?0:n+s.die;let k=square(t,n);if(n<51&&![0,8,13,21,26,34,39,47].includes(k))s.p[1-t]=s.p[1-t].map(v=>v>=0&&v<51&&square(1-t,v)===k?-1:v);if(s.p[t].every(v=>v===56))s.win=t;end(s);return true;}
