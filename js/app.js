const KEY = "bnb_cart", $ = (s) => document.querySelector(s);
const vnd = (n) => `${Number(n || 0).toLocaleString("vi-VN")} đ`;

let products = [
  { id: 1, name: "Cà phê sữa đá", price: 35000, img: "assets/images/item-01.jpg" },
  { id: 2, name: "Matcha Latte", price: 55000, img: "assets/images/item-02.jpg" },
  { id: 3, name: "Bạc xỉu", price: 39000, img: "assets/images/item-03.jpg" },
];
let cart = JSON.parse(localStorage.getItem(KEY) || "[]");

const saveCart = () => localStorage.setItem(KEY, JSON.stringify(cart));

function addCart(p) {
  const item = cart.find((x) => x.id === p.id);
  item ? item.qty++ : cart.push({ ...p, qty: 1 });
  saveCart();
  renderCart();
}

function renderCatalog() {
  const box = $("#products");
  if (!box) return;
  const q = ($("#search")?.value || "").trim().toLowerCase();
  const dir = $("#sort")?.value === "desc" ? -1 : 1;
  box.replaceChildren();

  products
    .filter((p) => p.name.toLowerCase().includes(q))
    .sort((a, b) => (a.price - b.price) * dir)
    .forEach((p) => {
      const col = document.createElement("div");
      col.className = "col-md-4";
      col.innerHTML = `<article class="card card-body h-100">
        <img src="${p.img}" alt="${p.name}" class="rounded object-fit-cover mb-2 w-100" style="height:160px">
        <h2 class="h6 mb-1">${p.name}</h2>
        <p class="fw-semibold mb-3">${vnd(p.price)}</p>
        <div class="d-flex gap-2 mt-auto">
          <button type="button" class="btn btn-sm btn-primary flex-grow-1 add">Thêm</button>
          <button type="button" class="btn btn-sm btn-outline-danger del">Xóa</button>
        </div>
      </article>`;
      col.querySelector(".add").onclick = () => addCart(p);
      col.querySelector(".del").onclick = () => {
        products = products.filter((x) => x.id !== p.id);
        renderCatalog();
      };
      box.append(col);
    });
}

function renderCart() {
  const body = $("#cart-items");
  const total = cart.reduce((s, x) => s + x.price * x.qty, 0);
  const count = cart.reduce((s, x) => s + x.qty, 0);
  if ($("#cart-count")) $("#cart-count").textContent = `${count} món`;
  if ($("#cart-total")) $("#cart-total").textContent = vnd(total);
  if (!body) return;
  body.replaceChildren();

  if (!cart.length) {
    body.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-3">Giỏ hàng trống.</td></tr>`;
    return;
  }

  cart.forEach((x) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${x.name}</td><td>${vnd(x.price)}</td>
      <td class="text-center"><button class="btn btn-sm btn-outline-secondary dec">-</button>
        <span class="px-2">${x.qty}</span><button class="btn btn-sm btn-outline-secondary inc">+</button></td>
      <td class="text-end fw-semibold">${vnd(x.price * x.qty)}</td>
      <td class="text-end"><button class="btn btn-sm btn-outline-danger rm">Xóa</button></td>`;
    tr.querySelector(".dec").onclick = () => { x.qty--; if (x.qty <= 0) cart = cart.filter((i) => i.id !== x.id); saveCart(); renderCart(); };
    tr.querySelector(".inc").onclick = () => { x.qty++; saveCart(); renderCart(); };
    tr.querySelector(".rm").onclick = () => { cart = cart.filter((i) => i.id !== x.id); saveCart(); renderCart(); };
    body.append(tr);
  });
}

$("#search")?.addEventListener("input", renderCatalog);
$("#sort")?.addEventListener("change", renderCatalog);
$("#clear-cart")?.addEventListener("click", () => { cart = []; saveCart(); renderCart(); });

$("#addProduct")?.addEventListener("click", () => {
  const name = $("#newName")?.value.trim();
  const price = Number($("#newPrice")?.value || 29000);
  if (!name) return;
  products.push({ id: Date.now(), name, price, img: "assets/images/item-01.jpg" });
  $("#newName").value = "";
  if ($("#newPrice")) $("#newPrice").value = "";
  renderCatalog();
});

$("#checkout form, #orderForm, form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.currentTarget, st = $("#formStatus");
  f.classList.add("was-validated");
  if (!f.checkValidity()) return;
  if (!cart.length) return st && (st.textContent = "Chưa có món nào trong giỏ.", st.className = "ms-3 text-danger");
  const total = cart.reduce((s, x) => s + x.price * x.qty, 0);
  if (st) {
    st.textContent = `Đặt thành công cho ${$("#name")?.value.trim()} (${vnd(total)}).`;
    st.className = "ms-3 text-success fw-semibold";
  }
  cart = []; saveCart(); renderCart(); f.reset(); f.classList.remove("was-validated");
});

renderCatalog();
renderCart();