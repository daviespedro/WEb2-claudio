/* =====================================================================
   PAINEL DE SISTEMAS — script.js
   Cada estação usa: estrutura de decisão (if/else e switch),
   comando de repetição (for/while) e funções.
   ===================================================================== */

/* ---------------------- helpers gerais (funções) ---------------------- */

function formatBRL(valor) {
  if (isNaN(valor)) return "R$ 0,00";
  return "R$ " + valor.toFixed(2).replace(".", ",");
}

function getNumber(id) {
  const el = document.getElementById(id);
  return parseFloat(el.value);
}

function getText(id) {
  return document.getElementById(id).value.trim();
}

function showMsg(id, texto, ok) {
  const el = document.getElementById(id);
  el.textContent = texto;
  el.className = ok ? "msg ok" : "msg";
}

function codigoJaExiste(lista, codigo) {
  // comando de repetição: for
  for (let i = 0; i < lista.length; i++) {
    if (lista[i].codigo === codigo) return true;
  }
  return false;
}

function toggleEmpty(tableId, emptyId, tamanho) {
  document.getElementById(emptyId).style.display = tamanho > 0 ? "none" : "block";
}

/* =====================================================================
   ESTAÇÃO 01 — FRETE COM MÚLTIPLOS PEDIDOS
   ===================================================================== */
const ex1_pedidos = [];

function ex1_precoRegiao(regiao) {
  // estrutura de decisão: switch
  switch (regiao) {
    case "1": return 1.20;
    case "2": return 1.30;
    case "3": return 1.50;
    default: return 0;
  }
}

function ex1_nomeRegiao(regiao) {
  switch (regiao) {
    case "1": return "Sudeste";
    case "2": return "Sul";
    case "3": return "Centro-Oeste";
    default: return "-";
  }
}

function ex1_calcularPedido(dados) {
  const precoPeca = ex1_precoRegiao(dados.regiao);
  let valorPecas = dados.quantidade * precoPeca;

  // estrutura de decisão: if
  if (dados.quantidade > 1000) {
    const excedente = dados.quantidade - 1000;
    const desconto = excedente * precoPeca * 0.12;
    valorPecas -= desconto;
  }

  // 1 km consome 1 litro de combustível, então o custo do frete é
  // a distância (km) multiplicada pelo preço do LITRO do combustível
  const valorFrete = dados.distancia * dados.precoCombustivel;
  const rastreamento = dados.rastreamento ? 200 : 0;

  return valorPecas + valorFrete + rastreamento;
}

