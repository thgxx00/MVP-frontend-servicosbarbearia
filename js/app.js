const servicos = [
  { nome: "Corte Social", preco: 25, duracao: 30, categoria: "cabelo", imagem: "imagens/corte-social.png" },
  { nome: "Degradê", preco: 35, duracao: 40, categoria: "cabelo", imagem: "imagens/degrade.png" },
  { nome: "Americano", preco: 35, duracao: 30, categoria: "cabelo", imagem: "imagens/americano.png" },
  { nome: "Mullet", preco: 35, duracao: 30, categoria: "cabelo", imagem: "imagens/mullet.png" },
  { nome: "Corte Infantil", preco: 35, duracao: 30, categoria: "cabelo", imagem: "imagens/infantil.png" },
  { nome: "Barba Completa", preco: 30, duracao: 25, categoria: "barba", imagem: "imagens/barba-completa.png" },
  { nome: "Barba com Toalha Quente", preco: 40, duracao: 35, categoria: "barba", imagem: "imagens/barba-toalha-quente.png" },
  { nome: "Corte + Barba", preco: 65, duracao: 55, categoria: "combo", imagem: "imagens/corte-barba.png" },
  { nome: "Corte + Barba + Sobrancelha", preco: 75, duracao: 65, categoria: "combo", imagem: "imagens/corte-barba-sobrancelha.png" },
  { nome: "Sobrancelha", preco: 15, duracao: 10, categoria: "extras", imagem: "imagens/sobrancelha.png" },
  { nome: "Pigmentação", preco: 35, duracao: 40, categoria: "extras", imagem: "imagens/pigmentacao.png" },
  { nome: "Hidratação", preco: 25, duracao: 20, categoria: "extras", imagem: "imagens/hidratacao.png" }
];

const horarios = [
  "09:00", "10:00", "11:00", "13:00",
  "14:00", "15:00", "16:00", "17:00", "18:00"
];

// Serviços escolhidos (guardados no navegador)
let escolhidos = [];
try {
  escolhidos = JSON.parse(localStorage.getItem("escolhidos")) || [];
} catch (e) {
  escolhidos = [];
}

function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function salvar() {
  try {
    localStorage.setItem("escolhidos", JSON.stringify(escolhidos));
  } catch (e) { /* sem armazenamento, segue normal */ }
}

// Cria um card reutilizável para cada serviço
function criarCard(servico) {
  const card = document.createElement("article");
  card.className = "card";

  // Foto do serviço (se o arquivo não existir, mostra um quadro com tesoura)
  const imagem = document.createElement("img");
  imagem.src = servico.imagem;
  imagem.alt = servico.nome;
  imagem.addEventListener("error", function () {
    const semFoto = document.createElement("div");
    semFoto.className = "sem-foto";
    semFoto.textContent = "✂";
    imagem.replaceWith(semFoto);
  });

  const nome = document.createElement("h3");
  nome.textContent = servico.nome;

  const duracao = document.createElement("p");
  duracao.className = "duracao";
  duracao.textContent = "⏱ " + servico.duracao + " min";

  const preco = document.createElement("p");
  preco.className = "preco";
  preco.textContent = formatarPreco(servico.preco);

  const botao = document.createElement("button");
  botao.type = "button";
  botao.textContent = "Adicionar";
  botao.addEventListener("click", function () {
    escolhidos.push(servico);
    salvar();
    atualizarAgendamento();
  });

  card.append(imagem, nome, duracao, preco, botao);
  return card;
}

// Exibe os cards, filtrando por categoria
function mostrarServicos(categoria) {
  const lista = document.getElementById("lista-servicos");
  lista.innerHTML = "";

  servicos
    .filter(function (s) {
      return categoria === "todos" || s.categoria === categoria;
    })
    .forEach(function (s) {
      lista.appendChild(criarCard(s));
    });
}

