// Draws the road profile and works out cut and fill as the slider moves.
'use strict';
const $=i=>document.getElementById(i),svg=$('prof'),sl=$('grade'),L=240,N=240;
const ground=x=>100+3.6*Math.sin(x/36)+1.6*Math.sin(x/15+1), road=x=>97.5+Number(sl.value)+x*.01;
const xs=Array.from({length:N+1},(_,i)=>i*L/N), fmt=n=>Math.round(n).toLocaleString('en-CA');
function draw(){
  const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;
  const X=x=>x/L*W,Y=e=>H*.86-(e-90)/20*H*.8;
  const line=(f,o=0)=>xs.map(x=>X(x).toFixed(1)+' '+(Y(f(x))+o).toFixed(1)).join('L');
  const under=(f,o,c)=>`<path d="M0 ${H}L${line(f,o)}L${W} ${H}Z" fill="${c}"/>`;
  const between=(a,b)=>`M${line(a)}L${xs.slice().reverse().map(x=>X(x).toFixed(1)+' '+Y(b(x)).toFixed(1)).join('L')}Z`;
  const hi=x=>Math.max(ground(x),road(x)),lo=x=>Math.min(ground(x),road(x));
  let cut=0,fill=0;for(let i=0;i<N;i++){const x=(i+.5)*L/N,d=ground(x)-road(x);if(d>0)cut+=d*10*L/N;else fill-=d*10*L/N}
  const tx=X(150),ty=Y(road(150))-4;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  svg.innerHTML=under(x=>106+2.4*Math.sin(x/50+2),0,'var(--hill)')+under(ground,0,'var(--soil)')+under(x=>ground(x)*.6+38.5,H*.05,'var(--soil2)')+under(x=>ground(x)*.3+66,H*.05,'var(--soil3)')
  +`<path d="${between(hi,road)}" fill="#ff6fa5"/><path d="${between(road,lo)}" fill="var(--fill)"/>`
  +`<path d="M${line(ground)}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="7 5"/><path d="M${line(road)}" fill="none" stroke="var(--road)" stroke-width="8"/>`
  +`<g transform="translate(${tx} ${ty})"><path d="M-30-8H-2V-24H-34Z" fill="#fff" stroke="#1c2230" stroke-width="2"/><path d="M0-6V-22H10L17-13V-6Z" fill="#d3105f" stroke="#1c2230" stroke-width="2"/><path d="M-30-7H17" stroke="#1c2230" stroke-width="3"/><g fill="#1c2230" stroke="#fff"><circle cx="-23" cy="-4" r="4.5"/><circle cx="-12" cy="-4" r="4.5"/><circle cx="10" cy="-4" r="4.5"/></g></g>`
  +[60,120,180].map(s=>`<path d="M${X(s)} ${H-30}v8" stroke="#fff" stroke-width="2"/><text x="${X(s)}" y="${H-7}" text-anchor="middle" style="fill:#fff">0+${String(s).padStart(3,'0')}</text>`).join('');
  const u=' <small>m³</small>',net=cut-fill;
  $('cut').innerHTML=fmt(cut)+u;$('fil').innerHTML=fmt(fill)+u;$('net').innerHTML=fmt(Math.abs(net))+u;
  $('netl').textContent=Math.abs(net)<15?'Balanced within':net>0?'Haul away':'Bring in';
}
sl.addEventListener('input',draw);
$('bal').addEventListener('click',()=>{let s=0;for(let i=0;i<N;i++){const x=(i+.5)*L/N;s+=ground(x)-97.5-x*.01}sl.value=s/N;draw()});
const ro=new ResizeObserver(draw);ro.observe(svg);
draw();

// Opens the resume on this page. The phone's Back button closes it too.
const dlg=$('resume');
document.querySelectorAll('[data-resume]').forEach(a=>a.addEventListener('click',e=>{
  if(!dlg.showModal||e.metaKey||e.ctrlKey||e.shiftKey)return;
  e.preventDefault();dlg.showModal();dlg.querySelector('.paper').scrollTop=0;history.pushState({resume:1},'');
}));
$('shut').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener('close',()=>{if(history.state?.resume)history.back()});
addEventListener('popstate',()=>{if(dlg.open)dlg.close()});
