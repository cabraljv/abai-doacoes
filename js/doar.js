(function () {
  var form = document.querySelector('.pix-form');
  var campo = document.querySelector('#valor-digitado');
  var erro = document.querySelector('#erro-valor');
  var aviso = document.querySelector('#aviso');
  var legenda = document.querySelector('#qr-valor');
  var figura = document.querySelector('#qr');
  var recados = document.querySelectorAll('[data-recado]');
  var manual = document.querySelector('[data-recado=manual]');
  var botaoCopiar = form.querySelector('[type=submit]');
  var botaoChave = document.querySelector('#copiar-chave');
  var rotulosChave = document.querySelector('.chave-rotulos').children;
  var rotuloCampo = document.querySelector('[for=valor-digitado]');
  var reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  var voltaCodigo, voltaChave;

  // Para os eventos (js/eventos.js): "R$ 50,00" é para ler, reais é para somar
  function doacao(v) { return v ? { valor: reais.format(v), reais: v } : { valor: 'a decidir no banco' }; }

  function escolha() { return form.elements.valor.value; }

  // undefined = digitou algo inválido, null = sem valor definido
  function valorAtual() {
    if (escolha() === 'livre') return null;
    if (escolha() !== 'outro') return Number(escolha());
    var v = Pix.lerValor(campo.value);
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

  // Textos que se revezam ficam todos na página, um sobre o outro (.troca no CSS).
  // Trocar qual aparece não muda o tamanho da seção.
  function mostrar(lista, qual) {
    [].forEach.call(lista, function (el) { el.classList.toggle('visivel', el === qual); });
  }
  function rotulo(botao, i) { var r = botao.querySelector('.troca').children; mostrar(r, r[i]); }
  function recado(nome) { mostrar(recados, document.querySelector('[data-recado=' + nome + ']')); }

  function mostrarErro(sim) {
    mostrar([rotuloCampo, erro], sim ? erro : rotuloCampo);
    campo.setAttribute('aria-invalid', sim ? 'true' : 'false');
    if (sim) aviso.textContent = erro.textContent;
  }

  function atualizar() {
    var v = valorAtual();
    recado('inicio');
    aviso.textContent = '';
    clearTimeout(voltaCodigo);
    rotulo(botaoCopiar, 0);
    mostrarErro(false);
    desenharQR(Pix.codigoPix(v === undefined ? null : v));
    legenda.textContent = v ? 'Valor: ' + reais.format(v) : 'O valor você decide no banco.';
  }

  form.addEventListener('change', function (e) {
    if (e.target.name !== 'valor') return;
    medir('valor_escolhido', { opcao: { livre: 'decidir no banco', outro: 'outro valor' }[escolha()] || 'R$ ' + escolha() });
    var fixo = Number(e.target.value);
    campo.value = fixo ? fixo + ',00' : '';
    campo.placeholder = e.target.value === 'outro' ? '35,00' : 'você decide';
    atualizar();
    if (e.target.value === 'outro') campo.focus({ preventScroll: true });
  });
  // Digitar no campo já escolhe "Outro valor"
  campo.addEventListener('input', function () {
    if (escolha() !== 'outro') medir('valor_escolhido', { opcao: 'outro valor' });
    form.elements.valor.value = 'outro';
    campo.placeholder = '35,00';
    atualizar();
  });

  // Navegadores internos (WhatsApp, Instagram) podem bloquear a API nova de cópia;
  // nesse caso tenta a antiga, que precisa de um campo selecionado.
  function copiar(texto, deuCerto, falhou) {
    function jeitoAntigo() {
      var t = document.createElement('textarea'), foco = document.activeElement, ok = false;
      t.value = texto;
      t.readOnly = true;
      t.className = 'so-leitor';
      document.body.appendChild(t);
      t.focus({ preventScroll: true });
      t.setSelectionRange(0, texto.length);
      try { ok = document.execCommand('copy'); } catch (e) {}
      t.remove();
      if (foco && foco.focus) foco.focus({ preventScroll: true });
      if (ok) deuCerto(); else falhou();
    }
    if (navigator.clipboard) navigator.clipboard.writeText(texto).then(deuCerto, jeitoAntigo);
    else jeitoAntigo();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = valorAtual();
    if (v === undefined) {
      medir('valor_invalido');
      mostrarErro(true);
      campo.focus({ preventScroll: true });
      return;
    }
    var codigo = Pix.codigoPix(v);
    clearTimeout(voltaCodigo);
    copiar(codigo, function () {
      medir('pix_copiado', doacao(v));
      recado('copiado');
      aviso.textContent = 'Código copiado. No app do banco, escolha Pix Copia e Cola.';
      rotulo(botaoCopiar, 1);
      if (document.activeElement === campo) campo.blur();
      soltarCoracoes(botaoCopiar);
      voltaCodigo = setTimeout(function () { rotulo(botaoCopiar, 0); }, 4000);
    }, function () {
      medir('pix_copia_bloqueada', doacao(v));
      recado('manual');
      manual.value = codigo;
      manual.focus({ preventScroll: true });
      manual.select();
      rotulo(botaoCopiar, 2);
      aviso.textContent = 'O navegador não deixou copiar. O código está selecionado: copie manualmente.';
    });
  });

  botaoChave.addEventListener('click', function () {
    clearTimeout(voltaChave);
    copiar('19712785000153', function () {
      medir('chave_copiada');
      rotulo(botaoChave, 1);
      mostrar(rotulosChave, rotulosChave[1]);
      aviso.textContent = 'Chave copiada. No app do banco, escolha Pix com chave CNPJ e cole.';
      soltarCoracoes(botaoChave);
    }, function () {
      getSelection().selectAllChildren(document.querySelector('#chave-cnpj'));
      mostrar(rotulosChave, rotulosChave[2]);
    });
    voltaChave = setTimeout(function () {
      rotulo(botaoChave, 0);
      mostrar(rotulosChave, rotulosChave[0]);
    }, 5000);
  });

  atualizar();

  // No celular o QR abre numa janela por cima da página, sem esticar a seção
  var janela = document.querySelector('.qr-janela'), painel = document.querySelector('.qr-painel');
  var conteudo = document.querySelector('.qr-dentro');
  painel.classList.add('com-janela');
  document.querySelector('.qr-abrir').addEventListener('click', function () {
    janela.insertBefore(conteudo, janela.firstChild);
    janela.showModal();
    medir('qr_aberto', doacao(valorAtual()));
  });
  janela.addEventListener('click', function (e) {
    if (e.target === janela || e.target.closest('.botao')) janela.close();
  });
  janela.addEventListener('close', function () { painel.appendChild(conteudo); });
  matchMedia('(min-width: 900px)').addEventListener('change', function () { if (janela.open) janela.close(); });

  // Barra fixa do celular: some quando já há um botão de doar (ou o próprio Pix) na tela
  var barra = document.querySelector('.barra'), vistos = new Set();
  var olho = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) vistos.add(e.target); else vistos.delete(e.target); });
    barra.classList.toggle('escondida', vistos.size > 0);
  }, { rootMargin: '0px 0px -72px' });
  document.querySelectorAll('.heroi .botao, .pix, .coracao .botao').forEach(function (el) { olho.observe(el); });

  // Feed do Instagram: ele manda mensagens para a página enquanto carrega. Se nada chegar
  // (bloqueador, rede restrita), entra um mural com fotos da casa que abre o perfil.
  var feed = document.querySelector('.insta-quadro'), feedVivo = false, prazo;
  function mural() {
    if (feedVivo) return;
    if (!feed.querySelector('.mural')) {
      var a = document.createElement('a');
      a.className = 'mural';
      a.href = 'https://www.instagram.com/abaiasilo/';
      a.innerHTML = ['festa-amigos-420', 'almoco-480', 'festa-turma-360', 'cozinha', 'festa-abraco-360', 'fachada-cel-640'].map(function (n) {
        return '<img src="assets/img/' + n + '.webp" alt="">';
      }).join('') + '<span>O feed não carregou aqui. Abrir @abaiasilo no Instagram</span>';
      feed.appendChild(a);
    }
    feed.classList.add('sem-feed');
  }
  addEventListener('message', function (e) {
    if (e.origin !== 'https://www.instagram.com') return;
    feedVivo = true;
    clearTimeout(prazo);
    feed.classList.remove('sem-feed');
  });
  new IntersectionObserver(function (es, olhoFeed) {
    if (!es[0].isIntersecting) return;
    olhoFeed.disconnect();
    prazo = setTimeout(mural, 9000);
  }).observe(feed);

  // Depois que a página termina de abrir, adianta as fotos de baixo e então o Instagram,
  // para já estarem prontos na rolagem. Quem economiza dados carrega só o que chegar a ver.
  addEventListener('load', function () {
    var rede = navigator.connection || {};
    if (rede.saveData || /2g/.test(rede.effectiveType || '')) return;
    // Com prazo: em aparelho ocupado, o navegador pode nunca se declarar ocioso
    function ocioso(f) {
      if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 1500 });
      else setTimeout(f, 300);
    }
    ocioso(function () {
      var fotos = [].slice.call(document.querySelectorAll('img[loading=lazy]')).map(function (img) {
        img.loading = 'eager';
        return img.complete ? null : new Promise(function (ok) { img.onload = img.onerror = ok; });
      });
      Promise.all(fotos).then(function () {
        ocioso(function () { document.querySelector('.insta iframe').loading = 'eager'; });
      });
    });
  });

  // Vídeo da cozinha: toca sozinho só quando aparece na tela, sem som
  var video = document.querySelector('.cozinha video');
  var botao = document.querySelector('.cozinha button');
  var pausado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rotuloVideo() { botao.textContent = video.paused ? 'Ver o vídeo' : 'Pausar'; }
  video.addEventListener('play', rotuloVideo);
  video.addEventListener('pause', rotuloVideo);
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
