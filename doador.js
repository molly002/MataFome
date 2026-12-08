var CATEGORIAS = ['Restaurante', 'Supermercado', 'Produtor rural', 'Padaria', 'Outro'];

var regras = {
  nomeCadastro: function (valor) {
    if (valor == '') {
      return 'Informe o nome do estabelecimento.';
    }
    if (valor.length < 3) {
      return 'O nome deve ter pelo menos 3 caracteres.';
    }
    if (valor.length > 80) {
      return 'O nome deve ter no máximo 80 caracteres.';
    }
    if (!new RegExp('[' + LETRAS + ']').test(valor)) {
      return 'O nome deve conter letras.';
    }
    if (!new RegExp("^[" + LETRAS + "0-9 .,&'’()/-]+$").test(valor)) {
      return 'O nome tem caracteres não permitidos.';
    }
    return '';
  },
  cpfCadastro: regraCPF,
  emailCadastro: regraEmail,
  telefoneCadastro: regraTelefone,
  estadoCadastro: regraEstado,
  cidadeCadastro: regraCidade('estadoCadastro'),
  enderecoCadastro: regraEndereco,
  quilosCadastro: regraInteiro('a quantidade em kg', 1, 100000),
  categoriaCadastro: function (valor) {
    return CATEGORIAS.indexOf(valor) == -1 ? 'Selecione uma categoria.' : '';
  }
};

ativarValidacao(regras);
ativarEstadosECidades();

// ao trocar de estado, a cidade escolhida antes deixa de valer
document.getElementById('estadoCadastro').addEventListener('change', function () {
  mostrarErro(document.getElementById('cidadeCadastro'), '');
});

function reiniciarFormulario(formulario) {
  formulario.reset();
  carregarCidades(document.getElementById('estadoCadastro'));
  limparErros(regras);
}

document.getElementById('formularioCadastro').addEventListener('submit', function (e) {
  e.preventDefault();

  if (!validarFormulario(regras)) {
    mostrarMensagem('mensagemCadastro', 'Corrija os campos destacados em vermelho.', false);
    return;
  }

  var cadastros = pegar('matafome_cadastros');
  cadastros.push({
    id: Date.now(),
    tipo: 'doador',
    nome: document.getElementById('nomeCadastro').value.trim(),
    cpf: document.getElementById('cpfCadastro').value.replace(/\D/g, ''),
    email: document.getElementById('emailCadastro').value.trim().toLowerCase(),
    telefone: document.getElementById('telefoneCadastro').value.trim(),
    categoria: document.getElementById('categoriaCadastro').value,
    uf: document.getElementById('estadoCadastro').value,
    cidade: document.getElementById('cidadeCadastro').value,
    endereco: document.getElementById('enderecoCadastro').value.trim(),
    kg: Number(document.getElementById('quilosCadastro').value) || 0
  });
  salvar('matafome_cadastros', cadastros);

  reiniciarFormulario(this);
  mostrarMensagem('mensagemCadastro', 'Cadastro feito com sucesso!', true);
  mostrarCadastros();
});

function mostrarCadastros() {
  var cadastros = pegar('matafome_cadastros');
  var html = '';

  for (var i = 0; i < cadastros.length; i++) {
    var c = cadastros[i];
    var contato = [];
    if (c.telefone) {
      contato.push(c.telefone);
    }
    if (c.email) {
      contato.push(c.email);
    }
    if (contato.length == 0 && c.contato) {
      contato.push(c.contato); // cadastros antigos tinham um campo só
    }

    html += '<div class="correspondencia">';
    html += '<small>' + limpar(c.categoria) + '</small>';
    html += '<h3>' + limpar(c.nome) + '</h3>';
    html += '<small>' + limpar(c.endereco) + ' — ' + limpar(c.cidade) + '/' + limpar(c.uf) + '</small><br>';
    html += '<small>Contato: ' + limpar(contato.join(' · ')) + '</small>';
    if (c.cpf) {
      html += '<br><small>CPF: ' + limpar(esconderCPF(c.cpf)) + '</small>';
    }
    html += '<br><strong>' + formatar(c.kg) + ' kg disponíveis</strong>';
    html += '<div class="acoes-cartao"><button class="botao pequeno contorno" data-remover="' + c.id + '">Remover</button></div>';
    html += '</div>';
  }

  if (html == '') {
    html = '<p class="discreto">Nenhum cadastro salvo ainda.</p>';
  }
  document.getElementById('listaCadastros').innerHTML = html;
}

document.getElementById('listaCadastros').addEventListener('click', function (e) {
  var id = e.target.dataset.remover;
  if (!id) {
    return;
  }
  var cadastros = pegar('matafome_cadastros');
  var novaLista = [];
  for (var i = 0; i < cadastros.length; i++) {
    if (cadastros[i].id != id) {
      novaLista.push(cadastros[i]);
    }
  }
  salvar('matafome_cadastros', novaLista);
  mostrarCadastros();
});

mostrarCadastros();
