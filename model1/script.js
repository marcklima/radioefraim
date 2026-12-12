// CONFIGURAÇÕES: substitua pelos dados oficiais da Rádio Ministério Efraim.
const CONFIG = {
  youtubeVideoId: '', // Cole somente o ID do vídeo do YouTube; autoplay sem som.
  streamUrl: '', // URL HTTPS direta do áudio (MP3/AAC compatível com navegador).
  cidade: 'Fortaleza', latitude: -3.7319, longitude: -38.5267
};
const PROGRAMAS = [
  ['05:00','07:00','Despertar com Fé','Louvores e uma mensagem para começar o dia.'],
  ['07:00','09:00','Manhã de Esperança','Reflexões e música para acompanhar sua manhã.'],
  ['09:00','12:00','Conexão Efraim','Uma seleção de louvores e palavras de fé.'],
  ['12:00','14:00','Palavra de Vida','Mensagens para renovar a esperança.'],
  ['14:00','18:00','Tarde de Louvor','Música e inspiração para sua tarde.'],
  ['18:00','22:00','Noite de Paz','Uma programação de reflexão e louvor.'],
  ['22:00','05:00','Madrugada de Fé','Louvores e companhia durante a madrugada.']
]; // Grade ilustrativa, não oficial.
const header=document.getElementById('header'), nav=document.getElementById('nav'), toggle=document.getElementById('menuToggle');
function updateHeader(){header.classList.toggle('scrolled',scrollY>30)}addEventListener('scroll',updateHeader,{passive:true});updateHeader();
toggle.addEventListener('click',()=>{const opened=header.classList.toggle('menu-open');toggle.setAttribute('aria-expanded',String(opened));toggle.textContent=opened?'✕':'☰'});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{header.classList.remove('menu-open');toggle.setAttribute('aria-expanded','false');toggle.textContent='☰'}));
if(CONFIG.youtubeVideoId && /^[a-zA-Z0-9_-]{11}$/.test(CONFIG.youtubeVideoId)){
 const frame=document.createElement('iframe');frame.title='Vídeo de fundo da Rádio Efraim';frame.allow='autoplay; encrypted-media; picture-in-picture';frame.referrerPolicy='strict-origin-when-cross-origin';frame.src=`https://www.youtube-nocookie.com/embed/${CONFIG.youtubeVideoId}?autoplay=1&mute=1&loop=1&playlist=${CONFIG.youtubeVideoId}&controls=0&playsinline=1&rel=0`;document.getElementById('heroVideo').append(frame);
}
const list=document.getElementById('scheduleList');PROGRAMAS.forEach(([ini,fim,nome,descricao])=>{const d=document.createElement('details');d.className='schedule-item';const s=document.createElement('summary');const t=document.createElement('time');t.textContent=`${ini} — ${fim}`;const b=document.createElement('strong');b.textContent=nome;const plus=document.createElement('span');plus.textContent='+';s.append(t,b,plus);const p=document.createElement('p');p.textContent=descricao;d.append(s,p);list.append(d)});
const audio=document.getElementById('audio'),play=document.getElementById('playBtn'),status=document.getElementById('playerStatus');audio.volume=.75;
if(CONFIG.streamUrl){audio.src=CONFIG.streamUrl;status.textContent='Pronto para ouvir ao vivo'}
async function toggleAudio(){if(!CONFIG.streamUrl){status.textContent='Configure streamUrl no script.js';return}if(!audio.paused){audio.pause();return}status.textContent='Conectando à rádio...';try{await audio.play()}catch(e){status.textContent='Não foi possível reproduzir. Verifique o streaming.'}}
play.addEventListener('click',toggleAudio);document.querySelectorAll('[data-play]').forEach(b=>b.addEventListener('click',toggleAudio));audio.addEventListener('play',()=>{play.textContent='❚❚';play.setAttribute('aria-label','Pausar rádio');status.textContent='Você está ouvindo a Rádio Efraim'});audio.addEventListener('pause',()=>{play.textContent='▶';play.setAttribute('aria-label','Reproduzir rádio');status.textContent=CONFIG.streamUrl?'Transmissão pausada':'Streaming ainda não configurado'});audio.addEventListener('error',()=>{status.textContent='Falha na transmissão. Tente novamente.'});document.getElementById('volume').addEventListener('input',e=>audio.volume=Number(e.target.value)/100);
function tick(){const now=new Date(),format=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Fortaleza',hour:'2-digit',minute:'2-digit',second:'2-digit'});document.getElementById('clock').textContent=format.format(now);document.getElementById('year').textContent=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Fortaleza',year:'numeric'}).format(now)}tick();setInterval(tick,1000);
async function weather(){const el=document.getElementById('weather');try{const url=`https://api.open-meteo.com/v1/forecast?latitude=${CONFIG.latitude}&longitude=${CONFIG.longitude}&current=temperature_2m&timezone=America%2FFortaleza`;const r=await fetch(url);if(!r.ok)throw Error('API');const j=await r.json();const temp=j?.current?.temperature_2m;if(typeof temp!=='number')throw Error('Dados');el.textContent=`${CONFIG.cidade} • ${temp.toLocaleString('pt-BR',{maximumFractionDigits:1})} °C`}catch(e){el.textContent=`${CONFIG.cidade} • Clima indisponível`}}weather();setInterval(weather,15*60*1000);
