// Medição de uso (js/vendor/medicao.js): o que a pessoa fez na página, sem cookies e sem dado pessoal.
// Doar não depende disto: se o medidor não carregar, medir() não faz nada.
//
//   doar_clicado {onde}              botões "Doar com Pix"
//   secao_vista {secao}              cada parte da página, na 1ª vez que aparece
//   chegou_ao_fim                    o rodapé apareceu
//   valor_escolhido {opcao}          marcou uma das opções
//   valor_invalido                   tentou copiar com um valor que não dá para ler
//   pix_copiado {valor, reais}       copiou o código; reais só existe se o valor foi definido
//   pix_copia_bloqueada {valor}      o navegador não deixou copiar
//   chave_copiada, qr_aberto {valor}
//   saiu {copiou, tempo, ate}        saiu da aba na 1ª vez, e na 1ª vez depois de copiar
//   voltou_do_banco {tempo}          copiou, saiu e voltou: o melhor sinal de que doou
//   whatsapp, telefone, mapa, instagram   links (data-umami-event no index.html)
(function () {
  var copiou = false, saiuAntes = false, saiuDepois = false, voltou = false;
  var foraDesde = 0, naTela = 0, visivelDesde = document.hidden ? 0 : Date.now(), ultima = 'abertura';

  function faixa(ms) {
    var s = ms / 1000;
    return s < 10 ? 'até 10 s' : s < 30 ? '10 a 30 s' : s < 60 ? '30 s a 1 min' : s < 180 ? '1 a 3 min' : 'mais de 3 min';
  }

  window.medir = function (acao, dados) {
    if (acao === 'pix_copiado' || acao === 'chave_copiada') copiou = true;
    try { window.umami.track(acao, dados); } catch (e) {}
  };

  // O envio sai mesmo com a página fechando (o medidor usa keepalive)
  function saindo() {
    if (!visivelDesde) return;
    naTela += Date.now() - visivelDesde;
    visivelDesde = 0;
    foraDesde = Date.now();
    if (copiou ? saiuDepois : saiuAntes) return;
    if (copiou) saiuDepois = true; else saiuAntes = true;
    medir('saiu', { copiou: copiou ? 'sim' : 'não', tempo: faixa(naTela), ate: ultima });
  }
  function voltando() {
    if (visivelDesde) return;
    visivelDesde = Date.now();
    if (!saiuDepois || voltou) return;
    voltou = true;
    medir('voltou_do_banco', { tempo: faixa(Date.now() - foraDesde) });
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) saindo(); else voltando(); });
  addEventListener('pagehide', saindo);
  addEventListener('pageshow', voltando);

  // Conta quando a parte ocupa um terço da tela (ou aparece inteira) por um segundo: passar correndo não vale
  var SECOES = { heroi: 'abertura', pix: 'pix', rotina: 'rotina', festa: 'festa', historia: 'história', insta: 'instagram', fim: 'contato' };
  var ordem = Object.keys(SECOES), esperas = new Map();
  var olho = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var perto = e.intersectionRatio >= 0.98 || e.intersectionRect.height >= innerHeight / 3;
      if (!perto) { clearTimeout(esperas.get(e.target)); esperas.delete(e.target); return; }
      if (esperas.has(e.target)) return;
      esperas.set(e.target, setTimeout(function () {
        olho.unobserve(e.target);
        if (e.target.matches('.rodape')) return medir('chegou_ao_fim');
        var classe = ordem.filter(function (c) { return e.target.classList.contains(c); })[0];
        if (ordem.indexOf(classe) > ordem.map(function (c) { return SECOES[c]; }).indexOf(ultima)) ultima = SECOES[classe];
        medir('secao_vista', { secao: SECOES[classe] });
      }, 1000));
    });
  }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.98] });
  document.querySelectorAll('main > section, .rodape').forEach(function (el) { olho.observe(el); });

  var ONDE = { '.topo': 'topo', '.heroi': 'abertura', '.barra': 'barra', '.fim': 'fim' };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#doar"].botao');
    if (!a) return;
    Object.keys(ONDE).forEach(function (s) { if (a.closest(s)) medir('doar_clicado', { onde: ONDE[s] }); });
  });

  // Gravação da tela (o que se digita não é gravado). É grande, então só vem depois de tudo pronto e
  // nunca para quem economiza dados.
  addEventListener('load', function () {
    var medidor = document.querySelector('script[data-website-id]'), rede = navigator.connection || {};
    if (!medidor || medidor.dataset.domains.split(',').indexOf(location.hostname) < 0) return;
    if (rede.saveData || /2g/.test(rede.effectiveType || '')) return;
    setTimeout(function () {
      var s = document.createElement('script');
      s.src = 'js/vendor/gravacao.js?v=7';
      s.dataset.websiteId = medidor.dataset.websiteId;
      s.dataset.hostUrl = medidor.dataset.hostUrl;
      document.body.appendChild(s);
    }, 1000);
  });
})();
