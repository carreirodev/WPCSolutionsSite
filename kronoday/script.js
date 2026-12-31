"use strict";

const cultura = "pt-BR";
const formato = (opcoes) => (d) => new Intl.DateTimeFormat(cultura, opcoes).format(d);
const mesAno = formato({ month: "long", year: "numeric" });
const mes = formato({ month: "long" });
const diaLongo = formato({ weekday: "long" });
const diaCurto = (d) => formato({ weekday: "short" })(d).replace(".", "");
const somar = (d, dias) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + dias);
const hoje = () => somar(new Date(), 0);
const porId = (id) => document.getElementById(id);

function criar(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

// ---------- folhinha ----------
{
  const folha = porId("folha");
  const voltar = porId("hoje");
  let dia = hoje();

  const preencher = () => {
    const inicio = new Date(dia.getFullYear(), 0, 1);
    const fim = new Date(dia.getFullYear(), 11, 31);
    const dias = (a, b) => Math.round((b - a) / 864e5);
    const faltam = dias(dia, fim);
    folha.classList.toggle("domingo", dia.getDay() === 0);
    folha.querySelector(".mes").textContent = mesAno(dia);
    folha.querySelector(".numero").textContent = dia.getDate();
    folha.querySelector(".diasem").textContent = diaLongo(dia);
    const [quanto, resta] = folha.querySelectorAll(".conta span");
    quanto.textContent = `dia ${dias(inicio, dia) + 1} do ano`;
    resta.textContent = faltam === 0 ? "último dia" : faltam === 1 ? "falta 1" : `faltam ${faltam}`;
    voltar.hidden = dia.getTime() === hoje().getTime();
  };

  porId("arrancar").addEventListener("click", () => {
    const solta = folha.cloneNode(true);
    solta.removeAttribute("id");
    solta.setAttribute("aria-hidden", "true");
    solta.classList.add("caindo");
    solta.addEventListener("animationend", () => solta.remove());
    folha.after(solta);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) solta.remove();
    dia = somar(dia, 1);
    preencher();
  });
  voltar.addEventListener("click", () => {
    dia = hoje();
    preencher();
    porId("arrancar").focus();
  });

  folha.setAttribute("aria-live", "polite");
  document.querySelector(".puxar").hidden = false;
  preencher();
}

