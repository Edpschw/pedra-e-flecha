'use strict';
// Símbolos em uma malha de 15 px. A barra e o grimório usam a mesma miniatura em escalas inteiras.
function glifo(id, x, y, escala = 2) {
  const cor = (MAGIAS[id] || TALENTOS[id]).cor, luz = '#fffce1', noite = '#10203b';
  const linha = (a,b,c,d,tinta=cor) => linhaPx(a,b,c,d,tinta);
  const faixa = (a,b,w,h,tinta=cor) => faixaCor(a,b,w,h,tinta);
  const gema = (a,b,r,tinta) => {
    for (let i=-r;i<=r;i++) faixa(a-r+Math.abs(i),b+i,1+2*(r-Math.abs(i)),1,tinta);
  };
  const espada = (n) => {
    linha(-5,n+5,4,n-4,'#cf7b49'); linha(-3,n+1,0,n+4,'#ffdd72');
    linha(-1,n+1,5,n-5); linha(0,n+1,5,n-4,luz); faixa(4,n-5,2,2,luz);
  };
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(escala, escala);
  switch (id) {
    case 'cometa':
      for (let i=0;i<7;i++) linha(-5+i,1,1+i,-5-(i%3),i%2?cor:'#db4936');
      discoPx(-2,2,4,'#d94336'); discoPx(-2,2,3,cor); discoPx(-3,2,2,'#ffed79'); estrelinha(-3,2,luz);
      break;
    case 'geada':
      for (let i=0;i<4;i++) {
        linha(0,-6,0,0); linha(-2,-5,0,-3); linha(2,-5,0,-3); linha(0,0,4,-4); ctx.rotate(Math.PI/2);
      }
      gema(0,0,2,luz); break;
    case 'seiva':
      for (const s of [-1,1]) {
        for (let i=0;i<5;i++) linha(s*(2+i),4,s*6,i-1,i<2?'#36b178':cor);
        linha(0,6,s*5,1,luz);
      }
      faixa(-1,-7,3,7); faixa(-3,-5,7,3); estrelinha(0,-4,luz); break;
    case 'pulso':
      for (let i=0;i<4;i++) { linha(1+i,-6,-4+i,0,i===0?luz:cor); linha(1+i,0,-3+i,6,i===3?luz:cor); }
      faixa(-4,-1,9,2); estrelinha(-5,-4,luz); break;
    case 'escudo': case 'casca':
      for (let i=0;i<6;i++) for (const s of [-1,1]) {
        const top=-6+Math.min(i,2);
        linha(s*i,top,s*i,6-i,i===5?luz:cor);
        if (i<4) linha(s*i,-4+Math.min(i,2),s*i,4-i,id==='casca'?'#566881':'#904522');
      }
      if (id==='casca') { faixa(-2,-2,5,4,cor); faixa(-2,0,5,1,luz); }
      else { gema(0,0,3,cor); gema(0,0,1,luz); }
      break;
    case 'rajada':
      for (const d of [-4,0,4]) {
        const a=5+Math.min(d,0),b=-5+Math.max(d,0);
        linha(a-7,b+7,a,b); linha(a-2,b,a,b,luz); linha(a,b,a,b+2,luz);
        linha(a-6,b+6,a-4,b+6,'#75ad50');
      }
      break;
    case 'vigor': case 'pericia':
      espada(0);
      if (id==='pericia') { ctx.scale(-1,1); espada(0); }
      else for (let i=0;i<2;i++) { linha(-6,-i*3,-3,-3-i*3); linha(2+i*3,5,5+i*2,2); }
      break;
    case 'fenda':
      gema(0,0,6,cor); gema(0,0,4,'#55398a');
      for (let i=0;i<2;i++) { linha(i+1,-6,i-2,0,noite); linha(i-2,0,i+1,0,noite); linha(i+1,0,i-1,6,noite); }
      estrelinha(-4,-4,luz); estrelinha(5,3,luz); break;
    case 'forja':
      faixa(-6,-1,12,2); faixa(-4,1,7,2,'#be6743'); faixa(-2,3,4,2); faixa(-4,5,8,1,luz);
      linha(1,-3,6,-6,'#edb87c'); faixa(-2,-6,5,4,cor); faixa(-2,-6,5,1,luz); estrelinha(-5,-4,luz); break;
    case 'halo':
      anelPx(0,0,5,cor,1); discoPx(0,0,2,'#3c91cb'); estrelinha(0,0,luz);
      for (const s of [-1,1]) { linha(-7,2*s,7,-2*s,cor); estrelinha(5*s,2,luz); }
      break;
    case 'corrente':
      for (const [a,b,c,d] of [[-5,4,-2,-4],[-2,-4,2,3],[2,3,5,-5]]) {
        linha(a,b,c,d); gema(a,b,2,cor); estrelinha(a,b,luz);
      }
      gema(5,-5,2,luz); break;
    case 'eclipse':
      discoPx(0,-1,5,cor); discoPx(2,-3,4,noite); estrelinha(-4,-2,luz);
      gema(2,5,2,'#ff5462'); estrelinha(4,-1,luz); break;
    case 'nascente':
      gema(0,-1,5,cor); linha(0,-6,0,-7,luz); discoPx(0,1,4,cor);
      discoPx(1,1,3,'#3875cf'); estrelinha(-2,0,luz);
      faixa(-5,6,11,1); break;
    case 'alquimia':
      faixa(-1,-5,3,6,cor); faixa(-2,-6,5,1,luz); discoPx(0,2,4,luz);
      discoPx(0,2,3,'#e38c37'); faixa(-3,1,7,2,cor); estrelinha(-2,2,luz); estrelinha(4,-4,cor); break;
    case 'canal':
      gema(0,0,6,cor); gema(0,0,4,'#6242a7'); gema(0,0,2,luz);
      for (const s of [-1,1]) estrelinha(5*s,-5,luz); break;
    case 'ritmo':
      for (const s of [-1,1]) { faixa(-5,s*6,11,1,luz); for (let i=0;i<5;i++) faixa(-i,s*(i+1),i*2+1,1,cor); }
      faixa(-2,3,5,1,noite); faixa(-3,4,7,1,noite); faixa(0,0,1,5,luz); break;
    case 'sintonia':
      for (const s of [-1,1]) for (const i of [3,6]) {
        linha(i*s,-2,i*s,2); linha(i*s,-2,(i-2)*s,-4); linha(i*s,2,(i-2)*s,4);
      }
      gema(0,0,2,luz); break;
    case 'alvorada':
      discoPx(0,1,4,'#fdb359'); discoPx(0,1,3,cor); faixa(-6,2,13,4,noite); faixa(-5,3,11,1); faixa(-3,5,7,1,luz);
      for (const s of [-1,1]) linha(4*s,-3,6*s,-5,luz);
      linha(0,-5,0,-7,luz); break;
  }
  ctx.restore();
}

