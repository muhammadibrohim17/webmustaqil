const boxes = document.querySelectorAll("input");
const note = document.getElementById("text");
function count() {
  let done = document.querySelectorAll("input:checked").length;
  document.getElementById("score").textContent = done + " / 5 bajarildi";
  document.querySelector("progress").value = done;
}
for (let i = 0; i < boxes.length; i++) {
  let key = "step5-" + i;
  try {
    boxes[i].checked = localStorage.getItem(key) === "yes";
  } catch {}
  boxes[i].onchange = function () {
    count();
    try {
      localStorage.setItem(key, this.checked ? "yes" : "no");
    } catch {}
  };
}
const noteKey = "reja5-izoh";
try {
  note.value = localStorage.getItem(noteKey) || "";
} catch {}
function size() {
  note.style.height = "auto";
  note.style.height = note.scrollHeight + 8 + "px";
}
size();
note.oninput = function () {
  try {
    localStorage.setItem(noteKey, note.value);
  } catch {}

  size();
};
document.getElementById("print").onclick = function () {
  window.print();
};
count();
