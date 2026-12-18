// Katalog va saqlangan tanlovlar
function el(id) {
  return document.getElementById(id);
}
const cards = document.querySelectorAll(".card");
const tabs = document.querySelectorAll(".tab");
let group = "Barchasi";
let saved = false;
function clean(text) {
  return text
    .toLowerCase()
    .replace(/['’‘ʻʼ]/g, "")
    .trim();
}
function draw() {
  let count = 0;
  let names = [];
  let query = clean(el("search").value);
  let exact = false;
  for (let card of cards) {
    if (clean(card.querySelector("h3").textContent) === query) exact = true;
  }
  for (let card of cards) {
    const marked = card.classList.contains("selected");
    if (marked) names.push(card.querySelector("h3").textContent.trim());
    let match = clean(card.textContent).includes(query);
    if (exact) match = clean(card.querySelector("h3").textContent) === query;
    let type = group === "Barchasi" || group === card.dataset.group;
    card.hidden = !match || !type || (saved && !marked);
    if (!card.hidden) count++;
    card.querySelector(".bookmark").setAttribute("aria-pressed", marked);
  }
  el("number").textContent = names.length;
  el("count").textContent = count + " ta natija";
  el("empty").hidden = count > 0;
  el("saved").setAttribute("aria-pressed", saved);
  for (let tab of tabs) tab.setAttribute("aria-pressed", tab.textContent.trim() === group);
}
function all(onlySaved) {
  saved = onlySaved;
  group = "Barchasi";
  el("search").value = "";
  draw();
  el("catalog").scrollIntoView();
}
for (let tab of tabs) {
  tab.onclick = function () {
    group = tab.textContent.trim();
    draw();
  };
}
el("saved").onclick = function () {
  all(!saved);
};
el("reset").onclick = function () {
  all(false);
};
el("search").oninput = draw;
for (let card of cards) {
  let index = card.dataset.id;
  let key = "web5-" + index;
  let modal = el("detail" + index);
  try {
    if (localStorage.getItem(key) === "yes") card.classList.add("selected");
  } catch {}
  card.querySelector(".bookmark").onclick = function () {
    const active = card.classList.toggle("selected");
    try {
      localStorage.setItem(key, active ? "yes" : "no");
    } catch {
      el("message").textContent = "Xotiraga ruxsat yo‘q";
    }
    draw();
  };
  card.querySelector(".open").onclick = function () {
    modal.showModal();
  };
  modal.querySelector(".close").onclick = function () {
    modal.close();
  };
  modal.querySelector(".choose").onclick = function () {
    modal.close();
    option.selectedIndex = Number(index);
    quote();
    el("plan").scrollIntoView();
  };
}
draw();
// Tanlov va matnli nusxa
const option = el("option");
let today = new Date();
today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
el("date").min = today.toISOString().slice(0, 10);
el("date").value = el("date").min;

function quote() {
  let card = cards[option.selectedIndex];
  el("picked").textContent = card.querySelector("h3").textContent;
  el("info").textContent = card.querySelector("p").textContent;
  let amount = 1;

  let total = amount * Number(option.value);
  el("total").textContent =
    amount > 0 && Number.isFinite(total)
      ? total.toLocaleString("ru-RU") + " so‘m"
      : "Qiymatni tekshiring";
}
el("request").oninput = quote;
quote();
el("request").onsubmit = function (e) {
  e.preventDefault();
  quote();
  let text = "Mahalla · Xizmatga so‘rov\n";
  for (let field of this.querySelectorAll("input,select,textarea")) {
    let value = field.value;
    if (field.tagName === "SELECT") value = field.selectedOptions[0].text;
    text += field.parentElement.firstChild.textContent.trim() + " — " + value + "\n";
  }
  text += "\n" + el("info").textContent.trim() + "\n" + el("total").textContent + "\n";
  for (let card of cards) {
    if (card.classList.contains("selected"))
      text +=
        "\n" +
        card.querySelector("h3").textContent +
        " · " +
        card.querySelector("strong").textContent +
        "\n" +
        card.querySelector("p").textContent.trim() +
        "\n";
  }
  text += "\nNamuna. So‘rov tashkilotga yuborilmagan.";
  if (e.submitter === el("mail")) {
    location.href =
      "mailto:?subject=" +
      encodeURIComponent("Mahalla · so‘rov") +
      "&body=" +
      encodeURIComponent(text);
    return;
  }
  let file = document.createElement("a");
  file.href = "data:text/plain;charset=utf-8," + encodeURIComponent(text);
  file.download = "Mahalla.txt";
  file.click();
  el("message").textContent = "Fayl tayyor. Yuklamalar papkasini tekshiring.";
};

let ads = JSON.parse(localStorage.getItem("ads5") || "[]");
function drawAds() {
  el("ads").textContent = "";
  for (let ad of ads) {
    let row = document.createElement("p");
    row.textContent = ad;
    let remove = document.createElement("button");
    remove.className = "outline";
    remove.textContent = "O‘chirish";
    remove.onclick = function () {
      ads.splice(ads.indexOf(ad), 1);
      localStorage.setItem("ads5", JSON.stringify(ads));
      drawAds();
    };
    row.append(remove);
    el("ads").append(row);
  }
}
el("post").onsubmit = function (e) {
  e.preventDefault();
  ads.push(el("service").value + " · " + el("district").value + " · " + el("amount").value + " so‘m");
  localStorage.setItem("ads5", JSON.stringify(ads));
  drawAds();
  this.reset();
};
drawAds();

// Jadvaldan tanlangan mavzuni ochish
for (let item of cards) {
  if (location.hash === "#detail" + item.dataset.id) item.querySelector(".open").click();
}
