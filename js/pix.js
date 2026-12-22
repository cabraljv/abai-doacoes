// Monta o "Pix Copia e Cola" da ABAI. O código base é o que o Bradesco emitiu
// para a associação; aqui só entra o campo 54 (valor) e o CRC é recalculado.
(function (root) {
  var BASE = '00020126360014BR.GOV.BCB.PIX0114197127850001535204000053039865802BR5904ABAI6010GUARACIABA62070503***6304C754';
  var CAMPO_MOEDA = '5303986';
  var MAXIMO = 99999.99;

  // CRC-16/CCITT-FALSE, exigido pelo padrão EMV do Pix
  function crc16(texto) {
    var crc = 0xffff;
    for (var i = 0; i < texto.length; i++) {
      crc ^= texto.charCodeAt(i) << 8;
      for (var b = 0; b < 8; b++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }

  // "1.250,50", "50" ou "50.5" viram número. Entrada inválida vira null.
  function lerValor(texto) {
    var t = String(texto).replace(/[R$\s]/g, '');
    if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
    var n = Number(t);
    return n > 0 && n <= MAXIMO ? n : null;
  }

  function codigoPix(valor) {
    if (valor == null) return BASE;
    var v = valor.toFixed(2);
    var campo = '54' + String(v.length).padStart(2, '0') + v;
    var corpo = BASE.slice(0, -4).replace(CAMPO_MOEDA + '5802', CAMPO_MOEDA + campo + '5802');
    return corpo + crc16(corpo);
  }

  var api = { BASE: BASE, crc16: crc16, lerValor: lerValor, codigoPix: codigoPix };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Pix = api;
})(this);
