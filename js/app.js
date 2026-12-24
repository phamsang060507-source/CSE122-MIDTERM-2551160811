let cart = [];
const $ = (id) => document.getElementById(id);
const money = (n) => n.toLocaleString("vi-VN") + " đ";

function renderCart() {
  let total = 0, count = 0;
  $("cart-items").innerHTML = cart.length
    ? cart.map((x, i) => {
        const sub = x.price * x.qty;
        total += sub; count += x.qty;
        return `<tr>
          <td><img src="${x.img}" width="36" height="36" class="rounded me-2">${x.name}</td>
          <td>${money(x.price)}</td>
          <td>
            <button class="btn btn-sm btn-outline-secondary" onclick="step(${i},-1)">-</button>
            <span class="mx-2">${x.qty}</span>
            <button class="btn btn-sm btn-outline-secondary" onclick="step(${i},1)">+</button>
          </td>
          <td class="fw-bold">${money(sub)}</td>
          <td><button class="btn btn-sm btn-outline-danger" onclick="cart.splice(${i},1);renderCart()">Xóa</button></td>
        </tr>`;
      }).join("")
    : `<tr><td colspan="5" class="text-center text-secondary py-3">Giỏ hàng trống</td></tr>`;
  $("cart-total").textContent = money(total);
  $("cartCount").textContent = count;
}

const step = (i, d) => { cart[i].qty += d; if (cart[i].qty <= 0) cart.splice(i, 1); renderCart(); };

document.querySelectorAll("#catalog .card .btn").forEach((btn) => {
  btn.onclick = () => {
    const c = btn.closest(".card");
    const name = c.querySelector(".card-title").textContent.trim();
    const price = +c.querySelector(".fw-bold").textContent.replace(/\D/g, "") || 0;
    const img = c.querySelector("img").getAttribute("src");
    const found = cart.find((x) => x.name === name);
    found ? found.qty++ : cart.push({ name, price, img, qty: 1 });
    renderCart();
  };
});

(document.getElementById("clearCart") || document.querySelector("#cart .btn-outline-secondary"))
  ?.addEventListener("click", () => { cart = []; renderCart(); });

const form = $("orderForm");
const msg = document.createElement("p");
msg.className = "mt-2 mb-0 small";
form.append(msg);

form.onsubmit = (e) => {
  e.preventDefault();
  const name = $("name").value.trim(), email = $("email").value.trim(), phone = $("phone").value.trim();
  const ok = name && email.includes("@") && /^\d{10}$/.test(phone) && cart.length;
  msg.className = ok ? "mt-2 mb-0 small text-success fw-semibold" : "mt-2 mb-0 small text-danger";
  msg.textContent = !cart.length ? "Giỏ hàng đang trống."
    : !ok ? "Kiểm tra lại tên, email hoặc SĐT (10 số)."
    : "Đặt hàng thành công! Cảm ơn " + name;
  if (ok) { cart = []; renderCart(); form.reset(); }
};

renderCart();