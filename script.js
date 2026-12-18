// ===== 1. Pegando os elementos do HTML =====
const selectEstado = document.getElementById("select-estado");
const selectMunicipio = document.getElementById("select-municipio");
const loading = document.getElementById("loading");
const erro = document.getElementById("erro");
const detalhes = document.getElementById("detalhes-localidade");

// Endereço base da API do IBGE
const API = "https://servicodados.ibge.gov.br/api/v1/localidades";

// Guarda os municípios do estado escolhido (para achar o município depois)
let municipios = [];

// ===== 2. Funções auxiliares =====
function mostrarLoading(ligado) {
  loading.classList.toggle("hidden", !ligado);
}

function mostrarErro(mensagem) {
  erro.textContent = mensagem;
  erro.classList.remove("hidden");
}

function limparErro() {
  erro.classList.add("hidden");
}

// ===== 3. Carregar os estados =====
async function carregarEstados() {
  try {
    limparErro();
    const resposta = await fetch(`${API}/estados?orderBy=nome`);
    if (!resposta.ok) throw new Error("Falha na requisição");
    const estados = await resposta.json();

    estados.forEach((uf) => {
      const option = document.createElement("option");
      option.value = uf.sigla;
      option.textContent = uf.nome;
      selectEstado.appendChild(option);
    });
  } catch (e) {
    mostrarErro("Não foi possível carregar os estados. Tente novamente mais tarde.");
  }
}

// ===== 4. Carregar os municípios do estado escolhido =====
async function carregarMunicipios(sigla) {
  try {
    limparErro();
    mostrarLoading(true);
    detalhes.classList.add("hidden");

    const resposta = await fetch(`${API}/estados/${sigla}/municipios`);
    if (!resposta.ok) throw new Error("Falha na requisição");
    municipios = await resposta.json();

    selectMunicipio.innerHTML = '<option value="" selected disabled>Selecione um município</option>';
    municipios.forEach((m) => {
      const option = document.createElement("option");
      option.value = m.id;
      option.textContent = m.nome;
      selectMunicipio.appendChild(option);
    });

    selectMunicipio.disabled = false;
  } catch (e) {
    mostrarErro("Não foi possível carregar os municípios. Tente novamente mais tarde.");
  } finally {
    mostrarLoading(false); // roda sempre, dando certo ou errado
  }
}

// ===== 5. Mostrar o card de detalhes =====
function mostrarDetalhes(idMunicipio) {
  // Procura na lista o município com o id escolhido
  const m = municipios.find((item) => item.id == idMunicipio);
  const uf = m.microrregiao.mesorregiao.UF;

  document.getElementById("detalhe-nome").textContent = m.nome;
  document.getElementById("detalhe-codigo").textContent = m.id;
  document.getElementById("detalhe-uf").textContent = uf.sigla;
  document.getElementById("detalhe-estado").textContent = uf.nome;
  document.getElementById("detalhe-regiao").textContent = uf.regiao.nome;
  document.getElementById("detalhe-mesorregiao").textContent = m.microrregiao.mesorregiao.nome;
  document.getElementById("detalhe-microrregiao").textContent = m.microrregiao.nome;

  detalhes.classList.remove("hidden");
}

// ===== 6. Eventos =====
document.addEventListener("DOMContentLoaded", carregarEstados);

selectEstado.addEventListener("change", () => {
  carregarMunicipios(selectEstado.value);
});

selectMunicipio.addEventListener("change", () => {
  mostrarDetalhes(selectMunicipio.value);
});