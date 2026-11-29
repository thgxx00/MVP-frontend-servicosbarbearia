const servicos = [
  { nome: "Corte Social", preco: 25, duracao: 30, categoria: "cabelo", imagem: "imagens/social.png" },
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

const barbeiros = [
  { nome: "Faraó", frase: "Especialista em degradê e navalhado.", imagem: "imagens/farao.jpg" },
  { nome: "Max", frase: "Cortes sociais e acabamento perfeito.", imagem: "imagens/max.jpg" },
  { nome: "Cid", frase: "Mestre da barba com toalha quente.", imagem: "imagens/cid.jpg" },
  { nome: "Thg", frase: "Dono da casa. Estilo e criatividade.", imagem: "imagens/thg.jpg" }
];

const horarios = [
  "09:00", "10:00", "11:00", "13:00",
  "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"
];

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

function criarCard(servico) {
  const card = document.createElement("article");
  card.className = "card";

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
    botao.textContent = "Adicionado ✓";
    setTimeout(function () { botao.textContent = "Adicionar"; }, 1000);
  });

  card.append(imagem, nome, duracao, preco, botao);
  return card;
}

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

document.querySelectorAll(".filtro").forEach(function (botao) {
  botao.addEventListener("click", function () {
    document.querySelector(".filtro.ativo").classList.remove("ativo");
    botao.classList.add("ativo");
    mostrarServicos(botao.dataset.categoria);
  });
});

const selectBarbeiro = document.getElementById("barbeiro");

function mostrarBarbeiros() {
  const lista = document.getElementById("lista-barbeiros");

  barbeiros.forEach(function (b) {

    const opcao = document.createElement("option");
    opcao.textContent = b.nome;
    selectBarbeiro.appendChild(opcao);

    const card = document.createElement("article");
    card.className = "barbeiro-card";

    const foto = document.createElement("img");
    foto.src = b.imagem;
    foto.alt = "Barbeiro " + b.nome;
    foto.addEventListener("error", function () {
      const inicial = document.createElement("div");
      inicial.className = "sem-foto-barbeiro";
      inicial.textContent = b.nome.charAt(0);
      foto.replaceWith(inicial);
    });

    const nome = document.createElement("h3");
    nome.textContent = b.nome;

    const frase = document.createElement("p");
    frase.textContent = b.frase;

    const botao = document.createElement("button");
    botao.type = "button";
    botao.textContent = "Agendar com " + b.nome;
    botao.addEventListener("click", function () {
      selectBarbeiro.value = b.nome;
      atualizarHorarios();
      document.getElementById("agendar").scrollIntoView({ behavior: "smooth" });
    });

    card.append(foto, nome, frase, botao);
    lista.appendChild(card);
  });
}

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

const selectHorario = document.getElementById("horario");
const campoData = document.getElementById("data");

function atualizarHorarios() {
  const barbeiro = selectBarbeiro.value;
  const data = campoData.value;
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

const hoje = new Date();
campoData.min =
  hoje.getFullYear() + "-" +
  String(hoje.getMonth() + 1).padStart(2, "0") + "-" +
  String(hoje.getDate()).padStart(2, "0");

function criarLinha(rotulo, valor) {
  const p = document.createElement("p");
  const strong = document.createElement("strong");
  strong.textContent = rotulo + ": ";
  p.append(strong, valor);
  return p;
}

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
  const barbeiro = selectBarbeiro.value;
  const horario = selectHorario.value;
  const pagamento = document.querySelector('input[name="pagamento"]:checked').value;
  const total = escolhidos.reduce(function (soma, s) { return soma + s.preco; }, 0);
  const minutos = escolhidos.reduce(function (soma, s) { return soma + s.duracao; }, 0);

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
  document.getElementById("meus-agendamentos").scrollIntoView({ behavior: "smooth" });
});

selectBarbeiro.addEventListener("change", atualizarHorarios);
campoData.addEventListener("change", atualizarHorarios);

mostrarServicos("todos");
mostrarBarbeiros();
atualizarAgendamento();
atualizarHorarios();
mostrarAgendamentos();