function ex1_renderTabela() {
  const tbody = document.querySelector("#ex1_table tbody");
  tbody.innerHTML = "";
  // comando de repetição: for
  for (let i = 0; i < ex1_pedidos.length; i++) {
    const p = ex1_pedidos[i];
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${p.codigo}</td><td>${ex1_nomeRegiao(p.regiao)}</td>
      <td>${p.quantidade}</td><td>${p.distancia} km</td>
      <td>${p.rastreamento ? "Sim" : "Não"}</td><td>${formatBRL(p.total)}</td>`;
    tbody.appendChild(tr);
  }
  toggleEmpty("ex1_table", "ex1_empty", ex1_pedidos.length);
}

document.getElementById("ex1_add").addEventListener("click", function () {
  const precoCombustivel = getNumber("ex1_preco_combustivel");
  const codigo = getText("ex1_codigo");
  const regiao = document.getElementById("ex1_regiao").value;
  const distancia = getNumber("ex1_distancia");
  const quantidade = getNumber("ex1_quantidade");
  const rastreamento = document.getElementById("ex1_rastreamento").checked;

  if (!codigo || isNaN(precoCombustivel) || isNaN(distancia) || isNaN(quantidade) || quantidade <= 0) {
    showMsg("ex1_msg", "Preencha todos os campos corretamente.");
    return;
  }
  if (codigoJaExiste(ex1_pedidos, codigo)) {
    showMsg("ex1_msg", "Já existe um pedido com este código.");
    return;
  }

  const dados = { codigo, regiao, distancia, quantidade, rastreamento, precoCombustivel };
  const total = ex1_calcularPedido(dados);
  ex1_pedidos.push({ ...dados, total });

  ex1_renderTabela();
  showMsg("ex1_msg", "Pedido adicionado.", true);
  document.getElementById("ex1_codigo").value = "";
  document.getElementById("ex1_distancia").value = "";
  document.getElementById("ex1_quantidade").value = "";
  document.getElementById("ex1_rastreamento").checked = false;
});

document.getElementById("ex1_report").addEventListener("click", function () {
  const out = document.getElementById("ex1_report_out");
  if (ex1_pedidos.length === 0) {
    out.innerHTML = `<p class="empty-hint">Nenhum pedido para gerar relatório.</p>`;
    return;
  }

  let somaTotal = 0;
  const totalPorRegiao = { "1": 0, "2": 0, "3": 0 };
  let maisCaro = ex1_pedidos[0];
  let maisBarato = ex1_pedidos[0];

  // comando de repetição: for
  for (let i = 0; i < ex1_pedidos.length; i++) {
    const p = ex1_pedidos[i];
    somaTotal += p.total;
    totalPorRegiao[p.regiao] += p.total;
    if (p.total > maisCaro.total) maisCaro = p;
    if (p.total < maisBarato.total) maisBarato = p;
  }

  const media = somaTotal / ex1_pedidos.length;

  out.innerHTML = `
    <div class="report__grid">
      <div class="report__card"><h4>Total de pedidos</h4><p>${ex1_pedidos.length}</p></div>
      <div class="report__card"><h4>Valor médio por pedido</h4><p>${formatBRL(media)}</p></div>
      <div class="report__card"><h4>Pedido mais caro</h4><p>${maisCaro.codigo}<span>${formatBRL(maisCaro.total)}</span></p></div>
      <div class="report__card"><h4>Pedido mais barato</h4><p>${maisBarato.codigo}<span>${formatBRL(maisBarato.total)}</span></p></div>
      <div class="report__card report__list">
        <h4>Total acumulado por região</h4>
        <ul>
          <li><b>Sudeste:</b> ${formatBRL(totalPorRegiao["1"])}</li>
          <li><b>Sul:</b> ${formatBRL(totalPorRegiao["2"])}</li>
          <li><b>Centro-Oeste:</b> ${formatBRL(totalPorRegiao["3"])}</li>
        </ul>
      </div>
    </div>`;
});

/* =====================================================================
   ESTAÇÃO 02 — FOLHA DE PAGAMENTO COM BÔNUS
   ===================================================================== */
const ex2_funcionarios = [];

function ex2_percentualHora(categoria, turno) {
  // estrutura de decisão: switch aninhado
  switch (categoria) {
    case "F":
      switch (turno) {
        case "M": return 0.10;
        case "V": return 0.15;
        case "N": return 0.20;
      }
      break;
    case "G":
      switch (turno) {
        case "M": return 0.30;
        case "V": return 0.35;
        case "N": return 0.40;
      }
      break;
  }
  return 0;
}

function ex2_auxilioAlimentacao(salarioInicial) {
  // estrutura de decisão: if / else if
  if (salarioInicial <= 800) return salarioInicial * 0.25;
  else if (salarioInicial <= 1200) return salarioInicial * 0.20;
  else return salarioInicial * 0.15;
}

function ex2_bonusDesempenho(nota, salarioInicial) {
  if (nota >= 9) return salarioInicial * 0.10;
  else if (nota >= 7) return salarioInicial * 0.05;
  else if (nota >= 5) return salarioInicial * 0.02;
  else return 0;
}

function ex2_faixaBonus(nota) {
  if (nota >= 9) return "10%";
  else if (nota >= 7) return "5%";
  else if (nota >= 5) return "2%";
  else return "nenhum";
}

function ex2_renderTabela() {
  const tbody = document.querySelector("#ex2_table tbody");
  tbody.innerHTML = "";
  for (let i = 0; i < ex2_funcionarios.length; i++) {
    const f = ex2_funcionarios[i];
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${f.codigo}</td><td>${f.categoria === "F" ? "Operacional" : "Gerente"}</td>
      <td>${f.turno}</td><td>${f.nota}</td><td>${formatBRL(f.salarioInicial)}</td>
      <td>${formatBRL(f.auxilio)}</td><td>${formatBRL(f.bonus)}</td><td>${formatBRL(f.salarioFinal)}</td>`;
    tbody.appendChild(tr);
  }
  toggleEmpty("ex2_table", "ex2_empty", ex2_funcionarios.length);
}

document.getElementById("ex2_add").addEventListener("click", function () {
  const salarioMin = getNumber("ex2_salario_min");
  const codigo = getText("ex2_codigo");
  const horas = getNumber("ex2_horas");
  const categoria = document.getElementById("ex2_categoria").value;
  const turno = document.getElementById("ex2_turno").value;
  const nota = getNumber("ex2_nota");

  if (!codigo || isNaN(salarioMin) || isNaN(horas) || horas <= 0) {
    showMsg("ex2_msg", "Preencha todos os campos corretamente.");
    return;
  }
  if (isNaN(nota) || nota < 0 || nota > 10) {
    showMsg("ex2_msg", "A avaliação de desempenho deve estar entre 0 e 10.");
    return;
  }
  if (codigoJaExiste(ex2_funcionarios, codigo)) {
    showMsg("ex2_msg", "Já existe um funcionário com este código.");
    return;
  }

  const percentual = ex2_percentualHora(categoria, turno);
  const salarioInicial = horas * percentual * salarioMin;
  const auxilio = ex2_auxilioAlimentacao(salarioInicial);
  const bonus = ex2_bonusDesempenho(nota, salarioInicial);
  const salarioFinal = salarioInicial + auxilio + bonus;

  ex2_funcionarios.push({ codigo, categoria, turno, nota, salarioInicial, auxilio, bonus, salarioFinal });

  ex2_renderTabela();
  showMsg("ex2_msg", "Funcionário adicionado.", true);
  document.getElementById("ex2_codigo").value = "";
  document.getElementById("ex2_horas").value = "";
  document.getElementById("ex2_nota").value = "";
});