function rotuloLivro(txt,x,y,cor=UI.texto,escala=1) {
  escrever(txt,x,y,cor,{alinhar:'c',escala});
}
function botoesMagia() {
  const {x,y} = INFO;
  return [{acao:'grimorio',x:x+132,y:y+5,w:97,h:30},
    ...ATALHOS_MAGIA.map((_,slot)=>({acao:'magia',slot,x:x+6+slot*75,y:y+39,w:72,h:69}))];
}
function desenharBarraMagica(bs,hover) {
  const {x,y} = INFO, m=state.arcano, max=manaMaxima();
  escrever('MANA',x+9,y+9,UI.gelo);
  escrever(Math.floor(m.mana)+' / '+max,x+124,y+9,UI.texto,{alinhar:'d'});
  moldura(x+8,y+21,117,10,UI.escuro);
  const w=Math.floor(m.mana/max*113);
  faixaCor(x+10,y+23,w,6,'#1685d0'); faixaCor(x+10,y+23,w,2,m.lacre>0?'#fffde6':'#6df3ff');
  for (const b of bs) {
    if (b.acao==='grimorio') {
      botaoTela(b,'');
      if (ehToque()) ic('pergaminho',b.x+10,b.y+10);
      else escrever('G',b.x+10,b.y+11,UI.ouro);
      escrever('Grimório',b.x+30,b.y+11,UI.texto);
    }
    if (b.acao!=='magia') continue;
    const id=perfil.magias[b.slot], f=MAGIAS[id], x=b.x, y=b.y, cx=x+36;
    const espera=m.recargas[id] || 0, pronta=!state.heroi.morto && !espera && m.mana>=f.custo;
    caixa(x,y,b.w,b.h,b===hover?'#29486a':'#102137',b===hover?UI.texto:pronta?f.cor:UI.borda);
    escrever(ATALHOS_MAGIA[b.slot],x+6,y+6,pronta?f.cor:UI.fraco);
    escrever(String(f.custo),x+66,y+6,m.mana>=f.custo?UI.gelo:UI.ruim,{alinhar:'d'});
    ctx.globalAlpha=pronta?1:.36;
    glifo(id,cx,y+30);
    ctx.globalAlpha=1;
    if (espera>0) {
      rotuloLivro(Math.ceil(espera)+'s',cx,y+24,UI.texto,2);
      faixaCor(x+4,y+b.h-5,Math.floor(64*(Math.max(0,1-espera/recargaDeMagia(id)))),2,f.cor);
    }
    rotuloLivro(f.curto,cx,y+52,pronta?UI.texto:UI.fraco);
  }
}
function desenharArcano() {
  const h=state.heroi, m=state.arcano, hx=cxPx(h.x), hy=cyPx(h.y)-12;
  if (m.escudo>0) {
    anelPx(hx,hy,17,MAGIAS.escudo.cor,1.2);
    anelPx(hx,hy,19,'#ffba6390',3);
    for (let i=0;i<4;i++) {
      const a=state.t*3+i*Math.PI/2;
      estrelinha(hx+17*Math.cos(a),hy+17*Math.sin(a),UI.texto);
    }
  }
  if (m.furia>0 || m.vigor>0 || m.pulsos>0) {
    for (let i=0;i<6;i++) {
      const a=i*Math.PI/3+state.t*5;
      estrelinha(hx+16*Math.cos(a),hy+8+4*Math.sin(a),m.furia>0?'#ff6747':m.vigor>0?MAGIAS.vigor.cor:MAGIAS.halo.cor);
    }
  }
  for (const e of state.efeitos) {
    if (e.k!=='runa' && e.k!=='sorver') continue;
    const k=e.t/e.dur, x=cxPx(e.x), y=cyPx(e.y);
    if (e.k==='sorver') {
      for (let i=0;i<7;i++) {
        const v=Math.max(0,Math.min(1,k*1.6-i*.09));
        estrelinha(x+(hx-x)*v,y+(hy-y)*v-44*Math.sin(v*Math.PI),i%2?UI.texto:MAGIAS.eclipse.cor);
      }
      continue;
    }
    const id=e.idMagia, tinta=MAGIAS[id].cor, raio=e.r*TAM;
    ctx.globalAlpha=Math.min(1,1.8*(1-k));
    const r=raio*(1-(1-k)**3);
    anelPx(x,y,r,tinta,2);
    for (let i=0;i<12;i++) {
      const a=i*Math.PI/6+k, px=x+Math.cos(a)*r, py=y+Math.sin(a)*r;
      linhaPx(px,py,px,py-5-(i%3)*k*9,tinta);
      estrelinha(px,py-5-(i%3)*k*9,i%2?tinta:UI.texto);
    }
    if (id==='geada' || id==='cometa') impactoPx(id==='cometa'?'brasa':'gelo',x,y,k,104);
    else glifo(id,x,y-20-k*16,1);
    ctx.globalAlpha=1;
  }
}

