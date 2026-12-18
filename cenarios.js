// Os mapas de Pedra e Flecha. O terreno nasce uma vez por fase. Só a água,
// as copas, o portal, as bandeiras e a atmosfera usam o relógio da partida.
(() => {
  'use strict';
  const L = COLS * TAM, H = LINHAS * TAM, fim = H - TAM;
  const tons = s => s.split(' ').map(c => '#' + c);
  // De sombra a luz, com matizes diferentes na mata e na estrada.
  function paisagem(solo, via, copa, rocha, flor) {
    return { solo: tons(solo), via: tons(via), copa: tons(copa), pedra: tons(rocha), flor: tons(flor) };
  }
  const pedra = '222535 364252 525e6e 727f89 98a6a1 bdc8b5';
  const cores = {
    clareira: paisagem('234332 31553a 3f693e 487840 548643 679444 84ab4c b6cc66',
      '593f33 775034 956338 b47c44 c88e50 dda55c efc175', '102637 163a32 215132 346931 54893c 80a840 b5ce5e',
      pedra, 'fff2bd ffd05b fda68b'),
    vau: paisagem('193f3c 285744 31714e 3a8155 48905b 5c9f5d 83ba68 baf582',
      '63442f 835537 a77441 c09150 d6a35a e1ba72 f7d580', '103040 15433d 1d5643 217659 339963 5ebd6a 98db78',
      '172937 2e4350 446571 63838b 89a6a5 bac9bc', 'fff2bd d086ff f9b4fb'),
    pedreira: paisagem('44302a 5a3f32 785038 895d3c 996e45 a87947 c28c51 e1ad66',
      '483236 5a4844 776055 886e5f a88b70 bda17d d9bc91', '332132 592d2e 813932 b74f29 de762a ffa32c ffdd6d',
      '2b1e2c 51333a 774c46 9a6850 c28e61 f8c081', 'da943e f8bf6b'),
    pantano: paisagem('102533 173341 1e4646 245449 326150 436d4d 5b7f51 899449',
      '2a242b 432f31 5b4237 75563f 896949 9c8453 b9a567', '0d172a 1c2840 233c47 2d5255 426e5f 528e64 90af52',
      pedra, 'f0a9fe f482bd'),
    neve: paisagem('435781 5e7499 819aba 97b5cf acccdc bbdce6 cfe9ee ecf7ff',
      '435479 58698c 72859c 8297ab 98aab7 b1bfca c7d7da', '162438 19374c 245368 426c88 728eae a7cfe4 effbff',
      '26344d 374969 455b78 6185aa 9ec1d9 dbf8fc', 'e9faff ffffff'),
    covil: paisagem('201729 2f2034 43283a 50313d 5a3643 65404a 764343 914e47',
      '190f22 241928 302039 452e42 563b4e 6c4c57 966756', '140f22 22142f 301c34 482338 6e2b36 9d3839 e55240',
      '1a1023 28182b 39223d 503051 774059 cb584e', 'ff9952 ff6f39'),
  };
  const cache = [], agua = tons('113447 144663 185e7c 187395 238fae 41bdca 78dad4 d2f3d2');
  const charco = tons('10172e 142039 192b40 183a44 254d52 396262 648574 aacb89');
  const canais = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const limite = (v, n) => Math.max(0, Math.min(n, Math.floor(v)));
  const pixel = (c, x, y, cor, w = 1, h = 1) => { c.fillStyle = cor; c.fillRect(Math.round(x), Math.round(y), w, h); };
  function oval(c, x, y, a, b, cor) {
    c.fillStyle = cor;
    for (let i = -b; i <= b; i++) {
      const r = Math.round(a * Math.sqrt(1 - i * i / ((b + .25) ** 2)));
      c.fillRect(x - r, y + i, 2 * r + 1, 1);
    }
  }
  function tela(w, h) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    return cv.getContext('2d');
  }

  // Mapa de distâncias à estrada. A mudança de direção segue o traçado livre
  // no início da fase. A indicação de rota do jogo continua por cima do terreno.
  function distancias(m) {
    const campo = new Float32Array(L * H).fill(500);
    for (const p of m.portais) {
      const pontos = suavizar(trilhaLivre(m, p), 2).map(([x, y]) => [x * TAM, y * TAM]);
      for (let j = 1; j < pontos.length; j++) {
        const [a, b] = pontos[j - 1], [c, d] = pontos[j], u = c - a, v = d - b, q = 1 / (u * u + v * v || 1);
        for (let y = Math.max(0, Math.floor(Math.min(b,d)) - 17); y <= Math.min(H - 1, Math.max(b,d) + 17); y++)
          for (let x = Math.max(0, Math.floor(Math.min(a,c)) - 17); x <= Math.min(L - 1, Math.max(a,c) + 17); x++) {
            const k = Math.max(0, Math.min(1, ((x-a)*u + (y-b)*v) * q));
            const r = (a + k*u - x) ** 2 + (b + k*v - y) ** 2;
            if (r < campo[y*L+x]) campo[y*L+x] = r;
          }
      }
    }
    return campo;
  }
  function pintarSolo(c, mapa, tema, b, mar) {
    const dist = distancias(mapa), imagem = c.createImageData(L,H), dados = imagem.data;
    const grama = b.solo.map(canais), estrada = b.via.map(canais), rio = mar.map(canais);
    const bloq = (x,y) => x>=0 && x<COLS && y>=1 && y<LINHAS-1 ? mapa.bloq[y*COLS+x] : 0;
    for (let y=0; y<H; y++) for (let x=0; x<L; x++) {
      const k = y*L+x, quant = hash2(x>>1,y,301), h = ruido(x,y,30,302);
      const mancha = .54*h + .28*ruido(x,y,10,303) + .14*ruido(x,y,4,304) + .04*quant;
      const borda = Math.min(x,L-x,y-11,fim+6-y);
      const valor = 1.05 + mancha*6 - Math.max(0, 1-borda/21)*2.3;
      let rgb = grama[limite(valor,6)];
      const a = x >> 5, l = y >> 5;
      if (bloq(a,l) === 2) {
        // A distância à margem é contínua entre quadrados de água contíguos.
        const u = x%TAM, v=y%TAM, sx = u<16?-1:1, sy = v<16?-1:1;
        const dx = Math.min(u,31-u), dy = Math.min(v,31-v);
        const ax = bloq(a+sx,l)===2?32:dx, ay = bloq(a,l+sy)===2?32:dy;
        let margem = Math.min(ax,ay);
        if (ax<9 && ay<9) margem = 9 - Math.hypot(9-ax,9-ay);
        else if (dx<8 && dy<8 && bloq(a+sx,l+sy)!==2) margem = Math.min(margem, Math.hypot(dx,dy));
        margem -= (ruido(x,y,6,305)-.5)*3.2 + quant*.8;
        if (margem<1) rgb = grama[limite(valor+1,6)];
        else if (margem<3) rgb = estrada[sy===-1 && ay<8?1:4];
        else if (margem<4) rgb = rio[sy===-1 && ay<8?0:6];
        else {
          const f = ruido(x,y*4,16,306)*.65 + ruido(x+y,y*3,7,307)*.35;
          let tom = 2.9 + 5.5*(f-.46) + (margem<8 ? 1 : 0);
          if (sy===-1 && ay<8) tom -= 2;
          rgb = rio[limite(tom,6)];
        }
      } else if (dist[k] < 245) {
        const d = Math.sqrt(dist[k]);
        const faixa = 9.8 + 3.6*ruido(x,y,15,308) + (ruido(x,y,4,309)-.5)*3 + quant;
        if (d < faixa) {
          const v = 2.6 + 2.7*ruido(x,y*1.4,7,310) + .8*quant - d/14;
          const sulco = Math.abs(d-5.5)<1 && quant>.25;
          rgb = estrada[limite(v - (d>faixa-1.4 ? 2 : sulco ? .8 : 0),5)];
        } else if (d < faixa+1.6) rgb = grama[limite(valor-1.75,5)];
      }
      dados.set(rgb,4*k); dados[4*k+3] = 255;
    }
    c.putImageData(imagem,0,0);
    for (let i=0; i<1330; i++) {
      const x = Math.floor(hash2(i,0,321)*L), y = Math.floor(hash2(i,1,322)*(fim-17))+17;
      if (bloq(x>>5,y>>5)) continue;
      const d = dist[y*L+x], a = hash2(i,2,323);
      if (d<100) {
        const w = a<.26?4:2;
        pixel(c,x,y,b.via[a<.35?2:3],w);
        pixel(c,x,y-1,b.via[a<.3?5:4],w-1);
      } else if (d>160 && a<.55) {
        const n = tema==='neve', seco = tema==='covil'||tema==='pedreira';
        const tom = 2 + Math.floor(ruido(x,y,30,302)*3);
        pixel(c,x-1,y,b.solo[tom-1],3);
        pixel(c,x,y-1,b.solo[tom+1],2);
        if (n || seco) continue;
        pixel(c,x-1,y-2,b.solo[tom+1]); pixel(c,x+2,y-2,b.solo[tom]);
        if (a<.045) {
          const flor = b.flor[i%b.flor.length];
          pixel(c,x-1,y-3,flor,2); pixel(c,x+2,y-2,flor);
          pixel(c,x+4,y+1,b.solo[1],3); pixel(c,x+5,y,flor);
        }
      } else if (d>210 && a>.88) {
        pixel(c,x,y,b.solo[2],4); pixel(c,x+1,y-1,b.solo[5],3);
        if (tema==='neve') pixel(c,x+5,y-2,b.solo[7],5);
      }
    }
    for (let y=TAM; y<=fim; y+=TAM) for (let x=TAM; x<L; x+=TAM) {
      if (bloq(x>>5,y>>5) || bloq((x-1)>>5,y>>5) || bloq(x>>5,(y-1)>>5) || bloq((x-1)>>5,(y-1)>>5)) continue;
      pixel(c,x-1,y,'#18132d66',3); pixel(c,x,y-1,'#18132d66',1,3);
      pixel(c,x-1,y-1,'#f5e69a55');
    }
  }
  // Faces quebradas, arestas claras e sombras projetadas para sudeste.
  function penedo(c,x,y,b,tema,seed) {
    const p = b.pedra;
    oval(c,x+2,y+10,15,5,'#17102261');
    const bloco = (cx,cy,r,z) => {
      for (let j=-r;j<=r;j++) {
        const largura = Math.min(r,Math.floor((r-Math.abs(j))*.95+r*.46));
        const esq = -largura+Math.floor(j*.16), dir = largura + (j>0?1:0);
        for (let i=esq;i<=dir;i++) {
          const v = i-.32*j, crista = -r*.3 - i*.22 + hash2(i>>1,z,5)*1.7;
          let cor = j<crista?4:v<-r*.32?3:v<r*.38?2:1;
          if (i===esq||i===dir||Math.abs(j)===r) cor=0;
          else if (j<=-r+1 || i===esq+1 || Math.abs(j-crista)<.6) cor=5;
          else if (hash2(i,j,z)>.94) cor++;
          if ((tema==='clareira'||tema==='vau') && cor>=4 && j<-r*.45 && ruido(i,j,4,z)<.45)
            pixel(c,cx+i,cy+j,b.copa[cor]);
          else pixel(c,cx+i,cy+j,p[cor]);
        }
      }
    };

    const lado = hash2(seed,0,527) > .5 ? -1 : 1;
    const tamanho = 8 + Math.floor(3 * hash2(seed,1,528));
    bloco(x-7*lado, y, 6+seed%3, seed+1);
    bloco(x+lado*3, y-3, tamanho, seed);
    bloco(x-6*lado, y+6, 7-seed%3, seed+2);
    bloco(x+7*lado, y+7, 4+seed%3, seed+4);
    if (tema==='neve') {
      pixel(c,x+lado*3-4,y-tamanho-2,'#effcff',8,2);
      pixel(c,x+lado*3-5,y-tamanho,'#bae5ff',1,3);
    }
    if (tema==='pedreira') {
      for(let i=0;i<4;i++) {
        const u=x+lado*3+i-2,v=y-5+Math.floor(4*hash2(i,seed,53));
        pixel(c,u,v+1,'#985138',2);pixel(c,u,v,'#ffc148',2);pixel(c,u,v-1,'#ffeb9d');
      }
    }
    if (tema==='covil') {
      pixel(c,x-4,y-7,'#f37038',6);pixel(c,x-1,y-7,'#ffa850',1,3);
      pixel(c,x-2,y-4,'#ce4933',1,4);
    }
  }

  function mata(c,x,y,r,p,seed) {
    oval(c,x,y-2,r,r-2,p[0]);
    for(let j=0;j<14;j++) {
      const a=j*2.4+seed, d=Math.sqrt(j/14)*r*.78, u=x+Math.round(Math.cos(a)*d), v=y-2+Math.round(Math.sin(a)*d);
      const k=limite(2.2 - (u-x+v-y)/r,3), raio = 3+Math.floor(r*.25+hash2(j,seed,71)*3);
      oval(c,u,v,raio,raio-1,p[0]);
      oval(c,u-1,v-1,raio-1,raio-2,p[k+1]);
      oval(c,u-2,v-2,raio-2,raio-3,p[k+2]);
      pixel(c,u-3,v-4,p[k+3],3);pixel(c,u+1,v-3,p[k+3]);
      for(let i=0;i<5;i++) {
        const dx=Math.floor(raio*(hash2(i,j,seed)-.7)),dy=Math.floor(raio*(hash2(j,i,seed)-.75));
        pixel(c,u+dx,v+dy,p[k+(dy>0?1:3)],i%2+1);
      }
    }
  }
  function portalDePedra() {
    const c=tela(48,32);
    const p = tons('181627 2d273e 493d59 675371 8e7590 c7afa8');
    for(let y=0;y<32;y++) for(let x=0;x<48;x++) {
      const dx=x-23.5, dy=Math.min(0,y-17);
      const r=Math.hypot(dx,dy*1.32);
      if (r>22 || r<12.5) continue;
      const junta = y<17 ? Math.abs(Math.sin(Math.atan2(dy*1.32,dx)*9))<.09 : y%6===4;
      const tom = r>21||junta?0:r>19?4:r>18?2:r<14?1:3;
      pixel(c,x,y,p[tom]);if (r<13.4) pixel(c,x,y,'#fb91ff');
    }
    for (const x of [0,35]) {
      for (const y of [15,27]) {
        pixel(c,x,y,p[0],13,5);pixel(c,x+1,y,p[4],11);pixel(c,x+1,y+1,p[2],10,2);
        pixel(c,x+1,y+3,'#b17848',11);
      }
      pixel(c,x+4,20,p[1],5,7);pixel(c,x+6,21,'#ec99ff',1,4);
    }
    for(const [x,y] of ARTE.runas) {
      pixel(c,x-1,y-1,p[1],5,5);pixel(c,x-1,y-1,p[4],5);
    }
    return c.canvas;
  }
  function espiral(f,aceso) {
    const c=tela(48,32), p = aceso?tons('210c39 421768 7b32be b45bee f694fa fff4df'):tons('190e2f 31164e 4f217a 72359e aa54c5 d785e7');
    for(let y=0;y<32;y++) for(let x=11;x<=36;x++){
      const dx=x-23.5,dy=(y-19)*1.1,r=Math.hypot(dx,dy);
      if (Math.hypot(dx,Math.min(0,y-17)*1.32)>=12.65) continue;
      const v=Math.sin(3*Math.atan2(dy,dx)-r*.99+f*Math.PI/8);
      const k = r<2 ? 0 : r>=12 ? .5 : 1.9+v*.9+Math.cos(r*1.1-f*Math.PI/8)*.52+(v>.83 ? 1.4 : 0);
      pixel(c,x,y,p[limite(k,5)]);
    }
    return c.canvas;
  }
  const espirais = [false,true].map(ativo=>Array.from({length:16},(_,i)=>espiral(i,ativo)));
  ARTE.runas = [160, 128, 100, 80, 52, 20].map(a => {
    const r = a * Math.PI / 180;
    return [Math.round(24 + 17 * Math.cos(r)) - 1, Math.round(17 - 13 * Math.sin(r)) - 1];
  });
  ARTE.portal = portalDePedra();
  ARTE.redemoinho = espirais[0].filter((_,i)=>i%4===0);
  ARTE.redemoinhoAceso = espirais[1].filter((_,i)=>i%4===0);
  window.desenharPortal = function(t,runas,m=MAPA) {
    for(const [a] of m.portais) {
      const x=CAMPO_X+a*TAM-8;
      ctx.drawImage(espirais[runas>=6?1:0][Math.floor(t*12+a)%16],x,0);
      ARTE.runas.forEach(([u,v],i)=>{
        const acesa=i<runas;
        if(acesa) pixel(ctx,x+u-1,v-1,'#ff91416e',5,5);
        const cor=acesa?'#fff196':'#b694ca';
        for(const [dx,dy] of RUNA_PONTOS[i])pixel(ctx,x+u+dx,v+dy,cor);
      });
      for(let i=0;i<7;i++) {
        const f=(t*.66+i/7)%1;
        pixel(ctx,x+24+Math.cos(t+i*3)*(12+f*8),34-f*24, f>.8?'#b967e3':'#ffb6ff');
      }
    }
  };

  function castelo(g,neve) {
    const c=tela(L,32), p=tons('17172b 27273e 343951 45506a 596783 768299 a4adc0 e0dece');
    const beiral=neve?'#e9faff':p[6];
    const r=(x,y,w,h,cor)=>pixel(c,x,y,cor,w,h);
    function tijolos(x,y,w,h,tom) {
      r(x,y,w,h,p[0]);
      for(let j=0;j<h;j+=5) for(let i=(j%2?-5:0);i<w;i+=10) {
        const u=x+Math.max(0,i), larg=Math.min(w,i+9)-Math.max(0,i);
        const t=tom+Math.floor(hash2(i,j,3)*1.8);
        if(larg<1) continue;
        r(u,y+j,larg,4,p[t]);r(u,y+j,larg,1,p[t+1]);r(u,y+j,1,3,p[t+1]);
      }
    }
    function crista(x,y,w) {
      r(x,y+4,w,5,p[0]); r(x,y+4,w,2,p[4]);r(x,y+4,w,1,beiral);
      for(let i=x;i<x+w-4;i+=8){
        r(i,y,6,5,p[1]); r(i,y,5,4,p[4]);r(i,y,6,1,beiral);r(i,y,1,4,p[6]);
      }
    }
    tijolos(0,7,L,26,2);crista(0,3,L);
    for(let x=20;x<L;x+=32) {
      r(x-2,16,5,10,p[1]);r(x-1,15,3,9,p[0]);r(x,17,1,6,'#df8852');r(x,17,1,3,'#ffdc92');
      r(x-3,24,7,1,p[5]);
    }
    for(const x of [16,80,144,208,272,336,g-24,g+24]) {
      if(Math.abs(g-x)<46 && Math.abs(g-x)!==24) continue;
      tijolos(x-9,4,18,30,3);crista(x-11,0,22);
      r(x-9,9,2,23,p[5]);r(x+6,9,3,23,p[1]);
      if(Math.abs(g-x)===24)continue;
      r(x-4,10,8,13,'#18283e');r(x-3,10,5,11,'#22578a');r(x-3,10,1,11,'#5789ad');
      r(x-1,12,1,7,'#f9c460');r(x-3,14,5,1,'#fff4b2');
      r(x-5,9,10,1,'#c99257');
    }
    tijolos(g-16,3,32,30,3);
    oval(c,g,16,13,12,p[6]);oval(c,g,16,12,11,p[0]);r(g-12,16,25,16,p[0]);
    for(let i=-10;i<=10;i++){
      const y=Math.round(17-Math.sqrt(110-i*i));
      r(g+i,y,1,32-y,(i===0||i%5===0)?'#321f29':i%5===1?'#96583a':'#643837');
      if(i%4===0) r(g+i,y,1,5,p[0]);
    }
    for(const y of [16,26]) {
      r(g-11,y,23,3,p[1]);r(g-11,y,23,1,p[4]);
      for(let x=-9;x<=9;x+=6) r(g+x,y,1,1,'#ffa957');
    }
    r(g-3,20,7,4,p[0]);r(g-2,20,5,3,'#ba6942');r(g-1,21,3,2,'#ffde86');
    return c.canvas;
  }
  ARTE.muralha=castelo(176,false);
  function criarFase(n) {
    const def = TABELAS.FASES[n], m=lerMapa(def), tema=def.bioma, b=cores[tema];
    const c=tela(L,H), fundo=tela(640,H), mar=tema==='vau'?agua:charco;
    const ondas=[], folhas=[], fitas=[];
    pintarSolo(c,m,tema,b,mar);
    for(let l=1;l<LINHAS-1;l++) for(let a=0;a<COLS;a++) {
      const id=l*COLS+a, x=a*TAM, y=l*TAM;
      if(m.bloq[id]===1) penedo(c,x+16,y+16,b,tema,id);
      if(m.bloq[id]!==2)continue;
      for(let j=0;j<5;j++) {
        ondas.push([x+5+Math.floor(hash2(id,j,61)*20),y+6+Math.floor(hash2(id,j,62)*20),hash2(id,j,63)]);
      }
      if(tema==='pantano') {
        const fx=x+9+Math.floor(hash2(id,l,64)*12), fy=y+10;
        oval(c,fx,fy+1,5,2,mar[0]);oval(c,fx,fy,5,2,'#5d9052');
        pixel(c,fx-3,fy-1,'#94bf5d',4);pixel(c,fx+2,fy,mar[2],4);
        if(id%3===0){pixel(c,fx-1,fy-2,'#d672b6',4);pixel(c,fx,fy-3,'#ffcfdf');}
      }
      if(m.bloq[id+COLS]!==2)for(let j=0;j<4;j++){
        const fx=x+6+(id*7)%12+j*3, fy=y+30;
        const alt=4+Math.floor(hash2(id,j,63)*6);
        pixel(c,fx,fy-alt,b.copa[1],1,alt);
        pixel(c,fx-1,fy-alt,b.copa[5],1,alt-2);
        if(j===1)pixel(c,fx,fy-alt-2,'#de9d57',2,4);
      }
    }
    // A orla da mata ocupa a faixa de entrada. A copa encobre só a borda
    // do tabuleiro, sem disfarçar os locais onde o jogador pode construir.
    const arvoreDaBorda=(x,y,r,seed)=>{
      mata(c,x,y,r,b.copa,seed);
      folhas.push([x,y,seed]);
    };
    for(let j=0;j<2;j++) for(let x=0;x<=L+16;x+=21) {
      const u=x+Math.round(hash2(x,j,34)*10), v=j*17+Math.floor(hash2(x,j,36)*5);
      if(m.portais.some(([col])=>Math.abs((col+.5)*TAM-u)<26)) continue;
      arvoreDaBorda(u,v,9+Math.floor(hash2(x,j,35)*5),x+j);
      if(tema==='neve' && j===1 && x%4!==0)
        c.drawImage(ARTE.pinheiroNevado,u-14,v-34);
      if(tema==='pantano' && j===1) for(let k=0;k<5;k++)
        pixel(c,u+3*k,v+7,b.copa[2+k%3],1,Math.floor(13*hash2(x,k,371)));
    }
    for(let y=24;y<fim;y+=21)for(const lado of [0,1]){
      const r=6+Math.floor(hash2(y,lado,54)*5);
      arvoreDaBorda(lado?L+7:-7,y,r,y+lado);
    }
    if(tema==='covil') for(let x=23;x<L;x+=45) {
      if(m.portais.some(([col])=>Math.abs((col+.5)*TAM-x)<14))continue;
      c.drawImage(ARTE.secas[x%2],x-16,-16+Math.round(hash2(x,1,17)*5));
    }
    // Luz filtrada entre as copas nas fases claras. Os planos de névoa
    // atravessam o pântano rente ao chão, sob os personagens.
    const claro = tema==='clareira'||tema==='vau';
    const luz = tela(L+40,H);
    if (claro || tema==='pantano') {
      for (let i=0;i<9;i++) {
        const x = Math.floor(hash2(i,4,321)*L);
        luz.save();
        luz.translate(x,claro ? 0 : i*43);
        luz.transform(1,0,claro ? .48 : 0,1,0,0);
        const cor = claro ? '255,239,125' : '107,182,175';
        const g = luz.createRadialGradient(0,0,0,0,0,1);
        g.addColorStop(0,'rgba('+cor+',0.12)');
        g.addColorStop(1,'rgba('+cor+',0)');
        luz.scale(claro?25:125,claro?285:21);
        luz.fillStyle = g;
        luz.fillRect(-1,-1,2,2);luz.restore();
      }
    }
    for(const [a] of m.portais) {
      const x=(a+.5)*TAM;
      oval(c,x+1,31,25,5,'#1b14245a');
      c.drawImage(ARTE.portal,x-24,0);
      c.drawImage(espirais[0][0],x-24,0);
    }
    const g=(m.portao[0]+.5)*TAM;
    c.drawImage(castelo(g,tema==='neve'),0,fim);
    for(const x of [16,80,144,208,272,336]) if (Math.abs(g-x)>=46) fitas.push(x);
    fundo.drawImage(c.canvas,CAMPO_X,0);
    cache[n]={tema,b,mar,ondas,folhas,fitas,g,luz:claro||tema==='pantano'?luz.canvas:null};
    return fundo.canvas;
  }

  // A primeira visita cria o fundo estático e as posições dos detalhes animados.
  const fundos = [];
  window.fundoDaFase = n => fundos[n] || (fundos[n] = criarFase(n));

  function braseiro(x,y,t){
    pixel(ctx,x-2,y+1,'#462439',5,5); pixel(ctx,x-3,y,'#ffb04b',7,2);
    for(let j=-2;j<=2;j++){
      const h=Math.max(1,Math.round(7-Math.abs(j)*1.7+Math.sin(t*13+j*6.9)*1.6));
      pixel(ctx,x+j,y-h,'#f45a26',1,h);pixel(ctx,x+j,y-h+2,'#ffac2d',1,h-1);
    }
    pixel(ctx,x-1,y-3,'#ffffba',3,4);pixel(ctx,x+Math.sin(t*7)*2,y-7-((t*8)%6),'#ffcf67');
  }
  window.ambienteVivo=function(t,m=MAPA) {
    const a=cache[m.n||0];
    if(!a)return;
    ctx.save();ctx.translate(CAMPO_X,0);
    if(a.luz) ctx.drawImage(a.luz,Math.round(-20+19*Math.sin(t*.19)),0);
    for(const [x,y,s] of a.ondas) {
      const fase=(s+t*.55)%1, w=Math.ceil(4*Math.sin(fase*Math.PI));
      if(w>0)pixel(ctx,x+fase*5-3,y,a.mar[w===4?7:5],w);
      if(w===4)pixel(ctx,x-2,y+1,a.mar[6],2);
    }
    for(const [x,y,s] of a.folhas) {
      const f=Math.round(Math.sin(t*2+s));
      pixel(ctx,x+f,y-4,a.b.copa[5],2);
      pixel(ctx,x+2+f,y-5,a.b.copa[6]);
    }
    for(const x of a.fitas) {
      for(let j=0;j<10;j++){
        const d=Math.round(Math.sin(t*4-j*.65+x)*j*.17);
        pixel(ctx,x-4+d,fim+13+j,'#18283e',8);
        pixel(ctx,x-3+d,fim+13+j,'#267097',5);
        pixel(ctx,x-1+d,fim+13+j,'#f9bd54',1);
        if(j===2)pixel(ctx,x-3+d,fim+13+j,'#fbe89f',5);
      }
    }
    for(const lado of [-1,1])braseiro(a.g+lado*24,fim+8,t+lado);
    ctx.restore();
  };
  window.frenteViva=function(t,m=MAPA){
    const a=cache[m.n||0];
    if(!a)return;
    const neve=a.tema==='neve', brasa=a.tema==='covil', po=a.tema==='pedreira';
    ctx.save();
    const n=neve?67:brasa?34:po?22:13;
    for(let i=0;i<n;i++) {
      const f=hash2(i,1,711), velocidade=neve?18+f*22:brasa?-23-f*16:4+f*7;
      const x=(L+hash2(i,2,712)*L+t*(po?24:5+f*4)+Math.sin(i+t*1.35)*8)%L;
      const y=((hash2(i,3,713)*fim+t*velocidade)%fim+fim)%fim;
      const brilho=.5+.5*Math.sin(t*2+i*8);
      ctx.globalAlpha=.29+brilho*.58;
      if(neve||brasa||po)pixel(ctx,CAMPO_X+x,y,neve?'#ffffff':brasa?'#ff9c51':'#ffde90',f>.8?2:1,brasa&&f>.5?2:1);
      else {
        pixel(ctx,CAMPO_X+x,y,a.b.copa[6],brilho>.4?2:1);
        pixel(ctx,CAMPO_X+x-1,y+1,a.b.copa[5]);
      }
    }
    ctx.restore();
  };
})();
