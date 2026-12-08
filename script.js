// Página inicial: números de impacto e depoimentos.
// (utilitários como pegar() e formatar() ficam em comum.js)

var depoimentos = [
  { texto: 'Com as doações, conseguimos montar cestas completas para 60 famílias do nosso bairro todo mês.', autor: 'Maria, coordenadora de associação comunitária' },
  { texto: 'Meus filhos voltaram a ter frutas e verduras em casa. Não tenho palavras para agradecer.', autor: 'Josiane, mãe de três filhos' },
  { texto: 'Antes jogávamos fora o que sobrava do dia. Hoje sabemos que cada refeição chega a alguém.', autor: 'Carlos, dono de restaurante parceiro' },
  { texto: 'A plataforma facilitou a coleta: avisamos a ONG e em poucas horas o alimento já está a caminho.', autor: 'Dona Lúcia, produtora rural' }
];

function atualizarNumeros() {
  var cadastros = pegar('matafome_cadastros');
  var solicitacoes = pegar('matafome_solicitacoes');

  var kg = 0;
  for (var i = 0; i < cadastros.length; i++) {
    kg = kg + cadastros[i].kg;
  }

  document.getElementById('quilosDestaque').textContent = formatar(kg);
  document.getElementById('quilosImpacto').textContent = formatar(kg);
  document.getElementById('parceirosImpacto').textContent = cadastros.length;
  document.getElementById('familiasImpacto').textContent = solicitacoes.length;
}

var depoimentoAtual = 0;

function mostrarDepoimento(numero) {
  depoimentoAtual = numero;
  document.getElementById('textoDepoimento').textContent = '“' + depoimentos[numero].texto + '”';
  document.getElementById('autorDepoimento').textContent = '— ' + depoimentos[numero].autor;
  var bolinhas = document.querySelectorAll('#pontosDepoimentos button');
  for (var i = 0; i < bolinhas.length; i++) {
    bolinhas[i].classList.toggle('ativo', i == numero);
  }
}

var bolinhasHtml = '';
for (var i = 0; i < depoimentos.length; i++) {
  bolinhasHtml += '<button aria-label="Depoimento ' + (i + 1) + '"></button>';
}
document.getElementById('pontosDepoimentos').innerHTML = bolinhasHtml;

var bolinhas = document.querySelectorAll('#pontosDepoimentos button');
for (var i = 0; i < bolinhas.length; i++) {
  bolinhas[i].addEventListener('click', function () {
    mostrarDepoimento([].indexOf.call(bolinhas, this));
  });
}

setInterval(function () {
  mostrarDepoimento((depoimentoAtual + 1) % depoimentos.length);
}, 6000);

atualizarNumeros();
mostrarDepoimento(0);