// Atualiza a lista de escolhidos, o total e o tempo
function atualizarAgendamento() {
  const ul = document.getElementById("lista-escolhidos");
  const resumo = document.getElementById("resumo");
  ul.innerHTML = "";

  if (escolhidos.length === 0) {
    resumo.textContent = "Nenhum serviço escolhido ainda.";
    return;
  }

  escolhidos.forEach(function (s, indice) {
    const li = document.createElement("li");

    const texto = document.createElement("span");
    texto.textContent = s.nome + " — " + formatarPreco(s.preco);

    const remover = document.createElement("button");
    remover.type = "button";
    remover.className = "remover";
    remover.textContent = "✕";
    remover.setAttribute("aria-label", "Remover " + s.nome);
    remover.addEventListener("click", function () {
      escolhidos.splice(indice, 1);
      salvar();
      atualizarAgendamento();
    });

    li.append(texto, remover);
    ul.appendChild(li);
  });

  const total = escolhidos.reduce(function (soma, s) { return soma + s.preco; }, 0);
  const minutos = escolhidos.reduce(function (soma, s) { return soma + s.duracao; }, 0);
  resumo.textContent = "Total: " + formatarPreco(total) + " • Duração: " + minutos + " min";
}

// Filtros por categoria
document.querySelectorAll(".filtro").forEach(function (botao) {
  botao.addEventListener("click", function () {
    document.querySelector(".filtro.ativo").classList.remove("ativo");
    botao.classList.add("ativo");
    mostrarServicos(botao.dataset.categoria);
  });
});

// Agendamentos confirmados (guardados no navegador)
let agendamentos = [];
try {
  agendamentos = JSON.parse(localStorage.getItem("agendamentos")) || [];
} catch (e) {
  agendamentos = [];
}

function salvarAgendamentos() {
  try {
    localStorage.setItem("agendamentos", JSON.stringify(agendamentos));
  } catch (e) { /* sem armazenamento, segue normal */ }
}

// Preenche os horários, marcando como ocupados os que já foram reservados
// para o barbeiro e a data escolhidos
const selectHorario = document.getElementById("horario");

function atualizarHorarios() {
  const barbeiro = document.getElementById("barbeiro").value;
  const data = document.getElementById("data").value;
  const atual = selectHorario.value;

  selectHorario.innerHTML = '<option value="">Escolha...</option>';

  horarios.forEach(function (h) {
    const ocupado = agendamentos.some(function (a) {
      return a.barbeiro === barbeiro && a.data === data && a.horario === h;
    });

    const opcao = document.createElement("option");
    opcao.value = h;
    opcao.textContent = ocupado ? h + " (ocupado)" : h;
    opcao.disabled = ocupado;
    if (h === atual && !ocupado) {
      opcao.selected = true;
    }
    selectHorario.appendChild(opcao);
  });
}

// Não permite escolher datas passadas (usa a data local, não a UTC)
const campoData = document.getElementById("data");
const hoje = new Date();
campoData.min =
  hoje.getFullYear() + "-" +
  String(hoje.getMonth() + 1).padStart(2, "0") + "-" +
  String(hoje.getDate()).padStart(2, "0");

