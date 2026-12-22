// Monta o "Pix Copia e Cola" da ABAI a partir dos dados do código que o Bradesco
// emitiu para a associação (BASE), acrescentando valor e identificação do site.
(function (root) {
  var BASE = '00020126360014BR.GOV.BCB.PIX0114197127850001535204000053039865802BR5904ABAI6010GUARACIABA62070503***6304C754';
  var CHAVE = '19712785000153';
  // Identificador (txid): o banco repassa para a ABAI, que sabe que a doação veio do site.
  // Só letras e números, até 25. Use '***' para desligar.
  var IDENTIFICADOR = 'SITEABAI';
  // Descrição que aparece para quem está doando. Sem acentos, até 55 caracteres.
  var DESCRICAO = 'Doacao pelo site da ABAI';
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

  // Todo campo do Pix é: código (2 dígitos) + tamanho (2 dígitos) + conteúdo
  function campo(id, texto) { return id + String(texto.length).padStart(2, '0') + texto; }

  function montar(valor, identificador, descricao) {
    var conta = campo('00', 'BR.GOV.BCB.PIX') + campo('01', CHAVE) + (descricao ? campo('02', descricao) : '');
    var corpo = campo('00', '01') + campo('26', conta) + campo('52', '0000') + campo('53', '986') +
      (valor == null ? '' : campo('54', valor.toFixed(2))) +
      campo('58', 'BR') + campo('59', 'ABAI') + campo('60', 'GUARACIABA') +
      campo('62', campo('05', identificador)) + '6304';
    return corpo + crc16(corpo);
  }

  function codigoPix(valor) { return montar(valor, IDENTIFICADOR, DESCRICAO); }

  var api = { BASE: BASE, montar: montar, crc16: crc16, lerValor: lerValor, codigoPix: codigoPix };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Pix = api;
})(this);