document.getElementById("ex2_report").addEventListener("click", function () {
  const out = document.getElementById("ex2_report_out");
  if (ex2_funcionarios.length === 0) {
    out.innerHTML = `<p class="empty-hint">Nenhum funcionário para gerar relatório.</p>`;
    return;
  }

  let somaGeral = 0, somaF = 0, qtdF = 0, somaG = 0, qtdG = 0;
  let maior = ex2_funcionarios[0], menor = ex2_funcionarios[0];
  const faixas = { "10%": 0, "5%": 0, "2%": 0, "nenhum": 0 };

  for (let i = 0; i < ex2_funcionarios.length; i++) {
    const f = ex2_funcionarios[i];
    somaGeral += f.salarioFinal;

    if (f.categoria === "F") { somaF += f.salarioFinal; qtdF++; }
    else { somaG += f.salarioFinal; qtdG++; }

    if (f.salarioFinal > maior.salarioFinal) maior = f;
    if (f.salarioFinal < menor.salarioFinal) menor = f;

    faixas[ex2_faixaBonus(f.nota)]++;
  }

  const mediaGeral = somaGeral / ex2_funcionarios.length;
  const mediaF = qtdF > 0 ? somaF / qtdF : 0;
  const mediaG = qtdG > 0 ? somaG / qtdG : 0;

  out.innerHTML = `
    <div class="report__grid">
      <div class="report__card"><h4>Total de funcionários</h4><p>${ex2_funcionarios.length}</p></div>
      <div class="report__card"><h4>Média salarial geral</h4><p>${formatBRL(mediaGeral)}</p></div>
      <div class="report__card"><h4>Média — Operacionais</h4><p>${formatBRL(mediaF)}</p></div>
      <div class="report__card"><h4>Média — Gerentes</h4><p>${formatBRL(mediaG)}</p></div>
      <div class="report__card"><h4>Maior salário final</h4><p>${maior.codigo}<span>${maior.categoria} · ${maior.turno} · ${formatBRL(maior.salarioFinal)}</span></p></div>
      <div class="report__card"><h4>Menor salário final</h4><p>${menor.codigo}<span>${menor.categoria} · ${menor.turno} · ${formatBRL(menor.salarioFinal)}</span></p></div>
      <div class="report__card report__list">
        <h4>Funcionários por faixa de bônus</h4>
        <ul>
          <li><b>10%:</b> ${faixas["10%"]}</li>
          <li><b>5%:</b> ${faixas["5%"]}</li>
          <li><b>2%:</b> ${faixas["2%"]}</li>
          <li><b>Sem bônus:</b> ${faixas["nenhum"]}</li>
        </ul>
      </div>
    </div>`;
});

/* =====================================================================
   ESTAÇÃO 03 — CONTROLE DE PRODUÇÃO E ESTOQUE
   ===================================================================== */
const ex3_ordens = [];

function ex3_nomeTipo(tipo) {
  switch (tipo) {
    case "1": return "Padrão";
    case "2": return "Premium";
    case "3": return "Sob encomenda";
    default: return "-";
  }
}

function ex3_custoAjustado(tipo, custoBase) {
  switch (tipo) {
    case "1": return custoBase;
    case "2": return custoBase * 1.10;
    case "3": return custoBase * 1.20;
    default: return custoBase;
  }
}

function ex3_alerta(estoqueFinal) {
  if (estoqueFinal > 5000) return { texto: "Estoque alto", classe: "tag--warn" };
  else if (estoqueFinal < 500) return { texto: "Estoque crítico", classe: "tag--danger" };
  else return { texto: "Normal", classe: "tag--ok" };
}

