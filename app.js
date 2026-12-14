// ============================================================
//  1. СЛАЙДЕР
// ============================================================
const slider = document.querySelector('.slider');
const prevButton = document.querySelector('.prev-button');
const nextButton = document.querySelector('.next-button');
const slides = slider ? Array.from(slider.querySelectorAll('img')) : [];
const slideCount = slides.length;
let slideIndex = 0;
let sliderTimer = null;

if (prevButton) prevButton.addEventListener('click', () => { showPreviousSlide(); restartSlider(); });
if (nextButton) nextButton.addEventListener('click', () => { showNextSlide(); restartSlider(); });

function showPreviousSlide() {
  if (!slideCount) return;
  slideIndex = (slideIndex - 1 + slideCount) % slideCount;
  updateSlider();
}
function showNextSlide() {
  if (!slideCount) return;
  slideIndex = (slideIndex + 1) % slideCount;
  updateSlider();
}
function updateSlider() {
  slides.forEach((slide, index) => {
    slide.style.display = (index === slideIndex) ? 'block' : 'none';
  });
}
function restartSlider() {
  clearInterval(sliderTimer);
  sliderTimer = setInterval(showNextSlide, 5000);
}
updateSlider();
restartSlider();

// ============================================================
//  2. КОРЗИНА
// ============================================================
let cart = [];
let selectedFillingData = null;

function addToCart(name, btn) {
  const col = btn.closest('.column');
  const weight = parseFloat(col.querySelector('.weight-select').value);
  const price = parseFloat(col.querySelector('.weight-select').getAttribute('data-price')) || 1000;
  const fillSelect = col.querySelector('.filling-select');
  const fill = fillSelect ? fillSelect.value : '';

  const total = Math.round(weight * price);
  const wText = weight < 1 ? Math.round(weight * 1000) + " г" : weight + " кг";
  const finalName = fill ? name + " (" + fill + ")" : name;

  cart.push({ name: finalName, weight: wText, price: total });
  updateCart();
  cartCelebration("🍰 " + finalName + " добавлен в корзину!");
}

function selectFilling(el) {
  document.querySelectorAll('.filling-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  selectedFillingData = {
    name: el.getAttribute('data-name'),
    price: parseInt(el.getAttribute('data-price'), 10)
  };
}

function addCustomCakeToCart(btn) {
  if (!selectedFillingData) {
    alert("Выберите начинку!");
    return;
  }
  const w = parseInt(btn.closest('.column').querySelector('#custom-weight').value, 10);
  const total = w * selectedFillingData.price;
  cart.push({
    name: "Праздничный торт (" + selectedFillingData.name + ")",
    weight: w + " кг",
    price: total
  });
  updateCart();
  cartCelebration("🎂 Праздничный торт добавлен в корзину!");
}

function addDessertToCart(btn) {
  const col = btn.closest('.column');
  const type = col.querySelector('#dessert-type').value;
  const fill = col.querySelector('#dessert-filling').value;
  const amtSelect = col.querySelector('#dessert-amount');
  const amt = parseInt(amtSelect.value, 10);
  const price = parseInt(amtSelect.getAttribute('data-price'), 10);
  const unit = (type === 'Меренговый рулет') ? 'кг' : 'шт.';
  const total = amt * price;

  cart.push({ name: type + " (" + fill + ")", weight: amt + " " + unit, price: total });
  updateCart();
  cartCelebration("🧁 Десерт добавлен в корзину!");
}

