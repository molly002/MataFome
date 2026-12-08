var doadoresExemplo = [
  { tipo: 'doador', nome: 'Restaurante Sabor da Terra', categoria: 'Restaurante', uf: 'PR', cidade: 'Curitiba', endereco: 'Centro', telefone: '(41) 3000-0001', kg: 45 },
  { tipo: 'doador', nome: 'Mercado Bom Preço', categoria: 'Supermercado', uf: 'PR', cidade: 'Curitiba', endereco: 'Água Verde', telefone: '(41) 3000-0002', kg: 120 },
  { tipo: 'doador', nome: 'Sítio Colheita Viva', categoria: 'Produtor rural', uf: 'PR', cidade: 'Colombo', endereco: 'Zona rural', telefone: '(41) 3000-0004', kg: 80 },
  { tipo: 'doador', nome: 'Padaria Pão Nosso', categoria: 'Padaria', uf: 'SP', cidade: 'São Paulo', endereco: 'Pinheiros', telefone: '(11) 3000-0006', kg: 30 },
  { tipo: 'doador', nome: 'Hortifruti Raiz', categoria: 'Supermercado', uf: 'RJ', cidade: 'Rio de Janeiro', endereco: 'Tijuca', telefone: '(21) 3000-0007', kg: 90 }
];

var regras = {
  nomeResponsavel: regraNomePessoa,
  cpfSolicitacao: regraCPF,
  telefoneContato: regraTelefone,
  pessoasAtendidas: regraInteiro('a quantidade de pessoas', 1, 10000),
  estadoSolicitacao: regraEstado,
  cidadeSolicitacao: regraCidade('estadoSolicitacao'),
  enderecoSolicitacao: regraEndereco,
  alimentoSolicitado: function (valor) {
    if (valor == '') {
      return ''; // campo opcional
    }
    if (valor.length < 2) {
      return 'Digite pelo menos 2 caracteres.';
    }
    if (valor.length > 60) {
      return 'No máximo 60 caracteres.';
    }
    if (!new RegExp('[' + LETRAS + ']').test(valor)) {
      return 'Informe o nome do alimento.';
    }
    return '';
  }
};

ativarValidacao(regras);
ativarEstadosECidades();

document.getElementById('estadoSolicitacao').addEventListener('change', function () {
  mostrarErro(document.getElementById('cidadeSolicitacao'), '');
});

document.getElementById('formularioSolicitacao').addEventListener('submit', function (e) {
  e.preventDefault();

  if (!validarFormulario(regras)) {
    mostrarMensagem('mensagemSolicitacao', 'Corrija os campos destacados em vermelho.', false);
    return;
  }

  var uf = document.getElementById('estadoSolicitacao').value;
  var cidade = document.getElementById('cidadeSolicitacao').value;

  var solicitacoes = pegar('matafome_solicitacoes');
  solicitacoes.push({
    nome: document.getElementById('nomeResponsavel').value.trim(),
    cpf: document.getElementById('cpfSolicitacao').value.replace(/\D/g, ''),
    telefone: document.getElementById('telefoneContato').value.trim(),
    uf: uf,
    cidade: cidade,
    endereco: document.getElementById('enderecoSolicitacao').value.trim(),
    pessoas: Number(document.getElementById('pessoasAtendidas').value) || 1,
    alimento: document.getElementById('alimentoSolicitado').value.trim(),
    data: new Date().toLocaleDateString('pt-BR'),
    doado: false
  });
  salvar('matafome_solicitacoes', solicitacoes);

  var todos = doadoresExemplo.concat(pegar('matafome_cadastros'));
  var html = '';
  var achados = 0;
  for (var i = 0; i < todos.length; i++) {
    var d = todos[i];
    if (d.tipo == 'doador' && d.uf == uf && d.cidade == cidade && d.kg > 0) {
      achados++;
      var contato = [d.telefone || d.contato, d.email].filter(Boolean).join(' · ');
      html += '<div class="correspondencia">';
      html += '<h3>' + limpar(d.nome) + '</h3>';
      html += '<small>' + limpar(d.categoria) + ' · ' + limpar(d.endereco) + '</small><br>';
      html += '<small>Contato: ' + limpar(contato) + '</small><br>';
      html += '<strong>' + formatar(d.kg) + ' kg disponíveis</strong>';
      html += '</div>';
    }
  }
  document.getElementById('doadoresEncontrados').innerHTML = html;

  this.reset();
  carregarCidades(document.getElementById('estadoSolicitacao'));
  limparErros(regras);

  if (achados > 0) {
    mostrarMensagem('mensagemSolicitacao', 'Solicitação enviada! Encontramos ' + achados + ' doador(es) em ' + cidade + '.', true);
  } else {
    mostrarMensagem('mensagemSolicitacao', 'Solicitação registrada! Ainda não há doadores nesta cidade.', true);
  }

  mostrarSolicitacoes();
});

