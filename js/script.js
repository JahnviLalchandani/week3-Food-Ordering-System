const MENU_URL = "https://storage.googleapis.com/acciojob-open-file-collections/appsmith-uploads/bb3807e9b0bc49958d39563eb1759406.json";
const IMG = "https://storage.googleapis.com/acciojob-open-file-collections/appsmith-uploads/";
// Backup copy of the JSON, used only if the network fetch fails
const FALLBACK = [
["Cheeseburger",5.99,"4f93a7b449c944a9a6ee721ff7f1dc18"],["Pizza",8.99,"5eada645602a423991a75a4075a2c457"],["Tacos",3.99,"01aa9ea6403945bda6e37f496683fbb9"],["Sushi",11.99,"fdcdc3537a064170a9c9efa3d19f40d0"],["Pasta",9.99,"bcca983438dd456d83a1c77f24a3c65c"],["Fried Chicken",7.99,"bb52d86a7c564c3bbd559164bd9c297b"],["Grilled Cheese Sandwich",4.99,"49090be23a25494795e18a26cee6efa9"],["Steak",15.99,"f8942668fdb5419e821a7aecf597dd57"],["Caesar Salad",6.99,"74a98d6a484746cd898876f345aee4cd"],["Fish and Chips",8.49,"30d3ca38f15d49efb64df2d0e2dc76bb"],["Ramen",9.49,"3156bb0caa8548b5801b5cb4fddab120"],["Burrito",7.49,"a3ed23287417486bb550aed4707eeee6"],["Pho",8.99,"326c845d2825410991944ebd02abd759"],["Pad Thai",9.99,"f9e97437cdf54fbdb28555d6a630ff45"],["Gyro",6.49,"d675c2338e8049d796fb69ce59ab1181"],["Ice Cream",3.99,"52a1b7cb46244cb4af1d0053e292d854"],["Smoothie",4.99,"9dac013549a841e890bfbc1f904c01ef"],["Apple Pie",4.49,"689e88604cf94591b8672daf03a23b96"],["Chocolate Cake",5.49,"4d09e19b663941deaf229257a7961868"],["Pancakes",4.99,"073df242b06d4fe5b5a36fbe71614421"],["Cupcake",2.99,"6b5827bcc1604084bbbe570bbae472fe"],["Crepes",5.99,"213dad5e6683475aa5cf71ba792f3c83"],["Club Sandwich",6.99,"972a04b14d95497c99317270e7d7144d"],["Falafel",5.49,"64d92e7856de46ffa23f2fa440750fcd"],["Curry",9.49,"4ad0119c66ec4c3f86ed3558cf611e95"]
].map((a, i) => ({ id: i + 1, name: a[0], price: a[1], imgSrc: IMG + a[2] + ".png" }));

let menuItems = [];
const menuEl = document.getElementById("menu");
const panel = document.getElementById("orderPanel");
const thanksEl = document.getElementById("thanks");
const orderBtn = document.getElementById("orderBtn");

/* 1) getMenu(): runs on page load, fetches JSON and shows the items */
async function getMenu() {
  try {
    const res = await fetch(MENU_URL);
    if (!res.ok) throw new Error("HTTP " + res.status);
    menuItems = await res.json();
  } catch (err) {
    console.error("Menu fetch failed, using backup data:", err);
    menuItems = FALLBACK;
  }
  renderMenu(menuItems);
  return menuItems;
}

function renderMenu(items) {
  if (!items.length) { menuEl.innerHTML = '<p class="msg">No items found.</p>'; return; }
  menuEl.innerHTML = items.map(it => `
    <div class="card">
      <img src="${it.imgSrc}" alt="${it.name}" loading="lazy">
      <div class="card-info">
        <div><h4>${it.name}</h4><p>$${Number(it.price).toFixed(2)}/-</p></div>
        <button class="plus" aria-label="Add ${it.name}">+</button>
      </div>
    </div>`).join("");
}

/* 2) TakeOrder(): resolves after 2500ms with 3 random items */
function TakeOrder() {
  return new Promise(resolve => {
    setTimeout(() => {
      const pool = menuItems.length ? menuItems : FALLBACK;
      const burgers = pool.filter(i => /burger/i.test(i.name));
      // The JSON has only one burger, so top up with random items to always get 3
      const rest = pool.filter(i => !burgers.includes(i)).sort(() => Math.random() - 0.5);
      const chosen = burgers.sort(() => Math.random() - 0.5).concat(rest).slice(0, 3);
      resolve({ items: chosen });
    }, 2500);
  });
}

/* 3) orderPrep(): resolves after 1500ms */
function orderPrep() {
  return new Promise(resolve => {
    setTimeout(() => resolve({ order_status: true, paid: false }), 1500);
  });
}

/* 4) payOrder(): resolves after 1000ms */
function payOrder() {
  return new Promise(resolve => {
    setTimeout(() => resolve({ order_status: true, paid: true }), 1000);
  });
}

/* 5) thankyouFnc(): alert once paid is true */
function thankyouFnc() {
  thanksEl.classList.add("show");
  setTimeout(() => alert("Thank you for eating with us today!"), 50);
}

function showStatus(html) { panel.classList.add("show"); panel.innerHTML = html; }

/* Promise handling: async/await runs the 4 promises one after the other */
async function startOrder() {
  orderBtn.disabled = true;
  thanksEl.classList.remove("show");
  try {
    showStatus('<span class="status">Taking your order...</span>');
    const order = await TakeOrder();
    const list = "<ul>" + order.items.map(i => `<li>${i.name} - $${Number(i.price).toFixed(2)}</li>`).join("") + "</ul>";
    showStatus('<span class="status">Order taken. Chef is preparing your food...</span>' + list);
    const prep = await orderPrep();
    showStatus(`<span class="status">Food is ready (order_status: ${prep.order_status}, paid: ${prep.paid}). Waiting for payment...</span>` + list);
    const pay = await payOrder();
    showStatus(`<span class="status">Payment done (order_status: ${pay.order_status}, paid: ${pay.paid}).</span>` + list);
    if (pay.paid === true) thankyouFnc();
  } catch (err) {
    console.error(err);
    showStatus('<span class="status" style="color:#ff6b6b">Something went wrong: ' + err.message + "</span>");
    alert("Sorry, something went wrong with your order. Please try again.");
  } finally {
    orderBtn.disabled = false;
  }
}

/* Events */
orderBtn.addEventListener("click", startOrder);
document.getElementById("search").addEventListener("input", e => {
  const q = e.target.value.trim().toLowerCase();
  renderMenu(menuItems.filter(i => i.name.toLowerCase().includes(q)));
});
document.getElementById("burger").addEventListener("click", () =>
  document.getElementById("sidebar").classList.toggle("open"));
menuEl.addEventListener("click", e => {
  if (e.target.classList.contains("plus")) startOrder();
});
getMenu();
