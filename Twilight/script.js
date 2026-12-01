const accountbox = document.getElementById("accountbox");
const buttonbox = document.getElementById("buttonbox");
const adminbtn = document.getElementById("admin-btn");
const btnLog = document.getElementById("btnLog");
const btnSign = document.getElementById("btnSign");

const emailLog = document.getElementById("emailLog");
const senhaLog = document.getElementById("senhaLog");

const userSign = document.getElementById("userSign");
const emailSign = document.getElementById("emailSign");
const senhaSign = document.getElementById("senhaSign");
const senhaConfSign = document.getElementById("senhaConfSign");

let signed = sessionStorage.getItem("signed");
let admLog = sessionStorage.getItem("admLog");
let account = sessionStorage.getItem("account");

// CONTA
function signlog() { 
if (signed === "1" && buttonbox && accountbox && adminbtn) {
    {
        buttonbox.remove();

        const user = document.createElement("p");
        user.textContent = account;
        user.classList.add("user");

        const pfp = document.createElement("img");
        pfp.classList.add("pfp");
        if (admLog === "1")
        {
            pfp.src = "../img/icons/user/adm.png";
        } else {
            pfp.src = "../img/icons/user/common.png";
            adminbtn.remove();
        }

        const logoutbtn = document.createElement("img");
        logoutbtn.src = "../img/icons/logout.png";
        logoutbtn.classList.add("logout");
        logoutbtn.id = "logout";

        logoutbtn.addEventListener("click", logout);

        accountbox.appendChild(pfp);
        accountbox.appendChild(user);
        accountbox.appendChild(logoutbtn);
    }
} else {
        adminbtn.remove();
    }
}

// LOGOUT
function logout() {
    sessionStorage.setItem("signed", "0");
    sessionStorage.setItem("admLog", "0");
    sessionStorage.setItem("account", "");

    window.top.location.href = "../index.html";
}

// LOGIN
function login() {

    if (!emailLog || !senhaLog) return;

    if (emailLog.value === "twilightADM" &&
        senhaLog.value === "admin123") {

        sessionStorage.setItem("signed", "1");
        sessionStorage.setItem("admLog", "1");
        sessionStorage.setItem("account", "twilightADM");

        window.parent.location.href = "../adm/index.html";

    } else {
        window.alert("Usuário ou senha incorretos");
    }
}

// CADASTRO
function signup() {

    if (!userSign || !emailSign || !senhaSign || !senhaConfSign) return;

    if (
        userSign.value === "" ||
        emailSign.value === "" ||
        senhaSign.value === "" ||
        senhaConfSign.value === ""
    ) {
        window.alert("Dados não preenchidos");
        return;
    }

    if (userSign.value === "twilightADM") {
        window.alert("Usuário já cadastrado");
        return;
    }

    if (senhaSign.value !== senhaConfSign.value) {
        window.alert("As senhas não coincidem");
        return;
    }

    sessionStorage.setItem("account", userSign.value);
    sessionStorage.setItem("signed", "1");

    window.parent.location.reload();
}

// IFRAME

function abrirModal(id) {
    document.getElementById(id).style.display = "block";
}

function fecharModal(id) {

    document.getElementById(id).style.display = "none";

    let iframe;

    if (id === "modal-login") {
        iframe = document.getElementById("iframeL");
    }

    if (id === "modal-cadastro") {
        iframe = document.getElementById("iframeS");
    }

    if (iframe) {
        iframe.src = iframe.src;
    }
}

window.onclick = function(event) {
    if (event.target.classList.contains("modal-container")) {
        fecharModal(event.target.id);
    }
}

document.addEventListener("DOMContentLoaded", signlog);

if (btnLog) {
    btnLog.addEventListener("click", login);
}

if (btnSign) {
    btnSign.addEventListener("click", signup);
}