function mostrarSolicitacoes() {
  var solicitacoes = pegar('matafome_solicitacoes');
  var html = '';

  for (var i = 0; i < solicitacoes.length; i++) {
    var s = solicitacoes[i];
    var classe = s.doado ? 'correspondencia doado' : 'correspondencia';
    var textoBotao = s.doado ? 'Desmarcar doação' : 'Marcar como já doado';

    html += '<div class="' + classe + '">';
    html += '<small>' + limpar(s.data) + ' · ' + s.pessoas + ' pessoa(s)' + (s.doado ? ' · Já doado' : '') + '</small>';
    html += '<h3>' + limpar(s.nome) + '</h3>';
    html += '<small>' + (s.endereco ? limpar(s.endereco) + ' — ' : '') + limpar(s.cidade) + '/' + limpar(s.uf) + (s.alimento ? ' · ' + limpar(s.alimento) : '') + '</small><br>';
    html += '<small>Contato: ' + limpar(s.telefone) + '</small>';
    if (s.cpf) {
      html += '<br><small>CPF: ' + limpar(esconderCPF(s.cpf)) + '</small>';
    }
    html += '<div class="acoes-cartao">';
    html += '<button class="botao pequeno amarelo" data-doado="' + i + '">' + textoBotao + '</button>';
    html += '<button class="botao pequeno contorno" data-excluir="' + i + '">Remover</button>';
    html += '</div></div>';
  }

  if (html == '') {
    html = '<p class="discreto">Nenhuma solicitação salva ainda.</p>';
  }
  document.getElementById('listaSolicitacoes').innerHTML = html;
}

document.getElementById('listaSolicitacoes').addEventListener('click', function (e) {
  var solicitacoes = pegar('matafome_solicitacoes');

  if (e.target.dataset.doado) {
    var s = solicitacoes[e.target.dataset.doado];
    s.doado = !s.doado;
  } else if (e.target.dataset.excluir) {
    solicitacoes.splice(e.target.dataset.excluir, 1);
  } else {
    return;
  }

  salvar('matafome_solicitacoes', solicitacoes);
  mostrarSolicitacoes();
});

var alimentosComuns = ['Arroz', 'Feijão', 'Macarrão', 'Leite', 'Pão', 'Farinha', 'Óleo de soja', 'Açúcar', 'Frutas', 'Verduras', 'Legumes', 'Ovos'];
var listaAlimentos = '';
for (var i = 0; i < alimentosComuns.length; i++) {
  listaAlimentos += '<option value="' + alimentosComuns[i] + '">';
}
document.getElementById('listaAlimentos').innerHTML = listaAlimentos;

var temporizador;
document.getElementById('alimentoSolicitado').addEventListener('input', function () {
  var busca = this.value.trim();
  clearTimeout(temporizador);
  if (busca.length < 3) {
    return;
  }

  temporizador = setTimeout(function () {
    var url = 'https://world.openfoodfacts.org/cgi/search.pl?search_terms=' + encodeURIComponent(busca) +
      '&search_simple=1&action=process&json=1&page_size=8&fields=product_name&lc=pt';
    fetch(url)
      .then(function (resposta) { return resposta.json(); })
      .then(function (dados) {
        var opcoes = '';
        for (var i = 0; i < dados.products.length; i++) {
          if (dados.products[i].product_name) {
            opcoes += '<option value="' + limpar(dados.products[i].product_name) + '">';
          }
        }
        if (opcoes != '') {
          document.getElementById('listaAlimentos').innerHTML = opcoes;
        }
      })
      .catch(function () {});
  }, 500);
});

mostrarSolicitacoes();
