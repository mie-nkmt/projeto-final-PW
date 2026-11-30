const CHAVE_JOGOS = "twilight_jogos";

const CATEGORIAS = {
  acao: "Ação", combate: "Combate", corrida: "Corrida",
  rpg: "RPG", terror: "Terror", esportes: "Esportes", puzzle: "Puzzle", mistery: "Mistério",
  singleplayer:"Um jogador",  multiplayer: "Multijogador"
};

const JOGOS_INICIAIS = [
  { id: 1, nome: "P.O.U - Against The World", categoria: "acao", imagem: "../img/banners/P.O.U.png", destaque: true },
  { id: 2, nome: "Steamborn", categoria: "combate", imagem: "../img/banners/Steamborn.png", destaque: false },
  { id: 3, nome: "Cruza a Rua", categoria: "corrida", imagem: "../catalogo/jogo.png", destaque: false },
  { id: 4, nome: "O Sacrifício de Isaac", categoria: "acao", imagem: "../catalogo/jogo.png", destaque: false }
].map(j => ({
  descricao: "", preco: 49.9, desconto: 0, plataforma: "", desenvolvedora: "",
  lancamento: "", classificacao: "Livre", ...j
}));

function salvarJogos(lista) {
  try { localStorage.setItem(CHAVE_JOGOS, JSON.stringify(lista)); return true; }
  catch (e) { return false; } 
}

function carregarJogos() {
  try {
    const salvo = localStorage.getItem(CHAVE_JOGOS);
    if (salvo !== null) return JSON.parse(salvo);
  } catch (e) {}
  salvarJogos(JOGOS_INICIAIS);
  return JOGOS_INICIAIS.slice();
}

function precoFinal(j) {
  return Math.round(j.preco * (1 - j.desconto / 100) * 100) / 100;
}

function formatarPreco(v) {
  return Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function esc(texto) { 
  const d = document.createElement("div");
  d.textContent = texto == null ? "" : texto;
  return d.innerHTML;
}