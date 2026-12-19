// Telas da campanha. A escolha, o inventário e o resultado continuam nas cenas originais.
// A animação dos ornamentos usa só o relógio visual, sem avançar a partida.
'use strict';
(() => {
  const ouro = '#f5c875', luz = '#ffedb1', agua = '#7ee1c8', azul = '#a1c9dd', noite = '#0b1525';
  const tintas = ['#74d5b7', '#ffb777', '#89cefc', '#eab6fc', '#ff9389'];
  function ret(x, y, w, h, cor, g = ctx) {
    g.fillStyle = cor;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function letra(txt, x, y, cor = UI.texto, e = 1, alinhar = 'e') {
    escrever(txt, x, y, cor, { escala: e, alinhar });
  }
  function centro(txt, x, y, cor = UI.texto, e = 1) { letra(txt, x, y, cor, e, 'c'); }
  function aura(x, y, r, cor, alfa) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    halo(x, y, r, rgbDe(cor), alfa);
    ctx.restore();
  }
  function joia(x, y, cor = ouro, grande = 2) {
    for (let d = -grande; d <= grande; d++) {
      const w = grande - Math.abs(d);
      ret(x - w, y + d, 1 + 2 * w, 1, cor);
    }
    pontoPx(x, y - 1, luz);
  }
  function cabecalho(nome, y = 12, cor = ouro) {
    const lado = Math.round(159 - larguraTexto(nome));
    for (let i = 0; i < 2; i++) {
      const x = i ? W - 9 - lado : 9;
      ret(x, y + 6, lado, 1, '#805739');
      ret(x + 5, y + 8, lado - 10, 1, '#503947');
      joia(i ? x + 1 : x + lado - 1, y + 6, cor, 3);
    }
    centro(nome, W / 2, y, cor, 2);
  }
  function fundo(t) {
    fundoDeTela(t);
    aura(67, 62, 240, '#2b847f', .31);
    aura(300, 580, 285, '#2b6286', .22);
    for (let i = 0; i < 48; i++) {
      const x = Math.round((hash2(i, 1) * W + Math.sin(i + t * .6) * 4 + W) % W);
      const y = Math.round((hash2(i, 2) * H - (t * (4 + i % 8)) % H + H) % H);
      if (i % 9 === 0) estrelinha(x, y, '#355c70');
      else pontoPx(x, y, '#2b5263');
    }
  }
  function retrato(img, x, y, tam, cor, brilho = false) {
    const cx = x + tam / 2, cy = y + tam / 2;
    aura(cx, cy, tam / 2, cor, brilho ? .52 : .27);
    sombraChao(cx, y + tam - 6, Math.floor(tam * .31), .7);
    ctx.drawImage(img, x, y, tam, tam);
    if (brilho) {
      const t = clock.now();
      for (let i = 0; i < 6; i++) {
        const a = (t * .6 + i * .18) % 1;
        const px = cx + Math.sin(i * 4 + t * .5) * (tam * .41), py = y + tam * (1 - a);
        if (a > .47 && a < .64) estrelinha(px, py, cor);
        else pontoPx(px, py, cor);
      }
    }
  }
  function xp(x, y, w, n) {
    const prox = xpProximo(n), base = TABELAS.HEROI.niveis[n - 1];
    const v = prox == null ? 1 : (perfil.xp - base) / (prox - base);
    ret(x - 1, y - 1, w + 2, 8, '#050e1c'); ret(x, y, w, 6, '#30425a');
    const l = Math.round(v * w);
    ret(x, y, l, 6, '#319991'); ret(x, y, l, 2, agua);
    for (let k = 1; k < 5; k++) ret(x + w * k / 5, y, 1, 6, '#102338');
    letra(prox == null ? Math.floor(perfil.xp) + ' XP · nível máximo' : Math.floor(perfil.xp) + ' / ' + prox + ' XP', x, y + 11, azul);
  }
  // Carta marítima guardada em uma única tela. A viagem começa no sul.
  const lugares = [[84, 242], [244, 239], [272, 135], [110, 146], [78, 46], [229, 47]];
  const MX = 10, MY = 118, MW = 340, MH = 302;
  let mapaPintado;
  const ondas = [];
  function pintarMapa() {
    const c = telaNova(MW, MH), g = c.getContext('2d');
    const p = (x, y, w, h, cor) => ret(x, y, w, h, cor, g);
    const zonas = [
      ['#386645','#55844a','#7ea65a','#b9c875'], ['#386e59','#599263','#77af74','#95ce83'],
      ['#624c48','#946953','#af895f','#cfa869'], ['#295458','#356860','#487b61','#7a9c59'],
      ['#6993a8','#8ab3c4','#b6d5d9','#e3efdf'], ['#503648','#694151','#855150','#b15e42'],
    ];
    const img = g.createImageData(MW, MH), cores = new Map();
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const r = ruido(x, y, 14, 8) - .5, s = ruido(x, y, 34, 6) - .5;
      const u = x + r * 18 + s * 26 + hash2(x,y,3) * 2, v = y + s * 30 + r * 11;
      let d = ((u-173)/93)**2 + ((v-148)/154)**2;
      for (let i=0; i<lugares.length; i++) {
        const a = lugares[i];
        d = Math.min(d, ((u-a[0])/(i%3 ? 94 : 89))**2 + ((v-a[1])/68)**2);
      }
      const rio = Math.abs(u + Math.sin(v / 24) * 20 - 172 - v * .045);
      const a = ruido(x, y, 5, 5) * .55 + ruido(x, y, 25, 7) * .8 + hash2(x, y, 87) * .1;
      const seco = d < 1 && rio > 5 + 4 * r;
      let cor;
      if (seco) {
        const z = zonas[v < 92 ? (u < 186 ? 4 : 5) : v < 198 ? (u < 185 ? 3 : 2) : (u < 186 ? 0 : 1)];
        cor = d > .91 ? '#ddbc82' : d > .82 ? '#bc995e' : z[a < .45 ? 0 : a < .76 ? 1 : a < 1 ? 2 : 3];
      } else {
        cor = d < 1.09 || rio < 7 ? '#71c2ae' : d < 1.22 ? '#28858a' : d < 1.43 ? '#1f637a' : '#174560';
        if (hash2(x,y,85) < .005) ondas.push([x,y]);
      }
      if (!cores.has(cor)) cores.set(cor, parseInt(cor.slice(1),16));
      const tinta = cores.get(cor), k = (y * MW + x) * 4;
      img.data[k] = tinta >> 16; img.data[k+1] = (tinta >> 8) & 255; img.data[k+2] = tinta & 255; img.data[k+3] = 255;
    }
    g.putImageData(img, 0, 0);
    function pinho(x,y,n,neve) {
      p(x-4,y,10,2,'#142c3855'); p(x-1,y-5,3,6,'#4b3330');
      for(let k=0;k<n;k++) {
        const d = Math.floor(k * .4) - (k % 5 === 0 ? 1 : 0);
        if (d < 0) continue;
        p(x-d, y-n+k-2, d*2+1, 1, '#1e4242');
        p(x-d, y-n+k-2, d+1, 1, corPinho(k,neve));
      }
    }
    function corPinho(k, neve) { return neve ? (k%5<3 ? '#f1f9ef':'#8bbdcc') : k%5<3 ? '#68a358':'#347354'; }
    function pico(x,y,n,bioma) {
      const neve = bioma === 4, vulcao = bioma === 5;
      for(let j=0;j<n;j++) {
        const d = Math.floor(j*.74);
        p(x-d, y-n+j, d*2+1, 1, vulcao ? '#382637' : neve ? '#4d6685' : '#5e4e53');
        const b = Math.floor(hash2(x,j,bioma)*3);
        p(x-d,y-n+j,d+1+Math.floor(Math.sin(j*.52)*j*.12),1,neve ? '#87adbf' : vulcao ? '#744149' : '#b88761');
        p(x-d,y-n+j,1+b,1,neve ? '#b2d5df' : vulcao ? '#97494a' : '#d4a273');
        if (j < n*.34 + Math.sin(j)*3) p(x-d,y-n+j,d+Math.ceil(d*.5),1,vulcao ? '#fa7933' : neve ? '#f5f8ee' : '#edc58c');
      }
    }
    for (const [x,y,n,i] of [[38,46,35,4],[59,30,23,4],[103,37,30,4],[124,47,38,4],[40,67,31,4],[115,79,28,4],
      [194,42,28,5],[222,35,30,5],[254,35,22,5],[277,57,40,5],[265,73,20,5],[223,69,24,5],
      [235,143,29,2],[257,132,36,2],[288,119,25,2],[298,145,26,2],[293,181,27,2],[270,176,19,2]]) pico(x,y,n,i);
    for (let i=0;i<6;i++) {
      if (i===2 || i===5) continue;
      const [xx,yy]=lugares[i];
      for(let j=0;j<48;j++){
        const dx = Math.round((hash2(i,j,25)-.5)*120), dy = Math.floor(j*1.74)-32;
        if (Math.abs(dx) < 24 && dy < 31 || Math.abs(dx)>48 && Math.abs(dy)>31) continue;
        pinho(xx+dx,yy+dy,8 + Math.floor(hash2(i,j,81)*11), i===4);
      }
    }
    // Os caminhos serpenteiam de um acampamento ao outro. As pontes cruzam o rio central.
    for(let i=0;i<5;i++){
      const [x,y]=lugares[i], [a,b]=lugares[i+1];
      for (let camada=0;camada<3;camada++) for(let j=0;j<=192;j++){
        const f=j/192, curva=Math.sin(f*Math.PI*2), u=x+(a-x)*f+(Math.abs(a-x)<60?curva*8:0);
        const v=y+(b-y)*f+(Math.abs(a-x)>60 ? curva*9 : 0);
        const esp=camada===0?7:camada===1?5:3;
        if (camada===2 && j%10>3) continue;
        p(u-(esp>>1),v-(esp>>1),esp,esp, ['#534434','#b68a55','#f9d58d'][camada]);
      }
    }
    for(const [x,y] of [[153,46],[184,139],[196,234]]){
      p(x-13,y-7,27,15,'#413336'); for(let j=-12;j<=12;j+=3)p(x+j,y-5,2,11,'#da9d5b');
      for(const d of [-8,5])for(const l of [-12,10])p(x+l,y+d,3,4,'#ffdc8f');
    }
    // A fortaleza do Ogro Rei.
    for (const i of [-1,0,1]) {
      const x=229+i*11, y=19+Math.abs(i)*6;
      p(x-5,y,11,17,'#201f30'); p(x-4,y,7,13,'#573846'); p(x-1,y+3,2,6,'#ffad45');
      for(let j=0;j<8;j++)p(x-Math.floor(j*.75),y+j-8,1+2*Math.floor(j*.75),1,'#342038');
      p(x-1,y-8,1,4,'#ff6e3a');
    }
    return c;
  }
  window.botoesMapa = function () {
    const bs = [{id:'evoluir',x:253,y:37,w:93,h:32},{id:'itens',x:253,y:73,w:93,h:32}];
    lugares.forEach(([x,y],n) => bs.push({id:'fase', n, x:MX+x-58, y:MY+y-30, w:116, h:72}));
    bs.push({id:'grimorio',x:10,y:552,w:116,h:48}, {id:'jogar',x:132,y:552,w:218,h:48});
    return bs;
  };
  scenes.mapa.draw = function () {
    const t=clock.now(), bs=botoesMapa(), p=perfil, n=nivelHeroi(), F=TABELAS.FASES[faseSel], ok=faseAberta(faseSel);
    fundo(t); cabecalho('CAMPANHA');
    painel({x:8,y:32,w:344,h:78});
    const ficha=arteHeroi(aparencia(p)), ciclo=ficha.ciclo||ficha.anda;
    retrato(ciclo[Math.floor(t*ciclo.length*1.2)%ciclo.length].n,13,38,64,agua);
    letra(nomeHeroi(p),81,42,UI.texto);
    letra('Nível '+n,81,57,ouro,2);
    estrelaPx(192,59,true); letra(p.estrelas.reduce((a,b)=>a+b,0)+' / 18',205,60,luz);
    xp(81,79,160,n);
    botaoTela(bs[0],'Evoluir',temPendencia(p)); botaoTela(bs[1],'Itens '+p.mochila.length,temItemNovo(p));
    if(temPendencia(p)) sinalNovo(bs[0]);
    if(temItemNovo(p)) sinalNovo(bs[1]);
    painel({x:7,y:115,w:346,h:308});
    if(!mapaPintado) mapaPintado=pintarMapa();
    ctx.save();ctx.translate(MX,MY);ctx.beginPath();ctx.rect(0,0,MW,MH);ctx.clip();
    ctx.drawImage(mapaPintado,0,0);
    for(const [x,y] of ondas){
      const a=Math.sin(t*2+x+y);if(a>.1) ret(x+a*3,y,1+Math.round(a*4),1,'#b5f1d690');
    }
    for(let i=0;i<18;i++){
      const u=hash2(i,7), v=hash2(i,8);
      pontoPx(23+130*u+Math.sin(t+i)*5,(v*88+t*11)%88,'#fffced');
      pontoPx(186+92*u,75-(v*58+t*12)%58,'#ffb466');
    }
    // Um ponto de luz percorre as estradas já abertas.
    for(let i=0; i<lugares.length-1 && faseAberta(i+1); i++){
      const [x,y]=lugares[i], [a,b]=lugares[i+1], f=(t*.28+i*.2)%1;
      const curva=Math.sin(f*Math.PI*2);
      const u=x+(a-x)*f+(Math.abs(a-x)<60?curva*8:0);
      const v=y+(b-y)*f+(Math.abs(a-x)>60?curva*9:0);
      aura(u,v,12,ouro,.58);
      estrelinha(u,v,luz);
    }
    lugares.forEach(([x,y],i)=>{
      const aberto=faseAberta(i), sel=i===faseSel, estrelas=p.estrelas[i]||0;
      const b=bs[2+i], hover=mouse.dentro&&dentroDe(b,mouse.x,mouse.y);
      const cor=sel?luz:hover?agua:aberto?ouro:'#94a4b5';
      const nome=TABELAS.FASES[i].nome, w=Math.max(58,larguraTexto(nome)+16);
      if(sel){
        aura(x,y,35,ouro,.47);
        anelPx(x,y,20+2*Math.sin(t*3),luz,4);
        const topo=y-23+Math.round(Math.sin(t*4)*2);
        for(let k=0;k<6;k++)ret(x-5+k,topo-5+k,11-k*2,1,k<3?luz:ouro);
      }
      sombraChao(x,y+14,17,.6);
      discoPx(x,y,15,noite);discoPx(x,y,13,cor);discoPx(x,y,11,sel?'#81502d':aberto?'#155957':'#253247');
      if(aberto)centro(String(i+1),x,y-7,luz,2);
      else cadeadoPx(x-4,y-6);
      const a=x-Math.floor(w/2);
      ret(a-1,y+14,w+2,18,noite);ret(a,y+15,w,16,cor);ret(a+1,y+16,w-2,14,sel?'#683d27':'#132338');
      centro(nome,x,y+19,aberto||sel?luz:'#c1cddd');
      if(aberto){
        ret(x-19,y+31,39,11,noite);
        for(let k=0;k<3;k++)estrelaPx(x-15+k*12,y+32,k<estrelas);
      }
    });
    ctx.restore();
    painel({x:8,y:430,w:344,h:112});
    const mini=miniMapa(faseSel);
    ret(16,437,92,100,noite);
    ctx.drawImage(mini,18,439,88,96);
    letra((faseSel+1)+'. '+F.nome,116,440,ouro,2);
    ic('bandeira',116,464); letra(F.ondas.length+' ondas',130,464);
    ic('moeda'+[0,1,2,1][Math.floor(t*4)%4],203,464); letra(F.ouro+' de ouro',216,464,ouro);
    blocos([[F.texto,UI.texto]],116,478,224,503);
    letra('Chefe · '+TABELAS.INIMIGOS[F.chefe].nome,116,506,UI.ouro);
    const recorde=p.recordes[faseSel];
    letra(!ok?'Vença a fase anterior para abrir.':recorde?'Recorde sem fim · onda '+recorde:p.estrelas[faseSel]?'Fase vencida':'Fase disponível',116,522,ok?agua:azul);
    botaoTela(bs.at(-2),'Grimório');
    botaoTela(bs.at(-1),ok?(escolhaPendente(p)?'Especialidade':'Jogar · '+F.nome):'Fase fechada',ok,!ok);
    centro(ehToque()?'Toque na fase para ver os detalhes e de novo para jogar.':'Enter joga · H evolui · I itens · G grimório',180,614,azul);
  };

  function cartao(b, ativo, cor) {
    const hover=mouse.dentro&&dentroDe(b,mouse.x,mouse.y);
    caixa(b.x,b.y,b.w,b.h,ativo?'#173645':UI.fundo,ativo?ouro:hover?cor:UI.borda);
    ret(b.x+3,b.y+4,3,b.h-8,ativo?ouro:cor);
    ret(b.x+70,b.y+5,1,b.h-10,ativo?'#47737a':'#243a50');
    if(ativo)joia(b.x+b.w-13,b.y+13,ouro,4);
  }
  const coresRacas = ['#92e7b3','#ffbb76','#ffdf8f','#92d2ff','#c2db73'];
  scenes.raca.draw=function(){
    const t=clock.now(),q=Math.floor(t*5)%4,bs=cartoesRaca(),migrar=perfil.reescolherRaca;
    fundo(t);cabecalho(migrar?'ATUALIZE SUA RAÇA':'ESCOLHA A RAÇA',12);
    const dica=ehToque()?'Escolha uma raça e toque em Começar.':'Setas ou teclas 1 a 5 para escolher · Enter confirma';
    const aviso=migrar?'Sua raça saiu do jogo. Você mantém todo o progresso.':
      heroiCriado?'Começar substitui o herói atual e seu progresso.':dica;
    centro(aviso,180,32,migrar?agua:heroiCriado?UI.ruim:UI.texto);
    bs.filter(b=>b.indice!=null).forEach(b=>{
      const id=b.id, R=TABELAS.HEROI.racas[id], sel=id===racaSel, cor=coresRacas[b.indice];
      cartao(b,sel,cor);
      const A=arteHeroi({raca:id,nivel:1});
      ctx.save();ctx.beginPath();ctx.rect(b.x+5,b.y+1,65,b.h-2);ctx.clip();
      const pose=sel?A.ciclo[Math.floor(t*10)%8]:A.repouso[Math.sin(t*3+b.indice*2)>.5?1:0];
      retrato(pose.n,b.x+6,b.y+3,64,cor,sel);
      ctx.restore();
      letra(R.nome,88,b.y+9,sel?luz:cor,2);
      letra(R.lema,88,b.y+31);
      blocos([[linhaRaca(id),sel?agua:azul]],88,b.y+47,255,b.y+b.h);
      if(sel&&id===racaTocada&&!heroiCriado)letra(ehToque()?'Toque de novo':'Enter',321,b.y+11,luz,1,'d');
      if(!sel&&!ehToque())tecla(String(b.indice+1),330,b.y+9);
    });
    painel({x:8,y:430,w:344,h:148});
    centro('EVOLUÇÃO · '+TABELAS.HEROI.racas[racaSel].nome.toUpperCase(),180,440,ouro);
    const iCena=Math.floor(t/4),oficios=Object.keys(TABELAS.HEROI.construcao),classes=Object.keys(TABELAS.HEROI.guerra);
    const cc=migrar&&perfil.construcao||oficios[iCena%oficios.length],gg=migrar&&perfil.guerra||classes[iCena%classes.length];
    const rotulos=['Aprendiz',TABELAS.HEROI.construcao[cc].nome,TABELAS.HEROI.guerra[gg].nome,'Mestria','Traje real'];
    ret(46,471,268,1,'#796542');
    for(let i=0;i<5;i++){
      const A=arteHeroi({raca:racaSel,nivel:i+1,construcao:i>=1?cc:'',guerra:i>=2?gg:''}), x=46+i*67;
      discoPx(x,470,20,noite);
      retrato(A.anda[(q+i)%4].n,x-16,454,32,i===4?ouro:agua,i===4);
      centro('Nível '+NIVEL_DA_FIGURA[i],x,494,ouro);
      centro(rotulos[i],x,506,UI.texto);
      if(i<4)joia(x+33,471);
    }
    centro('O bônus da raça dura toda a campanha.',180,528,azul);
    centro('Cada nível concede '+tune.pontos_por_nivel+' pontos de atributo.',180,542,azul);
    centro('Escolha o ofício no nível 2 e a classe no nível 3.',180,560,agua);
    botaoTela(bs.at(-1),(migrar?'Confirmar · ':'Começar · ')+TABELAS.HEROI.racas[racaSel].nome,true);
    if(heroiCriado)botaoTela(bs.at(-2),'Voltar');
  };
  const coresClasse = {
    barbaro:'#ff9370', bruxo:'#d394ff', clerigo:'#ffe29d', druida:'#9be38f',
    feiticeiro:'#ff96b9', guerreiro:'#ffb777', ladino:'#a6afed', mago:'#83d5fc',
    monge:'#ffbd7a', paladino:'#ffe097', patrulheiro:'#74d5b7',
  };
  function danoPorAtaque(a) {
    const n=Math.max(a.golpes,a.flechas,a.dardos);
    return (n>1?n+' × ':'')+um(a.dano);
  }
  function escolhaClasse(p,bs,t,n) {
    const classes=TABELAS.HEROI.guerra, id=Object.hasOwn(classes,evoSel)?evoSel:bs[0].esp;
    const fig=aparencia(p), E=classes[id], cor=coresClasse[id];
    cabecalho('ESCOLHA SUA CLASSE');
    centro(ehToque()?'Toque para comparar · A escolha é permanente':'Setas para comparar · Enter confirma em definitivo',180,33,azul);
    bs.forEach((b,i)=>{
      if(b.id!=='esp')return;
      const sel=id===b.esp, sobre=mouse.dentro&&dentroDe(b,mouse.x,mouse.y), tinta=coresClasse[b.esp];
      const A=arteHeroi({...fig,guerra:b.esp}), cx=b.x+41;
      caixa(b.x,b.y,b.w,b.h,sel?'#17434a':sobre?'#203852':UI.fundo,sel?ouro:sobre?tinta:UI.borda);
      ret(b.x+4,b.y+b.h-5,b.w-8,2,sel?ouro:tinta);
      const pose=sel?A.ciclo[Math.floor(t*8)%A.ciclo.length]:A.repouso[Math.floor(t*3+i*.7)%A.repouso.length];
      retrato(pose.n,cx-24,b.y+3,48,tinta,sel);
      centro(classes[b.esp].nome,cx,b.y+55,sel?luz:UI.texto);
      if(!ehToque())tecla(ATALHOS_CLASSE[i],b.x+5,b.y+5);
      if(sel)joia(b.x+b.w-10,b.y+10,ouro,4);
    });
    // A prévia usa a mesma conta da batalha, incluindo a raça, os itens e a mestria.
    const a=ataqueHeroi({...p,guerra:id}), A=arteHeroi({...fig,guerra:id}), quadro=Math.floor(t*7)%16;
    const pose=quadro<A.ataca.length?A.ataca[quadro]:A.repouso[Math.floor(t*3)%A.repouso.length];
    painel({x:8,y:283,w:344,h:241});
    retrato(pose.n,14,288,96,cor,true);
    letra(fichaRaca(p).nome+' · '+fichaConstrucao(p).nome+' · Nível '+n,117,295,azul);
    letra(E.nome,117,311,cor,2);
    blocos([[E.curto,UI.texto]],117,334,220,360);
    letra(ARMA[id]+' · '+(a.ar?'Terra e ar':'Só terra'),117,368,agua);
    ret(20,387,320,1,UI.borda);
    const dados=[['DANO',danoPorAtaque(a)],['RECARGA',fmt(a.recarga)+' s'],['ALCANCE',fmt(a.alcance)]];
    dados.forEach(([rotulo,valor],i)=>{
      const x=72+i*108;
      if(i)ret(x-54,395,1,27,UI.borda);
      centro(rotulo,x,395,azul);
      centro(valor,x,407,UI.texto,2);
    });
    ret(20,428,320,1,UI.borda);
    const [tecnica]=TECNICAS[id], descricao=descricaoTecnica(id,p);
    letra('TÉCNICA · '+tecnica,20,437,agua);
    letra('A cada '+intervaloTecnica()+' ataques',340,437,azul,1,'d');
    blocos([[descricao,UI.texto]],20,450,320,482);
    letra('MESTRIA · Nível '+TABELAS.HEROI.mestria+(mestria(p)?' · ativa':''),20,485,ouro);
    blocos([[E.mestria,UI.texto]],20,498,320,519);
    botaoTela(bs.find(b=>b.id==='confirmarClasse'),'Escolher · '+E.nome,true);
  }
  scenes.evolucao.draw=function(){
    const t=clock.now(),p=perfil,tipo=escolhaPendente(p),bs=botoesEvolucao(),n=nivelHeroi(),livres=pontosLivres(p);
    fundo(t);
    botaoTela(bs.at(-2),'Voltar ao mapa');
    botaoTela(bs.at(-1),armadoNovo?'Certeza?':'Novo herói',armadoNovo);
    if(tipo==='guerra')return escolhaClasse(p,bs,t,n);
    cabecalho('EVOLUIR O HERÓI');
    painel({x:8,y:34,w:344,h:106});
    const A=arteHeroi(aparencia(p));
    const pose=A.repouso ? A.repouso[Math.floor(t*3)%3] : A.anda[Math.floor(t*5)%4];
    retrato(pose.n,14,39,96,brilhoEvo.ate>t?ouro:agua,brilhoEvo.ate>t);
    letra(nomeHeroi(p),120,45,UI.texto);
    letra('Nível '+n,120,62,ouro,2);
    xp(120,84,213,n);
    letra(livres===1?'1 ponto livre':livres+' pontos livres',120,116,livres?agua:azul);
    letra('+'+tune.pontos_por_nivel+' por nível',337,116,azul,1,'d');
    if(tipo){
      centro('Escolha seu ofício',180,145,ouro,2);
      centro(ehToque()?'Toque duas vezes na opção desejada.':'Use as setas e Enter para confirmar.',180,166,azul);
      bs.forEach((b,i)=>{
        if(b.id!=='esp')return;
        const E=TABELAS.HEROI[tipo][b.esp],sel=evoSel===b.esp,cor=tintas[i];
        cartao(b,sel,cor);
        const F=arteHeroi({...aparencia(p),[tipo]:b.esp});
        const pose=F.martelo[Math.floor(t*3+i)%2];
        retrato(pose.n,b.x+5,b.y+(b.h-64)/2,64,cor,sel);
        letra(E.nome,87,b.y+8,sel?luz:cor,2);
        if(sel)letra(ehToque()?'Toque de novo':'Enter',321,b.y+11,luz,1,'d');
        else if(!ehToque())tecla(String(i+1),329,b.y+7);
        const linhas=linhasOficio(b.esp);
        blocos([[E.curto,UI.texto],[linhas[0],azul],[linhas[1],agua]],87,b.y+29,257,b.y+b.h-2);
      });
    } else {
      bs.forEach((b,i)=>{
        if(b.id!=='attr')return;
        const a=b.attr,v=p[a],max=TABELAS.HEROI.atributo_max,y=b.y-4;
        const pode=livres>0&&v<max, acesa=brilhoEvo.id===a&&t<brilhoEvo.ate;
        caixa(8,y,344,44,acesa?'#285653':UI.fundo,acesa?ouro:UI.borda);
        ic(['martelo','coracao','bota','escudo'][i],15,y+9);
        letra(TABELAS.HEROI.atributos[a].nome,31,y+6,UI.texto,2);
        for(let k=0;k<max;k++){
          const x=162+k*16;
          joia(x,y+13,noite,6);
          if(k<v)joia(x,y+13,acesa&&k===v-1?luz:tintas[i],5);
          else{ret(x-2,y+11,5,5,'#324863');ret(x-1,y+12,3,3,noite);}
        }
        const bonus=a==='vigor'?tune.vigor_passo:Math.round(tune[a+'_passo']*100)+'%';
        letra(efeitoAtributo(a,atributoHeroi(p,a))+(v<max?' · +'+bonus+' por ponto':' · máximo'),16,y+28,azul);
        botaoTela(b,'+',pode,!pode);
        if(!ehToque())letra(String(i+1),b.x+b.w-5,b.y+22,UI.fraco,1,'d');
      });
      const C=fichaConstrucao(p),G=fichaGuerra(p),a=ataqueHeroi(p),m=TABELAS.HEROI.mestria;
      painel({x:8,y:353,w:344,h:230});
      letra('PERFIL',20,364,ouro);
      const ataque=(G?ARMA[p.guerra]:'Martelo')+' · '+danoPorAtaque(a)+' de dano';
      const linhas=[
        [fichaRaca(p).nome+' · '+linhaRaca(p.raca),UI.texto],
        [C?C.nome+' · '+C.curto:'Ofício disponível no nível 2.',C?UI.texto:azul],
        [G?G.nome+' · '+G.curto:'Classe disponível no nível 3.',G?UI.texto:azul],
        [ataque+' a cada '+fmt(a.recarga)+' s · alcance '+fmt(a.alcance)+(a.ar?' · acerta voadores':''),agua],
        ['Vida '+vidaMaxHeroi()+' · passo '+um(passoHeroi())+' casas/s · torres +'+Math.round((multDanoTorres()/tune.dano_torres-1)*100)+'% de dano',agua],
        ...(G ? [[TECNICAS[p.guerra][0]+' a cada '+intervaloTecnica()+' ataques.',ouro]] : []),
        [G?'Mestria '+(mestria(p)?'ativa':'no nível '+m)+' · '+G.mestria:'O ofício e a classe melhoram no nível '+m+'.',azul],
      ];
      const y=blocos(linhas,20,380,320,496)+7;
      ret(20,y,320,1,UI.borda);
      letra('EXPERIÊNCIA',20,y+10,ouro);
      blocos([
        ['Abate do herói ou torre · XP igual ao ouro do inimigo'+(tune.xp_abate!==1?' × '+um(tune.xp_abate):'')+'.',UI.texto],
        ['Onda · '+tune.xp_onda+' XP + '+tune.xp_onda_por_numero+' × número da onda.',UI.texto],
        ['Vitória · '+tune.xp_vitoria+' XP + '+tune.xp_vitoria_por_fase+' por fase após a primeira.',UI.texto],
        ['Sair ou perder conserva '+Math.round(tune.xp_derrota*100)+'% do ganho.',azul],
      ],20,y+26,320,574);
    }
  };

  // Até nove atributos na ficha. Na troca, a diferença já leva em conta os dois conjuntos em jogo.
  const nomesBonus = { dano:'Dano', defesa:'Defesa', ritmo:'Ritmo', vida:'Vida', passo:'Passo',
    torres:'Torres', xp:'XP', mana:'Mana', magia:'Magia' };
  function bonusCurto(k,v) {
    return nomesBonus[k]+' '+(v>0?'+':'')+v+(TABELAS.ITENS.stats[k].pct?'%':'');
  }
  function detalheItem(it, pecas) {
    const cor = raridade(it).cor, ativo = itemEquipado(perfil,it);
    const fonte = ativo ? 'Equipado' : 'Fase ' + (it.f+1);
    const nome = nomeItem(it);
    const escala=larguraTexto(nome)*2<214 ? 2 : 1;
    letra(nome,17,escala===1?479:475,cor,escala);
    letra(raridade(it).nome+' · '+NOME_SLOT[it.slot],342,473,cor,1,'d');
    letra(fonte,342,484,azul,1,'d');

    const m=modeloItem(it), conjuntos=TABELAS.ITENS.conjuntos;
    const atual=perfil.equip[it.slot], anterior=atual && modeloItem(atual).conjunto;
    const perde=(ativo || anterior!==m.conjunto) && anterior && conjuntos[anterior].bonus[pecas[anterior]];
    const marca=marcaItem(m);
    if(marca)ctx.drawImage(marca,16,499);
    if(m.conjunto){
      const C=conjuntos[m.conjunto], n=pecas[m.conjunto]||0;
      const depois=ativo ? n-1 : n+(anterior===m.conjunto?0:1);
      letra('Conjunto '+C.nome+' · '+n+' de 5',29,500,luz);
      if(!perde)letra(ativo?'Bônus cumulativos':'Ao equipar · '+depois+' de 5',342,500,azul,1,'d');
      Object.entries(C.bonus).forEach(([q,bonus],i)=>{
        const x=20+i*164, cor=n>=q?agua:depois>=q?luz:azul;
        const efeito=Object.entries(bonus).map(([k,v])=>bonusCurto(k,v)).join(' · ');
        if(n>=q)joia(x,517,agua);
        else ret(x-1,516,3,3,cor);
        letra(q+' peças · '+efeito,x+9,514,cor);
      });
    }else if(m.chefe){
      letra('Relíquia de chefe',29,500,luz);
      letra('Chefes · '+TABELAS.INIMIGOS[m.chefe].nome+' e Ogro Rei',17,514,azul);
    }else{
      letra('Peça avulsa',17,500,luz);
      letra('O bônus de 4 peças se soma ao de 2 do mesmo conjunto.',17,514,azul);
    }
    if(perde)letra('Perde bônus · '+conjuntos[anterior].nome+' ×'+pecas[anterior],342,500,UI.ruim,1,'d');
    ret(16,526,328,1,UI.borda);
    ret(151,531,1,57,UI.borda);
    letra('Efeitos da peça',17,531,ouro);
    linhasItem(it).forEach((linha,i)=>letra(linha,17,542+i*10,linha[0]==='-'?UI.ruim:UI.texto));
    const dif=comparacao(perfil,it,ativo), ks=Object.keys(dif);
    letra(ativo?'Mudança ao tirar':atual?'Mudança ao trocar':'Bônus ao equipar',160,531,ouro);
    if(!ks.length)letra('Os atributos não mudam.',160,548,azul);
    ks.forEach((k,i)=>{
      letra(bonusCurto(k,dif[k]),160+i%2*94,542+Math.floor(i/2)*10,dif[k]>0?agua:UI.ruim);
    });
  }
  scenes.itens.draw=function(){
    const t=clock.now(),p=perfil,bs=botoesItens(),sel=itemDaPos(posIt),acende=brilhoItem.ate>t;
    fundo(t);cabecalho('EQUIPAMENTO');
    painel({x:8,y:33,w:344,h:100});
    const A=arteHeroi(aparencia(p));
    retrato((A.repouso?A.repouso[Math.floor(t*3)%3]:A.anda[Math.floor(t*5)%4]).n,12,35,96,acende?ouro:agua,acende);
    letra(nomeHeroi(p),113,43,UI.texto);
    const pecas={};
    for(const it of Object.values(p.equip))if(it){
      const id=modeloItem(it).conjunto;
      if(id)pecas[id]=(pecas[id]||0)+1;
    }
    const ativos=Object.keys(pecas).filter(id=>pecas[id]>=2);
    letra('Nível '+nivelHeroi()+' · '+SLOTS.filter(sl=>p.equip[sl]).length+'/5 equipados',113,57,ouro);
    const b=bonusItens(p),ks=Object.keys(b).filter(k=>b[k]);
    if(ks.length){
      ks.forEach((k,i)=>letra(bonusCurto(k,b[k]),113+(i%3)*78,73+Math.floor(i/3)*13,b[k]>0?agua:UI.ruim));
      if(b.defesa>0)letra('Dano sofrido -'+Math.round((1-fatorDefesa(p))*100)+'%',342,57,azul,1,'d');
      if(ativos.length)letra('Conjuntos · '+ativos.map(id=>TABELAS.ITENS.conjuntos[id].nome+' ×'+pecas[id]).join(' · '),113,117,luz);
      else letra('Bônus de conjunto com 2 e 4 peças.',113,117,azul);
    }else blocos([['Equipe os itens que pegar dos monstros para melhorar seus atributos.',azul]],113,77,224,130);
    for(const bt of bs){
      if(!['slot','cel'].includes(bt.id))continue;
      const slot=bt.id==='slot',it=slot?p.equip[bt.sl]:p.mochila[bt.i],marc=posIt.k===bt.id&&posIt.i===bt.i;
      const x=bt.x+bt.w/2,y=bt.y+(slot?35:21),cor=it?raridade(it).cor:UI.borda;
      const hov=mouse.dentro&&dentroDe(bt,mouse.x,mouse.y);
      caixa(bt.x,bt.y,bt.w,bt.h,marc?'#29475a':it?UI.fundo:'#0e1d2f',marc?ouro:hov?agua:it?cor:slot?UI.borda:'#24364a');
      if(slot)centro(NOME_SLOT[bt.sl],x,bt.y+5,it?UI.texto:azul);
      if(it){
        aura(x,y,23,cor,marc ? .48 : .27);
        if(slot&&acende&&bt.sl===brilhoItem.sl)aura(x,y,24,luz,.5);
        ctx.drawImage(iconeDe(it),x-16,y-16+(marc?Math.round(Math.sin(t*4)):0),32,32);
        const m=modeloItem(it), marca=marcaItem(m);
        if(marca){
          if(sel && m.conjunto && m.conjunto===modeloItem(sel).conjunto)
            aura(bt.x+8,bt.y+bt.h-8,11,luz,.5);
          ctx.drawImage(marca,bt.x+3,bt.y+bt.h-12);
        }
        if(it.novo)sinalNovo(bt);
        if(it.r>0)for(let k=0;k<it.r;k++)joia(x+(k-(it.r-1)/2)*7,y+18,cor,1);
      }else if(slot){
        ctx.save();ctx.globalAlpha=.31;
        ctx.drawImage(iconeItem(bt.sl,bt.sl,0,p.guerra),x-16,y-16,32,32);
        ctx.restore();
      }else{
        ret(x-2,y-1,5,3,UI.escuro);ret(x-1,y-2,3,5,UI.escuro);pontoPx(x,y,'#334a5f');
      }
      if(marc)joia(bt.x+6,bt.y+6,ouro,3);
    }
    const eq=sel&&itemEquipado(p,sel),cheia=p.mochila.length>=tune.mochila_max;
    letra('Mochila '+p.mochila.length+'/'+tune.mochila_max,14,207,cheia?UI.ruim:luz);
    letra(cheia?'Descarte para liberar espaço':ehToque()?'Toque duas vezes para equipar':'Enter equipa · X descarta · Esc volta',346,207,azul,1,'d');
    caixa(8,466,344,128,UI.fundo,sel?raridade(sel).cor:UI.borda);
    if(sel)detalheItem(sel,pecas);
    else{
      centro(posIt.k==='slot'?NOME_SLOT[SLOTS[posIt.i]]:'Espaço vazio',180,482,ouro,2);
      centro(posIt.k==='slot'?'Selecione um item da mochila para equipar.':'Ande sobre os itens da fase para recolhê-los.',180,511,azul);
      centro('Peças com o mesmo símbolo formam um conjunto.',180,532,UI.texto);
      centro('O bônus de 4 peças se soma ao de 2.',180,546,UI.texto);
      centro('Os chefes deixam relíquias com uma coroa.',180,569,luz);
    }
    botaoTela(bs.at(-3),eq?'Tirar':'Equipar',!!sel&&!eq,!sel||(eq&&cheia));
    botaoTela(bs.at(-2),armadoDescarte?'Confirmar?':'Descartar',armadoDescarte,!sel||eq);
    botaoTela(bs.at(-1),'Voltar');
  };

  function telaDaFase() {
    // O terreno continua atrás da tela sem os textos do placar da batalha.
    fundoDeTela(clock.now());
    ctx.drawImage(FUNDO,CAMPO_X,CAMPO_Y,COLS*TAM,LINHAS*TAM,0,0,W,393);
    const vinheta=ctx.createLinearGradient(0,0,0,394);
    vinheta.addColorStop(0,'#06142cb5');
    vinheta.addColorStop(.52,'#07142ace');
    vinheta.addColorStop(1,'#081327');
    ret(0,0,W,394,vinheta);
  }
  function fundoFim(vitoria) {
    telaDaFase();
    const t=clock.now();
    aura(180,90,170,vitoria?'#d89943':'#a5423a',.32);
    for(let i=0;i<46;i++) {
      const a=hash2(i,9,57),x=Math.round(hash2(i,53)*348+Math.sin(t+i)*8),y=Math.floor((hash2(i,8)*640+640-(t*(9+13*a))%640)%640);
      const cor=vitoria ? i%2?ouro:luz : '#ea8259';
      if(a>.85&&Math.sin(i+t)>0)estrelinha(x,y,cor);
      else pontoPx(x,y,cor);
    }
  }
  scenes.pause.draw=function(){
    telaDaFase();
    cabecalho('PAUSA',28);
    centro(MAPA.def.nome,180,60,UI.texto,2);
    centro((state.onda?'Onda '+state.onda:'Antes da onda 1')+' · '+state.vidas+' vidas · '+Math.floor(state.ouro)+' de ouro · +'+xpDaFase()+' XP',180,84,agua);
    painel({x:12,y:104,w:336,h:160});
    letra('COMANDOS',26,117,ouro);
    CONTROLS.forEach((s,i)=>letra(s,26,136+i*11,i<7?UI.texto:azul));
    BOTOES_PAUSA.forEach((b,i)=>botaoTela(b,['Continuar',muted?'Som desligado':'Som ligado','Recomeçar a fase',armadoSair?'Confirmar saída?':'Sair para o mapa'][i],!i||i===3&&armadoSair));
    centro('Sair ou recomeçar guarda '+Math.round(tune.xp_derrota*100)+'% da experiência da fase.',180,500,azul);
    painel({x:12,y:526,w:336,h:92});
    retrato(arteHeroi(aparencia(perfil)).anda[0].n,18,539,64,agua);
    letra(nomeHeroi(perfil)+' · nível '+nivelHeroi(),87,541,ouro);
    escreverBloco(dicaAtual() || 'A Geada dobra o dano de Pulso e Corrente contra os alvos lentos.',87,562,252,UI.texto);
  };
  function resumo(vitoria) {
    const r=encerrarFase(),t=clock.now(), st=state.stats;
    fundoFim(vitoria);
    centro(vitoria?'VITÓRIA!':'O PORTÃO CAIU',180,32,vitoria?luz:'#ff967f',3);
    centro('Fase '+(state.fase+1)+' · '+MAPA.def.nome,180,70,UI.texto,2);
    if(vitoria){
      for(let i=0;i<3;i++){
        const dt=telaT-.15-.2*i,acesa=i<r.estrelas && dt>0;
        const x=180+(i-1)*58, y=117+(i===1?-7:0)-(acesa?Math.round(2*Math.sin(t*3+i)):0);
        const esc=(i===1?5:4)+(acesa&&dt<.13?1:0);
        if(acesa)aura(x,y,40,ouro,.42);
        estrelaPx(x-Math.floor(esc*3.5),y-Math.floor(esc*3.5),acesa,esc);
      }
    }else{
      const icone=ARTE.icones.caveira;
      ctx.drawImage(icone,180-icone.width*2,94,icone.width*4,icone.height*4);
    }
    centro(vitoria?state.gained||'A defesa resistiu a todas as ondas.':r.semFim?'Onda '+state.onda+' · Recorde '+perfil.recordes[state.fase]:'Os invasores romperam as defesas.',180,148,UI.texto);
    painel({x:10,y:168,w:340,h:220});
    [['Abates',st.abates],['Torres',st.erguidas],['Ruínas',st.derrubadas],['Quedas',st.quedas],['Vidas',state.vidas]].forEach(([rotulo,valor],i)=>{
      const x=47+i*66;
      centro(rotulo,x,181,azul);
      centro(String(valor),x,197,i===4?agua:UI.texto,2);
      if(i<4)ret(x+33,181,1,30,UI.borda);
    });
    ret(22,220,316,1,UI.borda);
    const y=escreverLinhas(linhasExperiencia(r),231);
    const fim=desenharAchados(r,y+7);
    if(fim<=303){
      const A=arteHeroi(aparencia(perfil));
      const quadro=vitoria?A.ataca[Math.floor(t*4)%A.ataca.length]:A.anda[0];
      retrato(quadro.n,148,309,64,vitoria?ouro:azul,vitoria);
    }
    if(telaT>.6){
      const bs=vitoria?botoesResultado():BOTOES_OVER;
      const pend=temPendencia(perfil),novo=temItemNovo(perfil);
      for(const b of bs){
        const nome={denovo:'Tentar de novo',evoluir:'Evoluir',itens:'Itens '+perfil.mochila.length,mapa:'Mapa das fases',semfim:'Seguir sem fim',proxima:'Próxima · '+TABELAS.FASES[state.fase+1]?.nome};
        botaoTela(b,nome[b.id],b.id==='denovo'||b.id==='evoluir'&&pend||b.id==='itens'&&novo||b.id==='proxima'&&!pend);
      }
    }
  }
  scenes.over.draw=()=>resumo(false);
  scenes.results.draw=()=>resumo(true);

  // O cursor segue a mesma geometria que o toque. A abertura de uma tela revela o fundo aos poucos.
  const regioes={raca:cartoesRaca,mapa:botoesMapa,evolucao:botoesEvolucao,itens:botoesItens,pause:()=>BOTOES_PAUSA,results:botoesResultado,over:()=>BOTOES_OVER};
  for(const [id,botoes] of Object.entries(regioes)){
    const desenhar=scenes[id].draw;
    scenes[id].draw=function(){
      desenhar();
      canvas.style.cursor=mouse.dentro&&botoes().some(b=>dentroDe(b,mouse.x,mouse.y))?'pointer':'default';
      if(id!=='pause'&&telaT>0&&telaT<.18)telaEscura(.4*(1-telaT/.18)**2);
    };
  }
})();
