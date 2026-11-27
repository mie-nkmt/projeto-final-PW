(function () {
  const container = document.getElementById("catalogo-jogos");
  const inputPesquisa = document.getElementById("input-pesquisa");
  const selectCategoria = document.getElementById("select-categoria");
  const modal = document.getElementById("modal-detalhe");
  const btnCarrinho = document.getElementById("det-carrinho");
  let jogoAberto = null; // jogo que está na janela de detalhes
  let listaDeJogos = carregarJogos();

  // estilo do botão cinza (quando o jogo já está no carrinho)
  const estiloBtn = document.createElement("style");
  estiloBtn.textContent = `
    .btn-carrinho.ja-adicionado, .btn-carrinho.ja-adicionado:hover {
      background: #6b6b6b !important;
      color: #d0d0d0 !important;
      cursor: not-allowed !important;
      transform: none !important;
      box-shadow: none !important;
    }`;
  document.head.appendChild(estiloBtn);

  selectCategoria.innerHTML = '<option value="todos">Todas as categorias</option>' +
    Object.entries(CATEGORIAS).map(([v, t]) => `<option value="${v}">${t}</option>`).join("");

  function precoHtml(j) {
    if (j.desconto > 0) {
      return `<s class="preco-antigo">${formatarPreco(j.preco)}</s> <span class="preco-novo">${formatarPreco(precoFinal(j))}</span>`;
    }
    return `<span class="preco-novo">${formatarPreco(j.preco)}</span>`;
  }

  function renderizar(jogos) {
    container.innerHTML = "";
    if (jogos.length === 0) {
      container.innerHTML = '<p class="sem-resultados">Nenhum jogo encontrado.</p>';
      return;
    }
    jogos.forEach(j => {
      const card = document.createElement("article");
      card.className = "cat-card";
      card.dataset.id = j.id;
      card.innerHTML = `
        <div class="cat-capa">
          ${j.desconto > 0 ? `<span class="cat-selo">-${j.desconto}%</span>` : ""}
        </div>
        <div class="cat-info">
          <h3>${esc(j.nome)}</h3>
          <p class="cat-genero">${esc(CATEGORIAS[j.categoria] || j.categoria)}</p>
          <p class="cat-preco">${precoHtml(j)}</p>
        </div>`;
      if (j.imagem) card.querySelector(".cat-capa").style.backgroundImage = `url("${j.imagem}")`;
      card.addEventListener("click", () => abrirDetalhe(j));
      container.appendChild(card);
    });
  }

  function abrirDetalhe(j) {
    const $ = id => document.getElementById(id);
    jogoAberto = j;
    atualizarBotaoCarrinho();
    $("det-capa").style.backgroundImage = j.imagem ? `url("${j.imagem}")` : "none";
    $("det-nome").textContent = j.nome;
    $("det-cat").textContent = CATEGORIAS[j.categoria] || j.categoria;
    $("det-desc").textContent = j.descricao || "Sem descrição.";
    const itens = [["Plataforma", j.plataforma], ["Desenvolvedora", j.desenvolvedora],
                   ["Lançamento", j.lancamento ? j.lancamento.split("-").reverse().join("/") : ""],
                   ["Classificação", j.classificacao]].filter(i => i[1]);
    $("det-lista").innerHTML = itens.map(i => `<li><strong>${i[0]}:</strong> ${esc(i[1])}</li>`).join("");
    $("det-preco").innerHTML = precoHtml(j);
    modal.showModal();
  }
  document.getElementById("det-fechar").addEventListener("click", () => modal.close());

  // ---------- botão "Adicionar ao carrinho" ----------
  // Se o jogo já está no carrinho, o botão fica cinza e avisa. Senão, aparece normal.
  function atualizarBotaoCarrinho() {
    btnCarrinho.classList.remove("adicionado");
    if (jogoAberto && usuarioLogado() && jogoNoCarrinho(jogoAberto.id)) {
      btnCarrinho.textContent = "✔ O jogo já foi adicionado";
      btnCarrinho.classList.add("ja-adicionado");
    } else {
      btnCarrinho.textContent = "🛒 Adicionar ao carrinho";
      btnCarrinho.classList.remove("ja-adicionado");
    }
  }

  btnCarrinho.addEventListener("click", () => {
    if (!jogoAberto) return;

    if (!usuarioLogado()) { // sem login: manda para a tela de login
      window.alert("Entre na sua conta para adicionar jogos ao carrinho.");
      window.location.href = "../login/index.html";
      return;
    }

    if (jogoNoCarrinho(jogoAberto.id)) return; // já está lá: o botão cinza não faz nada

    adicionarAoCarrinho(jogoAberto.id);
    btnCarrinho.textContent = "✔ Adicionado!";
    btnCarrinho.classList.add("adicionado");
    setTimeout(atualizarBotaoCarrinho, 1200); // depois vira o botão cinza
  });

  function filtrarJogos() {
    const termo = inputPesquisa.value.toLowerCase().trim();
    const cat = selectCategoria.value;
    renderizar(listaDeJogos.filter(j =>
      j.nome.toLowerCase().includes(termo) && (cat === "todos" || j.categoria === cat)));
  }

  inputPesquisa.addEventListener("input", filtrarJogos);
  selectCategoria.addEventListener("change", filtrarJogos);
  document.getElementById("btn-buscar").addEventListener("click", filtrarJogos);

  // Atualiza sozinho se o ADM cadastrar enquanto o catálogo está aberto em outra aba
  window.addEventListener("storage", e => {
    if (e.key === CHAVE_JOGOS) { listaDeJogos = carregarJogos(); filtrarJogos(); }
  });

  renderizar(listaDeJogos);
})();