// A partida fica congelada ao consultar o livro. A troca só é permitida no mapa e entre ondas.
(() => {
  const abas = ['Magias','Talentos','Bestiário'], centro = rotuloLivro;
  const livro = { volta:'mapa', aba:0, selecao:[] };
  const tabela = () => [MAGIAS,TALENTOS,TABELAS.INIMIGOS][livro.aba];
  const lista = () => Object.keys(tabela());
  const colunas = () => livro.aba===2 ? 6 : 4;
  const atual = () => livro.selecao[livro.aba];
  const preparados = () => livro.aba===0 ? perfil.magias : perfil.talentos;
  const editavel = () => livro.volta==='mapa' || state.etapa==='preparo';
  const vagas = () => livro.aba===0 ? 3 : vagasTalento(perfil);
  const trocar = (i) => {
    const id=atual(), a=preparados();
    if (livro.aba===2 || !editavel() || i>=vagas() || tabela()[id].nivel>nivelHeroi()) {
      tocar('erro'); return;
    }
    const anterior = a.indexOf(id);
    if (anterior>=0 && !a[i]) { tocar('erro'); return; }
    if (anterior>=0) a[anterior]=a[i];
    a[i]=id;
    salvarPerfil();
    tocar('equipar');
  };
  window.abrirGrimorio = function(volta) {
    const n = volta==='mapa' ? faseSel : state.fase;
    livro.volta=volta; livro.aba=0;
    livro.selecao=[perfil.magias[0],perfil.talentos[0],TABELAS.FASES[n].chefe];
    irPara('grimorio');
    tocar('clique');
  };
  function botoes() {
    const bs=abas.map((nome,i)=>({aba:i, x:9+115*i,y:50,w:112,h:35}));
    const passo=livro.aba===2 ? 57 : 86;
    lista().forEach((id,i)=>bs.push({id,x:10+(i%colunas())*passo,y:94+Math.floor(i/colunas())*76,w:passo-4,h:71}));
    if (livro.aba!==2) {
      const passo=livro.aba===0?115:172;
      for(let i=0;i<(livro.aba===0?3:2);i++) bs.push({slot:i,x:10+i*passo,y:514,w:passo-5,h:56});
    }
    bs.push({voltar:true,x:10,y:582,w:340,h:47});
    return bs;
  }
  function atualizar(dt) {
    telaT+=dt;
    const bs=botoes(), b=cliques.map(c=>bs.find(b=>dentroDe(b,c.x,c.y))).find(Boolean);
    if (b?.voltar || pressed('KeyG') || pressed('Escape')) {
      irPara(livro.volta); tocar('clique'); return;
    }
    if (b?.aba!=null) { livro.aba=b.aba; tocar('clique'); return; }
    for (let i=0;i<abas.length;i++) if (pressed('Digit'+(i+1)) || pressed('Numpad'+(i+1))) {
      livro.aba=i; tocar('clique'); return;
    }
    const salto=pressed('ArrowRight')-pressed('ArrowLeft')+(pressed('ArrowDown')-pressed('ArrowUp'))*colunas();
    if (salto || b?.id) {
      const ids=lista(), i=ids.indexOf(atual());
      livro.selecao[livro.aba]=b?.id || ids[(i+salto+ids.length)%ids.length];
      tocar('clique'); return;
    }
    if (b?.slot!=null) trocar(b.slot);
    else if (livro.aba!==2) ATALHOS_MAGIA.forEach((tecla,i)=>{ if (pressed('Key'+tecla)) trocar(i); });
  }
  function retrato(id,x,y,t,tam) {
    const a=ARTE.inimigos[id], fase=Math.floor(t*8)%20;
    const img=(fase<16 ? a.ciclo[fase%8] : a.ataca[fase-16]).n;
    const esc=Math.min(tam/img.width,tam/img.height);
    const w=Math.round(img.width*esc), h=Math.round(img.height*esc);
    sombraChao(x,y+Math.floor(h/2)-3,Math.floor(w*.32),.5);
    ctx.drawImage(img,Math.round(x-w/2),Math.round(y-h/2),w,h);
  }
  function carta(b,t) {
    const {x,y,w,h,id}=b, cx=x+Math.floor(w/2), d=tabela()[id], sel=id===atual(), fera=livro.aba===2;
    const bloqueado=d.nivel>nivelHeroi(), pos=fera ? -1 : preparados().indexOf(id);
    const realce=sel ? UI.ouro : mouse.dentro&&dentroDe(b,mouse.x,mouse.y) ? UI.texto :
      pos!==-1 ? UI.bom : d.chefe ? '#c17a53' : UI.borda;
    caixa(x,y,w,h,sel?'#3d3640':pos!==-1?'#15404a':d.chefe?'#2e2031':'#14243b',realce);
    if (sel) {
      faixaCor(x+5,y+2,w-10,1,'#dfa057');
      for (const lado of [x+3,x+w-4]) estrelinha(lado,y+3,UI.ouro);
    }
    if (fera) {
      retrato(id,cx,y+27,t,46);
      const nomes={goblin:'Goblin',javali:'Javali',lodo:'Lodo',bruxa:'Bruxa',colosso:'Colosso',matriarca:'Aranha',draco:'Draco',hidra:'Hidra',ogro:'Ogro',sentinela:'Guarda'};
      const nome=nomes[id]||d.nome.split(' ')[0];
      centro(nome,cx,y+55,d.chefe?UI.ouro:UI.texto);
      return;
    }
    if (bloqueado) ctx.globalAlpha=.54;
    glifo(id,cx,y+23,2);
    ctx.globalAlpha=1;
    const nome=d.curto||d.nome;
    centro(nome,cx,y+43,bloqueado?UI.fraco:UI.texto);
    const etiqueta=bloqueado?'Nível '+d.nivel:pos!==-1?(livro.aba===1?'Equipado':ehToque()?'Ativa':'Ativa · '+ATALHOS_MAGIA[pos]):livro.aba===1?'Livre':d.custo+' mana';
    centro(etiqueta,cx,y+56,bloqueado?UI.fraco:pos!==-1?UI.bom:d.cor);
  }
  function tecnica() {
    painel({x:10,y:246,w:340,h:71});
    const tec=TECNICAS[perfil.guerra];
    escrever(tec?'TÉCNICA · '+tec[0].toUpperCase():'TÉCNICA DE CLASSE',22,257,UI.ouro);
    if (tec) escrever('A cada '+intervaloTecnica()+' ataques',338,257,UI.gelo,{alinhar:'d'});
    escreverBloco(tec?descricaoTecnica(perfil.guerra,perfil):'No nível 3, escolha uma classe de guerra para liberar sua técnica automática.',22,277,315,UI.texto);
  }
  function monstro(id,t) {
    const d=tabela()[id], esp=d.especial;
    const fase=TABELAS.FASES.find(f=>f.ondas.some(onda=>onda.some(g=>g.tipo===id)));
    painel({x:10,y:327,w:340,h:242});
    retrato(id,64,382,t,89);
    escrever(d.nome,117,346,UI.ouro,{escala:2});
    escrever((d.chefe?'Chefe':'Invasor')+' · '+(d.voa?'Aéreo':'Terrestre')+' · '+fase.nome,117,370,UI.texto);
    escrever('Vida base '+Math.round(d.vida*tune.vida_inimigos)+' · Armadura '+d.armadura,117,385,UI.fraco);
    escrever('Golpe de '+fmt(d.fere*tune.golpe_no_heroi)+' a cada '+fmt(ritmoLuta(d))+' s',117,400,UI.ruim);
    escrever('Detecta a '+fmt(tune.raio_perseguicao)+' casas · Persegue por '+fmt(tune.folego_inimigo)+' s',117,415,UI.ouro);
    faixaCor(22,432,316,1,UI.borda);
    escrever(esp?esp.nome:'Ataque básico',22,447,esp?.cor||UI.texto,{escala:2});
    if (esp) escrever(fmt(esp.preparo)+' s de preparo',338,451,UI.fraco,{alinhar:'d'});
    escreverBloco(d.texto,22,477,316,UI.texto);
    escrever(esp?'Use Pulso durante o preparo para interromper.':'Ao ver o sinal !, atraia o inimigo até as torres.',22,516,UI.gelo);
    escrever('No portão · perde '+d.vidas+(d.vidas>1?' vidas':' vida'),22,543,UI.ruim);
    escrever('Abate · '+Math.max(1,Math.round(d.ouro*tune.ouro_abates))+' de ouro',338,543,UI.ouro,{alinhar:'d'});
  }
  function detalhe(id) {
    const d=tabela()[id], magia=livro.aba===0, liberado=d.nivel<=nivelHeroi();
    painel({x:10,y:327,w:340,h:151});
    glifo(id,47,363,3);
    escrever(d.nome,83,343,d.cor,{escala:2});
    escrever(magia?d.custo+' mana · '+fmt(recargaDeMagia(id))+' s de recarga':'Talento passivo · Nível '+d.nivel,83,368,UI.fraco);
    escreverBloco(d.texto,23,398,315,UI.texto);
    escrever(magia?resumoMagia(id):vagasTalento(perfil)===1?'Segundo talento no nível 5':'Dois talentos simultâneos',23,456,d.cor);
    escrever('Nível '+d.nivel,337,456,liberado?UI.fraco:UI.ouro,{alinhar:'d'});
    const aviso=!editavel()?'Partida pausada · Troque entre as ondas':!liberado?'Disponível a partir do nível '+d.nivel:
      preparados().includes(id) ? (livro.aba===1 ? 'Talento ativo · Selecione outro para trocar' : 'Magia ativa · Escolha a posição abaixo') : 'Escolha um espaço abaixo para equipar';
    centro(aviso,180,492,liberado&&editavel()?UI.texto:UI.ouro);
  }
  function espaco(b) {
    const {x,y,w,h,slot}=b, id=preparados()[slot], d=tabela()[id], cx=x+Math.floor(w/2);
    const disponivel=slot<vagas(), foco=id===atual();
    caixa(x,y,w,h,foco?'#154145':'#192d46',mouse.dentro&&dentroDe(b,mouse.x,mouse.y)?UI.texto:foco?UI.bom:UI.borda);
    if (!disponivel) { centro('Nível 5',cx,y+23,UI.fraco); return; }
    if (d) glifo(id,cx,y+16,1);
    if (!ehToque()) escrever(ATALHOS_MAGIA[slot],x+8,y+9,UI.ouro);
    centro(d?(d.curto||d.nome):'Livre',cx,y+33,d?d.cor:UI.bom);
  }
  function desenhar() {
    const t=clock.now(), bs=botoes();
    fundoDeTela(t); telaEscura(.79);
    centro('GRIMÓRIO',180,7,UI.ouro,2);
    for (const lado of [-1,1]) {
      const a=180+lado*62;
      linhaPx(a,14,a+lado*107,14,UI.borda); estrelinha(a,14,UI.ouro);
    }
    centro('Nível '+nivelHeroi()+' · '+manaMaxima()+' de mana · +'+regeneracaoMana()+' por segundo',180,31,UI.gelo);
    for (const b of bs) {
      if (b.aba!=null) botaoTela(b,abas[b.aba],b.aba===livro.aba);
      else if (b.id) carta(b,t);
      else if (b.slot!=null) espaco(b);
      else botaoTela(b,livro.volta==='play'?'Voltar à defesa':'Voltar ao mapa');
    }
    if (livro.aba===1) tecnica();
    if (livro.aba===2) monstro(atual(),t); else detalhe(atual());
    canvas.style.cursor=mouse.dentro&&bs.some(b=>dentroDe(b,mouse.x,mouse.y))?'pointer':'default';
  }
  scenes.grimorio={update:atualizar,draw:desenhar};
})();