function updateCart() {
  const countEl = document.getElementById('cart-count');
  if (countEl) countEl.innerText = cart.length;

  const itemsDiv = document.getElementById('cart-items');
  const orderText = document.getElementById('order-text');
  if (!itemsDiv) return;

  let subtotal = 0;
  let discountPercent = 0;
  let text = "Мой заказ:\n";

  if (cart.length === 0) {
    itemsDiv.innerHTML = "<p>Корзина пуста</p>";
    if (orderText) orderText.value = "";
  } else {
    itemsDiv.innerHTML = "";
    for (const item of cart) {
      if (item.type !== "gift" && item.type !== "discount") {
        subtotal += item.price;
      }
      if (item.type === "discount") {
        discountPercent += item.percent;
      }

      let itemText = item.name + (item.weight ? " (" + item.weight + ")" : "");
      let displayPrice = item.price;

      if (item.type === "discount") {
        itemText += " — " + item.percent + "% скидка";
        displayPrice = "−";
      } else if (item.type === "gift" || item.price === 0) {
        displayPrice = "🎁 0";
      }

      text += "- " + itemText + (item.price ? ", " + item.price + " руб." : ", подарок") + "\n";

      itemsDiv.innerHTML +=
        "<p style='display:flex; justify-content:space-between; border-bottom:1px solid #eee; padding:6px 0;'>" +
        "<span>" + itemText + "</span>" +
        "<span>" + displayPrice + " руб.</span>" +
        "</p>";
    }

    discountPercent = Math.min(discountPercent, 100);
    const discountAmount = Math.round(subtotal * discountPercent / 100);
    const finalTotal = subtotal - discountAmount;

    text += "\nСтоимость товаров: " + subtotal + " руб.";
    text += "\nСкидка: " + discountAmount + " руб.";
    text += "\nИтого к оплате: " + finalTotal + " руб.";

    if (orderText) orderText.value = text;
  }

  const discountAmount = Math.round(subtotal * discountPercent / 100);
  const finalTotal = subtotal - discountAmount;

  const totalEl = document.getElementById('cart-total-price');
  if (totalEl) totalEl.innerText = finalTotal;

  const subEl = document.getElementById('cart-subtotal');
  const discEl = document.getElementById('cart-discount');
  if (subEl) subEl.innerText = subtotal;
  if (discEl) discEl.innerText = discountAmount;
}

function openCart() {
  const modal = document.getElementById('cart-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
  }
}
function closeCart() {
  const modal = document.getElementById('cart-modal');
  if (modal) {
    modal.style.display = 'none';
    modal.classList.add('hidden');
  }
}
function checkout() {
  if (cart.length === 0) {
    alert("Корзина пуста!");
    return;
  }
  const summary = cart.map(i => `${i.name} (${i.weight || ''}) — ${i.price} руб.`).join("\n");
  localStorage.setItem('lastOrder', summary);
  localStorage.setItem('lastOrderTotal', document.getElementById('cart-total-price').innerText);
  alert("Заказ оформлен! Перейдите на страницу «Отзывы», чтобы оставить отзыв.");
  closeCart();
}

// ============================================================
//  3. ПОЛНОЭКРАННОЕ ФОТО
// ============================================================
function openFullscreenImage(img) {
  const c = document.getElementById('fullscreen-container');
  if (!c) return;
  document.getElementById('fullscreen-image').src = img.src;
  c.style.display = 'flex';
}
function closeFullscreenImage() {
  const c = document.getElementById('fullscreen-container');
  if (c) c.style.display = 'none';
}

// ============================================================
//  4. ДЕСЕРТЫ
// ============================================================
function updateDessertFillings() {
  const typeEl = document.getElementById('dessert-type');
  if (!typeEl) return;
  const type = typeEl.value;
  const f = document.getElementById('dessert-filling');
  const a = document.getElementById('dessert-amount');
  const d = document.getElementById('dessert-desc');

  f.innerHTML = "";
  a.innerHTML = "";
  if (type === 'Капкейки') {
    f.innerHTML = "<option>Черника</option><option>Вишня</option><option>Клубника</option>";
    a.innerHTML = "<option value='1'>1 шт</option><option value='2'>2 шт</option><option value='3'>3 шт</option>";
    d.innerText = "Нежные капкейки с начинкой.";
    a.setAttribute('data-price', '350');
  } else if (type === 'Трайфлы') {
    f.innerHTML = "<option>Манго-кокос</option><option>Малина-фисташка</option>";
    a.innerHTML = "<option value='1'>1 шт</option><option value='2'>2 шт</option>";
    d.innerText = "Тропические трайфлы в стаканчиках.";
    a.setAttribute('data-price', '450');
  } else {
    f.innerHTML = "<option>Вишня-шоколад</option><option>Лимон-базилик</option>";
    a.innerHTML = "<option value='1'>1 кг</option><option value='2'>2 кг</option>";
    d.innerText = "Меренговый рулет с хрустящей корочкой.";
    a.setAttribute('data-price', '2000');
  }
}

window.addEventListener('load', function () {
  if (document.getElementById('dessert-type')) updateDessertFillings();
});

// ============================================================
//  5. АНИМАЦИЯ КОРЗИНЫ
// ============================================================
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

function animateCart() {
  const cartButton = document.getElementById('cart-btn');
  if (!cartButton) return;
  cartButton.classList.remove('cart-bounce');
  void cartButton.offsetWidth;
  cartButton.classList.add('cart-bounce');
  setTimeout(() => cartButton.classList.remove('cart-bounce'), 500);
}

