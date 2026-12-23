# ABAI: página de doações

Página única para arrecadar doações por Pix para a Associação Beneficente de Amparo aos Idosos de Guaraciaba - MG (CNPJ 19.712.785/0001-53).

No ar em https://abaiasilo.org. Cada versão publicada é uma tag deste repositório.

HTML, CSS e JavaScript puros, sem build. Para ver no computador:

```
python -m http.server 4173
```

e abra http://localhost:4173.

## Onde fica cada coisa

- `index.html`: todos os textos.
- `js/pix.js`: monta o Pix Copia e Cola. O código base foi emitido pelo Bradesco para a ABAI; a página acrescenta o valor, a descrição e o identificador `SITEABAI`, que mostra à associação quais doações vieram do site. Teste com `node --test tests/pix.test.cjs`.
- `js/doar.js`: escolha de valor, QR code, botões de copiar e vídeo da cozinha.
- Feed do Instagram: incorporação oficial do perfil @abaiasilo, atualiza sozinho.
- `favicon.ico`, `assets/icones/` e `manifest.webmanifest`: ícones do site. O SVG muda de cor no tema escuro; os PNG são para iPhone e Android.
- `js/fita.js`: a fita da logo e as bandeirinhas.
- `js/eventos.js`: o que é medido (lista no começo do arquivo), sem cookies, num Umami próprio: partes vistas, valor do Pix copiado, saída e volta do banco. `js/vendor/medicao.js` envia e `js/vendor/gravacao.js` grava a tela para rever a visita; o que se digita nos campos não é gravado. Os dois ficam no próprio site, e não carregados de fora, para que só um commit aqui possa mudar o que roda na página do Pix.
- `js/desenhos.js`: os ícones. As animações deles ficam no fim de `css/style.css`.

Ao mudar CSS ou JavaScript, aumente o número em `?v=` no `index.html`, para ninguém ficar com a versão antiga guardada no navegador.

As fotos ficam no navegador por um ano: ao trocar uma, use outro nome de arquivo. Os números no nome são a largura.

## Créditos

- Fonte Atkinson Hyperlegible Next, licença OFL, com o zero redesenhado sem o corte.
- Fonte Caprasimo, licença OFL.
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), licença MIT.
- [Umami](https://github.com/umami-software/umami), licença MIT.
- Fotos, vídeo e logo pertencem à ABAI. Não reutilize sem autorização.
