const test = require('node:test');
const assert = require('node:assert');
const { BASE, crc16, lerValor, codigoPix } = require('../js/pix.js');

// Lê o formato EMV: id (2) + tamanho (2) + conteúdo
function campos(codigo) {
  const r = {};
  for (let i = 0; i < codigo.length; ) {
    const n = Number(codigo.slice(i + 2, i + 4));
    r[codigo.slice(i, i + 2)] = codigo.slice(i + 4, i + 4 + n);
    i += 4 + n;
  }
  return r;
}

test('o CRC reproduz o do código emitido pelo Bradesco', () => {
  assert.equal(crc16(BASE.slice(0, -4)), BASE.slice(-4));
});

test('sem valor, devolve o código original intacto', () => {
  assert.equal(codigoPix(null), BASE);
});

test('com valor, só mudam o campo 54 e o CRC', () => {
  for (const v of [1, 20, 50, 100, 1250.5, 99999.99]) {
    const c = codigoPix(v), a = campos(c), b = campos(BASE);
    assert.equal(a['54'], v.toFixed(2));
    assert.equal(a['63'], crc16(c.slice(0, -4)));
    delete a['54']; delete a['63']; delete b['63'];
    assert.deepEqual(a, b);
  }
});

test('a chave é o CNPJ da ABAI', () => {
  assert.match(campos(codigoPix(20))['26'], /011419712785000153$/);
});

test('lê valores digitados do jeito brasileiro', () => {
  const casos = { '50': 50, '50,00': 50, 'R$ 1.250,50': 1250.5, '1.000': 1000, '7.5': 7.5, '0': null, '-5': null, '': null, 'abc': null, '10,999': null, '100000': null };
  for (const [t, n] of Object.entries(casos)) assert.equal(lerValor(t), n, t);
});
