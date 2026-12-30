// Rows start at Black's home rank. A positive side moves north.
export const side=p=>!p||p==='.'?0:p===p.toUpperCase()?1:-1;
export function start(chinese){
  const rank=chinese?['rnbakabnr','.........','.c.....c.','p.p.p.p.p','.........']:['rnbqkbnr','pppppppp','........','........'];
  return {c:chinese,w:chinese?9:8,h:chinese?10:8,a:(rank.join('')+rank.slice().reverse().join('').toUpperCase()).split(''),turn:1,rights:15,ep:-1,count:0}
}
function moves(s,i,attack=false){
  const {a,c,w,h,ep,rights}=s,p=a[i],v=side(p),t=p.toLowerCase(),x=i%w,y=i/w|0,m=[];
  const at=(u,l)=>u<0||l<0||u>=w||l>=h?-1:l*w+u;
  function add(k,j=-1,castle=0){
    if(k<0||side(a[k])===v)return;
    if(t==='p'&&!c&&(k<w||k>=56))for(const promo of 'QRBN')m.push({i,k,j,castle,promo:v>0?promo:promo.toLowerCase()});
    else m.push({i,k,j,castle})
  }
  const palace=(u,l)=>u>=3&&u<=5&&(v===1?l>=7:l<=2),own=l=>v===1?l>=5:l<5;
  const ortho=[[1,0],[0,1],[-1,0],[0,-1]],diag=[[1,1],[-1,1],[1,-1],[-1,-1]];
  if(t==='p'){
    if(c){add(at(x,y-v));if(!own(y)){add(at(x+1,y));add(at(x-1,y))}}
    else {
      if(!attack&&a[i-8*v]==='.'){add(i-8*v);if(y===(v===1?6:1)&&a[i-16*v]==='.')add(i-16*v)}
      for(const d of [-1,1]){
        const k=at(x+d,y-v);
        if(k!==-1&&(attack||side(a[k])===-v))add(k);
        else if(k!==-1&&k===ep&&side(a[k+v*8])===-v)add(k,k+v*8)
      }
    }
  }else if(t==='n'){
    for(const [u,l] of ortho){
      if(c&&a[at(x+u,y+l)]!=='.')continue;
      for(const j of [-1,1])add(at(x+2*u+j*l,y+2*l+j*u))
    }
  }else if(t==='a'||(c&&t==='b')){
    for(const [u,l] of diag)if(t==='a'){if(palace(x+u,y+l))add(at(x+u,y+l))}
    else if(own(y+l*2)&&a[at(x+u,y+l)]==='.')add(at(x+2*u,y+2*l))
  }else if(t==='k'){
    for(const [u,l] of c?ortho:ortho.concat(diag))if(!c||palace(x+u,y+l))add(at(x+u,y+l));
    if(c){
      for(let k=i-w*v;k>=0&&k<a.length;k-=w*v)if(a[k]!=='.'){if(a[k]===(v>0?'k':'K'))add(k);break}
    }else if(!attack&&i===(v>0?60:4)){
      for(const d of [-1,1]){
        if(!(rights&((v===1?1:4)*(d===1?1:2)))||a[i+(d===1?3:-4)]!==(v>0?'R':'r'))continue;
        if(a[i+d]!=='.'||a[i+2*d]!=='.'||(d===-1&&a[i-3]!=='.'))continue;
        if(!checked(s,v)&&!checked(apply(s,{i,k:i+d,j:-1}),v))add(i+2*d,-1,d)
      }
    }
  }else{
    for(const [u,l] of t==='b'?diag:t==='q'?ortho.concat(diag):ortho){
      let screen=false;
      for(let d=1;d<h;d++){
        const k=at(x+u*d,y+l*d);if(k<0)break;
        if(a[k]==='.'){if(!screen&&!attack)add(k)}
        else if(t==='c'&&!screen)screen=true;
        else {add(k);break}
      }
    }
  }
  return m
}
export function checked(s,v=s.turn){
  const k=s.a.indexOf(v===1?'K':'k');if(k<0)return true;
  for(let i=0;i<s.a.length;i++)if(side(s.a[i])===-v&&moves(s,i,true).some(q=>q.k===k))return true;
  return false
}
export function apply(s,m){
  const {i,k,j,castle,promo}=m,a=s.a.slice(),p=a[i],capture=a[k]!=='.'||j>=0;
  a[k]=promo||p;a[i]='.';if(j>=0)a[j]='.';
  if(castle){const r=i+(castle>0?3:-4);a[i+castle]=a[r];a[r]='.'}
  let rights=s.rights;
  if(!s.c){
    if(p==='K')rights&=12;if(p==='k')rights&=3;
    for(const l of [i,k])rights&=~({0:8,7:4,56:2,63:1}[l]||0)
  }
  return {...s,a,rights,turn:-s.turn,ep:!s.c&&p.toLowerCase()==='p'&&Math.abs(i-k)===16?(i+k)/2:-1,last:m,count:capture||p.toLowerCase()==='p'?0:s.count+1}
}
export function options(s){
  const out=[];
  for(let i=0;i<s.a.length;i++)if(side(s.a[i])===s.turn){
    for(const m of moves(s,i))if(s.a[m.k].toLowerCase()!=='k'&&!checked(apply(s,m),s.turn))out.push(m)
  }
  return out
}
export function endText(s,legal,history){
  const checkedNow=checked(s),color=s.turn===1?(s.c?'红':'白'):'黑';
  if(!legal.length){
    if(!s.c&&!checkedNow)return '无子可走，和棋';
    return (checkedNow?'将死':'困毙')+'！'+(s.turn===1?'黑':s.c?'红':'白')+'方获胜'
  }
  if(!s.c){
    const z=s.a.join('').replace(/[.kK]/g,'').toLowerCase();
    if(!z||z==='b'||z==='n')return '子力不足，和棋';
    if(s.count>=100)return '五十回合，和棋'
  }
  const same=t=>t.turn===s.turn&&t.rights===s.rights&&t.ep===s.ep&&t.a.join('')===s.a.join('');
  if(history.filter(same).length>=2)return '三次重复，和棋';
  return ''
}
function value(s){
  const v=s.c?{r:940,c:490,n:420,b:220,a:220,p:100,k:0}:{r:510,q:900,n:315,b:335,p:100,k:0};
  let total=0;
  s.a.forEach((p,i)=>{
    if(p==='.')return;
    const d=side(p),t=p.toLowerCase(),y=i/s.w|0,f=d>0?s.h-1-y:y;
    const center=5-Math.abs(i%s.w-(s.w-1)/2);
    total+=d*(v[t]+(t==='k'?0:center*3)+(t==='p'?f*5+(s.c&&f>=5?88:0):t==='n'||t==='b'?Math.min(f,3)*5:0))
  });return total
}
// Two half moves, short-circuit losing replies. No server or engine downloads.
export function choose(s,legal){
  const d=s.turn;let best=-Infinity,pick;
  for(const m of legal){
    const a=apply(s,m), replies=options(a);let score=Infinity;
    if(!replies.length)score=s.c||checked(a)?1e5:0;
    const bonus=Math.random()*8+(checked(a)?8:0);
    for(const r of replies){
      score=Math.min(score,value(apply(a,r))*d);
      if(score+bonus<best)break
    }
    if(score+bonus>best){best=score+bonus;pick=m}
  }
  return pick
}
