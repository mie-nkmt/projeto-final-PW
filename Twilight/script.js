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