function ex3_renderTabela() {
  const tbody = document.querySelector("#ex3_table tbody");
  tbody.innerHTML = "";
  for (let i = 0; i < ex3_ordens.length; i++) {
    const o = ex3_ordens[i];
    const a = ex3_alerta(o.estoqueFinal);
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${o.codigo}</td><td>${o.produto}</td><td>${ex3_nomeTipo(o.tipo)}</td>
      <td>${o.estoqueFinal}</td><td>${formatBRL(o.custoTotal)}</td>
      <td><span class="tag ${a.classe}">${a.texto}</span></td>`;
    tbody.appendChild(tr);
  }
  toggleEmpty("ex3_table", "ex3_empty", ex3_ordens.length);
}

document.getElementById("ex3_add").addEventListener("click", function () {
  const codigo = getText("ex3_codigo");
  const produto = getText("ex3_produto");
  const tipo = document.getElementById("ex3_tipo").value;
  const qtd = getNumber("ex3_qtd");
  const custoBase = getNumber("ex3_custo");
  const estoqueInicial = getNumber("ex3_estoque_inicial");

  if (!codigo || !produto || isNaN(qtd) || qtd <= 0 || isNaN(custoBase) || isNaN(estoqueInicial)) {
    showMsg("ex3_msg", "Preencha todos os campos corretamente.");
    return;
  }
  if (codigoJaExiste(ex3_ordens, codigo)) {
    showMsg("ex3_msg", "Já existe uma ordem com este código.");
    return;
  }

  const estoqueFinal = estoqueInicial + qtd;
  const custoUnitAjustado = ex3_custoAjustado(tipo, custoBase);
  const custoTotal = qtd * custoUnitAjustado;

  ex3_ordens.push({ codigo, produto, tipo, qtd, estoqueFinal, custoTotal });

  ex3_renderTabela();
  showMsg("ex3_msg", "Ordem adicionada.", true);
  document.getElementById("ex3_codigo").value = "";
  document.getElementById("ex3_produto").value = "";
  document.getElementById("ex3_qtd").value = "";
  document.getElementById("ex3_custo").value = "";
  document.getElementById("ex3_estoque_inicial").value = "";
});

document.getElementById("ex3_report").addEventListener("click", function () {
  const out = document.getElementById("ex3_report_out");
  if (ex3_ordens.length === 0) {
    out.innerHTML = `<p class="empty-hint">Nenhuma ordem para gerar relatório.</p>`;
    return;
  }

  let somaCusto = 0, alto = 0, critico = 0;
  const estoquePorTipo = { "1": 0, "2": 0, "3": 0 };
  const porProduto = {}; // { codigoProduto: { estoque, valor } }
  let maiorCusto = ex3_ordens[0], menorCusto = ex3_ordens[0];

  for (let i = 0; i < ex3_ordens.length; i++) {
    const o = ex3_ordens[i];
    somaCusto += o.custoTotal;
    estoquePorTipo[o.tipo] += o.estoqueFinal;

    const a = ex3_alerta(o.estoqueFinal);
    if (a.texto === "Estoque alto") alto++;
    else if (a.texto === "Estoque crítico") critico++;

    if (o.custoTotal > maiorCusto.custoTotal) maiorCusto = o;
    if (o.custoTotal < menorCusto.custoTotal) menorCusto = o;

    if (!porProduto[o.produto]) porProduto[o.produto] = { estoque: 0, valor: 0 };
    porProduto[o.produto].estoque += o.estoqueFinal;
    porProduto[o.produto].valor += o.custoTotal;
  }

  const media = somaCusto / ex3_ordens.length;

  let listaProdutos = "";
  // comando de repetição: for...in (percorre as chaves do objeto)
  for (const produto in porProduto) {
    listaProdutos += `<li><b>${produto}:</b> estoque final ${porProduto[produto].estoque} · investido ${formatBRL(porProduto[produto].valor)}</li>`;
  }

  out.innerHTML = `
    <div class="report__grid">
      <div class="report__card"><h4>Total de ordens</h4><p>${ex3_ordens.length}</p></div>
      <div class="report__card"><h4>Média de custo por ordem</h4><p>${formatBRL(media)}</p></div>
      <div class="report__card"><h4>Ordem de maior custo</h4><p>${maiorCusto.codigo}<span>${formatBRL(maiorCusto.custoTotal)}</span></p></div>
      <div class="report__card"><h4>Ordem de menor custo</h4><p>${menorCusto.codigo}<span>${formatBRL(menorCusto.custoTotal)}</span></p></div>
      <div class="report__card"><h4>Alertas de estoque</h4><p>${alto} alto <span>${critico} crítico</span></p></div>
      <div class="report__card"><h4>Estoque final por tipo</h4><p>${estoquePorTipo["1"]} / ${estoquePorTipo["2"]} / ${estoquePorTipo["3"]}<span>Padrão / Premium / Sob encomenda</span></p></div>
      <div class="report__card report__list">
        <h4>Consolidado por produto</h4>
        <ul>${listaProdutos}</ul>
      </div>
    </div>`;
});

/* =====================================================================
   ESTAÇÃO 04 — RESERVAS COM TARIFA DINÂMICA
   ===================================================================== */
const ex4_reservas = [];

function ex4_multiplicadorQuarto(tipo) {
  switch (tipo) {
    case "S": return 1.0;
    case "L": return 1.5;
    case "P": return 2.0;
    default: return 1.0;
  }
}

function ex4_acrescimoTemporada(temporada) {
  switch (temporada) {
    case "B": return 0;
    case "A": return 0.25;
    case "F": return 0.40;
    default: return 0;
  }
}

function ex4_nomeQuarto(t) {
  return t === "S" ? "Standard" : t === "L" ? "Luxo" : "Premium";
}
function ex4_nomeTemporada(t) {
  return t === "B" ? "Baixa" : t === "A" ? "Alta" : "Feriado";
}

function ex4_renderTabela() {
  const tbody = document.querySelector("#ex4_table tbody");
  tbody.innerHTML = "";
  for (let i = 0; i < ex4_reservas.length; i++) {
    const r = ex4_reservas[i];
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${r.codigo}</td><td>${ex4_nomeQuarto(r.tipo)}</td><td>${ex4_nomeTemporada(r.temporada)}</td>
      <td>${r.diarias}</td><td>${r.hospedes}</td><td>${r.cafeIncluso ? "Sim" : "Não"}</td>
      <td>${formatBRL(r.valorTotal)}</td>`;
    tbody.appendChild(tr);
  }
  toggleEmpty("ex4_table", "ex4_empty", ex4_reservas.length);
}

