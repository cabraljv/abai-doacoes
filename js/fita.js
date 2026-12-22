// A fita da logo, desenhada por código.
// O coração da ABAI é uma fita de largura constante: cada ponto da borda, somado
// a um mesmo vetor, dá a borda oposta. Quando o traço corre na direção desse
// vetor a fita afina e escurece, como numa dobra. O mesmo cálculo desce a página.
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var LARGURA = [62, 71];           // vetor medido na logo (664 px de largura)
  var CORACAO = [[325, 487], [240, 440], [155, 385], [90, 270], [53, 140], [85, 50], [160, 22], [225, 60], [255, 110],
    [283, 165], [340, 155], [430, 100], [530, 55], [600, 75], [627, 130], [600, 195], [480, 310], [342, 430]];
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var svg = document.querySelector('.fita');
  var pecas = [], visiveis = 0, alvo = 0, rodando = false, antesT = 0;

  function caixa(sel) {
    var r = document.querySelector(sel).getBoundingClientRect();
    var y = document.querySelector('main').getBoundingClientRect().top;
    return { l: r.left, t: r.top - y, w: r.width, h: r.height, r: r.right, b: r.bottom - y };
  }

  // Catmull-Rom centrípeta amostrada a cada ~passo px
  function curva(p, passo) {
    var out = [];
    var q = [[2 * p[0][0] - p[1][0], 2 * p[0][1] - p[1][1]]].concat(p);
    var u = p.length - 1;
    q.push([2 * p[u][0] - p[u - 1][0], 2 * p[u][1] - p[u - 1][1]]);
    function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
    function mix(a, b, ta, tb, t) {
      var k = (t - ta) / (tb - ta || 1);
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
    for (var i = 1; i < q.length - 2; i++) {
      var a = q[i - 1], b = q[i], c = q[i + 1], d = q[i + 2];
      var t0 = 0, t1 = Math.sqrt(dist(a, b)), t2 = t1 + Math.sqrt(dist(b, c)), t3 = t2 + Math.sqrt(dist(c, d));
      var n = Math.max(2, Math.round(dist(b, c) / passo));
      for (var k = 0; k < n; k++) {
        var t = t1 + (t2 - t1) * k / n;
        var A1 = mix(a, b, t0, t1, t), A2 = mix(b, c, t1, t2, t), A3 = mix(c, d, t2, t3, t);
        out.push(mix(mix(A1, A2, t0, t2, t), mix(A2, A3, t1, t3, t), t1, t2, t));
      }
    }
    out.push(p[u]);
    return out;
  }

  // f: 0 na dobra, 1 na fita aberta
  function cor(f, tinta, niveis) {
    var k = Math.min(1, Math.max(0, (f - 0.1) / 0.45)), d = tinta[0], c = tinta[1];
    k = k * k * (3 - 2 * k);
    if (niveis) k = Math.round(k * niveis) / niveis;
    return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(d[i] + (c[i] - d[i]) * k); }).join(',') + ')';
  }
  var TINTA = {
    fita: [[82, 22, 38], [140, 47, 69]],
    carvao: [[34, 18, 22], [59, 37, 41]],
    branco: [[226, 178, 188], [255, 255, 255]],
    mel: [[186, 128, 32], [239, 182, 72]]
  };

  // Transforma uma linha em pedaços de fita: [{ d, cor, y }]
  function pedacos(c, nib, tinta, niveis) {
    var len = Math.hypot(nib[0], nib[1]), out = [];
    for (var i = 0; i < c.length - 1; i++) {
      var a = c[i], b = c[i + 1], tx = b[0] - a[0], ty = b[1] - a[1];
      var f = Math.abs(tx * nib[1] - ty * nib[0]) / ((Math.hypot(tx, ty) || 1) * len);
      out.push({
        d: 'M' + [a, b, [b[0] + nib[0], b[1] + nib[1]], [a[0] + nib[0], a[1] + nib[1]]]
          .map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'z',
        cor: cor(f, tinta, niveis), y: a[1]
      });
    }
    return out;
  }
  function elemento(p) {
    var el = document.createElementNS(NS, 'path');
    el.setAttribute('d', p.d);
    el.setAttribute('fill', p.cor);
    el.setAttribute('stroke', p.cor);
    return el;
  }

  // Com grupo, tudo a partir do ponto "no" vai para ele, sem quebrar a curva
  function fita(pontos, nib, passo, grupo, no) {
    var frag = document.createDocumentFragment(), max = -Infinity, destino = frag, linha = curva(pontos, passo);
    pedacos(linha, nib, TINTA.fita).forEach(function (p, i) {
      var el = elemento(p);
      if (grupo && Math.hypot(linha[i][0] - no[0], linha[i][1] - no[1]) < 0.01) destino = grupo;
      el.style.display = 'none';
      destino.appendChild(el);
      max = Math.max(max, p.y);
      pecas.push({ el: el, y: max });
    });
    svg.appendChild(frag);
    if (grupo) svg.appendChild(grupo);
  }

  function montar() {
    var W = document.documentElement.clientWidth, largo = matchMedia('(min-width: 900px)').matches;
    var foto = caixa('.heroi-foto'), pix = caixa('.pix'), coz = caixa('.cozinha-quadro'), f1 = caixa('.festa-1'),
      f3 = caixa('.festa-3'), fac = caixa('.fachada'), cor_ = caixa('.coracao');
    var e = cor_.w / 664, nib = [LARGURA[0] * e, LARGURA[1] * e], nx = nib[0], ny = nib[1];
    var antes = visiveis;
    svg.textContent = '';
    pecas = [];
    svg.setAttribute('height', document.querySelector('main').offsetHeight);
    svg.setAttribute('width', W);
    var passo = largo ? 9 : 6;

    // 1. Da foto do almoço até o painel do Pix
    // começa abaixo da foto e do botão, o que estiver mais embaixo
    var y0 = Math.max(foto.b, caixa('.heroi-texto .botao').b), vao = pix.t - y0;
    var ladoALado = !largo && caixa('.heroi-texto').t < foto.b; // celular deitado: não há vão livre
    if (!ladoALado) fita(largo ? [
      [foto.l + foto.w * 0.45, foto.b - ny * 2],
      [foto.l + foto.w * 0.2, foto.b - ny * 0.6],
      [W * 0.38, y0 + vao * 0.24],
      [W * 0.2, y0 + vao * 0.26],
      [W * 0.09, y0 + vao * 0.22],
      [W * 0.05, y0 + vao * 0.4],
      [W * 0.2, y0 + vao * 0.58],
      [W * 0.4, y0 + vao * 0.56],
      [W * 0.58, pix.t + ny * 0.4]
    ] : [
      [W * 0.02, foto.b - ny * 1.6],
      [W * 0.16, foto.b - ny * 0.5],
      [W * 0.4, foto.b + ny * 0.3],
      [W * 0.68, foto.b + ny * 0.1],
      [W * 0.86, foto.b + ny * 0.45],
      [W + nx, foto.b + ny * 0.1]
    ], nib, passo);

    // 2. Do Pix, por trás das fotos, até virar o coração
    var c = CORACAO.map(function (p) { return [cor_.l + (p[0] - 40) * e, cor_.t + (p[1] - 8) * e]; });
    if (!largo) {
      // No celular a fita só aparece nos vãos, sem cruzar os textos
      fita([[W * 0.5, pix.b - ny * 1.4], [W * 0.62, pix.b - ny * 0.2], [W * 0.8, pix.b + ny * 0.5], [W + nx, pix.b + ny * 0.2]], nib, passo);
      fita([
        [f3.l - W * 0.25, f3.b - ny * 1.5], [f3.l - W * 0.08, f3.b + ny * 0.1], [f3.l + f3.w * 0.35, f3.b + ny * 0.2],
        [f3.l + f3.w * 0.7, f3.b + ny * 0.8], [f3.l + f3.w * 0.6, fac.t + ny]
      ], nib, passo);
    } else fita([
      [coz.l + coz.w * 0.65, pix.b - ny * 1.4],
      [coz.l + coz.w * 0.45, pix.b + (coz.t - pix.b) * 0.5],
      [coz.l + coz.w * 0.55, coz.t + coz.h * 0.4],
      [coz.l + coz.w * 0.3, coz.t + coz.h * 0.75],
      [coz.l - nx * 1.1, coz.t + coz.h * 0.93],
      [coz.l - nx * 3.4, Math.max(coz.b + ny * 0.6, caixa('.rotina dl').b + ny * 0.9)],
      [f1.l + f1.w * 0.75, coz.b + (f1.t - coz.b) * 0.5],
      [f1.l + f1.w * 0.3, f1.t + f1.h * 0.25],
      [f1.l + f1.w * 0.4, f1.b - ny * 1.5],
      [f3.l + f3.w * 0.1, f3.b + ny * 0.3],
      [f3.l + f3.w * 0.55, f3.b + ny * 0.2],
      [fac.r - fac.w * 0.22, fac.t + fac.h * 0.3],
      [fac.r - fac.w * 0.18, fac.b - ny * 1.6]
    ], nib, passo);

    // 3. Volta pela borda da página e vira o coração, longe do texto da história.
    // O coração pulsa a partir do ponto em que a fita chega, para não se soltar dela.
    var no = [cor_.l + cor_.w * 0.66, cor_.b + ny * 0.25], pulso = document.createElementNS(NS, 'g');
    pulso.setAttribute('class', 'pulso');
    pulso.style.transformOrigin = no[0] + nx / 2 + 'px ' + (no[1] + ny / 2) + 'px';
    fita([
      [W + nx, cor_.t + cor_.h * (largo ? 0.02 : 0.2)], [cor_.r + nx * 0.5, cor_.t + cor_.h * (largo ? 0.45 : 0.6)],
      [cor_.r - nx * 0.6, cor_.b + ny * 0.1], no
    ].concat(c), nib, passo, pulso, no);

    visiveis = 0;
    alvo = Math.min(alvo, pecas.length);
    mostrarAte(parado ? pecas.length : Math.min(antes, pecas.length));
    rolar();
  }

  function mostrarAte(n) {
    while (visiveis < n) pecas[visiveis++].el.style.display = '';
  }

  // A ponta da fita acompanha a rolagem
  function rolar() {
    var fim = scrollY + innerHeight, base = innerHeight * 0.92 - document.querySelector('main').getBoundingClientRect().top;
    if (parado || fim >= document.documentElement.scrollHeight - 40) alvo = pecas.length;
    else while (alvo < pecas.length && pecas[alvo].y <= base) alvo++;
    if (!rodando && visiveis < alvo) { rodando = true; antesT = performance.now(); requestAnimationFrame(quadro); }
  }
  function quadro(t) {
    var dt = Math.min(200, Math.max(16, t - antesT));
    antesT = t;
    // cobre a distância que falta em cerca de meio segundo, sem saltos
    mostrarAte(Math.min(alvo, visiveis + Math.max(2, Math.ceil((alvo - visiveis) * (1 - Math.exp(-dt / 180))))));
    rodando = visiveis < alvo;
    if (rodando) requestAnimationFrame(quadro);
  }

  // A mesma pena, para js/desenhos.js. Junta os pedaços de cor igual num só <path>.
  function arco(x, y, rx, ry, de, ate) {
    var p = [], n = Math.ceil(Math.abs(ate - de) / 18);
    for (var i = 0; i <= n; i++) {
      var a = (de + (ate - de) * i / n) * Math.PI / 180;
      p.push([x + rx * Math.cos(a), y + ry * Math.sin(a)]);
    }
    return p;
  }
  function traco(tinta, espessura, pontos, reto, vetor) {
    var nib = vetor || [espessura * 0.66, espessura * 0.75], html = '', d = '', atual = null;
    function fecha() { if (d) html += '<path d="' + d + '" fill="' + atual + '" stroke="' + atual + '" stroke-width=".4"/>'; d = ''; }
    pedacos(reto ? pontos : curva(pontos, 2), nib, TINTA[tinta], 6).forEach(function (p) {
      if (p.cor !== atual) { fecha(); atual = p.cor; }
      d += p.d;
    });
    fecha();
    return html;
  }
  window.Fita = { traco: traco, arco: arco, CORACAO: CORACAO };

  // Bandeirinhas: dois varais que cruzam a tela, nas cores da barraca de São João
  function bandeirinhas() {
    var el = document.querySelector('.bandeirinhas'), W = document.documentElement.clientWidth;
    var cores = ['#8c2f45', '#efb648', '#5f9cc2', '#e39aa6', '#86ab75'], lado = W < 900 ? 30 : 46, html = '';
    el.setAttribute('viewBox', '0 0 ' + W + ' 190');
    el.style.width = W + 'px';
    [[-10, 24, W * 0.5, 8, 80], [W * 0.5, 8, W + 10, 30, 80]].forEach(function (v, n) {
      var no = function (t) {
        var u = 1 - t, mx = (v[0] + v[2]) / 2, my = (v[1] + v[3]) / 2 + v[4];
        return [u * u * v[0] + 2 * u * t * mx + t * t * v[2], u * u * v[1] + 2 * u * t * my + t * t * v[3]];
      };
      html += '<path d="M' + v[0] + ' ' + v[1] + 'Q' + (v[0] + v[2]) / 2 + ' ' + ((v[1] + v[3]) / 2 + v[4]) + ' ' + v[2] + ' ' + v[3] + '" fill="none" stroke="#3b2529" stroke-width="2.5"/>';
      var q = Math.floor((v[2] - v[0]) / (lado * 1.35));
      for (var i = 0; i < q; i++) {
        var p = no((i + 0.5) / q), a = no((i + 0.5) / q + 0.01), g = Math.atan2(a[1] - p[1], a[0] - p[0]) * 180 / Math.PI, m = lado / 2, h = lado * 1.25;
        html += '<g transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ') rotate(' + g.toFixed(1) + ')"><path class="bandeira" style="--i:' + i + '" fill="' + cores[(i + n * 2) % 5] + '" d="M' + -m + ' 0H' + m + 'V' + h + 'L0 ' + h * 0.72 + 'L' + -m + ' ' + h + 'z"/></g>';
      }
    });
    el.innerHTML = html;
  }

  // Refaz a fita sempre que algum ponto de apoio dela muda de lugar ou tamanho.
  // Só a altura da página não basta: seções podem se deslocar sem mudar o total.
  var APOIOS = ['.heroi-foto', '.heroi-texto .botao', '.pix', '.rotina dl', '.cozinha-quadro', '.festa-1', '.festa-3', '.fachada', '.coracao'];
  var ultima = '';
  function conferir() {
    var agora = document.documentElement.clientWidth + APOIOS.map(function (sel) {
      var c = caixa(sel);
      return [c.l, c.t, c.w, c.h].map(Math.round);
    }).join('|');
    if (agora === ultima) return;
    ultima = agora;
    bandeirinhas();
    montar();
  }
  conferir();
  // O ResizeObserver avisa antes de pintar, então a fita nunca aparece fora do lugar
  var medidor = new ResizeObserver(conferir);
  medidor.observe(document.querySelector('main'), { box: 'border-box' });
  document.querySelectorAll('main > section').forEach(function (el) { medidor.observe(el, { box: 'border-box' }); });
  if (document.fonts) document.fonts.ready.then(conferir);
  addEventListener('load', conferir);
  addEventListener('scroll', rolar, { passive: true });
})();
