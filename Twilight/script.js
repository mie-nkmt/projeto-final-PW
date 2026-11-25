//signed = 0;       //Desativa o comentario pra ativar e reiniciar a variável
//admLog = 0;       //Desativa o comentario pra ativar e reiniciar a variável

const accountbox = document.getElementById("accountbox");
const buttonbox = document.getElementById("buttonbox");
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

// CONTA NO CANTO DA TELA
function signlog() { // Retira o botão de LOGIN e CADASTRO se "signed" = 1
if (signed === "1") {
    {
        buttonbox.remove();

        const user = document.createElement("p");
        user.textContent = account;
        user.classList.add("user");

        accountbox.appendChild(user);
    }
}
}

// PÁGINA DE LOGIN
function login() {

    if (!emailLog || !senhaLog) return;

    if (emailLog.value === "twilightADM" &&
        senhaLog.value === "admin123") {

        sessionStorage.setItem("signed", "1");
        sessionStorage.setItem("admLog", "1");

        window.location.href = "../catalogo/index.html";

    } else {
        window.alert("Usuário ou senha incorretos");
    }
}

// PÁGINA DE CADASTRO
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

    window.location.href = "../catalogo/index.html";
}

document.addEventListener("DOMContentLoaded", signlog);

if (btnLog) {
    btnLog.addEventListener("click", login);
}

if (btnSign) {
    btnSign.addEventListener("click", signup);
}