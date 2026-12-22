const test = require('node:test');
const assert = require('node:assert');
const { BASE, montar, crc16, lerValor, codigoPix } = require('../js/pix.js');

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

test('sem valor nem identificação, é idêntico ao código do Bradesco', () => {
  assert.equal(montar(null, '***', ''), BASE);
});

test('com ou sem valor, o resto do código do Bradesco não muda', () => {
  for (const v of [null, 1, 20, 50, 100, 1250.5, 99999.99]) {
    const c = codigoPix(v), a = campos(c), b = campos(BASE);
    assert.equal(a['54'], v === null ? undefined : v.toFixed(2));
    assert.equal(a['63'], crc16(c.slice(0, -4)));
    for (const id of ['00', '52', '53', '58', '59', '60']) assert.equal(a[id], b[id]);
    assert.deepEqual(Object.keys(a).filter((id) => id !== '54'), Object.keys(b));
  }
});

test('identifica o site dentro dos limites do Banco Central', () => {
  const c = campos(codigoPix(20)), conta = campos(c['26']);
  assert.match(campos(c['62'])['05'], /^[A-Za-z0-9]{1,25}$/);
  assert.match(conta['02'], /^[\x20-\x7e]{1,72}$/);
  assert.ok(c['26'].length <= 99);
  assert.equal(conta['01'], '19712785000153');
});

test('lê valores digitados do jeito brasileiro', () => {
  const casos = { '50': 50, '50,00': 50, 'R$ 1.250,50': 1250.5, '1.000': 1000, '7.5': 7.5, '0': null, '-5': null, '': null, 'abc': null, '10,999': null, '100000': null };
  for (const [t, n] of Object.entries(casos)) assert.equal(lerValor(t), n, t);
});