function createConfetti() {
  const colors = ['#ff69b4', '#ffd700', '#ff6347', '#da70d6', '#ffb6c1'];
  for (let i = 0; i < 50; i++) {
    const c = document.createElement('div');
    c.classList.add('confetti');
    c.style.left = Math.random() * 100 + 'vw';
    c.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    c.style.animationDuration = (1 + Math.random() * 2) + 's';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 3000);
  }
}

function cartCelebration(message) {
  showToast(message);
  animateCart();
  createConfetti();
}

// ============================================================
//  6. КОЛЕСО ФОРТУНЫ
// ============================================================
const fortunePrizes = [
  { name: "Скидка 10%",  type: "discount", percent: 10, emoji: "💸" },
  { name: "Трайфл",      type: "gift",                  emoji: "🍮" },
  { name: "Капкейк",     type: "gift",                  emoji: "🧁" },
  { name: "Скидка 5%",   type: "discount", percent: 5,  emoji: "💰" },
  { name: "Бенто-торт",  type: "gift",                  emoji: "🎂" },
  { name: "Сюрприз",     type: "gift",                  emoji: "🎁" },
  { name: "Скидка 50%",  type: "discount", percent: 50, emoji: "🔥" },
  { name: "Шоколадный торт", type: "gift",              emoji: "🍫" },
  { name: "Медовик",     type: "gift",                  emoji: "🍯" },
  { name: "Меренговый рулет", type: "gift",             emoji: "🌈" }
];

let fortuneUsed = false;
let currentWheelAngle = 0;

function spinFortuneWheel() {
  if (fortuneUsed) {
    alert("Ты уже крутил(а) колесо! Твой приз ждёт в корзине ❤️");
    return;
  }

  const wheel = document.getElementById("fortune-wheel");
  const button = document.getElementById("fortune-btn");
  const result = document.getElementById("fortune-result");
  if (!wheel || !button || !result) return;

  button.disabled = true;
  result.innerText = "🎡 Колесо крутится...";

  const prizeIndex = Math.floor(Math.random() * fortunePrizes.length);
  const prize = fortunePrizes[prizeIndex];

  const sector = 360 / fortunePrizes.length;
  const sectorCenter = prizeIndex * sector + sector / 2;
  const fullSpins = 360 * 5;
  const targetAngle = currentWheelAngle + fullSpins + (360 - sectorCenter);

  currentWheelAngle = targetAngle;
  wheel.style.transform = "rotate(" + targetAngle + "deg)";

  setTimeout(function () {
    result.innerHTML = "🎉 Твой выигрыш: " + prize.emoji + " " + prize.name + "!";

    if (prize.type === "gift") {
      cart.push({
        name: "🎁 Подарок: " + prize.name,
        weight: "Бесплатный подарок",
        price: 0,
        type: "gift"
      });
      cartCelebration("🎉 " + prize.name + " — твой подарок добавлен в корзину за 0 руб.!");
    }

    if (prize.type === "discount") {
      cart.push({
        name: "🎉 Выигрыш: " + prize.name,
        weight: "Скидка на заказ",
        price: 0,
        type: "discount",
        percent: prize.percent
      });
      cartCelebration("🎉 Ты выиграл(а) скидку " + prize.percent + "%!");
    }

    updateCart();

    fortuneUsed = true;
    button.innerText = "🎉 Приз получен!";
  }, 5200);
}

// ============================================================
//  7. КАПЧА 4m49 и отправка формы
// ============================================================
function validateCaptchaAndSubmit(form) {
  const captchaInput = form.querySelector('input[name="capcha"]');
  const value = (captchaInput.value || '').trim();
  if (value !== '4m49') {
    alert("Неверный код с картинки. Введите 4m49.");
    return false;
  }
  return true;
}

window.addEventListener('load', function () {
  const form = document.querySelector('.obratnuj-zvonok');
  if (form) {
    form.addEventListener('submit', function (e) {
      if (!validateCaptchaAndSubmit(form)) {
        e.preventDefault();
      }
    });
  }
});

// ============================================================
//  8. ОТКРЫТИЕ КОРЗИНЫ по клику
// ============================================================
window.addEventListener('load', function () {
  const cartBtn = document.getElementById('cart-btn');
  if (cartBtn) {
    cartBtn.addEventListener('click', function (e) {
      e.preventDefault();
      openCart();
    });
  }
  updateCart();
});