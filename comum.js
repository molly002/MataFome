/* ============ Utilitários (usados em todas as páginas) ============ */

function pegar(nome) {
  var texto = localStorage.getItem(nome);
  if (texto) {
    try {
      return JSON.parse(texto);
    } catch (erro) {
      return [];
    }
  }
  return [];
}

function salvar(nome, lista) {
  localStorage.setItem(nome, JSON.stringify(lista));
}

function limpar(texto) {
  var div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML;
}

function formatar(numero) {
  return Math.round(numero).toLocaleString('pt-BR');
}

function mostrarMensagem(id, texto, deuCerto) {
  var p = document.getElementById(id);
  p.textContent = texto;
  p.className = deuCerto ? 'mensagem sucesso' : 'mensagem erro';
}

/* ============ Máscaras ============ */

function mascaraCPF(valor) {
  var n = valor.replace(/\D/g, '').slice(0, 11);
  return n
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function mascaraTelefone(valor) {
  var n = valor.replace(/\D/g, '').slice(0, 11);
  if (n.length == 0) {
    return '';
  }
  if (n.length <= 2) {
    return '(' + n;
  }
  if (n.length <= 6) {
    return '(' + n.slice(0, 2) + ') ' + n.slice(2);
  }
  if (n.length <= 10) {
    return '(' + n.slice(0, 2) + ') ' + n.slice(2, 6) + '-' + n.slice(6);
  }
  return '(' + n.slice(0, 2) + ') ' + n.slice(2, 7) + '-' + n.slice(7);
}

// Mostra só o miolo do CPF nas listas: ***.456.789-**
function esconderCPF(cpf) {
  var n = String(cpf || '').replace(/\D/g, '');
  if (n.length != 11) {
    return '';
  }
  return '***.' + n.slice(3, 6) + '.' + n.slice(6, 9) + '-**';
}

/* ============ Validadores ============ */

var LETRAS = 'A-Za-zÀ-ÖØ-öø-ÿ';

var DDDS_VALIDOS = [
  11, 12, 13, 14, 15, 16, 17, 18, 19,
  21, 22, 24, 27, 28,
  31, 32, 33, 34, 35, 37, 38,
  41, 42, 43, 44, 45, 46, 47, 48, 49,
  51, 53, 54, 55,
  61, 62, 63, 64, 65, 66, 67, 68, 69,
  71, 73, 74, 75, 77, 79,
  81, 82, 83, 84, 85, 86, 87, 88, 89,
  91, 92, 93, 94, 95, 96, 97, 98, 99
];

function telefoneValido(texto) {
  var n = texto.replace(/\D/g, '');
  if (n.length != 10 && n.length != 11) {
    return false;
  }
  if (DDDS_VALIDOS.indexOf(Number(n.slice(0, 2))) == -1) {
    return false;
  }
  var numero = n.slice(2);
  if (/^(\d)\1+$/.test(numero)) {
    return false; // 99999-9999, 00000000...
  }
  if (n.length == 11) {
    return numero.charAt(0) == '9'; // celular
  }
  return /[2-5]/.test(numero.charAt(0)); // fixo
}

function emailValido(texto) {
  if (texto.length > 80 || texto.indexOf('..') != -1) {
    return false;
  }
  return /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(texto);
}

/* ============ Validação campo a campo ============ */
// Cada página cria um objeto "regras": { idDoCampo: function (valor, campo) { return 'mensagem de erro' ou ''; } }

function mostrarErro(campo, texto) {
  var aviso = document.getElementById('erro-' + campo.id);
  if (texto) {
    campo.classList.add('invalido');
    campo.setAttribute('aria-invalid', 'true');
  } else {
    campo.classList.remove('invalido');
    campo.removeAttribute('aria-invalid');
  }
  if (aviso) {
    aviso.textContent = texto;
  }
}

function validarCampo(campo, regras) {
  var mensagem = regras[campo.id](campo.value.trim(), campo);
  mostrarErro(campo, mensagem);
  return mensagem == '';
}

// Valida todos os campos; mostra os erros e leva o foco ao primeiro inválido.
function validarFormulario(regras) {
  var primeiro = null;
  for (var id in regras) {
    var campo = document.getElementById(id);
    if (!validarCampo(campo, regras) && !primeiro) {
      primeiro = campo;
    }
  }
  if (primeiro) {
    primeiro.focus();
  }
  return primeiro == null;
}

function limparErros(regras) {
  for (var id in regras) {
    mostrarErro(document.getElementById(id), '');
  }
}

function ativarValidacao(regras) {
  for (var id in regras) {
    prepararCampo(document.getElementById(id), regras);
  }
}

function prepararCampo(campo, regras) {
  var aviso = document.createElement('small');
  aviso.className = 'erro-campo';
  aviso.id = 'erro-' + campo.id;
  aviso.setAttribute('aria-live', 'polite');
  campo.parentNode.appendChild(aviso);
  campo.setAttribute('aria-describedby', aviso.id);

  var mascara = campo.dataset.mascara;

  campo.addEventListener('input', function () {
    if (mascara == 'cpf') {
      campo.value = mascaraCPF(campo.value);
    } else if (mascara == 'telefone') {
      campo.value = mascaraTelefone(campo.value);
    }
    // depois do primeiro erro, corrige em tempo real
    if (campo.classList.contains('invalido')) {
      validarCampo(campo, regras);
    }
  });

  if (campo.tagName == 'SELECT') {
    campo.addEventListener('change', function () {
      validarCampo(campo, regras);
    });
  } else {
    campo.addEventListener('blur', function () {
      validarCampo(campo, regras);
    });
  }
}

/* Regras reaproveitadas pelas duas páginas */

function regraNomePessoa(valor) {
  if (valor == '') {
    return 'Informe o nome completo.';
  }
  if (valor.length > 80) {
    return 'O nome deve ter no máximo 80 caracteres.';
  }
  if (!new RegExp('^[' + LETRAS + "'’-]+(\\s+[" + LETRAS + "'’-]+)+$").test(valor)) {
    return 'Digite nome e sobrenome, apenas com letras.';
  }
  return '';
}

function regraCPF(valor) {
  if (valor == '') {
    return 'Informe o CPF.';
  }
  if (valor.replace(/\D/g, '').length != 11) {
    return 'O CPF deve ter 11 números.';
  }
  return '';
}

function regraTelefone(valor) {
  if (valor == '') {
    return 'Informe o telefone.';
  }
  if (!telefoneValido(valor)) {
    return 'Telefone inválido. Use DDD + número, ex.: (41) 99999-9999.';
  }
  return '';
}

function regraEmail(valor) {
  if (valor == '') {
    return 'Informe o e-mail.';
  }
  if (!emailValido(valor)) {
    return 'E-mail inválido. Use o formato nome@exemplo.com.';
  }
  return '';
}

function regraEndereco(valor) {
  if (valor == '') {
    return 'Informe o endereço.';
  }
  if (valor.length < 5) {
    return 'Endereço muito curto. Informe rua e número.';
  }
  if (valor.length > 120) {
    return 'O endereço deve ter no máximo 120 caracteres.';
  }
  if (!new RegExp('[' + LETRAS + ']').test(valor)) {
    return 'Informe o nome da rua.';
  }
  if (!/(\d|\bs\/?n\b)/i.test(valor)) {
    return 'Inclua o número (ou "s/n" se não houver).';
  }
  return '';
}

function regraEstado(valor) {
  return valor == '' ? 'Selecione o estado.' : '';
}

function regraCidade(idEstado) {
  return function (valor, campo) {
    if (document.getElementById(idEstado).value == '') {
      return 'Selecione primeiro o estado.';
    }
    if (campo.disabled) {
      return 'Aguarde o carregamento das cidades.';
    }
    return valor == '' ? 'Selecione a cidade.' : '';
  };
}

// Número inteiro entre minimo e maximo
function regraInteiro(rotulo, minimo, maximo) {
  return function (valor) {
    if (valor == '') {
      return 'Informe ' + rotulo + '.';
    }
    if (!/^\d+$/.test(valor)) {
      return 'Use apenas números inteiros.';
    }
    var numero = Number(valor);
    if (numero < minimo || numero > maximo) {
      return 'Informe um valor entre ' + formatar(minimo) + ' e ' + formatar(maximo) + '.';
    }
    return '';
  };
}

/* ============ Estados e cidades (IBGE) ============ */

var IBGE = 'https://servicodados.ibge.gov.br/api/v1/localidades';

// Lista de reserva, usada se a API do IBGE estiver fora do ar
var ESTADOS_FIXOS = [
  ['AC', 'Acre'], ['AL', 'Alagoas'], ['AP', 'Amapá'], ['AM', 'Amazonas'], ['BA', 'Bahia'],
  ['CE', 'Ceará'], ['DF', 'Distrito Federal'], ['ES', 'Espírito Santo'], ['GO', 'Goiás'],
  ['MA', 'Maranhão'], ['MT', 'Mato Grosso'], ['MS', 'Mato Grosso do Sul'], ['MG', 'Minas Gerais'],
  ['PA', 'Pará'], ['PB', 'Paraíba'], ['PR', 'Paraná'], ['PE', 'Pernambuco'], ['PI', 'Piauí'],
  ['RJ', 'Rio de Janeiro'], ['RN', 'Rio Grande do Norte'], ['RS', 'Rio Grande do Sul'],
  ['RO', 'Rondônia'], ['RR', 'Roraima'], ['SC', 'Santa Catarina'], ['SP', 'São Paulo'],
  ['SE', 'Sergipe'], ['TO', 'Tocantins']
];

var cacheCidades = {};

// Busca JSON e tenta de novo se falhar (estados grandes como MG e SP demoram mais)
function buscarJSON(url, tentativas) {
  return fetch(url)
    .then(function (resposta) {
      if (!resposta.ok) {
        throw new Error('HTTP ' + resposta.status);
      }
      return resposta.json();
    })
    .catch(function (erro) {
      if (tentativas > 1) {
        return new Promise(function (resolver) {
          setTimeout(resolver, 800);
        }).then(function () {
          return buscarJSON(url, tentativas - 1);
        });
      }
      throw erro;
    });
}

function preencherEstados(lista) {
  var selects = document.querySelectorAll('.seletor-estado');
  for (var i = 0; i < selects.length; i++) {
    for (var j = 0; j < lista.length; j++) {
      selects[i].add(new Option(lista[j].nome + ' (' + lista[j].sigla + ')', lista[j].sigla));
    }
  }
}

function carregarEstados() {
  buscarJSON(IBGE + '/estados?orderBy=nome', 3)
    .then(preencherEstados)
    .catch(function () {
      var lista = [];
      for (var i = 0; i < ESTADOS_FIXOS.length; i++) {
        lista.push({ sigla: ESTADOS_FIXOS[i][0], nome: ESTADOS_FIXOS[i][1] });
      }
      preencherEstados(lista);
    });
}

function preencherCidades(selectCidade, cidades) {
  var html = '<option value="">Selecione a cidade</option>';
  for (var i = 0; i < cidades.length; i++) {
    html += '<option value="' + limpar(cidades[i].nome) + '">' + limpar(cidades[i].nome) + '</option>';
  }
  selectCidade.innerHTML = html;
  selectCidade.disabled = false;
}

function carregarCidades(selectEstado) {
  var selectCidade = document.getElementById(selectEstado.dataset.cidade);
  var uf = selectEstado.value;

  selectCidade.disabled = true;
  if (uf == '') {
    selectCidade.innerHTML = '<option value="">Selecione o estado</option>';
    return;
  }

  if (cacheCidades[uf]) {
    preencherCidades(selectCidade, cacheCidades[uf]);
    return;
  }

  selectCidade.innerHTML = '<option value="">Carregando cidades...</option>';

  buscarJSON(IBGE + '/estados/' + uf + '/municipios?orderBy=nome', 3)
    .then(function (cidades) {
      cacheCidades[uf] = cidades;
      // se o usuário já trocou de estado, ignora esta resposta antiga
      if (selectEstado.value == uf) {
        preencherCidades(selectCidade, cidades);
      }
    })
    .catch(function () {
      if (selectEstado.value == uf) {
        selectEstado.value = ''; // permite escolher o estado de novo para tentar outra vez
        selectCidade.innerHTML = '<option value="">Falha ao carregar. Escolha o estado novamente</option>';
      }
    });
}

function ativarEstadosECidades() {
  var selects = document.querySelectorAll('.seletor-estado');
  for (var i = 0; i < selects.length; i++) {
    selects[i].addEventListener('change', function () {
      carregarCidades(this);
    });
  }
  carregarEstados();
}