// ---------- semana de exemplo: as mesmas regras do app, com contas fictícias ----------
{
  const DE = 8, ATE = 22; // horas visíveis
  const contas = [
    {
      email: "voce@empresa.com.br", principal: true,
      agendas: [
        { id: "empresa", nome: "Agenda principal", cor: "#2f55d8", ligada: true },
        { id: "equipe", nome: "Equipe de produto", cor: "#0b7a75", ligada: true },
      ],
    },
    {
      email: "voce@gmail.com",
      agendas: [
        { id: "pessoal", nome: "Agenda principal", cor: "#8a45c9", ligada: true },
        { id: "familia", nome: "Família", cor: "#c2362f", ligada: true },
        { id: "jogos", nome: "Jogos", cor: "#33782f", ligada: false },
      ],
    },
  ];
  // agenda, título, dia da semana, hora, duração em horas, extras. Sem hora: dia inteiro, duração em dias.
  const eventos = [
    ["empresa", "Reunião de equipe", 1, 9, 1, { video: true, resposta: "aceito" }],
    ["empresa", "Conversa com cliente", 1, 9.5, 1.5, { video: true, resposta: "pendente" }],
    ["empresa", "Revisão do contrato", 2, 14, 2, { local: "Sala 3" }],
    ["empresa", "Almoço com fornecedor", 3, 12, 1.5, { local: "Centro" }],
    ["empresa", "Planejamento", 4, 10, 2, { video: true, resposta: "talvez" }],
    ["empresa", "Entrevista", 4, 11, 1, {}],
    ["empresa", "Fechamento do mês", 5, 16, 1.5, {}],
    ["equipe", "Entrega da versão", 2, null, 3, {}],
    ["equipe", "Demonstração", 5, 11, 1, { video: true, resposta: "recusado" }],
    ["pessoal", "Almoço com fornecedor", 3, 12, 1.5, { local: "Centro" }],
    ["pessoal", "Academia", 1, 18, 1, {}],
    ["pessoal", "Academia", 3, 18, 1, {}],
    ["pessoal", "Dentista", 2, 17, 1, { local: "Av. Brasil, 500" }],
    ["pessoal", "Voo para Recife", 5, 19, 3, {}],
    ["familia", "Almoço em família", 0, 12.5, 2.5, {}],
    ["familia", "Aniversário da Ana", 6, null, 1, {}],
    ["familia", "Cinema", 6, 19, 2.5, {}],
    ["jogos", "Final do campeonato", 0, 16, 2, {}],
  ].map(([agenda, titulo, dia, hora, dura, extra]) => ({ agenda, titulo, dia, hora, dura, ...extra }));
  const respostas = { aceito: "Você aceitou", pendente: "Você ainda não respondeu", talvez: "Você respondeu talvez", recusado: "Você recusou" };

  const grade = porId("grade");
  const estreita = matchMedia("(max-width: 620px)");
  let deslocamento = 0;

  const agendas = contas.flatMap((c) => c.agendas.map((a) => ({ ...a, conta: c })));
  const agenda = (id) => agendas.find((a) => a.id === id);
  const relogio = (h) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? "30" : "00"}`;

  // O mesmo convite em duas contas aparece uma vez, pela conta principal.
  function visiveis() {
    const vistos = new Set();
    return eventos.filter((e) => {
      const chave = `${e.titulo}|${e.dia}|${e.hora}`;
      if (!agenda(e.agenda).ligada || vistos.has(chave)) return false;
      vistos.add(chave);
      return true;
    });
  }

  // Eventos que se cruzam dividem a largura do dia.
  function colunas(lista) {
    const grupos = [];
    let fim = -1;
    for (const e of [...lista].sort((a, b) => a.hora - b.hora || b.dura - a.dura)) {
      if (e.hora >= fim) grupos.push([]);
      const grupo = grupos.at(-1);
      let coluna = 0;
      while (grupo.some((o) => o.coluna === coluna && o.e.hora + o.e.dura > e.hora)) coluna++;
      grupo.push({ e, coluna });
      fim = Math.max(e.hora >= fim ? 0 : fim, e.hora + e.dura);
    }
    return grupos.flatMap((g) => {
      const total = Math.max(...g.map((o) => o.coluna)) + 1;
      return g.map((o) => ({ ...o, total }));
    });
  }

  function item(e, quando) {
    const b = criar("button", `item ${e.resposta ?? ""}`);
    b.type = "button";
    b.style.setProperty("--cor", agenda(e.agenda).cor);
    b.append(criar("b", "", e.titulo));
    if (e.hora !== null && e.dura >= 1) b.append(criar("span", "", `${relogio(e.hora)} às ${relogio(e.hora + e.dura)}`));
    b.setAttribute("aria-label", `${e.titulo}, ${quando}`);
    b.addEventListener("click", (clique) => {
      clique.stopPropagation();
      abrir(e, quando, b);
    });
    return b;
  }

  let ficha = null, origem = null;
  function fechar() {
    ficha?.remove();
    ficha = origem = null;
  }
  function abrir(e, quando, botao) {
    const repetido = origem === botao;
    fechar();
    if (repetido) return;
    const a = agenda(e.agenda);
    ficha = criar("div", "ficha");
    ficha.setAttribute("role", "status");
    ficha.append(criar("strong", "", e.titulo), criar("div", "", quando));
    if (e.local) ficha.append(criar("div", "", e.local));
    ficha.append(criar("div", "", a.nome === "Agenda principal" ? a.conta.email : `${a.nome} (${a.conta.email})`));
    if (e.resposta) ficha.append(criar("div", "", respostas[e.resposta]));
    if (e.video) ficha.append(criar("div", "", "No app, aqui fica o botão Entrar na reunião."));
    grade.append(ficha);
    origem = botao;
    const g = grade.getBoundingClientRect(), b = botao.getBoundingClientRect();
    const cabe = b.right - g.left + 8 + ficha.offsetWidth <= g.width;
    const x = cabe ? b.right - g.left + 8 : b.left - g.left - ficha.offsetWidth - 8;
    ficha.style.left = `${Math.max(8, Math.min(x, g.width - ficha.offsetWidth - 8))}px`;
    ficha.style.top = `${Math.max(8, Math.min(b.top - g.top, g.height - ficha.offsetHeight - 8))}px`;
  }

  function desenhar() {
    fechar();
    const agora = new Date();
    const inicio = somar(hoje(), -agora.getDay() + deslocamento * 7);
    const fim = somar(inicio, 6);
    porId("periodo").textContent =
      inicio.getMonth() === fim.getMonth() ? mesAno(inicio)
      : inicio.getFullYear() === fim.getFullYear() ? `${mes(inicio)} e ${mesAno(fim)}`
      : `${mesAno(inicio)} e ${mesAno(fim)}`;

    // No celular cabem três dias: os vizinhos de hoje, sempre com a quarta que a legenda cita.
    const primeiro = estreita.matches ? Math.min(3, Math.max(1, (deslocamento === 0 ? agora.getDay() : 3) - 1)) : 0;
    const dias = Array.from({ length: estreita.matches ? 3 : 7 }, (_, i) => primeiro + i);
    const quando = (e) => {
      const nome = (d) => formato({ weekday: "long", day: "numeric", month: "long" })(somar(inicio, d));
      if (e.hora === null) return e.dura > 1 ? `${nome(e.dia)} a ${nome(e.dia + e.dura - 1)}` : nome(e.dia);
      return `${nome(e.dia)}, ${relogio(e.hora)} às ${relogio(e.hora + e.dura)}`;
    };
    const lista = visiveis();
    grade.style.setProperty("--dias", dias.length);

    const cab = criar("div", "cab");
    cab.append(criar("span"));
    const topo = criar("div", "topo");
    const horas = criar("div", "horas");
    horas.style.setProperty("--total", ATE - DE);
    for (let h = DE + 1; h < ATE; h++) {
      const y = `calc(var(--h) * ${h - DE})`;
      const t = criar("time", "", relogio(h)), linha = criar("hr");
      t.style.top = linha.style.top = y;
      horas.append(t, linha);
    }

    dias.forEach((d, i) => {
      const data = somar(inicio, d);
      const ehHoje = data.getTime() === hoje().getTime();
      const c = criar("div", `${d === 0 ? "dom" : ""} ${ehHoje ? "hoje" : ""}`, diaCurto(data));
      c.append(criar("b", "", data.getDate()));
      cab.append(c);

      const coluna = criar("div", "dia");
      coluna.style.gridColumn = i + 2;
      for (const { e, coluna: n, total } of colunas(lista.filter((x) => x.dia === d && x.hora !== null))) {
        const b = item(e, quando(e));
        b.style.setProperty("--de", e.hora - DE);
        b.style.setProperty("--dur", e.dura);
        b.style.left = `calc(${(n / total) * 100}% + 3px)`;
        b.style.width = `calc(${100 / total}% - 5px)`;
        coluna.append(b);
      }
      const h = agora.getHours() + agora.getMinutes() / 60;
      if (ehHoje && h > DE && h < ATE) {
        const linha = criar("div", "agora");
        linha.style.top = `calc(var(--h) * ${h - DE})`;
        coluna.append(linha);
      }
      horas.append(coluna);
    });

    for (const e of lista.filter((x) => x.hora === null)) {
      const de = Math.max(e.dia, dias[0]), ate = Math.min(e.dia + e.dura - 1, dias.at(-1));
      if (de > ate) continue;
      const b = item(e, quando(e));
      b.style.gridColumn = `${de - dias[0] + 2} / ${ate - dias[0] + 3}`;
      b.style.gridRow = 1;
      topo.append(b);
    }
    grade.replaceChildren(cab, topo, horas);
  }

  for (const c of contas) {
    const grupo = criar("fieldset"), nome = criar("legend", "", c.email), caixas = criar("div", "caixas");
    if (c.principal) nome.append(criar("small", "", "Conta principal"));
    for (const a of agendas.filter((x) => x.conta === c)) {
      const rotulo = criar("label"), caixa = criar("input"), cor = criar("i");
      caixa.type = "checkbox";
      caixa.id = `agenda-${a.id}`;
      caixa.checked = a.ligada;
      caixa.addEventListener("change", () => {
        a.ligada = caixa.checked;
        desenhar();
      });
      cor.style.setProperty("--cor", a.cor);
      rotulo.append(caixa, cor, a.nome);
      caixas.append(rotulo);
    }
    grupo.append(nome, caixas);
    porId("lateral").append(grupo);
  }
  document.querySelectorAll("[data-ir]").forEach((b) =>
    b.addEventListener("click", () => {
      const passo = Number(b.dataset.ir);
      deslocamento = passo === 0 ? 0 : deslocamento + passo;
      desenhar();
    }),
  );
  document.addEventListener("click", fechar);
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !ficha) return;
    const volta = origem;
    fechar();
    volta.focus();
  });
  estreita.addEventListener("change", desenhar);
  porId("janela").hidden = false;
  desenhar();
}
