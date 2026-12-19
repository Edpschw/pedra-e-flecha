// Panorâmica de abertura. A paisagem distante é desenhada uma vez; água, estandartes,
// nuvens, viajante e fauna têm relógios separados. Nada aqui consome o sorteio do jogo.
'use strict';
const vale = (() => {
  const placa = telaNova(360,640), fundo = placa.getContext('2d');
  let g = fundo;
  const r = (x,y,w,h,c) => { g.fillStyle=c; g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); };
  const faixa = (y,h,a,b) => {
    const grad=g.createLinearGradient(0,y,0,y+h);
    grad.addColorStop(0,a);grad.addColorStop(1,b);r(0,y,W,h,grad);
  };
  const luz = (x,y,raio,cor) => {
    const grad=g.createRadialGradient(x,y,0,x,y,raio);
    grad.addColorStop(0,cor);grad.addColorStop(1,cor.slice(0,7)+'00');
    r(x-raio,y-raio,raio*2,raio*2,grad);
  };
  const disco = (x,y,a,b,c) => {
    for(let j=-b;j<=b;j++){
      const l=Math.floor(a*Math.sqrt(1-j*j/(b*b)));
      r(x-l,y+j,2*l+1,1,c);
    }
  };
  const grao=(x,y,k=0)=>hash2(x,y,k+261);
  function pinho(x,y,h,c,borda){
    r(x-1,y-h,2,h,c);
    for(let j=0;j<h*.87;j++){
      const k=j/h, ramo=(j/Math.max(3,Math.floor(h/8)))%1;
      const l=Math.floor(h*(.022+k*.21)*(.66+ramo*.54));
      const esq=l-grao(x,j)*l*.4,dir=l-grao(j,x)*l*.4;
      r(x-esq,y-h+j,esq+dir+1,1,c);
      if(borda&&ramo>.67) r(x+dir-2,y-h+j,2,1,borda);
    }
  }
  faixa(0,170,'#0a1732','#374575');faixa(170,93,'#374575','#de7386');faixa(263,70,'#de7386','#ffcb81');
  luz(116,272,174,'#ffa957bf');
  for(let i=0;i<180;i++) r(grao(i,0)*W,grao(i,1)*190,1,1,i%8?'#b7e1fa70':'#ffe4b7');
  for(const [x,y] of [[23,62],[283,37],[305,152],[87,177],[45,121],[187,13],[319,80]]){
    r(x,y-2,1,5,'#fff4ce');r(x-1,y,3,1,'#fff4ce');luz(x,y,6,'#bee6ff65');
  }
  for(let i=0;i<19;i++){
    const x=grao(i,12)*450-45,y=161+grao(i,2)*120;
    const c=y<210?'#594d7e':'#b96880';
    for(let j=0;j<16;j++){
      const at=x+grao(i,j,3)*85;
      const h=3+grao(i,j,4)*Math.max(2,20-Math.abs(x+42-at)*.4);
      disco(at,y-h/2,Math.round(h*1.7),Math.ceil(h/2),c);
      r(at-16,y+1,32,1,y>210?'#ffc092':'#a9708f');
    }
  }
  luz(106,264,96,'#ffb157e8');disco(106,264,35,35,'#ffdd94');disco(106,262,34,33,'#fff1b9');
  for(let j=0;j<8;j++)r(39+j*4,262+j*5,104+grao(j,2)*38-7*j,1+j*.35,'#ffc081');
  // Cristas quebradas à mão livre, com sombras frias e rocha voltada para o sol.
  function serra(base,picos,cor,corSol){
    for(let x=0;x<W;x++){
      let y=base, luzSol=false;
      for(const [cx,alt,inc] of picos){
        const yy=base-alt+Math.abs(x-cx)*inc;
        if(yy<y){y=yy;luzSol=(cx-106)*(x-cx)<0;}
      }
      y+=ruido(x,1,9,3)*9+grao(x,25)*3;
      r(x,y,1,356-y,cor);
      if(luzSol)r(x,y,1,Math.floor(1+ruido(x,3,6,7)*9),corSol);
    }
  }
  serra(318,[[3,108,1.1],[55,53,.88],[162,51,.98],[301,101,.7],[355,118,.89]],'#895979','#d78280');
  serra(337,[[16,77,.98],[90,37,.5],[288,57,.45],[374,114,1.2]],'#5e5276','#a26580');
  for(let i=0;i<152;i++){
    const x=grao(i,101)*360;
    pinho(x,338,10+grao(i,11)*13+Math.pow(Math.abs(x-144)/215,2)*82,'#444568');
  }
  faixa(329,125,'#f59a7b','#243661');
  for(let i=0;i<390;i++){
    const x=grao(i,8)*360,y=329+grao(i,9)*108;
    r(x,y,3+grao(i,10)*19,1,Math.abs(x-106)<26+grao(i,22)*35?'#ffdb957d':'#4839605c');
  }
  // São três patamares de pedra sob a fortaleza.
  for(let x=150;x<350;x++){
    const a=ruido(x,1,13,3), y=284+Math.abs(x-242)*.47+Math.floor(a*11);
    const d=340+Math.sin(x*.04)*4-y;
    if(d<=0)continue;
    r(x,y,1,d,['#303155','#474161','#383353','#282944'][Math.floor(ruido(x,4,6,9)*4)]);
    r(x,y,1,4+a*6,'#76536a');
    if(grao(x,6)<.48)r(x,y+4,1,d*.54,'#a16067');
    if(x%4===0)pinho(x,y+1,10+grao(x,5)*18,'#38324f');
  }
  const flamas=[];
  function torre(x,topo,w,pe,altura,bandeira){
    const a=x-Math.floor(w/2),b=a+w;
    r(a-1,topo,w+2,pe-topo,'#302849');
    r(a,topo,w,pe-topo,'#6d5772');r(a,topo,w*.45,pe-topo,'#c67a70');r(a,topo,2,pe-topo,'#ffb77d');
    for(let i=0;i<w*(pe-topo)/14;i++) {
      const dx=grao(x,i,9)*(w-3);
      r(a+dx,topo+grao(x,i)*Math.max(1,pe-topo-2),2,1,dx<w*.45?'#9c6169':'#544966');
    }
    for(let y=topo+6;y+7<pe;y+=13){
      for(let u=a+3;u<b-2;u+=6){
        r(u-1,y,4,5,'#47344c');r(u,y-1,2,6,'#302644');
        if(grao(u,y)>.24){ r(u,y,2,4,'#ffb959');r(u,y,1,3,'#fff0a6');}
      }
    }
    r(a-2,topo-2,w+4,3,'#382843');r(a-2,topo-2,w*.62,1,'#ffbc84');
    if(!altura){
      for(let i=a-2;i<b+2;i+=5){r(i,topo-5,3,3,'#4d405f');r(i,topo-5,1,3,'#ec9c73');}
      return;
    }
    for(let j=1;j<=altura;j++){
      const l=Math.round((w*.5+3)*Math.pow(j/altura,1.22)),y=topo-altura+j-3;
      r(x-l,y,2*l+1,1,'#25213f');r(x-l+1,y,l,1,j%6===0?'#a44358':'#bd4853');
      r(x-l+1,y,Math.floor(l*.43)+1,1,'#f37356');r(x+1,y,l*.6,1,'#6a304d');
    }
    r(x-1,topo-altura-5,3,3,'#e9914c');
    if(bandeira){r(x,topo-altura-16,1,14,'#302844');flamas.push([x,topo-altura-16]);}
  }
  torre(228,236,16,295,30,true);torre(262,226,13,286,25,false);
  torre(247,215,20,285,35,true);torre(241,257,46,292,0,false);
  torre(216,261,15,299,21,false);torre(276,250,18,298,28,true);
  torre(246,281,74,300,0,false);torre(205,279,14,309,16,false);torre(286,277,14,307,0,false);
  r(235,285,12,16,'#251e36');disco(241,286,5,5,'#251e36');
  r(237,287,8,13,'#fe9152');disco(241,287,3,4,'#fe9152');luz(241,292,19,'#ffba6288');
  for(let j=0;j<42;j++){
    const x=240-1.47*j+5*Math.sin(j*.2);r(x,300+j,6+j*.17,1,'#dc956d');
  }
  for(let i=0;i<60;i++){
    const a=grao(i,1,7)*80,x=i%2?360-a:a;
    pinho(x,350+grao(i,0,5)*20,30+(1-a/80)*56*grao(i,0),'#222a48','#484062');
  }
  for(let x=0;x<W;x++){
    const y=387+ruido(x,0,24,8)*29+Math.sin(x*.04)*9-55*Math.pow(Math.abs(x-180)/180,2);
    r(x,y,1,480-y,'#132038');
  }
  for(let i=0;i<26;i++){
    const a=grao(i,2,7)*64,x=i%2?360-a:a;
    pinho(x,434+grao(i,4,5)*14,55+(1-a/64)*85*grao(i,8),'#111b32','#27314b');
  }
  for(let x=0;x<152;x++){
    const y=403+Math.floor(ruido(x,0,16,61)*10)+Math.max(0,x-125)*1.2;
    r(x,y,1,470-y,'#171933');r(x,y,1,3+grao(x,33)*5,'#543954');r(x,y,1,1+grao(x,9)*2,'#cf7255');
    if(grao(x,1)>.73)r(x,y-4,1,5,'#993e45');
  }
  faixa(410,68,'#09122600','#091226');faixa(478,162,'#091226','#050d1c');
  for(let i=0;i<14;i++)pinho(i%2?345+grao(i,3)*30:grao(i,3)*30-15,655,90+grao(i,5)*180,'#070f20');
  function vento(t){
    for(const [x,y] of flamas){
      for(let j=1;j<=14;j++){
        const d=Math.sin(t*4+j*.5)*1.3+.3*Math.sin(2*t+j);
        r(x+j,y+d,1,7-Math.floor(j/3),'#b02b43');r(x+j,y+d,1,1,'#ffad5b');
      }
    }
    for(let i=0;i<24;i++){
      const x=81+grao(i,50)*55+Math.sin(t*1.3+i)*5;
      r(x,332+grao(i,6)*52,1+4*(1+Math.cos(t*2+i)),1,'#ffdfa2a0');
    }
    for(let j=0;j<5;j++){
      const x=((t*8+j*12)%440)-46, y=237+Math.sin(t*.5+j*.6)*6+Math.abs(j-2)*4;
      const k=Math.round(Math.sin(t*5+j)*1.5);
      r(x,y,2,1,'#3a3048');r(x-2,y-k,2,1,'#3a3048');r(x+2,y-k,2,1,'#3a3048');
    }
  }
  // Sentinela no rochedo. Cada coluna do tecido acompanha uma fase da rajada.
  function sentinela(t){
    const o='#15162c',b='#27304b',s='#716079',l='#ffb567';
    r(79,399,27,7,o);r(82,370,22,30,o);r(93,385,5,18,b);
    r(101,397,9,6,o);r(98,386,5,10,s);r(101,386,2,12,l);
    r(87,364,20,23,o);r(103,363,7,12,b);r(109,363,2,10,l);
    for(let j=0;j<35;j++){
      const k=j/35, x=93-j, y=365+6*k+Math.sin(t*3-j*.21)*k*4;
      const a=29-13*k+Math.sin(j*.27+t*2)*2;
      r(x,y,1,a+2,o);r(x,y,1,a,'#78213e');r(x,y,1,7+Math.sin(j*.2+t*3)*3,'#c23541');
      r(x,y,1,2,'#fb6647');r(x,y+a-3,1,1,'#d64e41');
    }
    disco(96,353,11,12,o);r(101,350,7,10,'#a14940');r(105,350,3,7,l);
    r(95,362,10,2,'#d7443b');r(103,353,3,2,o);
    for(let j=0;j<19;j++){
      const a=Math.round(2+j*.53);r(94-a,340+j,a*2,1,o);
      r(94-a+1,340+j,a*1.55,1,'#313650');r(94+a-2,340+j,2,1,'#8b5a60');
      r(94+a-1,340+j,1,1,l);
    }
    for(let j=-18;j<=18;j++){
      const x=120-Math.round(j*j/44);r(x,375+j,2,1,'#542f36');r(x+1,375+j,1,1,l);
    }
    r(112,358,1,36,'#ffeab2');r(105,373,13,6,o);r(113,373,5,4,'#a14b3e');
    for(let j=0;j<3;j++){r(79-j*4,353+j*2,2,17,'#442a39');r(79-j*4,353+j*2,2,5,l);}
    r(86,366,16,3,'#ff8047');r(90,369,9,2,'#981d37');
  }
  function desenhar(t,completo){
    g=ctx;ctx.drawImage(placa,0,0);
    vento(t);sentinela(t);
    for(let i=0;i<34;i++){
      const x=grao(i,5)*W+7*Math.sin(t*.5+i), y=463-((grao(i,10)*160+t*(3+grao(i,3)*4))%155);
      g.globalAlpha=.55+.4*Math.sin(t*2+i*15);r(x,y,i%4?1:2,2,'#ffcb67');
    }
    g.globalAlpha=1;
    if(!completo) telaEscura(.74);
  }
  // Nas telas largas, a mesma serra continua até as bordas da janela.
  // Uma pintura estática em camadas mantém o movimento no centro da tela.
  function paisagemLateral() {
    const lateral = document.getElementById('vale');
    if (innerWidth / innerHeight <= .75 || lateral.width === 1080) return;
    const largura = 1080;
    lateral.width = largura;
    lateral.height = 640;
    g = lateral.getContext('2d');
    const ceu = g.createLinearGradient(0, 0, 0, 390);
    for (const [k, cor] of [[0,'#09142b'],[.45,'#37466f'],[.73,'#80537c'],[.94,'#dc7a77'],[1,'#ffb77e']]) {
      ceu.addColorStop(k, cor);
    }
    r(0, 0, largura, 640, ceu);
    luz(500, 323, 470, '#ff9a5660');
    for (let i = 0; i < 560; i++) {
      const x = grao(i, 26) * largura, y = grao(i, 27) * 246;
      r(x, y, 1, 1, i % 7 ? '#bedfff69' : '#fff3cd');
      if (i % 39 === 0) {
        luz(x, y, 7, '#d2ecff66');
        r(x-1, y, 3, 1, '#f4d8df'); r(x, y-2, 1, 5, '#f4d8df');
      }
    }
    for (let i = 0; i < 52; i++) {
      const x = grao(i, 37) * largura, y = 203 + grao(i, 38) * 143;
      const cor = y < 267 ? '#604b79' : '#a45f7a';
      const w = 38 + grao(i, 40) * 92;
      for (let j = 0; j < 12; j++) {
        const h = Math.ceil(2 + 7 * grao(i, j, 9) * Math.sin(j * Math.PI / 12));
        disco(x + j*w/12, y-h, h*2, h, cor);
      }
      r(x-10, y, w+9, 1, '#ffb29599');
    }
    const tons = ['#744d70','#524366','#323456','#202845','#111c34','#091226'];
    for (const [i, cor] of tons.entries()) {
      for (let x = 0; x < largura; x++) {
        const distancia = Math.abs(x - largura / 2) / (largura / 2);
        const ondulacao = ruido(x, 2, 125, 26+i)*96 + ruido(x, 2, 27, 43+i)*24 + grao(x, i)*5;
        const y = Math.round(344 + i*45 - distancia * 91 - ondulacao + Math.sin(x/65+i)*17);
        r(x, y, 1, 640-y, cor);
        if (i === 0) r(x, y, 1, grao(x, 73) * 5, '#cb727a');
        if (i >= 2 && x % (2*i-1) === 0) {
          const h = i * (3 + grao(x, i, 113) * (6 + 3*i));
          pinho(x, y+4, h, cor, i > 3 ? tons[i-1] : null);
        }
      }
    }
    for (let i = 0; i < 22; i++) {
      const d = grao(i, 7) * 270;
      pinho(i % 2 ? largura-d : d, 664, 104 + (1-d/270)*grao(i, 9)*268, '#060e1d', '#152039');
    }
    for (let i = 0; i < 62; i++) {
      const x = grao(i, 20) * largura, y = 350 + grao(i, 21) * 240;
      luz(x, y, 6, '#ffad5352'); r(x, y, 2, 2, '#ffd49a');
    }
    g = ctx;
    removeEventListener('resize', paisagemLateral);
  }
  addEventListener('resize', paisagemLateral);
  paisagemLateral();
  return {desenhar};
})();

