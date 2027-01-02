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

// ---------- o canto do Windows ----------
{
  const agora = new Date();
  porId("fundo").textContent = porId("dia-no-icone").textContent = agora.getDate();
  porId("data-da-barra").textContent = formato({ day: "2-digit", month: "2-digit", year: "numeric" })(agora);
}

// ---------- o app de exemplo: as mesmas regras do KronoDay, com contas fictícias ----------
{
  const DE = 8, ATE = 22; // horas visíveis
  const VISOES = ["Dia", "Semana", "Mês", "Ano", "Agenda"], LETRAS = { Dia: "D", Semana: "W", Mês: "M", Ano: "Y", Agenda: "A" };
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
    {
      // não pertencem a nenhuma conta
      agendas: [
        { id: "tarefas", nome: "Tarefas", cor: "#7c8aa5", ligada: true },
        { id: "feriados", nome: "Feriados nacionais", cor: "#c9282d", ligada: true },
      ],
    },
  ];
  // agenda, título, dia da semana, hora, duração em horas, extras. Sem hora: dia inteiro, duração em dias.
  const semanal = [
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
  const tarefas = [
    { titulo: "Renovar o passaporte", dia: somar(hoje(), -3) },
    { titulo: "Enviar relatório", dia: hoje() },
    { titulo: "Ligar para o contador", dia: hoje(), hora: 15 },
    { titulo: "Comprar passagens", dia: somar(hoje(), 2) },
  ];
  const respostas = { aceito: "Você aceitou", pendente: "Você ainda não respondeu", talvez: "Você respondeu talvez", recusado: "Você recusou" };

  const grade = porId("grade"), rede = porId("rede");
  const estreita = matchMedia("(max-width: 620px)");
  const abertaEm = new Date();
  let visao = "Semana", data = hoje(), semRede = false;
  let escolhido = null, mesDoMini = hoje(), quantos = 5, ajustando = false, alertas = [10];

  const agendas = contas.flatMap((c) => c.agendas.map((a) => ({ ...a, conta: c })));
  const agenda = (id) => agendas.find((a) => a.id === id);
  const relogio = (h) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? "30" : "00"}`;
  const igual = (a, b) => a.getTime() === b.getTime();
  const diaMes = formato({ day: "numeric", month: "long" });
  const diaInteiro = formato({ weekday: "long", day: "numeric", month: "long" });
  const mesCurto = (d) => formato({ month: "short" })(d).replace(".", "");
  const maiuscula = (t) => t[0].toUpperCase() + t.slice(1);
  const domingo = (d) => somar(d, -d.getDay());
  const mes1 = (d, passos = 0) => new Date(d.getFullYear(), d.getMonth() + passos, 1);

  // ---------- feriados, calculados como no app ----------
  const anos = {};
  function feriado(d) {
    const ano = d.getFullYear();
    if (!anos[ano]) {
      const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
      const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
      const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
      const m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
      const pascoa = new Date(ano, Math.floor(n / 31) - 1, (n % 31) + 1);
      const r = (anos[ano] = {});
      const por = (dia, nome, nacional = true) => (r[dia.getTime()] = { nome, nacional });
      for (const [dias, nome, nacional] of [[-48, "Carnaval"], [-47, "Carnaval"], [60, "Corpus Christi"], [0, "Páscoa"], [-2, "Sexta-feira Santa", true]])
        por(somar(pascoa, dias), nome, !!nacional);
      for (const [mesDele, dia, nome] of [[1, 1, "Confraternização Universal"], [4, 21, "Tiradentes"], [5, 1, "Dia do Trabalho"], [9, 7, "Independência do Brasil"],
        [10, 12, "Nossa Senhora Aparecida"], [11, 2, "Finados"], [11, 15, "Proclamação da República"], [11, 20, "Consciência Negra"], [12, 25, "Natal"]])
        por(new Date(ano, mesDele - 1, dia), nome);
    }
    return agenda("feriados").ligada ? anos[ano][d.getTime()] : undefined;
  }
  const folga = (d) => d.getDay() === 0 || !!feriado(d)?.nacional;

  // ---------- o que há em um período ----------
  function situacao(t) {
    if (t.feita) return "Concluída hoje";
    return t.dia < hoje() ? `Atrasada, era para ${diaMes(t.dia)}` : "Tarefa";
  }
  /** Os compromissos que tocam os dias de `de` até antes de `ate`. O mesmo convite em duas contas aparece uma vez, pela conta principal. */
  function compromissos(de, ate) {
    const lista = [], vistos = new Set();
    const por = (e) => {
      const chave = `${e.titulo}|${e.inicio.getTime()}|${e.hora}`;
      if (!agenda(e.agenda).ligada || vistos.has(chave) || e.inicio >= ate || somar(e.inicio, e.dias) <= de) return;
      vistos.add(chave);
      lista.push(e);
    };
    for (let d = de; d < ate; d = somar(d, 1)) {
      const f = feriado(d);
      if (f) por({ agenda: "feriados", titulo: f.nome, inicio: d, hora: null, dias: 1, feriado: true, detalhe: f.nacional ? "Feriado nacional" : "Ponto facultativo", fraco: !f.nacional });
    }
    for (let s = somar(domingo(de), -7); s < ate; s = somar(s, 7))
      for (const e of semanal) por({ ...e, inicio: somar(s, e.dia), dias: e.hora === null ? e.dura : 1 });
    for (const t of tarefas) {
      const passou = t.dia < hoje(); // a atrasada passa para hoje, no topo, até ser concluída
      por({ agenda: "tarefas", titulo: t.titulo, inicio: passou ? hoje() : t.dia, hora: passou ? null : (t.hora ?? null), dura: 0.5, dias: 1, tarefa: t });
    }
    const ordem = (e) => (e.hora === null ? (e.tarefa ? 1 : 0) : 2);
    return lista.sort((a, b) => ordem(a) - ordem(b) || b.dias - a.dias || a.inicio - b.inicio || a.hora - b.hora);
  }
  const noDia = (lista, d) => lista.filter((e) => e.inicio <= d && somar(e.inicio, e.dias) > d);
  function quando(e) {
    if (e.hora === null) return e.dias > 1 ? `${diaInteiro(e.inicio)} a ${diaInteiro(somar(e.inicio, e.dias - 1))}` : diaInteiro(e.inicio);
    return `${diaInteiro(e.inicio)}, ${relogio(e.hora)}${e.tarefa ? "" : ` às ${relogio(e.hora + e.dura)}`}`;
  }

  function nomeDoDia(d) {
    const falta = Math.round((d - hoje()) / 864e5);
    return maiuscula(`${falta === 0 ? "hoje, " : falta === 1 ? "amanhã, " : ""}${diaInteiro(d)}`);
  }

  // ---------- os próximos compromissos e tarefas, na lateral e na janela compacta ----------
  /** A partir de agora ou do dia escolhido, que aparece inteiro. As tarefas sem hora ficam no fim do dia, e as atrasadas, no topo, sem contar no limite. */
  function proximos(limite, agora, dia, lista) {
    const desde = dia ?? hoje();
    const em = (e) => (e.inicio < desde ? desde : e.inicio);
    const passou = (e) => e.hora !== null && (e.inicio < hoje() || (igual(e.inicio, hoje()) && e.hora + e.dura <= agora));
    const ordem = (e) => (e.tarefa?.dia < hoje() ? 0 : e.tarefa && (e.hora === null || passou(e)) ? 3 : e.hora === null ? 1 : 2);
    const linhas = [];
    let contados = 0;
    for (const e of lista
      .filter((x) => somar(x.inicio, x.dias) > desde && !x.feriado && x.resposta !== "recusado" && !x.tarefa?.feita && (x.tarefa || dia || !passou(x)))
      .sort((a, b) => em(a) - em(b) || ordem(a) - ordem(b) || a.hora - b.hora)) {
      if (contados >= limite && !(dia && igual(em(e), dia))) break;
      linhas.push({ e, d: em(e) });
      if (ordem(e)) contados++;
    }
    return linhas;
  }
  /** `aoClicar` falta quando a lista é só um desenho. */
  function listar(linhas, agora, dia, aoClicar) {
    const lista = criar("div", "proximos");
    const titulo = (d) => criar("h3", folga(d) ? "dom" : "", nomeDoDia(d) + (feriado(d) ? `, ${feriado(d).nome}` : ""));
    if (dia && !linhas.some((l) => igual(l.d, dia))) lista.append(titulo(dia), criar("p", "", "Nada marcado."));
    else if (!linhas.length) lista.append(criar("p", "", "Nada marcado."));
    linhas.forEach(({ e, d }, i) => {
      if (!i || !igual(d, linhas[i - 1].d)) lista.append(titulo(d));
      const ate = somar(e.inicio, e.dias - 1), horas = e.hora === null ? "" : `${relogio(e.hora)} às ${relogio(e.hora + e.dura)}`;
      const atrasada = e.tarefa?.dia < hoje();
      const texto = atrasada ? situacao(e.tarefa)
        : e.tarefa ? (horas ? `Tarefa, ${relogio(e.hora)}` : "Tarefa")
        : !horas ? (ate > d ? `O dia todo, até ${diaMes(ate)}` : "O dia todo")
        : igual(d, hoje()) && e.hora <= agora && e.hora + e.dura > agora ? `Agora, até ${relogio(e.hora + e.dura)}` : horas;
      const onde = `${texto}${e.resposta === "pendente" ? ", sem resposta" : ""}${e.local ? `, ${e.local}` : ""}`;
      const textos = [criar("b", "", e.titulo), criar("span", atrasada ? "atrasada" : "", onde)];
      const linha = aoClicar ? botao("linha", (este) => aoClicar(e, este), ...textos) : criar("div", "linha");
      if (!aoClicar) linha.append(...textos);
      else linha.setAttribute("aria-label", `${e.titulo}, ${onde}`);
      linha.style.setProperty("--cor", agenda(e.agenda).cor);
      if (e.video) linha.append(icone("M3 6h9v8H3zM12 9l5-3v8l-5-3"));
      lista.append(linha);
    });
    return lista;
  }
  function icone(...tracos) {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 20 20");
    s.setAttribute("aria-hidden", "true");
    for (const d of tracos) {
      const p = document.createElementNS(s.namespaceURI, "path");
      p.setAttribute("d", d);
      s.append(p);
    }
    return s;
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

  // ---------- um compromisso na tela ----------
  function botao(classe, acao, ...dentro) {
    const b = criar("button", classe);
    b.type = "button";
    b.append(...dentro);
    b.addEventListener("click", (clique) => {
      clique.stopPropagation();
      acao(b);
    });
    return b;
  }
  function concluir(t) {
    t.feita = !t.feita;
    desenhar();
  }
  function item(e, curto) {
    const nome = criar("b", "", e.titulo);
    const horas = e.hora === null || e.tarefa ? [] : [criar("span", "", curto ? relogio(e.hora) : `${relogio(e.hora)} às ${relogio(e.hora + e.dura)}`)];
    const b = botao("", (este) => abrir(e, este), ...(curto ? [...horas, nome] : e.dura >= 1 ? [nome, ...horas] : [nome]));
    b.setAttribute("aria-label", `${e.titulo}, ${quando(e)}`);
    let caixa = b;
    if (e.tarefa) {
      const marca = criar("input");
      marca.type = "checkbox";
      marca.checked = !!e.tarefa.feita;
      marca.setAttribute("aria-label", `Concluir ${e.titulo}`);
      marca.addEventListener("change", () => concluir(e.tarefa));
      caixa = criar("div");
      caixa.append(marca, b);
    }
    caixa.className = ["item", e.resposta, e.tarefa && "tarefa", e.tarefa?.feita && "feita", e.fraco && "fraco", curto && e.hora !== null && "linha"].filter(Boolean).join(" ");
    caixa.style.setProperty("--cor", agenda(e.agenda).cor);
    return caixa;
  }

  // ---------- os alertas padrão, em minutos antes do começo ----------
  const ALERTAS = [0, 5, 10, 15, 30, 60, 120, 1440, 2880, 10080], MAXIMO = 5;
  function antes(m) {
    const [n, um, varios] = m % 10080 === 0 ? [m / 10080, "semana", "semanas"] : m % 1440 === 0 ? [m / 1440, "dia", "dias"] : m % 60 === 0 ? [m / 60, "hora", "horas"] : [m, "minuto", "minutos"];
    return m === 0 ? "Na hora" : `${n} ${n === 1 ? um : varios} antes`;
  }
  const porExtenso = () => (alertas.length ? `Alertas: ${[...alertas].sort((a, b) => a - b).map(antes).join(", ")}` : "Sem alertas");
  function montarAlertas(lugar, focar) {
    const mudar = (novos, onde) => {
      alertas = novos;
      fechar();
      montarAlertas(lugar, onde);
    };
    const linhas = alertas.map((m, i) => {
      const l = criar("div"), lista = criar("select");
      lista.setAttribute("aria-label", `Alerta ${i + 1}`);
      for (const o of ALERTAS) {
        const opcao = new Option(antes(o), o, false, o === m);
        opcao.disabled = o !== m && alertas.includes(o);
        lista.append(opcao);
      }
      lista.addEventListener("change", () => mudar(alertas.map((x) => (x === m ? Number(lista.value) : x)), `[aria-label="Alerta ${i + 1}"]`));
      const tirar = botao("tirar", () => mudar(alertas.filter((x) => x !== m), ".somar"), icone("M5 5l10 10M15 5l-10 10"));
      tirar.setAttribute("aria-label", `Remover o alerta: ${antes(m)}`);
      l.append(lista, tirar);
      return l;
    });
    const nota = alertas.length === 0 ? "Só avisam os compromissos com alerta próprio." : alertas.length >= MAXIMO ? `${MAXIMO} é o máximo que o Google aceita.` : "";
    const mais = alertas.length < MAXIMO && botao("somar", () => mudar([...alertas, [10, 30, 60, 1440, 5, 0].find((m) => !alertas.includes(m))], `[aria-label="Alerta ${alertas.length + 1}"]`), icone("M10 4v12M4 10h12"), "Adicionar alerta");
    lugar.replaceChildren(...[...linhas, mais, nota && criar("small", "", nota)].filter(Boolean));
    if (focar) lugar.querySelector(focar)?.focus();
  }

  let ficha = null, origem = null;
  function fechar() {
    ficha?.remove();
    ficha = origem = null;
  }
  function abrir(e, alvo) {
    const repetido = origem === alvo;
    fechar();
    if (repetido) return;
    const a = agenda(e.agenda);
    const linhas = e.feriado ? [e.detalhe] : e.tarefa ? [situacao(e.tarefa), "Fica só neste computador, sem conta."]
      : [e.local, a.nome === "Agenda principal" ? a.conta.email : `${a.nome} (${a.conta.email})`, respostas[e.resposta], e.hora !== null && e.resposta !== "recusado" && new Date(e.inicio).setMinutes((e.hora + e.dura) * 60) > Date.now() && porExtenso(), e.video && "No app, aqui fica o botão Entrar na reunião."];
    ficha = criar("div", "ficha");
    ficha.setAttribute("role", "status");
    ficha.append(criar("strong", "", e.titulo), ...[quando(e), ...linhas].filter(Boolean).map((t) => criar("div", "", t)));
    grade.append(ficha);
    origem = alvo;
    const g = grade.getBoundingClientRect(), b = alvo.getBoundingClientRect();
    const cabe = b.right - g.left + 8 + ficha.offsetWidth <= g.width;
    const x = cabe ? b.right - g.left + 8 : b.left - g.left - ficha.offsetWidth - 8;
    ficha.style.left = `${Math.max(8, Math.min(x, g.width - ficha.offsetWidth - 8))}px`;
    ficha.style.top = `${Math.max(8, Math.min(b.top - g.top, g.height - ficha.offsetHeight - 8))}px`;
  }

  // ---------- as visões ----------
  function emHoras(dias) {
    const agora = new Date();
    const lista = compromissos(dias[0], somar(dias.at(-1), 1));
    grade.style.setProperty("--dias", dias.length);
    const cab = criar("div", "cab"), topo = criar("div", "topo"), horas = criar("div", "horas");
    cab.append(criar("span"));
    horas.style.setProperty("--total", ATE - DE);
    for (let h = DE + 1; h < ATE; h++) {
      const t = criar("time", "", relogio(h)), linha = criar("hr");
      t.style.top = linha.style.top = `calc(var(--h) * ${h - DE})`;
      horas.append(t, linha);
    }
    dias.forEach((d, i) => {
      const ehHoje = igual(d, hoje());
      const c = criar("div", `${folga(d) ? "dom" : ""} ${ehHoje ? "hoje" : ""}`, diaCurto(d));
      c.append(criar("b", "", d.getDate()));
      cab.append(c);

      const coluna = criar("div", "dia");
      coluna.style.gridColumn = i + 2;
      for (const { e, coluna: n, total } of colunas(noDia(lista, d).filter((x) => x.hora !== null))) {
        const b = item(e);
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

    const ocupadas = []; // por linha do topo, os dias já tomados
    for (const e of lista.filter((x) => x.hora === null)) {
      const de = Math.max(0, dias.findIndex((d) => d >= e.inicio));
      const ate = dias.findLastIndex((d) => d < somar(e.inicio, e.dias));
      const meus = dias.map((_, i) => i).slice(de, ate + 1);
      let linha = 0;
      while (meus.some((i) => ocupadas[linha]?.has(i))) linha++;
      meus.forEach((i) => (ocupadas[linha] ??= new Set()).add(i));
      const b = item(e);
      b.style.gridArea = `${linha + 1} / ${de + 2} / auto / ${ate + 3}`;
      topo.append(b);
    }
    return [cab, topo, horas];
  }

  function emMes() {
    const de = domingo(mes1(data)), lista = compromissos(de, somar(de, 42));
    const folha = criar("div", "mes-todo");
    for (let i = 0; i < 7; i++) folha.append(criar("span", `nome ${i ? "" : "dom"}`, estreita.matches ? diaCurto(somar(de, i)) : diaLongo(somar(de, i))));
    for (let i = 0; i < 42; i++) {
      const d = somar(de, i), doDia = noDia(lista, d);
      const c = criar("div", `quadro ${d.getMonth() === data.getMonth() ? "" : "fora"} ${folga(d) ? "dom" : ""} ${igual(d, hoje()) ? "hoje" : ""}`);
      const numero = botao("", () => ir(d, "Dia"), criar("b", "", d.getDate() === 1 ? `1 ${mesCurto(d)}` : d.getDate()));
      numero.setAttribute("aria-label", `${diaInteiro(d)}, ${doDia.length === 1 ? "1 compromisso" : `${doDia.length} compromissos`}`);
      const cabem = doDia.length > 3 ? 2 : 3;
      c.append(numero);
      if (estreita.matches) numero.append(pontos(doDia));
      else for (const e of doDia.slice(0, cabem)) {
        const b = item(e, true);
        if (e.dias > 1) {
          const ultimo = igual(d, somar(e.inicio, e.dias - 1)), primeiro = igual(d, e.inicio);
          b.classList.toggle("vem", !primeiro && d.getDay() > 0);
          b.classList.toggle("vai", !ultimo && d.getDay() < 6);
        }
        c.append(b);
      }
      if (!estreita.matches && doDia.length > cabem) c.append(botao("mais-do-dia", () => ir(d, "Dia"), `mais ${doDia.length - cabem}`));
      folha.append(c);
    }
    return [folha];
  }
  function pontos(lista) {
    const p = criar("i", "pontos");
    for (const e of lista.slice(0, 3)) {
      const ponto = criar("i");
      ponto.style.background = agenda(e.agenda).cor;
      p.append(ponto);
    }
    return p;
  }

  /** O mês em miniatura, da lateral e da visão de ano. */
  function miniatura(primeiro, celula) {
    const m = criar("div", "mini"), de = domingo(primeiro);
    for (let i = 0; i < 7; i++) m.append(criar("span", "nome", diaCurto(somar(de, i))[0].toUpperCase()));
    for (let i = 0; i < 42; i++) {
      const d = somar(de, i), c = celula(d);
      c.className = `${d.getMonth() === primeiro.getMonth() ? "" : "fora"} ${folga(d) ? "dom" : ""} ${igual(d, hoje()) ? "hoje" : ""}`;
      m.append(c);
    }
    return m;
  }
  function emAno() {
    const ano = criar("div", "ano");
    for (let i = 0; i < 12; i++) {
      const m = new Date(data.getFullYear(), i, 1);
      const b = botao("", () => ir(m, "Mês"), criar("b", "", maiuscula(mes(m))), miniatura(m, (d) => criar("span", "", d.getDate())));
      b.setAttribute("aria-label", `Abrir ${mesAno(m)}`);
      ano.append(b);
    }
    return [ano];
  }

  function emAgenda() {
    const DIAS = 30, lista = compromissos(data, somar(data, DIAS)), rolo = criar("div", "rolo");
    rolo.tabIndex = 0;
    rolo.setAttribute("role", "region");
    rolo.setAttribute("aria-label", "Próximos 30 dias");
    for (let i = 0; i < DIAS; i++) {
      const d = somar(data, i), doDia = noDia(lista, d);
      if (!doDia.length && i) continue;
      rolo.append(criar("h3", folga(d) ? "dom" : "", nomeDoDia(d)));
      if (!doDia.length) rolo.append(criar("p", "", "Nada marcado"));
      for (const e of doDia) {
        const linha = criar("div", `marcado ${e.resposta ?? ""} ${e.tarefa?.feita ? "feita" : ""}`), textos = criar("div");
        linha.style.setProperty("--cor", agenda(e.agenda).cor);
        textos.append(criar("b", "", e.titulo), criar("span", "", e.tarefa ? situacao(e.tarefa) : e.feriado ? e.detalhe : e.hora === null ? "O dia todo" : `até ${relogio(e.hora + e.dura)}`));
        linha.append(criar("time", "", e.hora === null ? "dia" : relogio(e.hora)), textos);
        if (e.tarefa) {
          const b = botao("", () => concluir(e.tarefa), e.tarefa.feita ? "Reabrir" : "Concluir");
          b.setAttribute("aria-label", `${b.textContent} ${e.titulo}`);
          linha.append(b);
        }
        rolo.append(linha);
      }
    }
    return [rolo];
  }

  function titulo() {
    const fim = somar(domingo(data), 6), inicio = domingo(data);
    if (visao === "Dia") return formato({ day: "numeric", month: "long", year: "numeric" })(data);
    if (visao === "Mês") return mesAno(data);
    if (visao === "Ano") return String(data.getFullYear());
    if (visao === "Agenda") return [data, somar(data, 29)].map((d) => `${d.getDate()} de ${mesCurto(d)}`).join(" a ");
    if (inicio.getMonth() === fim.getMonth()) return mesAno(inicio);
    return `${mesCurto(inicio)}${inicio.getFullYear() === fim.getFullYear() ? "" : ` de ${inicio.getFullYear()}`} e ${mesCurto(fim)} de ${fim.getFullYear()}`;
  }

  // ---------- a lateral ----------
  const folhaDoDia = criar("div", "folha-do-dia"), lugarDoMini = criar("div", "lugar-do-mini"), nomeDoMini = criar("p"), rolagem = criar("div", "rolagem");
  function lateral() {
    const agora = new Date(), h = agora.getHours() + agora.getMinutes() / 60;
    const proximo = compromissos(hoje(), somar(hoje(), 7))
      .filter((e) => e.hora !== null && e.resposta !== "recusado" && !e.tarefa?.feita && (e.inicio > hoje() || e.hora + e.dura > h))
      .sort((a, b) => a.inicio - b.inicio || a.hora - b.hora)[0];
    const textos = criar("div");
    textos.append(criar("b", "", diaLongo(agora)));
    if (feriado(hoje())) textos.append(criar("em", feriado(hoje()).nacional ? "" : "fraco", feriado(hoje()).nome));
    if (proximo) {
      const falta = Math.round((proximo.inicio - hoje()) / 864e5), minutos = Math.ceil((proximo.hora - h) * 60);
      const em = falta === 1 ? `Amanhã, ${relogio(proximo.hora)}` : falta ? `${diaCurto(proximo.inicio)}, ${relogio(proximo.hora)}`
        : minutos <= 0 ? "Agora" : minutos < 60 ? `Em ${minutos} min` : `Às ${relogio(proximo.hora)}`;
      textos.append(criar("span", "", `${em}: ${proximo.titulo}`));
    }
    const corpo = criar("div", folga(hoje()) ? "dom" : "");
    corpo.append(criar("strong", "", agora.getDate()), textos);
    folhaDoDia.replaceChildren(criar("p", "", mesAno(agora)), corpo);

    const marcado = visao === "Dia" ? data : escolhido, dia = marcado && !igual(marcado, hoje()) ? marcado : null;
    const desde = dia ?? hoje();
    nomeDoMini.textContent = mesAno(mesDoMini);
    lugarDoMini.querySelector(".mini")?.remove();
    lugarDoMini.append(comPontos(mes1(mesDoMini), dia, (d) => {
      const b = botao("", () => ir(d, visao, d), String(d.getDate()));
      b.tabIndex = -1; // pelo teclado, a visão Dia e os botões de cima fazem o mesmo
      b.setAttribute("aria-label", diaInteiro(d));
      return b;
    }));
    rolagem.replaceChildren(listar(proximos(quantos, h, dia, compromissos(desde, mes1(desde, 2))), h, dia, (e, este) => {
      ajustar(false);
      abrir(e, este);
    }));
  }
  /** O mês com até três pontos por dia, um para cada evento. */
  function comPontos(primeiro, dia, celula) {
    const de = domingo(primeiro), lista = compromissos(de, somar(de, 42)).filter((e) => !e.tarefa && !e.feriado);
    return miniatura(primeiro, (d) => {
      const c = celula(d);
      c.dataset.n = Math.min(3, noDia(lista, d).length);
      if (dia && igual(d, dia)) c.dataset.escolhido = "";
      return c;
    });
  }

  // ---------- as configurações, no lugar da agenda ----------
  const ajustes = porId("ajustes");
  const engrenagem = botao("engrenagem", () => ajustar(!ajustando), icone("M3 6h7M14 6h3M3 14h3M10 14h7", "M12 4a2 2 0 1 0 0 4a2 2 0 1 0 0-4M8 12a2 2 0 1 0 0 4a2 2 0 1 0 0-4"), "Configurações");
  const sair = botao("volta", () => {
    ajustar(false);
    engrenagem.focus({ preventScroll: true });
  }, "←");
  function ajustar(mostrar) {
    if (mostrar === ajustando) return;
    ajustando = mostrar;
    fechar();
    porId("controles").hidden = grade.hidden = mostrar;
    ajustes.hidden = !mostrar;
    engrenagem.setAttribute("aria-expanded", mostrar);
    if (mostrar) sair.focus({ preventScroll: true });
  }
  function caixa(a, classe = "") {
    const c = criar("input", classe);
    c.type = "checkbox";
    c.checked = a.ligada;
    c.style.setProperty("--cor", a.cor);
    c.addEventListener("change", () => {
      a.ligada = c.checked;
      desenhar();
    });
    return c;
  }
  function montarAjustes() {
    const cartao = (...linhas) => {
      const c = criar("div", "ajuste");
      c.append(...linhas);
      return c;
    };
    const linha = (nome, nota, controle) => {
      const l = criar("label"), textos = criar("span");
      textos.append(criar("b", "", nome), criar("small", "", nota));
      l.append(textos, controle);
      return l;
    };
    const daConta = (c) => {
      const grupo = criar("fieldset", "ajuste"), nome = criar("legend"), letra = criar("i", "", c.email[0].toUpperCase()), caixas = criar("div", "caixas");
      const dela = agendas.filter((a) => a.conta === c);
      letra.style.background = dela[0].cor;
      letra.setAttribute("aria-hidden", "true");
      nome.append(letra, criar("b", "", c.email));
      if (c.principal) nome.append(criar("small", "", "Principal"));
      for (const a of dela) {
        const l = criar("label");
        l.append(caixa(a), a.nome);
        caixas.append(l);
      }
      grupo.append(nome, caixas);
      return grupo;
    };
    const chave = (id) => {
      const c = caixa(agenda(id), "chave");
      c.setAttribute("role", "switch");
      return c;
    };
    const numero = criar("select");
    for (let i = 1; i <= 10; i++) numero.append(new Option(i, i, false, i === quantos));
    numero.addEventListener("change", () => {
      quantos = Number(numero.value);
      desenhar();
    });
    const dosAlertas = criar("div", "alertas"), textos = criar("span"), lugar = criar("div");
    textos.append(criar("b", "", "Alertas"), criar("small", "", "Ficam no Google e valem também no celular. Mudam só nas suas agendas."));
    dosAlertas.append(textos, lugar);
    montarAlertas(lugar);
    const topo = criar("div", "cabeca");
    sair.setAttribute("aria-label", "Voltar para a agenda");
    topo.append(sair, criar("h3", "", "Configurações"));
    ajustes.append(
      topo,
      criar("h4", "", "Contas e agendas"), ...contas.filter((c) => c.email).map(daConta),
      criar("h4", "", "Compromissos"), cartao(dosAlertas, linha("Próximos compromissos", "Quantos aparecem na lateral e na janela compacta.", numero)),
      criar("h4", "", "Tarefas e feriados"), cartao(linha("Mostrar tarefas", "Elas ficam só neste computador.", chave("tarefas")), linha("Feriados nacionais", "A lista do Brasil.", chave("feriados"))),
    );
  }

  // ---------- desenho ----------
  function desenhar() {
    const foco = document.activeElement?.closest?.("#grade") && document.activeElement.getAttribute("aria-label");
    const rolado = grade.querySelector(".rolo")?.scrollTop ?? 0;
    fechar();
    porId("periodo").textContent = titulo();
    for (const b of porId("visoes").children) b.setAttribute("aria-pressed", b.textContent === visao);

    let semana = Array.from({ length: 7 }, (_, i) => somar(domingo(data), i));
    if (estreita.matches) {
      // No celular cabem três dias: os vizinhos de hoje, sempre com a quarta que a legenda cita.
      const meio = igual(domingo(data), domingo(hoje())) ? hoje().getDay() : 3;
      const de = Math.min(3, Math.max(1, meio - 1));
      semana = semana.slice(de, de + 3);
    }
    grade.className = `grade ${visao === "Dia" || visao === "Semana" ? "" : "solta"}`;
    grade.replaceChildren(...(visao === "Dia" ? emHoras([data]) : visao === "Semana" ? emHoras(semana) : visao === "Mês" ? emMes() : visao === "Ano" ? emAno() : emAgenda()));
    lateral();

    const atraso = porId("atraso");
    atraso.hidden = !semRede;
    atraso.textContent = semRede ? `Sem conexão com o Google. Mostrando a agenda como estava hoje às ${formato({ hour: "2-digit", minute: "2-digit" })(abertaEm)}.` : "";
    const rolo = grade.querySelector(".rolo");
    if (rolo) rolo.scrollTop = rolado;
    if (foco) [...grade.querySelectorAll("[aria-label]")].find((e) => e.getAttribute("aria-label") === foco)?.focus({ preventScroll: true });
  }
  function ir(nova, outra = visao, dia = null) {
    data = mesDoMini = nova;
    visao = outra;
    escolhido = dia;
    ajustar(false);
    desenhar();
  }
  function andar(passo) {
    if (visao === "Mês" || visao === "Ano") {
      const m = mes1(data, passo * (visao === "Ano" ? 12 : 1)); // 31 de janeiro vai para 28 de fevereiro
      return ir(new Date(m.getFullYear(), m.getMonth(), Math.min(data.getDate(), somar(mes1(m, 1), -1).getDate())));
    }
    ir(somar(data, passo * (visao === "Dia" ? 1 : 7)));
  }

  {
    const topo = criar("div", "topo-do-mini"), pe = criar("div", "pe");
    const seta = (passo, nome, sinal) => {
      const b = botao("", () => {
        mesDoMini = mes1(mesDoMini, passo);
        lateral();
      }, sinal);
      b.setAttribute("aria-label", nome);
      return b;
    };
    topo.append(nomeDoMini, seta(-1, "Mês anterior", "‹"), seta(1, "Próximo mês", "›"));
    lugarDoMini.append(topo);
    rolagem.tabIndex = 0;
    rolagem.setAttribute("role", "region");
    rolagem.setAttribute("aria-label", "Próximos compromissos");
    engrenagem.setAttribute("aria-expanded", false);
    engrenagem.setAttribute("aria-controls", "ajustes");
    pe.append(engrenagem);
    porId("lateral").append(folhaDoDia, lugarDoMini, rolagem, pe);
    montarAjustes();
  }
  for (const v of VISOES) {
    const b = botao("", () => ir(data, v), v);
    b.title = `${v} (${LETRAS[v]})`;
    porId("visoes").append(b);
  }
  // como no app, uma letra sozinha troca de visão, menos nas configurações, onde as listas procuram pela letra
  porId("janela").tabIndex = -1;
  porId("janela").addEventListener("keydown", (e) => {
    const i = VISOES.findIndex((v) => LETRAS[v] === e.key.toUpperCase());
    if (i < 0 || ajustando || e.ctrlKey || e.altKey || e.metaKey) return;
    ir(data, VISOES[i]);
    porId("visoes").children[i].focus({ preventScroll: true });
  });
  document.querySelectorAll("[data-ir]").forEach((b) =>
    b.addEventListener("click", () => (b.dataset.ir === "0" ? ir(hoje()) : andar(Number(b.dataset.ir)))),
  );
  rede.addEventListener("click", () => {
    semRede = !semRede;
    rede.textContent = semRede ? "Religar a internet" : "Desligar a internet";
    desenhar();
  });
  document.addEventListener("click", fechar);
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !ficha) return;
    const volta = origem;
    fechar();
    volta.focus();
  });
  estreita.addEventListener("change", desenhar);
  porId("janela").hidden = rede.hidden = false;
  desenhar();

  // ---------- a janela compacta, no canto do Windows: lá são sempre 08:50 de hoje ----------
  {
    const AGORA = 8 + 50 / 60, lista = compromissos(hoje(), mes1(hoje(), 2));
    const reuniao = { agenda: "empresa", titulo: "Reunião de equipe", inicio: hoje(), hora: 9, dura: 1, dias: 1, video: true };
    if (!noDia(lista, hoje()).some((e) => e.titulo === reuniao.titulo)) lista.push(reuniao); // a mesma da notificação
    const faixa = criar("p", "", mesAno(hoje()));
    faixa.append(icone("M12 5l-5 5l5 5"), icone("M8 5l5 5l-5 5"), icone("M11.5 4H16v4.5M16 4l-5 5M8.5 16H4v-4.5M4 16l5-5"));
    porId("compacta").append(faixa, comPontos(mes1(hoje()), null, (d) => criar("span", "", d.getDate())), listar(proximos(quantos, AGORA, null, lista), AGORA));
    porId("compacta").hidden = false;
    const canto = porId("canto");
    canto.setAttribute("aria-label", `${canto.getAttribute("aria-label")} Abaixo dela, a janela compacta do KronoDay, com o mês de hoje e os próximos ${quantos} compromissos e tarefas.`);
  }
}
