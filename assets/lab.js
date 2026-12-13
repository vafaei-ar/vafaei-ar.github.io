function value(id) {
  return Number(byId(id).value);
}
function mean(values) {
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}
function line(ctx,x,y,endX,endY,color) {
  ctx.strokeStyle=color;
  ctx.lineWidth=2;
  ctx.beginPath();
  ctx.moveTo(x,y);
  ctx.lineTo(endX,endY);
  ctx.stroke();
}
function shifted(p, multiplier) {
  return p*multiplier / (1-p+p*multiplier);
}
function transfer() {
  const random=generator(105);
  const original=[.1,.25,.4,.55,.7];
  const truth=original.map(p=>shifted(p,value('odds')));
  const observed=truth.map(p=>mean(Array.from({length:value('size')},()=>Number(random()<p))));
  let low=-15, high=15;
  for(let i=0;i<40;i++) {
    const mid=(low+high)/2;
    const estimate=mean(original.map(p=>shifted(p,Math.exp(mid))));
    if(estimate<mean(observed)) low=mid;
    else high=mid;
  }
  const adjusted=byId('adjust').getAttribute('aria-pressed')==='true';
  const predictions=original.map(p=>shifted(p,adjusted ? Math.exp(low) : 1));
  const ctx=byId('plot').getContext('2d');
  ctx.clearRect(0,0,660,440);
  ctx.fillStyle='#20384f';
  ctx.font='21px Segoe UI';
  ctx.fillText('True risk at B',18,26);
  ctx.fillText('Predicted risk',260,433);
  for(let i=0;i<=100;i+=25) {
    ctx.fillText(i+'%',28,370-i*3.2);
    ctx.fillText(i+'%',90+i*5,397);
    line(ctx,105,363-i*3.2,605,363-i*3.2,'#e2e9ef');
  }
  line(ctx,105,363,605,43,'#8897ab');
  predictions.forEach((p,i)=>dot(ctx,105+500*p,363-320*truth[i],9,'#007c78'));
  const error=100*mean(predictions.map((p,i)=>Math.abs(p-truth[i])));
  byId('error').textContent='Odds × '+value('odds')+' · '+value('size')+' outcomes per group · Mean absolute calibration error '+error.toFixed(1)+' percentage points';
}
byId('adjust').onclick=event=>{
  const on=event.target.getAttribute('aria-pressed')!=='true';
  event.target.setAttribute('aria-pressed',String(on));
  event.target.textContent=on?'Restore original model':'Recalibrate with local data';
  transfer();
};
listen(['odds','size'],transfer);

function missing() {
  const random=generator(62);
  const data=Array.from({length:100},(_,x)=>({x,y:20+.006*x*x+20*random(),key:random()}));
  data.sort((a,b)=>byId('selective').checked ? b.y-a.y : a.key-b.key);
  const hidden=data.slice(0,value('loss')), seen=data.slice(hidden.length);
  const mx=mean(seen.map(p=>p.x)), my=mean(seen.map(p=>p.y));
  const slope=mean(seen.map(p=>(p.x-mx)*(p.y-my)))/mean(seen.map(p=>(p.x-mx)**2));
  const fit=x=>my+slope*(x-mx);
  const ctx=byId('scatter').getContext('2d');
  ctx.clearRect(0,0,660,360);
  const height=y=>320-3*y;
  line(ctx,25,height(my),625,height(my),'#79899c');
  line(ctx,25,height(fit(0)),625,height(fit(100)),'#485bc4');
  data.forEach((p,i)=>dot(ctx,25+6*p.x,height(p.y),5,i<hidden.length?'#ca4679':'#007c78'));
  const mae=predict=>mean(hidden.map(p=>Math.abs(p.y-predict(p.x)))).toFixed(2);
  byId('scores').textContent=hidden.length+' hidden · Mean absolute error using the mean '+mae(()=>my)+' · Linear fit '+mae(fit);
}
listen(['loss','selective'],missing);
listen(['power','gridA','gridB'],()=>{
  const kg=grid=>value('power')*value(grid)/1000;
  byId('carbon').textContent=value('power')+' kWh · Grid A ('+value('gridA')+') '+kg('gridA').toFixed(1)+' kg CO₂e · Grid B ('+value('gridB')+') '+kg('gridB').toFixed(1)+' kg CO₂e';
});
