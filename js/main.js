
const btn = document.querySelector(".menu-btn");
const menu = document.querySelector(".menu");

function toggleMenu(abrir) {
  const aberto = typeof abrir === "boolean" ? abrir : !document.body.classList.contains("menu-open");
  document.body.classList.toggle("menu-open", aberto);
  btn.setAttribute("aria-expanded", aberto);
}

btn.addEventListener("click", () => toggleMenu());
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggleMenu(false)));

// Clicar fora do menu fecha
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target) && !btn.contains(e.target)) toggleMenu(false);
});

const EXTENSOES = ["png", "jpg", "jpeg", "webp"];

function tentarOutraExtensao(img) {
  const m = (img.getAttribute("src") || "").match(/^(.*)\.([A-Za-z]+)$/);
  if (!m) return;
  const i = parseInt(img.dataset.tent || "0", 10);
  const proximas = EXTENSOES.filter((e) => e !== m[2].toLowerCase());
  if (i >= proximas.length) return;
  img.dataset.tent = i + 1;
  img.src = m[1] + "." + proximas[i];
}

document.querySelectorAll("img").forEach((img) => {
  img.addEventListener("error", () => tentarOutraExtensao(img));
  if (img.complete && img.naturalWidth === 0) tentarOutraExtensao(img);
});

const fotos = Array.from(document.querySelectorAll(".galeria img"));

if (fotos.length) {
  const lb = document.createElement("div");
  lb.className = "lightbox";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-label", "Foto em tela cheia");
  lb.innerHTML = `
    <button class="lb-btn lb-fechar" aria-label="Fechar">&times;</button>
    <button class="lb-btn lb-prev" aria-label="Foto anterior">&larr;</button>
    <img alt="">
    <button class="lb-btn lb-next" aria-label="Próxima foto">&rarr;</button>
    <div class="lb-conta"></div>`;
  document.body.appendChild(lb);

  const lbImg = lb.querySelector("img");
  const lbConta = lb.querySelector(".lb-conta");
  let atual = 0;

  function mostrar(i) {
    atual = (i + fotos.length) % fotos.length;
    lbImg.src = fotos[atual].currentSrc || fotos[atual].src;
    lbImg.alt = fotos[atual].alt;
    lbConta.textContent = (atual + 1) + " / " + fotos.length;
  }
  function abrir(i) {
    mostrar(i);
    lb.classList.add("aberto");
    document.body.classList.add("lb-open");
  }
  function fechar() {
    lb.classList.remove("aberto");
    document.body.classList.remove("lb-open");
  }

  fotos.forEach((f, i) => f.addEventListener("click", () => abrir(i)));

  lb.querySelector(".lb-fechar").addEventListener("click", fechar);
  lb.querySelector(".lb-prev").addEventListener("click", (e) => { e.stopPropagation(); mostrar(atual - 1); });
  lb.querySelector(".lb-next").addEventListener("click", (e) => { e.stopPropagation(); mostrar(atual + 1); });
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target === lbImg) fechar(); });

  document.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("aberto")) return;
    if (e.key === "Escape") fechar();
    if (e.key === "ArrowLeft") mostrar(atual - 1);
    if (e.key === "ArrowRight") mostrar(atual + 1);
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggleMenu(false);
});

const EMAIL = "gabryellimaum@gmail.com";

const form = document.querySelector("#form-contato");
if (form) {
  const aviso = document.querySelector("#aviso");
  const enviar = form.querySelector("button");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

 
    enviar.disabled = true;
    aviso.textContent = "Enviando...";

    try {
      const resp = await fetch("https://formsubmit.co/ajax/" + EMAIL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!resp.ok) throw new Error();
      form.reset();
      aviso.textContent = "Mensagem enviada. Obrigado.";
    } catch (err) {
      aviso.textContent = "Não foi possível enviar agora. Tente de novo em instantes.";
    }
    enviar.disabled = false;
  });
}