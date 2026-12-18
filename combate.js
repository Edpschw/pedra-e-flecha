'use strict';
// Atlas do Pixelbolt. Cada célula mede 64 px, com oito colunas. Tempos acumulados em ms.
const impactos = {
  'raio': { x: 32, y: 40, tempos: [40, 80, 121, 163, 208, 258, 316, 384, 466, 566] },
  'gelo': { x: 32, y: 40, tempos: [45, 90, 135, 180, 225, 271, 317, 364, 412, 461, 512, 565, 620, 678, 739, 804, 873, 947, 1027, 1113, 1206, 1306] },
  'brasa': { x: 32, y: 40, tempos: [40, 80, 120, 161, 204, 250, 300, 355, 418, 491, 576, 676] },
  'gelo-menor': { x: 32, y: 40, tempos: [40, 80, 120, 161, 204, 250, 300, 355, 418, 491, 576, 676] },
};
for(const [nome,folha] of Object.entries(impactos)){
  folha.imagem=new Image();
  folha.imagem.src='assets/'+nome+'.png?v=1';
}
function impactoPx(nome,x,y,progresso,tamanho=64,opacidade=1){
  const f=impactos[nome];
  if(!f.imagem.naturalWidth||progresso<0||progresso>=1)return;
  const t=progresso*f.tempos.at(-1), q=f.tempos.findIndex(fim=>t<fim);
  if(q<0)return;
  const alfa=ctx.globalAlpha;
  ctx.globalAlpha=alfa*opacidade;
  ctx.drawImage(f.imagem,q%8*64,Math.floor(q/8)*64,64,64,
    Math.round(x-f.x*tamanho/64),Math.round(y-f.y*tamanho/64),tamanho,tamanho);
  ctx.globalAlpha=alfa;
}
// O relógio aqui é o mesmo da simulação, inclusive na pausa e na aceleração.
function oficinaViva(t,spr,x,y){
  const tempo=state.t, fase=tempo*3+t.id*1.7;
  const local=x+16,topo=y+spr.topo;
  const golpe=t.tiroT>0?1-t.tiroT/.14:1;
  const recuo=golpe<1?Math.round(2*Math.sin(golpe*Math.PI)):0;
  const f=spr.disparo&&golpe<1?spr.disparo[Math.floor(golpe*4)]:spr.n;
  // A fundação não pula com o disparo. Só o mecanismo acima do friso recua.
  const div=spr.topo-1;
  if(recuo){
    ctx.drawImage(f,0,div,32,48-div,x,y+div,32,48-div);
    ctx.drawImage(f,0,0,32,div,x,y+recuo,32,div);
  }else ctx.drawImage(f,x,y);
  if(t.flash>0){
    ctx.globalAlpha=Math.min(.78,t.flash*9);ctx.drawImage(spr.b,x,y);ctx.globalAlpha=1;
  }
  const n=t.nivel;
  if(t.tipo==='raio'){
    const sy=topo-(n===3?t.ramo?19:13:8+n*2);
    for(let i=0;i<3;i++){
      const a=fase*1.5+i*2.094;
      pontoPx(local+Math.cos(a)*9,sy+Math.sin(a)*4,UI.ouro);
    }
    if(Math.sin(fase*2)>.54){
      const dir=Math.cos(fase)>0?1:-1;
      linhaPx(local,sy,local+dir*5,sy-2,'#fffab9');
      linhaPx(local+dir*5,sy-2,local+dir*8,sy+2,'#fffab9');
    }
  }
  if(t.tipo==='gelo'||t.tipo==='santuario'){
    const gelo=t.tipo==='gelo',cor=gelo?'#cefbff':'#aeffc5';
    for(let i=0;i<3;i++){
      const a=fase*.7+i*2.094, p=(tempo*.67+t.id*.23+i/3)%1;
      const px=local+Math.cos(a)*11,py=topo+1-17*p;
      ctx.globalAlpha=Math.sin(Math.PI*p);
      if(p>.4&&p<.58)estrelinha(px,py,cor);else pontoPx(px,py,cor);
    }
    ctx.globalAlpha=1;
  }
  if(t.tipo==='guarda'||(t.tipo==='arqueiros'&&n===1)){
    const a=t.tipo==='guarda'?x+3:x+24, sy=topo-(t.tipo==='guarda'?12:17);
    linhaPx(a,sy,a,topo,'#572e28');
    for(let j=0;j<8;j++){
      const b=Math.round(sy+Math.sin(fase-j*.6));
      faixaCor(a+j+1,b,1,6-(j>>1),'#a82c3a');pontoPx(a+j+1,b,'#ffb566');
    }
  }
  if(n===3&&t.ramo===1&&(t.tipo==='catapulta'||t.tipo==='santuario')){
    if (t.tipo === 'catapulta') {
      for (let i = 0; i < 3; i++) {
        const p = (tempo * .8 + i / 3) % 1;
        ctx.globalAlpha = .7 * (1 - p);
        discoPx(local + Math.sin(fase + i) * 3, topo - 10 - 15 * p, 1 + Math.round(2 * p), '#b8a8ac');
      }
      ctx.globalAlpha = 1;
      chamaPx(local, topo - 8, fase, 5 + recuo * 2);
    } else chamaPx(local, topo, fase, 6);
  }
  if(t.vidaMax>0&&t.vida/t.vidaMax<.45){
    const p=(tempo*.95+t.id*.35)%1;
    ctx.globalAlpha=.6*(1-p);
    discoPx(local+6+Math.sin(p*5)*2,y+32-p*21,1+Math.floor(p*3),'#352e3f');
    ctx.globalAlpha=1;
    chamaPx(x+22,y+38,fase,4);
  }
}
function chamaPx(x,y,t,tam){
  for(let i=-2;i<=2;i++){
    const h=Math.ceil((.64+.34*Math.sin(t*4+i*2))*tam)+(2-Math.abs(i));
    faixaCor(Math.round(x+i),Math.round(y-h),1,h,'#d74424');
    faixaCor(Math.round(x+i),Math.round(y-h*.7),1,Math.ceil(h*.7),'#ff9032');
    if(Math.abs(i)<2)faixaCor(Math.round(x+i),Math.round(y-2),1,2,'#ffec9a');
  }
}
// O arco abre na lâmina e se desfaz em três rastros de comprimentos diferentes.
function arcoDeCorte(e,x,y,k){
  const lado=e.s<.5?-1:1;
  ctx.globalAlpha=Math.max(0,1-k*k);
  for(let j=0;j<13;j++){
    const a=(k*2.5-j*.12-1.4),f=14-j*.5;
    const ax=lado*Math.cos(a),ay=Math.sin(a);
    linhaPx(x+ax*(f-2),y+ay*(f-2),x+ax*f,y+ay*f,j<5?'#fffae0':j<9?'#ffdc84':'#ce7c38');
    if(j===0)estrelinha(x+ax*f,y+ay*f,'#ffffff');
  }
  ctx.globalAlpha=1;
}
function explosaoDePedra(e,x,y,k){
  const R=e.r*TAM;
  for(let i=0;i<8;i++){
    const a=(i+e.s)*Math.PI/4;
    const px=x+Math.cos(a)*R*k,py=y+Math.sin(a)*R*.58*k-29*k*(1-k);
    ctx.globalAlpha=1-k;
    discoPx(px,py,i%2?1:2,'#633f35');
    pontoPx(px,py-1,'#d8a35b');
  }
  ctx.globalAlpha=1;
}

// As travessas acompanham o progresso. A pancada coincide com o som de martelo em jogo.js.
function desenharAndaime(t, x, y) {
  const p = Math.min(1, t.obra.prog);
  const h = Math.round(12 + 36 * Math.min(1, p * 2.5));
  const batida = Math.max(0, 1 - t.obra.batida / .3);
  ctx.drawImage(ARTE.andaime, 0, 48 - h, 32, h, x, y + 48 - h, 32, h);
  const altura = y + 42 - Math.round(25 * p);
  const balde = x + 24;
  linhaPx(balde, y + 48 - h, balde, altura, '#f1ca8c');
  caixa(balde - 3, altura, 7, 5, '#a2643f', '#54313a');
  faixaCor(balde - 3, altura, 7, 1, '#ffd087');
  for (let i = 0; i < 5; i++) {
    const u = batida * (1 + i * .08);
    if (u >= 1) continue;
    const px = x + 15 + (i - 2) * 6 * u;
    const py = altura + 5 * u - 25 * u * (1 - u);
    pontoPx(px, py, i % 2 ? '#f69639' : '#fff4be');
    if (u < .5) pontoPx(px, py + 1, '#f69639');
  }
  barra(x + 6, y + 6, 20, p, hexa('ouro', 2));
}