// Confirmação do agendamento
document.getElementById("form-agendamento").addEventListener("submit", function (evento) {
  evento.preventDefault();
  const mensagem = document.getElementById("mensagem");

  if (escolhidos.length === 0) {
    mensagem.className = "mensagem erro";
    mensagem.textContent = "Escolha pelo menos um serviço antes de confirmar.";
    return;
  }

  const dia = new Date(campoData.value + "T00:00:00");
  if (dia.getDay() === 0) {
    mensagem.className = "mensagem erro";
    mensagem.textContent = "Não abrimos aos domingos. Escolha outra data.";
    return;
  }

  const nome = document.getElementById("nome").value;
  const barbeiro = document.getElementById("barbeiro").value;
  const horario = selectHorario.value;
  const pagamento = document.querySelector('input[name="pagamento"]:checked').value;
  const total = escolhidos.reduce(function (soma, s) { return soma + s.preco; }, 0);
  const minutos = escolhidos.reduce(function (soma, s) { return soma + s.duracao; }, 0);

  // Evita dois clientes com o mesmo barbeiro, data e horário
  const ocupado = agendamentos.some(function (a) {
    return a.barbeiro === barbeiro && a.data === campoData.value && a.horario === horario;
  });
  if (ocupado) {
    mensagem.className = "mensagem erro";
    mensagem.textContent = "Esse horário já está ocupado para " + barbeiro + ". Escolha outro.";
    atualizarHorarios();
    return;
  }

  agendamentos.push({
    id: Date.now(),
    nome: nome,
    barbeiro: barbeiro,
    data: campoData.value,
    horario: horario,
    pagamento: pagamento,
    servicos: escolhidos.map(function (s) { return s.nome; }),
    total: total,
    minutos: minutos
  });
  salvarAgendamentos();

  mensagem.className = "mensagem";
  mensagem.textContent = "";

  const aviso = document.getElementById("aviso");
  aviso.className = "mensagem sucesso";
  aviso.textContent = "Agendamento de " + nome + " confirmado com sucesso!";

  escolhidos = [];
  salvar();
  atualizarAgendamento();
  this.reset();
  atualizarHorarios();
  mostrarAgendamentos();
  mostrarAba("agendamentos");
});

// Linha "Rótulo: valor" usada nos cards de agendamento
function criarLinha(rotulo, valor) {
  const p = document.createElement("p");
  const strong = document.createElement("strong");
  strong.textContent = rotulo + ": ";
  p.append(strong, valor);
  return p;
}

// Mostra a aba "Meus Agendamentos" com todos os agendamentos confirmados
function mostrarAgendamentos() {
  const lista = document.getElementById("lista-agendamentos");
  lista.innerHTML = "";

  document.getElementById("contador").textContent = agendamentos.length;
  document.getElementById("sem-agendamentos").hidden = agendamentos.length > 0;

  agendamentos
    .slice()
    .sort(function (a, b) {
      return (a.data + a.horario).localeCompare(b.data + b.horario);
    })
    .forEach(function (a) {
      const card = document.createElement("article");
      card.className = "agendamento-card";

      const dataTexto = new Date(a.data + "T00:00:00").toLocaleDateString("pt-BR", {
        weekday: "long", day: "2-digit", month: "long", year: "numeric"
      });

      const titulo = document.createElement("h3");
      titulo.textContent = "💈 " + dataTexto + " às " + a.horario;

      const cancelar = document.createElement("button");
      cancelar.type = "button";
      cancelar.className = "cancelar";
      cancelar.textContent = "Cancelar agendamento";
      cancelar.addEventListener("click", function () {
        agendamentos = agendamentos.filter(function (x) { return x.id !== a.id; });
        salvarAgendamentos();
        document.getElementById("aviso").textContent = "";
        mostrarAgendamentos();
        atualizarHorarios();
      });

      card.append(
        titulo,
        criarLinha("Cliente", a.nome),
        criarLinha("Barbeiro", a.barbeiro),
        criarLinha("Serviços", a.servicos.join(", ")),
        criarLinha("Duração", a.minutos + " min"),
        criarLinha("Pagamento", a.pagamento || "Não informado"),
        criarLinha("Total", formatarPreco(a.total)),
        cancelar
      );
      lista.appendChild(card);
    });
}

// Troca entre as abas
function mostrarAba(nome) {
  document.querySelectorAll(".aba").forEach(function (aba) {
    aba.classList.toggle("escondida", aba.id !== "aba-" + nome);
  });
  document.querySelectorAll(".aba-btn").forEach(function (botao) {
    botao.classList.toggle("ativo", botao.dataset.aba === nome);
  });
}

document.querySelectorAll(".aba-btn").forEach(function (botao) {
  botao.addEventListener("click", function () {
    mostrarAba(botao.dataset.aba);
  });
});

// Atualiza os horários ocupados quando muda o barbeiro ou a data
document.getElementById("barbeiro").addEventListener("change", atualizarHorarios);
campoData.addEventListener("change", atualizarHorarios);

mostrarServicos("todos");
atualizarAgendamento();
atualizarHorarios();
mostrarAgendamentos();
