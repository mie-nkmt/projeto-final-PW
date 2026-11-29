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

function jogoNoCarrinho(idJogo) { // true se o jogo já está no carrinho
  return lerCarrinho().some(i => i.id === idJogo);
}

function adicionarAoCarrinho(idJogo) {
  const itens = lerCarrinho();
  if (itens.some(i => i.id === idJogo)) return false; // cada jogo só pode entrar uma vez
  itens.push({ id: idJogo, qtd: 1 });
  salvarCarrinho(itens);
  atualizarContadorCarrinho();

  const botao = document.getElementById("navCarrinho"); // animaçãozinha no emoji
  if (botao) {
    botao.classList.remove("pulo");
    void botao.offsetWidth;
    botao.classList.add("pulo");
  }
  return true;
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


// =====================================================================
// ===== INTERFACE DO CARRINHO (janela igual à do ADM) =================
// Usa funções do jogos.js (carregarJogos, precoFinal, formatarPreco, esc),
// então o jogos.js precisa estar carregado na página.
// =====================================================================

(function () {
  let modal = null;

  // cria a janela e os estilos só na primeira vez que o 🛒 é clicado
  function criarJanela() {
    const estilo = document.createElement("style");
    estilo.textContent = `
      #modal-carrinho { max-width: 560px; max-height: 92vh; overflow-y: auto; overscroll-behavior: contain; }
      .carrinho-lista {
        list-style: none; margin: 0 0 18px; padding: 0 6px 0 0;
        display: flex; flex-direction: column; gap: 12px;
        max-height: 50vh; overflow-y: auto; overscroll-behavior: contain; /* barra de rolagem interna */
      }
      .carrinho-item {
        display: flex; align-items: center; gap: 14px;
        padding: 10px 12px; border-radius: 10px;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(217, 160, 255, 0.25);
      }
      .carrinho-foto {
        width: 64px; height: 64px; flex-shrink: 0; border-radius: 8px;
        background: #1d0522 center / cover no-repeat;
      }
      .carrinho-nome { flex: 1; font-weight: bold; min-width: 0; overflow-wrap: anywhere; }
      .carrinho-preco { font-weight: bold; white-space: nowrap; }
      .btn-remover-jogo {
        position: relative; flex-shrink: 0;
        width: 34px; height: 34px; padding: 0;
        border: none; border-radius: 50%;
        background: #e5202e; cursor: pointer;
        transition: background 0.2s, transform 0.1s;
      }
      .btn-remover-jogo::before {           /* o travessão branco */
        content: ""; position: absolute; left: 50%; top: 50%;
        width: 16px; height: 3px; border-radius: 2px;
        background: #fff; transform: translate(-50%, -50%);
      }
      .btn-remover-jogo:hover { background: #ff3b49; }
      .btn-remover-jogo:active { transform: scale(0.92); }
      .carrinho-vazio { text-align: center; opacity: 0.8; margin: 20px 0 26px; }
      #btnFinalizarCompra:disabled { opacity: 0.45; cursor: not-allowed; }
    `;
    document.head.appendChild(estilo);

    modal = document.createElement("dialog");
    modal.id = "modal-carrinho";
    modal.innerHTML = `
      <h2>🛒 Meu carrinho</h2>
      <ul class="carrinho-lista" id="carrinhoLista"></ul>
      <p class="carrinho-vazio" id="carrinhoVazio" hidden>Seu carrinho está vazio.</p>
      <div class="form-botoes">
        <button type="button" class="btn-cancelar" id="btnContinuarComprando">Continuar comprando</button>
        <button type="button" class="btn-entrar" id="btnFinalizarCompra">Finalizar compra</button>
      </div>`;
    document.body.appendChild(modal);

    // remover um jogo
    modal.querySelector("#carrinhoLista").addEventListener("click", e => {
      const btn = e.target.closest(".btn-remover-jogo");
      if (!btn) return;
      const id = Number(btn.dataset.id);

      const restantes = lerCarrinho().filter(i => i.id !== id);
      salvarCarrinho(restantes);
      atualizarContadorCarrinho();               // contador diminui

      if (restantes.length === 0) modal.close(); // era o último: fecha a janela
      else renderizarCarrinho();                 // ainda tem jogo: continua aberta
    });

    // ao fechar (botão, Esc ou ao remover o último jogo), libera a rolagem da página
    modal.addEventListener("close", () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    });

    // continuar comprando: só fecha, sem alterar o carrinho
    modal.querySelector("#btnContinuarComprando").addEventListener("click", () => modal.close());

    // finalizar compra: ainda sem função
    modal.querySelector("#btnFinalizarCompra").addEventListener("click", () => {});
  }

  // desenha os jogos que estão no carrinho
  function renderizarCarrinho() {
    const jogos = carregarJogos();
    // junta cada item do carrinho com os dados do jogo (ignora jogos que o ADM já excluiu)
    const itens = lerCarrinho()
      .map(i => ({ item: i, jogo: jogos.find(j => j.id === i.id) }))
      .filter(x => x.jogo);

    modal.querySelector("#carrinhoLista").innerHTML = itens.map(({ jogo }) => `
      <li class="carrinho-item">
        <div class="carrinho-foto" ${jogo.imagem ? `style="background-image:url('${jogo.imagem}')"` : ""}></div>
        <span class="carrinho-nome">${esc(jogo.nome)}</span>
        <span class="carrinho-preco">${formatarPreco(precoFinal(jogo))}</span>
        <button type="button" class="btn-remover-jogo" data-id="${jogo.id}"
                title="Remover do carrinho" aria-label="Remover ${esc(jogo.nome)} do carrinho"></button>
      </li>`).join("");

    modal.querySelector("#carrinhoVazio").hidden = itens.length > 0;
    modal.querySelector("#btnFinalizarCompra").disabled = itens.length === 0;
  }

  // abre ao clicar no 🛒 da navbar (o botão é criado lá em cima, no DOMContentLoaded)
  document.addEventListener("click", e => {
    if (!e.target.closest("#navCarrinho")) return;

    if (typeof carregarJogos !== "function") {
      console.warn("Carrinho: carregue o jogos.js nesta página para abrir a janela.");
      return;
    }
    if (!modal) criarJanela();
    renderizarCarrinho();
    document.documentElement.style.overflow = "hidden"; // trava a página de trás
    document.body.style.overflow = "hidden";
    modal.showModal();
  });
})();