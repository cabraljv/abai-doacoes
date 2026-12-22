# ABAI: página de doações

Página única para arrecadar doações por Pix para a Associação Beneficente de Amparo aos Idosos de Guaraciaba - MG (CNPJ 19.712.785/0001-53).

HTML, CSS e JavaScript puros, sem build. Para ver no computador:

```
python -m http.server 4173
```

e abra http://localhost:4173.

## Onde fica cada coisa

- `index.html`: todos os textos.
- `js/pix.js`: monta o Pix Copia e Cola. O código base foi emitido pelo Bradesco para a ABAI; a página só acrescenta o valor e recalcula o CRC. Teste com `node --test tests/pix.test.cjs`.
- `js/doar.js`: escolha de valor, QR code, botões de copiar e vídeo da cozinha.
- `js/fita.js`: a fita vermelha da logo, os desenhos e as bandeirinhas.

## Créditos

- Fonte Atkinson Hyperlegible Next, licença OFL, com o zero redesenhado sem o corte.
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), licença MIT.
- Fotos, vídeo e logo pertencem à ABAI. Não reutilize sem autorização.