document.getElementById("ex4_add").addEventListener("click", function () {
  const diariaBase = getNumber("ex4_diaria_base");
  const valorCafe = getNumber("ex4_cafe");
  const codigo = getText("ex4_codigo");
  const tipo = document.getElementById("ex4_tipo").value;
  const temporada = document.getElementById("ex4_temporada").value;
  const diarias = getNumber("ex4_diarias");
  const hospedes = getNumber("ex4_hospedes");
  const cafeIncluso = document.getElementById("ex4_cafe_incluso").checked;

  if (!codigo || isNaN(diariaBase) || isNaN(valorCafe) || isNaN(diarias) || diarias <= 0 || isNaN(hospedes) || hospedes <= 0) {
    showMsg("ex4_msg", "Preencha todos os campos corretamente.");
    return;
  }
  if (codigoJaExiste(ex4_reservas, codigo)) {
    showMsg("ex4_msg", "Já existe uma reserva com este código.");
    return;
  }

  const diariaAjustada = diariaBase * ex4_multiplicadorQuarto(tipo) * (1 + ex4_acrescimoTemporada(temporada));
  const cafeTotal = cafeIncluso ? valorCafe * hospedes * diarias : 0;
  const valorTotal = diariaAjustada * diarias + cafeTotal;

  ex4_reservas.push({ codigo, tipo, temporada, diarias, hospedes, cafeIncluso, valorTotal });

  ex4_renderTabela();
  showMsg("ex4_msg", "Reserva adicionada.", true);
  document.getElementById("ex4_codigo").value = "";
  document.getElementById("ex4_diarias").value = "";
  document.getElementById("ex4_hospedes").value = "";
  document.getElementById("ex4_cafe_incluso").checked = false;
});

document.getElementById("ex4_report").addEventListener("click", function () {
  const out = document.getElementById("ex4_report_out");
  if (ex4_reservas.length === 0) {
    out.innerHTML = `<p class="empty-hint">Nenhuma reserva para gerar relatório.</p>`;
    return;
  }

  let somaTotal = 0, ocupacaoTotal = 0, comCafe = 0, semCafe = 0;
  const porTipo = { S: 0, L: 0, P: 0 };
  const porTemporada = { B: 0, A: 0, F: 0 };
  let maisCara = ex4_reservas[0], maisBarata = ex4_reservas[0];

  for (let i = 0; i < ex4_reservas.length; i++) {
    const r = ex4_reservas[i];
    somaTotal += r.valorTotal;
    ocupacaoTotal += r.diarias * r.hospedes;
    porTipo[r.tipo] += r.valorTotal;
    porTemporada[r.temporada] += r.valorTotal;

    if (r.cafeIncluso) comCafe++; else semCafe++;
    if (r.valorTotal > maisCara.valorTotal) maisCara = r;
    if (r.valorTotal < maisBarata.valorTotal) maisBarata = r;
  }

  const media = somaTotal / ex4_reservas.length;
  const mediaPorHospede = somaTotal / ocupacaoTotal;

  out.innerHTML = `
    <div class="report__grid">
      <div class="report__card"><h4>Total de reservas</h4><p>${ex4_reservas.length}</p></div>
      <div class="report__card"><h4>Valor médio por reserva</h4><p>${formatBRL(media)}</p></div>
      <div class="report__card"><h4>Reserva mais cara</h4><p>${maisCara.codigo}<span>${ex4_nomeQuarto(maisCara.tipo)} · ${ex4_nomeTemporada(maisCara.temporada)} · ${maisCara.hospedes} hóspedes · ${formatBRL(maisCara.valorTotal)}</span></p></div>
      <div class="report__card"><h4>Reserva mais barata</h4><p>${maisBarata.codigo}<span>${ex4_nomeQuarto(maisBarata.tipo)} · ${ex4_nomeTemporada(maisBarata.temporada)} · ${maisBarata.hospedes} hóspedes · ${formatBRL(maisBarata.valorTotal)}</span></p></div>
      <div class="report__card"><h4>Ocupação total</h4><p>${ocupacaoTotal}<span>diárias × hóspedes</span></p></div>
      <div class="report__card"><h4>Valor médio por hóspede</h4><p>${formatBRL(mediaPorHospede)}</p></div>
      <div class="report__card"><h4>Com / sem café</h4><p>${comCafe} / ${semCafe}</p></div>
      <div class="report__card report__list">
        <h4>Valor total por tipo de quarto</h4>
        <ul>
          <li><b>Standard:</b> ${formatBRL(porTipo.S)}</li>
          <li><b>Luxo:</b> ${formatBRL(porTipo.L)}</li>
          <li><b>Premium:</b> ${formatBRL(porTipo.P)}</li>
        </ul>
      </div>
      <div class="report__card report__list">
        <h4>Valor total por temporada</h4>
        <ul>
          <li><b>Baixa:</b> ${formatBRL(porTemporada.B)}</li>
          <li><b>Alta:</b> ${formatBRL(porTemporada.A)}</li>
          <li><b>Feriado:</b> ${formatBRL(porTemporada.F)}</li>
        </ul>
      </div>
    </div>`;
});

