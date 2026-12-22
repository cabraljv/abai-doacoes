(function () {
  var form = document.querySelector('.pix-form');
  var outro = document.querySelector('#outro-valor');
  var campoOutro = document.querySelector('.campo-outro');
  var erro = document.querySelector('#erro-valor');
  var aviso = document.querySelector('#aviso');
  var legenda = document.querySelector('#qr-valor');
  var figura = document.querySelector('#qr');
  var manual = document.querySelector('.codigo-manual');
  var reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  function escolha() { return form.elements.valor.value; }

  // undefined = digitou algo inválido, null = sem valor definido
  function valorAtual() {
    if (escolha() === 'livre') return null;
    if (escolha() !== 'outro') return Number(escolha());
    var v = Pix.lerValor(outro.value);
    return v === null ? undefined : v;
  }

  function desenharQR(codigo) {
    var qr = qrcode(0, 'M');
    qr.addData(codigo);
    qr.make();
    var n = qr.getModuleCount(), d = '';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (qr.isDark(y, x)) d += 'M' + x + ' ' + y + 'h1v1h-1z';
    figura.innerHTML = '<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" shape-rendering="crispEdges" aria-hidden="true"><path d="' + d + '"/></svg>';
  }

  function atualizar() {
    var usandoOutro = escolha() === 'outro';
    campoOutro.hidden = !usandoOutro;
    var v = valorAtual();
    aviso.textContent = '';
    manual.hidden = true;
    if (v !== undefined) mostrarErro('');
    desenharQR(Pix.codigoPix(v === undefined ? null : v));
    legenda.textContent = v ? 'Valor: ' + reais.format(v) : 'Você digita o valor no app do banco.';
  }

  function mostrarErro(texto) {
    erro.textContent = texto;
    outro.setAttribute('aria-invalid', texto ? 'true' : 'false');
  }

  function copiar(texto, sucesso) {
    function copiou() {
      manual.hidden = true;
      aviso.textContent = sucesso;
    }
    // Navegadores internos (WhatsApp, Instagram) podem bloquear a API nova:
    // tenta o método antigo e, se também falhar, deixa o código selecionado.
    function jeitoAntigo() {
      manual.hidden = false;
      manual.value = texto;
      manual.focus();
      manual.setSelectionRange(0, texto.length);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      if (ok) copiou();
      else aviso.textContent = 'O navegador não deixou copiar. O código está selecionado acima: copie manualmente.';
    }
    if (navigator.clipboard) navigator.clipboard.writeText(texto).then(copiou, jeitoAntigo);
    else jeitoAntigo();
  }

  form.addEventListener('change', function (e) {
    atualizar();
    if (e.target.value === 'outro') outro.focus();
  });
  outro.addEventListener('input', atualizar);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = valorAtual();
    if (v === undefined) {
      mostrarErro('Digite um valor maior que zero, como 35 ou 35,50.');
      outro.focus();
      return;
    }
    copiar(Pix.codigoPix(v), 'Código copiado. Agora abra o app do seu banco, entre em Pix e escolha Pix Copia e Cola.');
  });

  document.querySelector('#copiar-chave').addEventListener('click', function () {
    copiar('19712785000153', 'Chave copiada. No app do seu banco, escolha Pix com chave CNPJ e cole.');
  });

  atualizar();

  // Vídeo da cozinha: toca sozinho só quando aparece na tela, sem som
  var video = document.querySelector('.cozinha video');
  var botao = document.querySelector('.cozinha button');
  var pausado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rotulo() { botao.textContent = video.paused ? 'Ver o vídeo' : 'Pausar'; }
  video.addEventListener('play', rotulo);
  video.addEventListener('pause', rotulo);
  botao.hidden = false;
  botao.addEventListener('click', function () {
    pausado = !video.paused;
    if (pausado) video.pause(); else video.play();
  });
  new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) video.pause();
    else if (!pausado) video.play().catch(function () {});
  }, { threshold: 0.4 }).observe(video);
})();
