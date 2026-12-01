const CHAVE_JOGOS = "twilight_jogos";

const CATEGORIAS = {
  acao: "Ação", combate: "Combate", corrida: "Corrida",
  rpg: "RPG", terror: "Terror", esportes: "Esportes", puzzle: "Puzzle", mistery: "Mistério",
  fps: "FPS", aventura: "Aventura"
};

const JOGOS_INICIAIS = [
  { id: 1, nome: "P.O.U - Against The World", categoria: "acao", imagem: "../img/banners/P.O.U.png", destaque: true,
    descricao: "É tiro, porrada e bomba! Jogue como P.O.U e enfrente hordas de inimigos enquanto desbrava em uma aventura por diversos níveis recheados até o talo de adrenalina!",
    preco: 34.99, desconto: 20, plataforma: "PC", desenvolvedora: "Laura Mie", lancamento: "2026-11-27", classificacao: "14" },

  { id: 2, nome: "Steamborn", categoria: "combate", imagem: "../img/banners/Steamborn.png", destaque: true, 
    descricao: "Uma robô acorda após um longo tempo adormecida, mas logo, a chama de sua alma a chama. Explore o vasto mundo inspirado na era vitoriana e em jogos como Hollow Knight e Nine Sols.",
    preco: 39.99, desconto: 10, plataforma: "PC", desenvolvedora: "Rellie Samp", lancamento: "2026-10-31", classificacao: "12" },
  { id: 3, nome: "Don't Wake Me", categoria: "puzzle", imagem: "../img/banners/DWM.png", destaque: true,
    descricao: "Por favor, não me acorde! Resolva enigmas nesse jogo inspirado em Baba Is You, onde as suas ações mudam o mundo em sua volta. Literalmente.",
    preco: 28.99, desconto: 0, plataforma: "PC", desenvolvedora: "Rellie Samp", lancamento: "2026-11-20", classificacao: "Livre"  }
].map(j => ({
 ...j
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