/* =====================================================================
   ESTAÇÃO 05 — TREINOS E RISCO DE LESÃO
   ===================================================================== */
const ex5_treinos = [];

function ex5_multiplicadorTipo(tipo) {
  switch (tipo) {
    case "F": return 1.5;
    case "T": return 1.2;
    case "E": return 1.0;
    default: return 1.0;
  }
}
function ex5_nomePosicao(p) {
  switch (p) {
    case "G": return "Goleiro";
    case "Z": return "Zagueiro";
    case "M": return "Meio-campo";
    case "A": return "Atacante";
  }
}
function ex5_nomeTipo(t) {
  return t === "F" ? "Físico" : t === "T" ? "Técnico" : "Estratégico";
}

function ex5_renderTabela() {
  const tbody = document.querySelector("#ex5_table tbody");
  tbody.innerHTML = "";
  for (let i = 0; i < ex5_treinos.length; i++) {
    const t = ex5_treinos[i];
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${t.codigo}</td><td>${t.jogador}</td><td>${ex5_nomePosicao(t.posicao)}</td>
      <td>${ex5_nomeTipo(t.tipo)}</td><td>${t.carga.toFixed(2)}</td>`;
    tbody.appendChild(tr);
  }
  toggleEmpty("ex5_table", "ex5_empty", ex5_treinos.length);
}

document.getElementById("ex5_add").addEventListener("click", function () {
  const codigo = getText("ex5_codigo");
  const jogador = getText("ex5_jogador");
  const posicao = document.getElementById("ex5_posicao").value;
  const tipo = document.getElementById("ex5_tipo").value;
  const duracao = getNumber("ex5_duracao");
  const intensidade = getNumber("ex5_intensidade");

  if (!codigo || !jogador || isNaN(duracao) || duracao <= 0) {
    showMsg("ex5_msg", "Preencha todos os campos corretamente.");
    return;
  }
  // estrutura de decisão + validação: while
  let intensidadeValida = intensidade;
  while (isNaN(intensidadeValida) || intensidadeValida < 1 || intensidadeValida > 10) {
    showMsg("ex5_msg", "A intensidade deve estar entre 1 e 10.");
    return;
  }
  if (codigoJaExiste(ex5_treinos, codigo)) {
    showMsg("ex5_msg", "Já existe um treino com este código.");
    return;
  }

  const carga = (duracao / 10) * intensidade * ex5_multiplicadorTipo(tipo);
  ex5_treinos.push({ codigo, jogador, posicao, tipo, duracao, intensidade, carga });

  ex5_renderTabela();
  showMsg("ex5_msg", "Treino adicionado.", true);
  document.getElementById("ex5_codigo").value = "";
  document.getElementById("ex5_jogador").value = "";
  document.getElementById("ex5_duracao").value = "";
  document.getElementById("ex5_intensidade").value = "";
});

document.getElementById("ex5_report").addEventListener("click", function () {
  const out = document.getElementById("ex5_report_out");
  if (ex5_treinos.length === 0) {
    out.innerHTML = `<p class="empty-hint">Nenhum treino para gerar relatório.</p>`;
    return;
  }

  const cargaMax = getNumber("ex5_carga_max");
  const porJogador = {}; // { nome: { carga, qtd, posicao } }
  const cargaPorTipo = { F: { soma: 0, qtd: 0 }, T: { soma: 0, qtd: 0 }, E: { soma: 0, qtd: 0 } };
  const porPosicao = { G: { qtd: 0, soma: 0 }, Z: { qtd: 0, soma: 0 }, M: { qtd: 0, soma: 0 }, A: { qtd: 0, soma: 0 } };

  for (let i = 0; i < ex5_treinos.length; i++) {
    const t = ex5_treinos[i];
    if (!porJogador[t.jogador]) porJogador[t.jogador] = { carga: 0, qtd: 0, posicao: t.posicao };
    porJogador[t.jogador].carga += t.carga;
    porJogador[t.jogador].qtd++;

    cargaPorTipo[t.tipo].soma += t.carga;
    cargaPorTipo[t.tipo].qtd++;

    porPosicao[t.posicao].qtd++;
    porPosicao[t.posicao].soma += t.carga;
  }

  let maiorNome = null, menorNome = null, risco = 0;
  let listaJogadores = "";
  // comando de repetição: for...in
  for (const nome in porJogador) {
    const j = porJogador[nome];
    if (maiorNome === null || j.carga > porJogador[maiorNome].carga) maiorNome = nome;
    if (menorNome === null || j.carga < porJogador[menorNome].carga) menorNome = nome;
    if (j.carga > cargaMax) risco++;
    listaJogadores += `<li><b>${nome}:</b> ${j.carga.toFixed(2)} pts em ${j.qtd} treino(s)${j.carga > cargaMax ? " — <span class='tag tag--danger'>risco</span>" : ""}</li>`;
  }

  let listaTipos = "";
  for (const t in cargaPorTipo) {
    const c = cargaPorTipo[t];
    const media = c.qtd > 0 ? c.soma / c.qtd : 0;
    listaTipos += `<li><b>${ex5_nomeTipo(t)}:</b> média de ${media.toFixed(2)} pts</li>`;
  }

  let listaPosicoes = "";
  for (const p in porPosicao) {
    const pos = porPosicao[p];
    const media = pos.qtd > 0 ? pos.soma / pos.qtd : 0;
    listaPosicoes += `<li><b>${ex5_nomePosicao(p)}:</b> ${pos.qtd} treino(s) · média ${media.toFixed(2)} pts</li>`;
  }

  out.innerHTML = `
    <div class="report__grid">
      <div class="report__card"><h4>Total de treinos</h4><p>${ex5_treinos.length}</p></div>
      <div class="report__card"><h4>Maior carga semanal</h4><p>${maiorNome}<span>${ex5_nomePosicao(porJogador[maiorNome].posicao)} · ${porJogador[maiorNome].qtd} treino(s) · ${porJogador[maiorNome].carga.toFixed(2)} pts</span></p></div>
      <div class="report__card"><h4>Menor carga semanal</h4><p>${menorNome}<span>${ex5_nomePosicao(porJogador[menorNome].posicao)} · ${porJogador[menorNome].qtd} treino(s) · ${porJogador[menorNome].carga.toFixed(2)} pts</span></p></div>
      <div class="report__card"><h4>Jogadores em risco de lesão</h4><p>${risco}<span>carga acima de ${isNaN(cargaMax) ? "?" : cargaMax} pts</span></p></div>
      <div class="report__card report__list"><h4>Jogadores</h4><ul>${listaJogadores}</ul></div>
      <div class="report__card report__list"><h4>Carga média por tipo de treino</h4><ul>${listaTipos}</ul></div>
      <div class="report__card report__list"><h4>Por posição</h4><ul>${listaPosicoes}</ul></div>
    </div>`;
});

/* =====================================================================
   ESTAÇÃO 06 — VENDAS, COMISSÕES E METAS
   ===================================================================== */
const ex6_vendas = [];

function ex6_nomeRegiao(r) {
  switch (r) {
    case "1": return "Norte";
    case "2": return "Nordeste";
    case "3": return "Sudeste";
    case "4": return "Sul";
  }
}

function ex6_bonusRegiao(r) {
  switch (r) {
    case "1": return 0.01;
    case "2": return 0.01;
    case "3": return 0;
    case "4": return 0.005;
    default: return 0;
  }
}

function ex6_bonusTipo(tipo) {
  return tipo === "PF" ? 0.02 : 0.03;
}

function ex6_renderTabela() {
  const tbody = document.querySelector("#ex6_table tbody");
  tbody.innerHTML = "";
  for (let i = 0; i < ex6_vendas.length; i++) {
    const v = ex6_vendas[i];
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${v.codigo}</td><td>${v.vendedor}</td><td>${ex6_nomeRegiao(v.regiao)}</td>
      <td>${v.tipoCliente}</td><td>${formatBRL(v.valor)}</td><td>${formatBRL(v.comissaoTotal)}</td>`;
    tbody.appendChild(tr);
  }
  toggleEmpty("ex6_table", "ex6_empty", ex6_vendas.length);
}

