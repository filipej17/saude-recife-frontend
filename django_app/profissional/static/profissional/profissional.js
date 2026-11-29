document.querySelectorAll("[data-aba]").forEach((botao) => {
  botao.addEventListener("click", () => {
    document.querySelectorAll("[data-aba]").forEach((item) => item.classList.remove("ativa"));
    document.querySelectorAll(".painel-aba").forEach((painel) => painel.classList.remove("ativa"));
    botao.classList.add("ativa");
    document.getElementById(`painel-${botao.dataset.aba}`).classList.add("ativa");
  });
});

document.querySelectorAll("form[data-confirmacao]").forEach((form) => {
  form.addEventListener("submit", (evento) => {
    if (!window.confirm(form.dataset.confirmacao)) evento.preventDefault();
  });
});

document.querySelectorAll('.campo-seletor-localizado input[type="date"]').forEach((campo) => {
  const rotulo = campo.labels?.[0]?.textContent.trim().replace(/:\s*$/, "") || "Data";
  const obrigatorio = campo.required;
  const grupo = document.createElement("div");
  grupo.className = "seletor-data-pt";

  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "seletor-data-abrir";
  botao.id = `${campo.id}_abrir`;
  botao.setAttribute("aria-haspopup", "dialog");
  botao.setAttribute("aria-expanded", "false");
  botao.setAttribute("aria-required", String(obrigatorio));
  botao.setAttribute("aria-label", `${rotulo}: dd/mm/aaaa`);

  const textoData = document.createElement("span");
  const icone = document.createElement("span");
  icone.className = "icone-calendario";
  icone.setAttribute("aria-hidden", "true");
  botao.append(textoData, icone);

  const calendario = document.createElement("div");
  calendario.className = "calendario-pt";
  calendario.hidden = true;
  calendario.setAttribute("role", "dialog");
  calendario.setAttribute("aria-label", `Calendário: ${rotulo}`);

  const cabecalho = document.createElement("div");
  cabecalho.className = "calendario-pt-cabecalho";
  const anterior = document.createElement("button");
  anterior.type = "button";
  anterior.className = "calendario-pt-navegacao";
  anterior.setAttribute("aria-label", "Mês anterior");
  anterior.textContent = "‹";
  const tituloMes = document.createElement("strong");
  tituloMes.className = "calendario-pt-mes";
  tituloMes.setAttribute("aria-live", "polite");
  const seguinte = document.createElement("button");
  seguinte.type = "button";
  seguinte.className = "calendario-pt-navegacao";
  seguinte.setAttribute("aria-label", "Próximo mês");
  seguinte.textContent = "›";
  cabecalho.append(anterior, tituloMes, seguinte);

  const diasSemana = document.createElement("div");
  diasSemana.className = "calendario-pt-grade calendario-pt-semana";
  diasSemana.setAttribute("aria-hidden", "true");
  ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].forEach((dia) => {
    const nomeDia = document.createElement("span");
    nomeDia.textContent = dia;
    diasSemana.append(nomeDia);
  });

  const diasMes = document.createElement("div");
  diasMes.className = "calendario-pt-grade calendario-pt-dias";
  calendario.append(cabecalho, diasSemana, diasMes);
  grupo.append(botao, calendario);

  const erro = document.createElement("span");
  erro.className = "ajuda erro-calendario-pt";
  erro.textContent = "Selecione uma data.";
  erro.hidden = true;

  let mesVisivel;
  const dataSelecionada = () => {
    const partes = campo.value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return partes
      ? new Date(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3]))
      : null;
  };
  const atualizarBotao = () => {
    const selecionada = dataSelecionada();
    const texto = selecionada
      ? new Intl.DateTimeFormat("pt-BR").format(selecionada)
      : "dd/mm/aaaa";
    textoData.textContent = texto;
    botao.setAttribute("aria-label", `${rotulo}: ${texto}`);
    botao.classList.toggle("preenchido", Boolean(selecionada));
  };
  const renderizarMes = () => {
    const ano = mesVisivel.getFullYear();
    const mes = mesVisivel.getMonth();
    const nomeMes = new Intl.DateTimeFormat("pt-BR", {
      month: "long",
      year: "numeric",
    }).format(mesVisivel);
    tituloMes.textContent = nomeMes.charAt(0).toLocaleUpperCase("pt-BR") + nomeMes.slice(1);
    diasMes.replaceChildren();

    const primeiroDia = new Date(ano, mes, 1).getDay();
    const quantidadeDias = new Date(ano, mes + 1, 0).getDate();
    for (let espaco = 0; espaco < primeiroDia; espaco += 1) {
      const vazio = document.createElement("span");
      vazio.setAttribute("aria-hidden", "true");
      diasMes.append(vazio);
    }

    const selecionada = dataSelecionada();
    for (let dia = 1; dia <= quantidadeDias; dia += 1) {
      const data = new Date(ano, mes, dia);
      const valor = `${ano}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
      const botaoDia = document.createElement("button");
      botaoDia.type = "button";
      botaoDia.className = "calendario-pt-dia";
      botaoDia.textContent = String(dia);
      botaoDia.setAttribute(
        "aria-label",
        new Intl.DateTimeFormat("pt-BR", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(data),
      );
      if (selecionada && valor === campo.value) {
        botaoDia.classList.add("selecionado");
        botaoDia.setAttribute("aria-pressed", "true");
      }
      botaoDia.addEventListener("click", () => {
        campo.value = valor;
        campo.dispatchEvent(new Event("input", { bubbles: true }));
        campo.dispatchEvent(new Event("change", { bubbles: true }));
        atualizarBotao();
        erro.hidden = true;
        botao.removeAttribute("aria-invalid");
        calendario.hidden = true;
        botao.setAttribute("aria-expanded", "false");
        botao.focus();
      });
      diasMes.append(botaoDia);
    }
  };
  const fecharCalendario = () => {
    calendario.hidden = true;
    botao.setAttribute("aria-expanded", "false");
  };

  anterior.addEventListener("click", () => {
    mesVisivel = new Date(mesVisivel.getFullYear(), mesVisivel.getMonth() - 1, 1);
    renderizarMes();
  });
  seguinte.addEventListener("click", () => {
    mesVisivel = new Date(mesVisivel.getFullYear(), mesVisivel.getMonth() + 1, 1);
    renderizarMes();
  });
  botao.addEventListener("click", () => {
    const selecionada = dataSelecionada() || new Date();
    mesVisivel = new Date(selecionada.getFullYear(), selecionada.getMonth(), 1);
    renderizarMes();
    const espacoAbaixo = window.innerHeight - botao.getBoundingClientRect().bottom;
    calendario.classList.toggle(
      "acima",
      espacoAbaixo < 320 && botao.getBoundingClientRect().top > 320,
    );
    calendario.hidden = false;
    botao.setAttribute("aria-expanded", "true");
  });
  calendario.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") {
      fecharCalendario();
      botao.focus();
    }
  });
  document.addEventListener("click", (evento) => {
    if (!grupo.contains(evento.target)) fecharCalendario();
  });
  campo.addEventListener("change", atualizarBotao);
  campo.form?.addEventListener("submit", (evento) => {
    if (obrigatorio && !campo.value) {
      evento.preventDefault();
      erro.hidden = false;
      botao.setAttribute("aria-invalid", "true");
      botao.focus();
    }
  });

  atualizarBotao();
  grupo.append(calendario);
  campo.before(grupo);
  campo.after(erro);
  campo.classList.add("substituido-por-calendario-pt");
  campo.required = false;
  if (campo.labels?.[0]) campo.labels[0].htmlFor = botao.id;

  const textoLocalizado = campo.parentElement.querySelector('[data-formato-seletor="data"]');
  if (textoLocalizado) textoLocalizado.hidden = true;
});

document.querySelectorAll('.campo-seletor-localizado input[type="time"]').forEach((campo) => {
  const rotulo = campo.labels?.[0]?.textContent.trim().replace(/:\s*$/, "") || "Horario";
  const grupo = document.createElement("div");
  grupo.className = "seletor-hora-24h";
  grupo.setAttribute("role", "group");
  grupo.setAttribute("aria-label", `${rotulo} em formato 24 horas`);

  const criarSelect = (descricao, valores, marcador) => {
    const seletor = document.createElement("select");
    seletor.setAttribute("aria-label", `${rotulo} - ${descricao}`);
    seletor.required = true;

    const opcaoVazia = document.createElement("option");
    opcaoVazia.value = "";
    opcaoVazia.textContent = marcador;
    opcaoVazia.selected = true;
    seletor.append(opcaoVazia);

    valores.forEach((valor) => {
      const opcao = document.createElement("option");
      opcao.value = valor;
      opcao.textContent = valor;
      seletor.append(opcao);
    });

    return seletor;
  };

  const seletorHora = criarSelect(
    "hora",
    Array.from({ length: 24 }, (_, hora) => String(hora).padStart(2, "0")),
    "Hora",
  );
  const seletorMinuto = criarSelect(
    "minuto",
    Array.from({ length: 60 }, (_, minuto) => String(minuto).padStart(2, "0")),
    "Minuto",
  );
  seletorHora.id = `${campo.id}_hora`;
  seletorMinuto.id = `${campo.id}_minuto`;
  if (campo.labels?.[0]) campo.labels[0].htmlFor = seletorHora.id;

  const valorInicial = campo.value.match(/^(\d{2}):(\d{2})$/);
  if (valorInicial) {
    seletorHora.value = valorInicial[1];
    seletorMinuto.value = valorInicial[2];
  }

  const atualizarCampo = () => {
    campo.value = seletorHora.value && seletorMinuto.value
      ? `${seletorHora.value}:${seletorMinuto.value}`
      : "";
    campo.dispatchEvent(new Event("input", { bubbles: true }));
    campo.dispatchEvent(new Event("change", { bubbles: true }));
  };
  seletorHora.addEventListener("change", atualizarCampo);
  seletorMinuto.addEventListener("change", atualizarCampo);

  grupo.append(seletorHora, seletorMinuto);
  campo.before(grupo);
  campo.classList.add("substituido-por-seletor-24h");
  campo.required = false;

  const textoLocalizado = campo.parentElement.querySelector('[data-formato-seletor="hora"]');
  if (textoLocalizado) textoLocalizado.hidden = true;
});

document.querySelectorAll("[data-formato-seletor]").forEach((texto) => {
  const campo = texto.previousElementSibling;
  const atualizarTexto = () => {
    const valor = campo.value;
    texto.textContent = valor
      ? texto.dataset.formatoSeletor === "data"
        ? valor.replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$3/$2/$1")
        : valor.slice(0, 5)
      : texto.dataset.formatoSeletor === "data"
        ? "dd/mm/aaaa"
        : "HH:MM";
    texto.classList.toggle("preenchido", Boolean(valor));
  };

  campo.addEventListener("input", atualizarTexto);
  campo.addEventListener("change", atualizarTexto);
  atualizarTexto();
});

const abaInicial = new URLSearchParams(window.location.search).get("aba");
if (abaInicial === "horarios") {
  document.querySelector('[data-aba="horarios"]')?.click();
}
