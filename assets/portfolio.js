const byId = id => document.getElementById(id);
const menu = document.querySelector('.menu');
function setMenu(open) {
  byId('navigation').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
byId('navigation').onclick = () => setMenu(false);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') setMenu(false);
});

function choose(group, onChange) {
  const buttons = document.querySelectorAll(group + ' button');
  buttons.forEach(button => {
    button.onclick = () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      onChange(button);
    };
  });
}
choose('.filters', button => {
  document.querySelectorAll('.paper').forEach(paper => {
    paper.hidden = button.textContent !== 'All' && button.textContent !== paper.dataset.field;
  });
});
choose('.switches', button => {
  document.querySelectorAll('.chapter').forEach(panel => {
    panel.hidden = panel.id !== button.getAttribute('aria-controls');
  });
});

function listen(ids, update) {
  ids.forEach(id => byId(id).addEventListener('input', update));
  update();
}

function generator(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function dot(context, x, y, radius, color) {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}
function drawSky() {
  const ctx = byId('sky').getContext('2d');
  const random = generator(71);
  ctx.fillStyle = '#091429';
  ctx.fillRect(0,0,750,380);
  for (let i=0; i<5200; i++) {
    dot(ctx,random()*750,random()*380,random()*1.3,'#a4c5ff66');
  }
  let hits = 0;
  for (let i=0; i<54; i++) {
    const x = 20+random()*710, y = 20+random()*340;
    const signal = 1+random()*10;
    const glow = ctx.createRadialGradient(x,y,0,x,y,signal*1.7);
    glow.addColorStop(0,'#ffffff');
    glow.addColorStop(.22,'#81c4edaa');
    glow.addColorStop(1,'#2053ad00');
    dot(ctx,x,y,signal*1.7,glow);
    if (signal >= Number(byId('threshold').value)) {
      hits++;
      ctx.strokeStyle = '#8dffef';
      ctx.beginPath();
      ctx.arc(x,y,16,0,Math.PI*2);
      ctx.stroke();
    }
  }
  byId('hits').textContent = hits + ' of 54 sources above threshold ' + byId('threshold').value;
}
function drawPeople() {
  const ctx = byId('patients').getContext('2d');
  ctx.clearRect(0,0,700,350);
  const rate = Number(byId('rate').value);
  [20,rate].forEach((percent, group) => {
    ctx.font = '24px Segoe UI';
    ctx.fillStyle = 'white';
    ctx.fillText('Hospital '+(group ? 'B' : 'A')+'   '+percent+'%',48+350*group,40);
    for (let i=0; i<100; i++) {
      dot(ctx,48+350*group+i%10*28,80+Math.floor(i/10)*27,9,
        (i*37)%100 < percent ? '#80f5df' : '#294459');
    }
  });
  byId('rates').textContent = 'Difference from A: '+(rate-20)+' percentage points';
}
if (byId('sky')) {
  listen(['threshold'], drawSky);
  listen(['rate'], drawPeople);
  listen(['slice'], () => {
    const frame = Number(byId('slice').value);
    byId('scan').src = 'assets/media/mri'+frame+'.webp';
    byId('frame').textContent = 'Frame '+(frame+1)+' of 40';
  });
  listen(['pan','zoom'], () => {
    byId('tissue').style.transformOrigin = byId('pan').value+'% 50%';
    byId('tissue').style.transform = 'scale('+byId('zoom').value+')';
  });
}