document.getElementById("ex6_add").addEventListener("click", function () {
  const percBase = getNumber("ex6_perc_base");
  const codigo = getText("ex6_codigo");
  const vendedor = getText("ex6_vendedor");
  const regiao = document.getElementById("ex6_regiao").value;
  const valor = getNumber("ex6_valor");
  const tipoCliente = document.getElementById("ex6_tipo_cliente").value;

  if (!codigo || !vendedor || isNaN(percBase) || isNaN(valor) || valor <= 0) {
    showMsg("ex6_msg", "Preencha todos os campos corretamente.");
    return;
  }
  if (codigoJaExiste(ex6_vendas, codigo)) {
    showMsg("ex6_msg", "Já existe uma venda com este código.");
    return;
  }

  const comissaoBase = valor * (percBase / 100);
  const bonusTipo = valor * ex6_bonusTipo(tipoCliente);
  const bonusRegiao = valor * ex6_bonusRegiao(regiao);
  const comissaoTotal = comissaoBase + bonusTipo + bonusRegiao;

  ex6_vendas.push({ codigo, vendedor, regiao, valor, tipoCliente, comissaoTotal });

  ex6_renderTabela();
  showMsg("ex6_msg", "Venda adicionada.", true);
  document.getElementById("ex6_codigo").value = "";
  document.getElementById("ex6_vendedor").value = "";
  document.getElementById("ex6_valor").value = "";
});

