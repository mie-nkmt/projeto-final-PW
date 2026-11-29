(function () {
  if (sessionStorage.getItem("admLog") !== "1") {
    window.alert("Acesso restrito ao administrador.");
    window.location.href = "../login/index.html";
    return;
  }

  const $ = id => document.getElementById(id);
  let jogos = carregarJogos();
  let editandoId = null;
  let imagemAtual = "";

  const modal = $("modal-jogo");
  const form = $("form-jogo");
  const chkDestaque = $("destaque"); // CORREÇÃO 1: pode não existir no HTML (aí o destaque fica como está)

  $("categoria").innerHTML = '<option value="">Selecione...</option>' +
    Object.entries(CATEGORIAS).map(([v, t]) => `<option value="${v}">${t}</option>`).join("");

  $("btnSair").addEventListener("click", () => sessionStorage.clear());

  function redimensionar(arquivo, maxLado = 600) {
    return new Promise((resolve, reject) => {
      const leitor = new FileReader();
      leitor.onerror = reject;
      leitor.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const escala = Math.min(1, maxLado / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * escala);
          c.height = Math.round(img.height * escala);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", 0.8));
        };
        img.src = leitor.result;
      };
      leitor.readAsDataURL(arquivo);
    });
  }

  function mostrarPrevia(src) {
    $("previa").hidden = !src;
    $("fotoTexto").hidden = !!src;
    $("btnRemoverFoto").hidden = !src;
    $("fotoBox").classList.toggle("com-foto", !!src);
    if (src) $("previa").src = src; else $("previa").removeAttribute("src");
  }

  $("btnRemoverFoto").addEventListener("click", () => {
    imagemAtual = "";
    $("foto").value = "";
    mostrarPrevia("");
  });

  $("foto").addEventListener("change", async () => {
    const arquivo = $("foto").files[0];
    if (!arquivo) return;
    try {
      imagemAtual = await redimensionar(arquivo);
      mostrarPrevia(imagemAtual);
    } catch (e) {
      window.alert("Não foi possível ler essa imagem.");
      $("foto").value = "";
    }
  });

  function atualizarPrecoFinal() {
    const preco = parseFloat($("preco").value) || 0;
    const desc = Math.min(100, Math.max(0, parseFloat($("desconto").value) || 0));
    $("precoFinal").textContent = formatarPreco(precoFinal({ preco, desconto: desc }));
  }
  $("preco").addEventListener("input", atualizarPrecoFinal);
  $("desconto").addEventListener("input", atualizarPrecoFinal);

  const campos = ["nome", "descricao", "categoria", "classificacao", "preco",
                  "desconto", "plataforma", "desenvolvedora", "lancamento"];

  function abrirModal(jogo) {
    form.reset();
    mostrarErro([]);
    ["nome", "categoria", "preco"].forEach(c => $(c).classList.remove("campo-erro"));
    editandoId = jogo ? jogo.id : null;
    imagemAtual = jogo ? jogo.imagem : "";
    $("modal-titulo").textContent = jogo ? "Editar jogo" : "Novo jogo";
    if (jogo) {
      campos.forEach(c => { $(c).value = jogo[c]; });
      if (chkDestaque) chkDestaque.checked = !!jogo.destaque; // CORREÇÃO 2: era $("destaque").checked = ...
    } else {
      $("desconto").value = 0;
    }
    mostrarPrevia(imagemAtual);
    atualizarPrecoFinal();
    modal.showModal();
  }

  $("btnNovo").addEventListener("click", () => abrirModal(null));
  $("btnCancelar").addEventListener("click", () => modal.close());

  function mostrarErro(erros) {
    $("formErro").hidden = erros.length === 0;
    $("formErro").innerHTML = erros.length
      ? "<strong>Falta um detalhe:</strong><ul>" + erros.map(t => `<li>${t}</li>`).join("") + "</ul>"
      : "";
  }

  function salvarFormulario() {
    const dados = {
      nome: $("nome").value.trim(),
      descricao: $("descricao").value.trim(),
      categoria: $("categoria").value,
      classificacao: $("classificacao").value,
      preco: parseFloat($("preco").value),
      desconto: Math.min(100, Math.max(0, parseFloat($("desconto").value) || 0)),
      plataforma: $("plataforma").value.trim(),
      desenvolvedora: $("desenvolvedora").value.trim(),
      lancamento: $("lancamento").value,
      imagem: imagemAtual
      // CORREÇÃO 3: a linha "destaque: $("destaque").checked" saiu daqui
    };
    // sem a caixinha no HTML: jogo novo = false; ao editar, mantém o valor que já tinha
    if (chkDestaque) dados.destaque = chkDestaque.checked;
    else if (editandoId === null) dados.destaque = false;

    const erros = [];
    ["nome", "categoria", "preco"].forEach(c => $(c).classList.remove("campo-erro"));
    if (!dados.nome) { erros.push("Digite o nome do jogo."); $("nome").classList.add("campo-erro"); }
    if (!dados.categoria) { erros.push("Escolha uma categoria."); $("categoria").classList.add("campo-erro"); }
    if (isNaN(dados.preco) || dados.preco < 0) { erros.push("Digite um preço válido (pode ser 0)."); $("preco").classList.add("campo-erro"); }
    mostrarErro(erros);
    if (erros.length) return;

    const antes = jogos.slice();
    if (editandoId === null) {
      const novoId = jogos.reduce((m, j) => Math.max(m, j.id), 0) + 1;
      jogos.push({ id: novoId, ...dados });
    } else {
      jogos = jogos.map(j => j.id === editandoId ? { ...j, ...dados } : j);
    }

    if (!salvarJogos(jogos)) {
      jogos = antes;
      window.alert("Não coube no armazenamento do navegador. Tente uma imagem menor ou exclua algum jogo.");
      return;
    }
    modal.close();
    render();
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    try {
      salvarFormulario();
    } catch (err) {
      console.error(err);
      window.alert("Erro ao salvar: " + err.message);
    }
  });

  function render() {
    $("resumo").textContent = "Jogos cadastrados: " + jogos.length;
    $("vazio").hidden = jogos.length > 0;
    $("tabela").innerHTML = jogos.map(j => `
      <tr>
        <td>${j.imagem ? `<img class="miniatura" src="${j.imagem}" alt="">` : '<span class="miniatura sem-foto">—</span>'}</td>
        <td><strong>${esc(j.nome)}</strong>${j.destaque ? ' <span class="tag-destaque">★</span>' : ""}</td>
        <td>${esc(CATEGORIAS[j.categoria] || j.categoria)}</td>
        <td>${formatarPreco(j.preco)}</td>
        <td>${j.desconto}%</td>
        <td class="valor-final">${formatarPreco(precoFinal(j))}</td>
        <td class="acoes">
          <button type="button" class="btn-tab" data-acao="editar" data-id="${j.id}">Editar</button>
          <button type="button" class="btn-tab btn-excluir" data-acao="excluir" data-id="${j.id}">Excluir</button>
        </td>
      </tr>`).join("");
  }

  $("tabela").addEventListener("click", e => {
    const btn = e.target.closest("button[data-acao]");
    if (!btn) return;
    const jogo = jogos.find(j => j.id === Number(btn.dataset.id));
    if (!jogo) return;
    if (btn.dataset.acao === "editar") {
      abrirModal(jogo);
    } else if (window.confirm(`Excluir "${jogo.nome}"?`)) {
      jogos = jogos.filter(j => j.id !== jogo.id);
      salvarJogos(jogos);
      render();
    }
  });

  render();
})();