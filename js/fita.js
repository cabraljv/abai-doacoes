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
  function cor(f, tinta) {
    var k = Math.min(1, Math.max(0, (f - 0.1) / 0.45)), d = tinta[0], c = tinta[1];
    k = k * k * (3 - 2 * k);
    return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(d[i] + (c[i] - d[i]) * k); }).join(',') + ')';
  }
  var TINTA = {
    fita: [[140, 8, 8], [230, 0, 0]],
    carvao: [[0, 0, 0], [44, 44, 44]],
    branco: [[255, 176, 176], [255, 255, 255]]
  };

  // Transforma uma linha em pedaços de fita: [{ d, cor, y }]
  function pedacos(c, nib, tinta) {
    var len = Math.hypot(nib[0], nib[1]), out = [];
    for (var i = 0; i < c.length - 1; i++) {
      var a = c[i], b = c[i + 1], tx = b[0] - a[0], ty = b[1] - a[1];
      var f = Math.abs(tx * nib[1] - ty * nib[0]) / ((Math.hypot(tx, ty) || 1) * len);
      out.push({
        d: 'M' + [a, b, [b[0] + nib[0], b[1] + nib[1]], [a[0] + nib[0], a[1] + nib[1]]]
          .map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'z',
        cor: cor(f, tinta), y: a[1]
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

  function fita(pontos, nib, passo) {
    var frag = document.createDocumentFragment(), max = -Infinity;
    pedacos(curva(pontos, passo), nib, TINTA.fita).forEach(function (p) {
      var el = elemento(p);
      el.style.display = 'none';
      frag.appendChild(el);
      max = Math.max(max, p.y);
      pecas.push({ el: el, y: max });
    });
    svg.appendChild(frag);
  }

  function montar() {
    var W = document.documentElement.clientWidth, largo = W >= 900;
    var foto = caixa('.heroi-foto'), pix = caixa('.pix'), coz = caixa('.cozinha'), f1 = caixa('.festa-1'),
      f3 = caixa('.festa-3'), fac = caixa('.fachada'), cor_ = caixa('.coracao');
    var e = cor_.w / 664, nib = [LARGURA[0] * e, LARGURA[1] * e], nx = nib[0], ny = nib[1];
    var antes = visiveis;
    svg.textContent = '';
    pecas = [];
    svg.setAttribute('height', document.querySelector('main').offsetHeight);
    svg.setAttribute('width', W);
    var passo = largo ? 9 : 6;

    // 1. Da foto do almoço até o painel do Pix
    var vao = pix.t - foto.b;
    fita(largo ? [
      [foto.l + foto.w * 0.3, foto.b - ny * 2],
      [foto.l - nx * 0.6, foto.b - ny * 0.9],
      [W * 0.3, foto.b + vao * 0.18],
      [W * 0.13, foto.b + vao * 0.02],
      [W * 0.07, foto.b + vao * 0.3],
      [W * 0.2, foto.b + vao * 0.52],
      [W * 0.4, foto.b + vao * 0.5],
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
      fita([
        [W + nx, cor_.t + cor_.h * 0.2], [cor_.r + nx * 0.5, cor_.t + cor_.h * 0.6],
        [cor_.r - nx * 0.6, cor_.b + ny * 0.1], [cor_.l + cor_.w * 0.66, cor_.b + ny * 0.25]
      ].concat(c), nib, passo);
    } else fita([
      [coz.l + coz.w * 0.65, pix.b - ny * 1.4],
      [coz.l + coz.w * 0.45, pix.b + (coz.t - pix.b) * 0.5],
      [coz.l + coz.w * 0.55, coz.t + coz.h * 0.4],
      [coz.l + coz.w * 0.2, coz.b - ny],
      [W * 0.42, coz.b + (f1.t - coz.b) * 0.2],
      [f1.l + f1.w * 0.3, f1.t + f1.h * 0.25],
      [f1.l + f1.w * 0.4, f1.b - ny * 1.5],
      [f3.l + f3.w * 0.1, f3.b + ny * 0.3],
      [f3.l + f3.w * 0.55, f3.b + ny * 0.2],
      [fac.r - fac.w * 0.22, fac.t + fac.h * 0.3],
      [fac.r - fac.w * 0.18, fac.b - ny],
      [cor_.r + nx * 0.5, cor_.t + cor_.h * 0.35],
      [cor_.r - nx * 0.6, cor_.b + ny * 0.1],
      [cor_.l + cor_.w * 0.66, cor_.b + ny * 0.25]
    ].concat(c), nib, passo);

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

  // Desenhos: mesma fita, em um quadro de 100 x 100.
  // Cada traço é [tinta, espessura, pontos, reto?, vetor?]
  function arco(x, y, rx, ry, de, ate) {
    var p = [], n = Math.ceil(Math.abs(ate - de) / 18);
    for (var i = 0; i <= n; i++) {
      var a = (de + (ate - de) * i / n) * Math.PI / 180;
      p.push([x + rx * Math.cos(a), y + ry * Math.sin(a)]);
    }
    return p;
  }
  function mini(x, y, e) { return CORACAO.map(function (p) { return [x + p[0] * e, y + p[1] * e]; }); }
  var F = 'fita', C = 'carvao', B = 'branco';
  var DESENHOS = {
    relogio: [[F, 10, arco(45, 45, 38, 38, -70, 300)], [C, 7, [[45, 47], [45, 20]], 1], [C, 7, [[45, 47], [66, 40]], 1]],
    prato: [[F, 9, arco(46, 45, 25, 25, -60, 310)], [F, 4, arco(48, 47, 13, 13, -60, 300)],
      [C, 6, [[8, 10], [8, 86]], 1], [C, 4, [[1, 10], [1, 30], [16, 30], [16, 10]], 1],
      [C, 6, [[84, 86], [84, 10], [92, 26], [92, 46], [84, 46]], 1]],
    exercicio: [[F, 9, [[0, 46], [6, 30], [20, 20], [44, 6], [70, 20], [82, 34], [92, 18]]],
      [C, 7, arco(44, 32, 6, 6, 0, 360)], [C, 7, [[44, 48], [44, 68]], 1], [C, 7, [[28, 92], [44, 66]], 1], [C, 7, [[45, 66], [60, 92]], 1, [7, 0]], [C, 6, [[22, 24], [44, 52], [68, 24]], 1]],
    estetoscopio: [[F, 9, [[16, 10], [14, 30], [24, 48], [40, 54], [56, 48], [66, 30], [64, 10]]],
      [F, 9, [[40, 54], [40, 72], [52, 86], [70, 84], [78, 70], [78, 60]]],
      [C, 7, arco(78, 48, 8, 8, 0, 360)], [C, 7, [[16, 10], [24, 5]], 1], [C, 7, [[64, 10], [56, 5]], 1]],
    casa: [[F, 11, [[0, 46], [44, 6], [88, 46]], 1], [F, 9, [[12, 44], [12, 86], [76, 86], [76, 44]], 1],
      [C, 6, [[34, 86], [34, 60], [52, 60], [52, 86]], 1], [C, 6, [[66, 20], [66, 4]], 1]],
    conversa: [[F, 9, arco(46, 42, 38, 34, 128, 460).concat([[22, 88], [21, 68]])], [C, 8, [[26, 42], [32, 40]], 1], [C, 8, [[43, 42], [49, 40]], 1], [C, 8, [[60, 42], [66, 40]], 1]],
    telefone: [[F, 10, [[24, 4], [64, 4], [64, 86], [24, 86], [24, 4]], 1], [C, 6, [[40, 74], [50, 74]], 1], [C, 6, arco(58, 42, 28, 30, -42, 42)], [C, 6, arco(32, 42, 28, 30, 138, 222)]],
    mapa: [[F, 10, [[44, 88], [24, 58], [12, 34], [22, 12], [44, 3], [66, 12], [76, 34], [64, 58], [44, 88]]], [C, 7, arco(44, 34, 9, 9, 0, 360)]],
    copiar: [[B, 7, [[30, 24], [86, 24], [86, 90], [30, 90], [30, 24]], 1], [B, 7, [[14, 70], [6, 70], [6, 4], [62, 4], [62, 12]], 1]],
    banco: [[B, 7, [[20, 2], [72, 2], [72, 90], [20, 90], [20, 2]], 1], [B, 6, mini(27, 22, 0.058)], [B, 6, [[40, 78], [52, 78]], 1]],
    confirmar: [[B, 7, arco(45, 45, 40, 40, -50, 290)], [B, 9, [[26, 40], [44, 58], [84, 8]], 1, [0, 12]]]
  };
  document.querySelectorAll('[data-desenho]').forEach(function (alvoSvg) {
    alvoSvg.setAttribute('viewBox', '-4 -3 108 108');
    alvoSvg.setAttribute('aria-hidden', 'true');
    DESENHOS[alvoSvg.dataset.desenho].forEach(function (t) {
      var nib = t[4] || [t[1] * 0.66, t[1] * 0.75];
      pedacos(t[3] ? t[2] : curva(t[2], 2), nib, TINTA[t[0]]).forEach(function (p) { alvoSvg.appendChild(elemento(p)); });
    });
  });

  // Bandeirinhas: dois varais que cruzam a tela, nas cores da barraca de São João
  function bandeirinhas() {
    var el = document.querySelector('.bandeirinhas'), W = document.documentElement.clientWidth;
    var cores = ['#e60000', '#f7b21b', '#1b8fe0', '#e8408f', '#4fa62e'], lado = W < 900 ? 30 : 46, html = '';
    el.setAttribute('viewBox', '0 0 ' + W + ' 190');
    [[-10, 24, W * 0.5, 8, 80], [W * 0.5, 8, W + 10, 30, 80]].forEach(function (v, n) {
      var no = function (t) {
        var u = 1 - t, mx = (v[0] + v[2]) / 2, my = (v[1] + v[3]) / 2 + v[4];
        return [u * u * v[0] + 2 * u * t * mx + t * t * v[2], u * u * v[1] + 2 * u * t * my + t * t * v[3]];
      };
      html += '<path d="M' + v[0] + ' ' + v[1] + 'Q' + (v[0] + v[2]) / 2 + ' ' + ((v[1] + v[3]) / 2 + v[4]) + ' ' + v[2] + ' ' + v[3] + '" fill="none" stroke="#2c2c2c" stroke-width="2.5"/>';
      var q = Math.floor((v[2] - v[0]) / (lado * 1.35));
      for (var i = 0; i < q; i++) {
        var p = no((i + 0.5) / q), a = no((i + 0.5) / q + 0.01), g = Math.atan2(a[1] - p[1], a[0] - p[0]) * 180 / Math.PI, m = lado / 2, h = lado * 1.25;
        html += '<g transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ') rotate(' + g.toFixed(1) + ')"><path class="bandeira" style="--i:' + i + '" fill="' + cores[(i + n * 2) % 5] + '" d="M' + -m + ' 0H' + m + 'V' + h + 'L0 ' + h * 0.72 + 'L' + -m + ' ' + h + 'z"/></g>';
      }
    });
    el.innerHTML = html;
  }

  var espera, ultima = '';
  new ResizeObserver(function () {
    var agora = document.documentElement.clientWidth + 'x' + document.querySelector('main').offsetHeight;
    if (agora === ultima) return;
    ultima = agora;
    clearTimeout(espera);
    espera = setTimeout(function () { bandeirinhas(); montar(); }, 80);
  }).observe(document.querySelector('main'));
  addEventListener('scroll', rolar, { passive: true });
})();
