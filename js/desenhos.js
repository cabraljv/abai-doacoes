// Desenhos do site. As partes principais usam a mesma fita da logo (fita.js);
// os detalhes são formas simples. Cada parte que se mexe é um <g> com classe,
// animado em css/style.css só enquanto o desenho está na tela.
(function () {
  var T = Fita.traco, arco = Fita.arco, CORACAO = Fita.CORACAO;
  function g(classe) { return '<g class="' + classe + '">' + [].slice.call(arguments, 1).join('') + '</g>'; }
  function linha(d, cor, w) { return '<path d="' + d + '" fill="none" stroke="' + cor + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function forma(d, cor) { return '<path d="' + d + '" fill="' + cor + '"/>'; }
  function bola(x, y, r, cor) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + cor + '"/>'; }
  // coração cheio centrado em x, y com largura l
  function coracao(x, y, l, cor) {
    return '<path transform="translate(' + x + ' ' + y + ') scale(' + l / 20 + ')" d="M0 8C-13-1-9-10-4-9-1.5-8.5 0-6 0-5 0-6 1.5-8.5 4-9 9-10 13-1 0 8z" fill="' + cor + '"/>';
  }
  function fitinha(x, y, e) { return CORACAO.map(function (p) { return [x + p[0] * e, y + p[1] * e]; }); }

  var VINHO = '#8c2f45', BRASA = '#cf5b45', MARROM = '#3b2529', MEL = '#efb648', AZUL = '#5f9cc2', ROSA = '#e39aa6', VERDE = '#86ab75',
    PELE = '#e0ab8a', GRISALHO = '#cdc3bf', CREME = '#fff', FEIJAO = '#8a5a44';

  var DESENHOS = {
    relogio: [
      T('carvao', 6, [[24, 84], [15, 95]], 1), T('carvao', 6, [[66, 84], [74, 95]], 1, [6, 0]),
      g('sino', T('mel', 9, arco(18, 17, 11, 11, 130, 325)), T('mel', 9, arco(68, 17, 11, 11, -145, 50)), linha('M48 6V14', MARROM, 5)),
      bola(48, 54, 35, CREME), T('fita', 9, arco(45, 51, 35, 35, -70, 300)),
      bola(48, 30, 2.4, MARROM), bola(72, 54, 2.4, MARROM), bola(48, 78, 2.4, MARROM), bola(24, 54, 2.4, MARROM),
      g('hora', linha('M48 54L58 61', MARROM, 6)), g('minuto', linha('M48 54V34', MARROM, 4)), coracao(48, 54.5, 11, VINHO)
    ],
    prato: [
      g('vapor', linha('M32 24c-6-6 5-10 0-17', ROSA, 4)), g('vapor v2', linha('M48 20c-6-6 5-10 0-17', ROSA, 4)), g('vapor v3', linha('M64 24c-6-6 5-10 0-17', ROSA, 4)),
      bola(48, 62, 29, CREME), T('fita', 8, arco(45, 59, 29, 29, -60, 310)),
      forma('M32 65a17 17 0 0 1 12-19c5 4 6 13 2 21-5 3-11 2-14-2z', FEIJAO), forma('M46 45c9-3 17 1 19 9-5 5-14 6-19 3z', '#f3e2bf'),
      forma('M46 70c5-7 13-9 19-7-1 8-10 14-19 7z', VERDE), bola(54, 60, 6.5, '#fffdf8'), bola(54, 60, 3, MEL),
      T('carvao', 5, [[4, 34], [4, 94]], 1, [5, 0]), linha('M1 32v12M6.5 32v12M12 32v12', MARROM, 3), linha('M1 45h11', MARROM, 4),
      forma('M88 32c8 5 8 22 2 32v28a3 3 0 0 1-6 0V34c0-2 2-3 4-2z', MARROM)
    ],
    exercicio: [
      linha('M42 72L36 95M52 72L60 95', MARROM, 8),
      g('bracos', linha('M38 50L20 31M56 50L76 31', PELE, 7), T('fita', 9, [[-3, 46], [4, 30], [18, 22], [45, 7], [72, 22], [84, 32], [96, 16]])),
      forma('M34 50c0-5 26-5 26 0l-2 25c-7 3-15 3-22 0z', AZUL),
      bola(58, 23, 6, GRISALHO), bola(47, 33, 11.5, GRISALHO), bola(47, 35.5, 9.5, PELE), linha('M43 35v.1M51 35v.1', MARROM, 2.6), linha('M43 39.500q4 3.5 8 0', MARROM, 2),
      g('brilho', linha('M8 66l-5 4M6 78h-6M88 66l5 4M90 78h6', MEL, 4))
    ],
    estetoscopio: [
      T('fita', 9, [[16, 12], [13, 32], [24, 50], [40, 56], [56, 50], [67, 32], [64, 12]]), T('fita', 9, [[40, 56], [40, 74], [52, 88], [70, 86], [79, 72], [79, 62]]),
      linha('M19 12q1-7 8-8M70 14q-1-7-8-9', MARROM, 6),
      g('onda', '<circle cx="82" cy="51" r="11" fill="none" stroke="' + ROSA + '" stroke-width="3"/>'), bola(82, 51, 12, MARROM), bola(82, 51, 7.5, MEL),
      g('bate', coracao(18, 80, 27, ROSA)), g('bate', linha('M9 79h5l3-5 4 9 2-4h5', CREME, 2.4))
    ],
    casa: [
      g('fumaca', bola(76, 10, 4, GRISALHO)), g('fumaca v2', bola(76, 10, 5, GRISALHO)), g('fumaca v3', bola(76, 10, 3.5, GRISALHO)),
      forma('M68 14h13v28H68z', MARROM), forma('M18 50L48 22 82 50V92H18z', CREME),
      T('fita', 8, [[14, 46], [14, 88], [78, 88], [78, 46]], 1), T('fita', 11, [[0, 48], [44, 8], [90, 48]], 1, [0, 11]),
      g('bate', coracao(48, 38, 15, ROSA)),
      forma('M27 91V67a9 9 0 0 1 18 0V91z', MEL), bola(40, 78, 1.8, MARROM),
      forma('M54 60h20v17H54z', AZUL), linha('M64 60v17M54 68.500h20', CREME, 2.5),
      bola(90, 88, 9, VERDE), bola(98, 92, 6, VERDE), bola(4, 91, 7, VERDE), g('flor', linha('M88 80v-9', VERDE, 3), bola(88, 68, 4.5, ROSA), bola(88, 68, 1.8, MEL))
    ],
    conversa: [
      '<ellipse cx="49" cy="45" rx="38" ry="33" fill="' + CREME + '"/>',
      T('fita', 9, arco(46, 42, 39, 34, 128, 460).concat([[20, 90], [21, 70]])),
      g('ponto', bola(33, 45, 5, VINHO)), g('ponto v2', bola(49, 45, 5, MEL)), g('ponto v3', bola(65, 45, 5, VERDE))
    ],
    telefone: [
      g('chama', linha('M12 30q-8 18 0 36', MEL, 5)), g('chama', linha('M86 30q8 18 0 36', MEL, 5)),
      g('toca', '<rect x="27" y="7" width="44" height="84" rx="4" fill="' + CREME + '"/>', T('fita', 8, [[24, 4], [66, 4], [66, 86], [24, 86], [24, 4]], 1),
        coracao(49, 38, 22, ROSA), bola(49, 70, 8, VERDE), linha('M45.5 70l2.5 2.5 5-5', CREME, 2.5))
    ],
    mapa: [
      forma('M2 70l28-10v28L2 98z', VERDE), forma('M30 60l34 10v28L30 88z', '#f3e2bf'), forma('M64 70l32-10v28L64 98z', AZUL), linha('M10 86q14-12 24-6t20 6 32-12', CREME, 3),
      g('pula', forma('M48 82C34 62 22 50 22 34a26 26 0 0 1 52 0c0 16-12 28-26 48z', CREME), T('fita', 9, [[44, 78], [26, 52], [16, 32], [25, 12], [44, 4], [64, 12], [74, 32], [62, 54], [44, 78]]), g('bate', coracao(48, 34, 22, ROSA)))
    ],
    copiar: [
      T('branco', 6, [[12, 66], [6, 66], [6, 4], [60, 4], [60, 12]], 1),
      g('desliza', '<rect x="28" y="22" width="58" height="68" rx="5" fill="#fff"/>', linha('M38 38h38M38 50h38M38 62h22', ROSA, 4), coracao(74, 76, 15, VINHO))
    ],
    banco: [
      '<rect x="22" y="3" width="54" height="90" rx="8" fill="#fff"/>', linha('M44 11h10', GRISALHO, 3), T('fita', 7, fitinha(30, 25, 0.054)),
      g('dedo', '<rect x="31" y="68" width="36" height="13" rx="6.5" fill="' + VERDE + '"/>', linha('M44 74.500l3.5 3 6-6', '#fff', 2.6))
    ],
    confirmar: [bola(48, 48, 40, '#fff'), T('mel', 7, arco(45, 45, 41, 41, -50, 290)), g('confere', T('fita', 9, [[27, 40], [44, 58], [76, 20]], 1, [0, 13]))],
    camera: [
      '<rect x="12" y="24" width="78" height="66" rx="8" fill="' + CREME + '"/>', forma('M32 24l6-11h26l6 11z', MARROM),
      T('fita', 9, [[8, 20], [84, 20], [84, 84], [8, 84], [8, 20]], 1),
      T('mel', 7, arco(48, 53, 21, 21, -60, 310)), bola(51, 57, 14, AZUL), bola(46, 52, 4, CREME),
      bola(79, 35, 3.5, ROSA), g('brilho', linha('M86 12l6-7M94 20l8-2M76 10l1-8', MEL, 4)),
      g('bate', coracao(16, 12, 22, ROSA))
    ],
    fogueira: [
      g('faisca', bola(30, 28, 2.5, MEL)), g('faisca v2', bola(62, 20, 2, BRASA)), g('faisca v3', bola(70, 34, 2.5, MEL)),
      g('chama-1', forma('M48 6c4 18 28 28 26 52-1 18-13 26-26 26S23 76 22 58c-1-13 8-18 10-30 6 4 8 8 9 13 6-10 9-20 7-35z', BRASA)),
      g('chama-2', forma('M49 32c2 12 16 18 15 32-1 12-8 18-16 18s-16-6-16-17c0-9 6-12 8-19 3 2 5 5 5 8 4-6 5-13 4-22z', MEL)),
      g('chama-3', forma('M49 54c1 7 8 10 8 17 0 7-4 10-9 10s-9-4-9-10c0-7 7-8 10-17z', '#fff1d0')),
      T('carvao', 9, [[8, 76], [80, 92]], 1, [0, 9]), T('carvao', 9, [[80, 76], [8, 92]], 1, [0, 9]), bola(10, 82, 4.5, FEIJAO), bola(82, 82, 4.5, FEIJAO)
    ],
    balao: [
      linha('M50 0V8', MARROM, 2), forma('M50 8L82 36H18z', MEL), forma('M50 8L62 36H38z', VINHO), forma('M18 36H82L50 74z', AZUL), forma('M38 36H62L50 74z', ROSA),
      g('rabiola', linha('M50 74q-9 12-2 26', VINHO, 4), linha('M50 74q0 12 6 24', MEL, 4), linha('M50 74q9 10 12 20', VERDE, 4))
    ]
  };

  var vivos = document.querySelectorAll('[data-desenho]');
  vivos.forEach(function (el) {
    el.setAttribute('viewBox', '0 0 104 104');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = DESENHOS[el.dataset.desenho].join('');
  });

  // Só anima o que está na tela
  var olho = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle('viva', e.isIntersecting); });
  }, { threshold: 0.15 });
  vivos.forEach(function (el) { olho.observe(el); });
  document.querySelectorAll('.bandeirinhas, .festa img, .coracao').forEach(function (el) { olho.observe(el); });

  // Corações que sobem do botão quando o código é copiado
  window.soltarCoracoes = function (botao) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var r = botao.getBoundingClientRect(), cores = [ROSA, MEL, '#fff', ROSA, '#fff'];
    for (var i = 0; i < 12; i++) {
      var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), t = 18 + (i * 7) % 18;
      s.setAttribute('viewBox', '-11 -11 22 22');
      s.setAttribute('class', 'coracaozinho');
      s.setAttribute('aria-hidden', 'true');
      s.style.cssText = 'left:' + (r.left + r.width * (0.12 + 0.76 * i / 11)) + 'px;top:' + (r.top + 4) + 'px;width:' + t + 'px;--x:' + ((i * 37) % 60 - 30) + 'px;--y:' + -(90 + (i * 53) % 110) + 'px;--g:' + ((i * 29) % 50 - 25) + 'deg;animation-delay:' + (i * 5 % 7) * 40 + 'ms';
      s.innerHTML = coracao(0, 0, 20, cores[i % 5]);
      s.addEventListener('animationend', function () { this.remove(); });
      document.body.appendChild(s);
    }
  };
})();