document.getElementById("ex6_report").addEventListener("click", function () {
  const out = document.getElementById("ex6_report_out");
  if (ex6_vendas.length === 0) {
    out.innerHTML = `<p class="empty-hint">Nenhuma venda para gerar relatório.</p>`;
    return;
  }

  const meta = getNumber("ex6_meta");
  const porRegiao = { "1": 0, "2": 0, "3": 0, "4": 0 };
  const porCliente = { PF: 0, PJ: 0 };
  const porVendedor = {}; // { codigo: { valorTotal, comissaoTotal, regiaoQtdComissao } }
  let somaComissao = 0;
  const comissaoPorRegiao = { "1": { soma: 0, qtd: 0 }, "2": { soma: 0, qtd: 0 }, "3": { soma: 0, qtd: 0 }, "4": { soma: 0, qtd: 0 } };

  for (let i = 0; i < ex6_vendas.length; i++) {
    const v = ex6_vendas[i];
    porRegiao[v.regiao] += v.valor;
    porCliente[v.tipoCliente] += v.valor;
    somaComissao += v.comissaoTotal;
    comissaoPorRegiao[v.regiao].soma += v.comissaoTotal;
    comissaoPorRegiao[v.regiao].qtd++;

    if (!porVendedor[v.vendedor]) porVendedor[v.vendedor] = { valorTotal: 0, comissaoTotal: 0 };
    porVendedor[v.vendedor].valorTotal += v.valor;
    porVendedor[v.vendedor].comissaoTotal += v.comissaoTotal;
  }

  let vendedorMaiorVenda = null, vendedorMaiorComissao = null, bateramMeta = 0;
  for (const cod in porVendedor) {
    const vd = porVendedor[cod];
    if (vendedorMaiorVenda === null || vd.valorTotal > porVendedor[vendedorMaiorVenda].valorTotal) vendedorMaiorVenda = cod;
    if (vendedorMaiorComissao === null || vd.comissaoTotal > porVendedor[vendedorMaiorComissao].comissaoTotal) vendedorMaiorComissao = cod;
    if (!isNaN(meta) && vd.valorTotal >= meta) bateramMeta++;
  }

  const comissaoMediaGeral = somaComissao / ex6_vendas.length;

  let listaComissaoRegiao = "";
  for (const r in comissaoPorRegiao) {
    const c = comissaoPorRegiao[r];
    const media = c.qtd > 0 ? c.soma / c.qtd : 0;
    listaComissaoRegiao += `<li><b>${ex6_nomeRegiao(r)}:</b> média ${formatBRL(media)}</li>`;
  }

  out.innerHTML = `
    <div class="report__grid">
      <div class="report__card"><h4>Total de vendas</h4><p>${ex6_vendas.length}</p></div>
      <div class="report__card"><h4>Comissão média geral</h4><p>${formatBRL(comissaoMediaGeral)}</p></div>
      <div class="report__card"><h4>Vendedor maior valor vendido</h4><p>${vendedorMaiorVenda}<span>${formatBRL(porVendedor[vendedorMaiorVenda].valorTotal)}</span></p></div>
      <div class="report__card"><h4>Vendedor maior comissão</h4><p>${vendedorMaiorComissao}<span>${formatBRL(porVendedor[vendedorMaiorComissao].comissaoTotal)}</span></p></div>
      <div class="report__card"><h4>Vendedores que bateram a meta</h4><p>${bateramMeta}<span>de ${Object.keys(porVendedor).length} vendedores</span></p></div>
      <div class="report__card report__list">
        <h4>Valor total por região</h4>
        <ul>
          <li><b>Norte:</b> ${formatBRL(porRegiao["1"])}</li>
          <li><b>Nordeste:</b> ${formatBRL(porRegiao["2"])}</li>
          <li><b>Sudeste:</b> ${formatBRL(porRegiao["3"])}</li>
          <li><b>Sul:</b> ${formatBRL(porRegiao["4"])}</li>
        </ul>
      </div>
      <div class="report__card report__list">
        <h4>Valor total por tipo de cliente</h4>
        <ul>
          <li><b>Pessoa Física:</b> ${formatBRL(porCliente.PF)}</li>
          <li><b>Pessoa Jurídica:</b> ${formatBRL(porCliente.PJ)}</li>
        </ul>
      </div>
      <div class="report__card report__list">
        <h4>Comissão média por região</h4>
        <ul>${listaComissaoRegiao}</ul>
      </div>
    </div>`;
});

/* =====================================================================
   NAVEGAÇÃO (menu fixo, responsivo, destaque da estação ativa)
   ===================================================================== */

const navToggle = document.getElementById("navToggle");
const mainNav = document.getElementById("mainNav");

navToggle.addEventListener("click", function () {
  mainNav.classList.toggle("open");
});

mainNav.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", function () {
    mainNav.classList.remove("open");
  });
});

const stations = document.querySelectorAll(".station");
const navLinks = document.querySelectorAll(".sidebar__nav a");

function highlightActiveStation() {
  let currentId = "";
  // comando de repetição: for
  for (let i = 0; i < stations.length; i++) {
    const rect = stations[i].getBoundingClientRect();
    if (rect.top <= 120) currentId = stations[i].id;
  }
  navLinks.forEach(function (link) {
    if (link.getAttribute("href") === "#" + currentId) link.classList.add("active");
    else link.classList.remove("active");
  });
}

window.addEventListener("scroll", highlightActiveStation);
highlightActiveStation();