// Letras próprias da capa. O bisel e as fendas são calculados na resolução do jogo.
const brasao = (() => {
  const letras = {
    P:'1111110 0110011 0110011 0110011 0111110 0110000 0110000 0110000 1111000',
    E:'1111111 0110001 0110000 0110010 0111110 0110010 0110000 0110001 1111111',
    D:'1111100 0110110 0110011 0110011 0110011 0110011 0110011 0110110 1111100',
    R:'1111110 0110011 0110011 0110011 0111110 0111100 0110110 0110011 1110011',
    A:'0011100 0011100 0110110 0110110 0110110 1111111 1100011 1100011 1100011',
    F:'1111111 0110001 0110000 0110010 0111110 0110010 0110000 0110000 1111000',
    L:'1111000 0110000 0110000 0110000 0110000 0110000 0110001 0110011 1111111',
    C:'0011111 0110011 1100001 1100000 1100000 1100000 1100001 0110011 0011111',
    H:'1110111 1100011 1100011 1100011 1111111 1100011 1100011 1100011 1110111'
  };
  const tela=telaNova(W,185), g=tela.getContext('2d');
  function linha(palavra,y0,esc,tons){
    const tam=9*esc, cx=180-(palavra.length*8-1)*esc/2;
    const mask=new Uint8Array(W*(tam+18));
    for(let i=0;i<palavra.length;i++){
      const letra=letras[palavra[i]].split(' ');
      for(let y=0;y<tam;y++)for(let x=0;x<7*esc;x++)if(letra[Math.floor(y/esc)][Math.floor(x/esc)]==='1'){
        const px=Math.round(cx+i*8*esc+x);
        mask[px+(y+5)*W]=1;
      }
    }
    const ponto=(x,y,c)=>{g.fillStyle=c;g.fillRect(x,y+y0-5,1,1);};
    for(let y=0;y<tam+16;y++)for(let x=0;x<W;x++){
      const a=x+y*W;
      if(!mask[a]){
        let d=12;
        for(let j=-8;j<=4;j++)for(let i=-4;i<=4;i++)if(mask[a+j*W+i]) d=Math.min(d,Math.abs(i)+Math.max(0,j,-j-4));
        if(d<=4)ponto(x,y,d<=1?'#522b32':d===4?'#130f21':'#231a2b');
      }else{
        const n=hash2(x,y,43);
        const cor=!mask[a-W]||!mask[a-1]?0:!mask[a+1]||!mask[a+W]?5:
          !mask[a-2*W]||!mask[a-2]?1:!mask[a+2]||!mask[a+2*W]?4:
          y<tam*.45+6?1:y<tam*.56+5?2:n<.045?4:3;
        ponto(x,y,tons[cor]);
      }
    }
  }
  const ouro=['#fffbd7','#ffec9c','#ffd165','#f5a33f','#c16b31','#8f432a'];
  linha('PEDRA',26,6,['#fffcef','#fff3cf','#e9d7ba','#d8b597','#997567','#6d4e52']);
  linha('E',89,2,ouro);linha('FLECHA',116,5,ouro);
  for(const lado of [-1,1]){
    g.save();g.translate(180,97);g.scale(lado,1);
    g.fillStyle='#1e1527';g.fillRect(14,-2,93,7);
    g.fillStyle='#ffd376';g.fillRect(14,0,95,2);
    for(let j=0;j<10;j++){
      g.fillStyle='#ffad45';g.fillRect(106+j,-5+j/2|0,1,12-j);
      g.fillStyle='#ffea9c';g.fillRect(87+j,-4+j%4,2,10-(j%4)*2);
    }g.restore();
  }
  return tela;
})();
const inicioJogar = { x:50,y:472,w:260,h:52 };
const inicioGuia = { x:83,y:539,w:194,h:36 };
const fecharGuia = { x:80,y:501,w:200,h:38 };
let guiaAberto=false;
function comandosCapa(){
  if(guiaAberto){
    if(pressed('Escape')||pressed('Enter')||pressed('Space')||cliques.length) guiaAberto=false;
    return false;
  }
  if(pressed('KeyH')||cliques.some(c=>dentroDe(inicioGuia,c.x,c.y))){guiaAberto=true;return false;}
  return pressed('Enter')||pressed('Space')||cliques.some(c=>dentroDe(inicioJogar,c.x,c.y));
}
function fundoDeTela(t){ vale.desenhar(t,false); }
function desenharTitulo(){
  const t=clock.now();
  vale.desenhar(t,true);
  ctx.drawImage(brasao,0,0);
  for(const [x,y,k] of [[66,28,0],[247,118,1.7],[148,160,2.8]]){
    const a=Math.max(0,Math.sin(t*1.3+k))**14;
    if(a>.02){ctx.globalAlpha=a;estrelinha(x,y,'#fffde4');linhaPx(x,y-4,x,y+4,'#fff5d3');ctx.globalAlpha=1;}
  }
  const centro={alinhar:'c'};
  const est=perfil.estrelas.reduce((n,m)=>n+m,0);
  if(heroiCriado){
    const nome=perfil.reescolherRaca?'Escolha uma nova raça':nomeHeroi(perfil);
    escrever(nome+'  ·  Nível '+nivelHeroi()+'  ·  '+est+' estrelas',180,444,UI.ouro,centro);
  } else {
    escrever('ERGA AS TORRES  ·  DEFENDA O REINO',180,444,'#ffdca0',centro);
  }
  botaoTela(inicioJogar,heroiCriado?'CONTINUAR':'JOGAR',true);
  botaoTela(inicioGuia,'Como jogar',false);
  if(!ehToque())escrever('Enter para jogar   ·   H para ajuda',180,602,UI.fraco,centro);
  if(guiaAberto){
    telaEscura(.73);painel({x:10,y:87,w:340,h:472});
    text('Como jogar',180,123,16,UI.ouro);
    const dicas=[
      ['Herói','Mova com o controle redondo ou WASD. Ele ataca sozinho e coleta os itens no chão.'],
      ['Perseguição','O sinal ! mostra quem está atrás de você. Corra para perto das suas torres.'],
      ['Torres',ehToque() ? 'Escolha uma torre. Toque no terreno para prever o caminho e confirme para construir.' :
        'Escolha uma torre. Passe o mouse no terreno para ver o caminho e clique para construir.'],
      ['Magias','Escolha três no grimório (G). Toque nos ícones à esquerda ou use Q, E e R para lançar.'],
      ['Ondas','Chame a primeira onda quando quiser. Antecipe as próximas para ganhar ouro.'],
      ['Campanha','Equipe os itens e gaste seus pontos de experiência no mapa entre as fases.']
    ];
    dicas.forEach(([a,b],i)=>{
      const y=155+i*45;
      escrever(a.toUpperCase(),31,y,UI.bom);escreverBloco(b,31,y+15,294,UI.texto);
    });
    escrever('1 a 6  Torres    N  Onda    U  Evoluir    V  Vender',180,435,UI.fraco,centro);
    escrever('Z/X  Ramo    H  Herói    F  Velocidade',180,452,UI.fraco,centro);
    escrever('P  Pausa    M  Som    Espaço  Construir',180,469,UI.fraco,centro);
    botaoTela(fecharGuia,'Voltar',true);
  }
  canvas.style.cursor=guiaAberto||[inicioJogar,inicioGuia].some(b=>dentroDe(b,mouse.x,mouse.y))?'pointer':'default';
}
