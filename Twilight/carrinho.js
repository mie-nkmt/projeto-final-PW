// ===== CARRINHO (usado em todas as páginas) =====
// Mostra o emoji 🛒 com contador na navbar e guarda os itens por conta.

function usuarioLogado() {
  return sessionStorage.getItem("signed") === "1";
}

// cada conta tem o seu carrinho
function chaveCarrinho() {
  return "twilight_carrinho_" + (sessionStorage.getItem("account") || "visitante");
}

function lerCarrinho() { // lista de { id, qtd }
  try { return JSON.parse(localStorage.getItem(chaveCarrinho())) || []; }
  catch (e) { return []; }
}

function salvarCarrinho(itens) {
  try { localStorage.setItem(chaveCarrinho(), JSON.stringify(itens)); } catch (e) {}
}

function contarCarrinho() { // total de itens (soma das quantidades)
  return usuarioLogado() ? lerCarrinho().reduce((total, i) => total + i.qtd, 0) : 0;
}

function atualizarContadorCarrinho() {
  const contador = document.getElementById("carrinhoContador");
  if (!contador) return;
  const total = contarCarrinho();
  contador.textContent = total;
  contador.classList.toggle("vazio", total === 0);
}

function adicionarAoCarrinho(idJogo) {
  const itens = lerCarrinho();
  const item = itens.find(i => i.id === idJogo);
  if (item) item.qtd += 1; else itens.push({ id: idJogo, qtd: 1 });
  salvarCarrinho(itens);
  atualizarContadorCarrinho();

  const botao = document.getElementById("navCarrinho"); // animaçãozinha no emoji
  if (botao) {
    botao.classList.remove("pulo");
    void botao.offsetWidth;
    botao.classList.add("pulo");
  }
}

// coloca o 🛒 na navbar (não aparece para o ADM)
document.addEventListener("DOMContentLoaded", () => {
  const caixa = document.getElementById("accountbox");
  if (!caixa || sessionStorage.getItem("admLog") === "1") return;

  const item = document.createElement("li");
  item.innerHTML =
    '<button type="button" class="nav-carrinho" id="navCarrinho" title="Carrinho" aria-label="Carrinho">' +
    '🛒<span class="carrinho-contador vazio" id="carrinhoContador">0</span></button>';
  // Quando o seu carrinho existir, é só descomentar e ajustar o caminho:
  // item.firstChild.addEventListener("click", () => { window.location.href = "../carrinho/index.html"; });
  caixa.insertBefore(item, caixa.firstChild);
  atualizarContadorCarrinho();
});

// mantém o número certo se o carrinho mudar em outra aba
window.addEventListener("storage", atualizarContadorCarrinho);