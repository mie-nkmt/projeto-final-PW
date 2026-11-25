const listaDeJogos = [
  { id: 1, titulo: "Cavalheiro Vazio", categoria: "combate", imagem: "jogo.png", link: "#jogo1" },
  { id: 2, titulo: "TGA 67", categoria: "acao", imagem: "jogo.png", link: "#jogo2" },
  { id: 3, titulo: "Cruza a Rua", categoria: "corrida", imagem: "jogo.png", link: "#jogo3" },
  { id: 4, titulo: "O Sacrifício de Isaac", categoria: "acao", imagem: "jogo.png", link: "#jogo4" }
];

const containerCatalogo = document.getElementById('catalogo-jogos');
const inputPesquisa = document.getElementById('input-pesquisa');
const selectCategoria = document.getElementById('select-categoria');

function renderizarCatalogo(jogos) {
  containerCatalogo.innerHTML = '';

  if (jogos.length === 0) {
    containerCatalogo.innerHTML = '<p class="sem-resultados">Nenhum jogo encontrado.</p>';
    return;
  }

  jogos.forEach(jogo => {
    const card = document.createElement('div');
    card.classList.add('card-jogo');
    card.dataset.id = jogo.id;

    if (jogo.imagem) {
      card.style.backgroundImage = `url('${jogo.imagem}')`;
    }

    const info = document.createElement('div');
    info.classList.add('card-info');
    info.textContent = jogo.titulo;

    card.addEventListener('click', () => {
      console.log(`Você clicou no: ${jogo.titulo} (ID: ${jogo.id})`);
    });

    card.appendChild(info);
    containerCatalogo.appendChild(card);
  });
}

function filtrarJogos() {
  const termoBusca = inputPesquisa.value.toLowerCase().trim();
  const categoriaSelecionada = selectCategoria.value;

  const jogosFiltrados = listaDeJogos.filter(jogo => {
    const bateTexto = jogo.titulo.toLowerCase().includes(termoBusca);
    const bateCategoria = categoriaSelecionada === 'todos' || jogo.categoria === categoriaSelecionada;
    
    return bateTexto && bateCategoria;
  });

  renderizarCatalogo(jogosFiltrados);
}

inputPesquisa.addEventListener('input', filtrarJogos);
selectCategoria.addEventListener('change', filtrarJogos);

renderizarCatalogo(listaDeJogos);