(function () {
  const MAX_DESTAQUES = 3;
  const container = document.querySelector("#mais-vendidos .jogos-row");
  if (!container || typeof carregarJogos !== "function") return;

  const htmlOriginal = container.innerHTML;

  const estilo = document.createElement("style");
  estilo.textContent = `
    .jogos-row.poucos { display: flex; justify-content: center; }
    .jogos-row.poucos .card-jogo { flex: 0 1 320px; }
    .jogos-row .card-jogo[data-id] { cursor: pointer; }
    #modal-precisa-login { max-width: 420px; text-align: center; }
    #modal-precisa-login p { margin: 0 0 18px; line-height: 1.5; opacity: 0.9; }
    #modal-precisa-login .form-botoes { justify-content: center; flex-wrap: wrap; }`;
  document.head.appendChild(estilo);

  function caminhoImagem(src) {
    if (!src) return "";
    if (/^(data:|https?:|\/)/.test(src)) return src;
    if (src.startsWith("../")) return src.slice(3); 
    return "catalogo/" + src;                      
  }

  function precoHtml(j) {
    if (j.desconto > 0) {
      return `<s class="preco-antigo">${formatarPreco(j.preco)}</s> ${formatarPreco(precoFinal(j))}`;
    }
    return formatarPreco(j.preco);
  }

  function desenhar() {
    const destaques = carregarJogos()
      .filter(j => j.destaque)
      .sort((a, b) => a.id - b.id)   // ranking: menor ID aparece primeiro
      .slice(0, MAX_DESTAQUES);

    if (destaques.length === 0) {    // nenhum destaque: mantém os cards fixos do HTML
      container.innerHTML = htmlOriginal;
      container.classList.remove("poucos");
      return;
    }

    container.innerHTML = destaques.map((j, i) => `
      <article class="card-jogo" data-id="${j.id}">
        <div class="jogo-capa capa-${i + 1}"><span class="rank">${i + 1}</span></div>
        <div class="jogo-info">
          <h3>${esc(j.nome)}</h3>
          <p class="jogo-genero">${esc(CATEGORIAS[j.categoria] || j.categoria)}</p>
          <p class="jogo-preco">${precoHtml(j)}</p>
        </div>
      </article>`).join("");

    // coloca a imagem do jogo na capa (se não tiver imagem, fica o degradê de antes)
    container.querySelectorAll(".jogo-capa").forEach((capa, i) => {
      const src = caminhoImagem(destaques[i].imagem);
      if (!src) return;
      capa.style.backgroundImage = `url("${src}")`;
      capa.style.backgroundSize = "cover";
      capa.style.backgroundPosition = "center";
      capa.style.backgroundRepeat = "no-repeat";
    });

    container.classList.toggle("poucos", destaques.length < MAX_DESTAQUES);
  }

  // ---------- clique no card: abre o jogo no catálogo (só se estiver logado) ----------
  let janelaLogin = null;

  function pedirLogin() {
    if (!janelaLogin) {
      janelaLogin = document.createElement("dialog");
      janelaLogin.id = "modal-precisa-login";
      janelaLogin.innerHTML = `
        <h2>Entre para continuar</h2>
        <p>Para ver os detalhes do jogo você precisa estar logado. Ainda não tem conta? É rapidinho!</p>
        <div class="form-botoes">
          <button type="button" class="btn-cancelar" id="plAgoraNao">Agora não</button>
          <button type="button" class="btn-cancelar" id="plCadastrar">Cadastrar-se</button>
          <button type="button" class="btn-entrar" id="plEntrar">Entrar</button>
        </div>`;
      document.body.appendChild(janelaLogin);

      // usa as janelas de login e cadastro que já existem na página (abrirModal está no script.js)
      const abrir = (id, plano) => {
        janelaLogin.close();
        if (typeof abrirModal === "function") abrirModal(id);
        else window.location.href = plano;
      };
      janelaLogin.querySelector("#plAgoraNao").addEventListener("click", () => janelaLogin.close());
      janelaLogin.querySelector("#plEntrar").addEventListener("click", () => abrir("modal-login", "login/index.html"));
      janelaLogin.querySelector("#plCadastrar").addEventListener("click", () => abrir("modal-signup", "cadastro/index.html"));
    }
    janelaLogin.showModal();
  }

  container.addEventListener("click", e => {
    const card = e.target.closest(".card-jogo[data-id]"); // os cards fixos de reserva não têm data-id
    if (!card) return;
    if (sessionStorage.getItem("signed") === "1") {        // está logado?
      window.location.href = "catalogo/index.html?jogo=" + card.dataset.id;
    } else {
      pedirLogin();
    }
  });

  desenhar();

  // se o ADM mexer nos jogos com a home aberta em outra aba, atualiza sozinho
  window.addEventListener("storage", e => { if (e.key === CHAVE_JOGOS) desenhar(); });
})();