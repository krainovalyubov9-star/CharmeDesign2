// ========================
// Telegram Web App
// ========================
const tg = window.Telegram.WebApp;
tg.expand();
tg.setBackgroundColor('#f9f4fc');

// Имя пользователя
const user = tg.initDataUnsafe.user;
if (user) {
    document.getElementById('userName').textContent = user.first_name || 'мечтательница';
}

// ========================
// Данные товаров
// ========================
const products = [
    { id: 1, name: 'Ваза "Облако"', price: 1890, cat: 'vases', icon: 'fa-wine-bottle' },
    { id: 2, name: 'Набор свечей', price: 990, cat: 'candles', icon: 'fa-fire' },
    { id: 3, name: 'Плед "Лаванда"', price: 2490, cat: 'textile', icon: 'fa-tshirt' },
    { id: 4, name: 'Постер "Луна"', price: 1200, cat: 'paintings', icon: 'fa-paint-brush' },
    { id: 5, name: 'Ваза "Капля"', price: 2100, cat: 'vases', icon: 'fa-wine-bottle' },
    { id: 6, name: 'Аромасвеча', price: 750, cat: 'candles', icon: 'fa-fire' },
    { id: 7, name: 'Подушка "Зефир"', price: 1600, cat: 'textile', icon: 'fa-tshirt' },
    { id: 8, name: 'Картина "Пионы"', price: 3500, cat: 'paintings', icon: 'fa-paint-brush' }
];

// ========================
// Отзывы
// ========================
const reviews = [
    { author: 'Анна', text: 'Ваза потрясающая, вписалась идеально!', rating: 5 },
    { author: 'Екатерина', text: 'Свечи пахнут нежно, горят долго', rating: 5 },
    { author: 'Мария', text: 'Плед очень мягкий, цвет как на фото', rating: 4 }
];

// ========================
// Корзина
// ========================
let cart = [];

// Элементы
const productList = document.getElementById('productList');
const categoryTitle = document.getElementById('categoryTitle');
const backBtn = document.getElementById('backBtn');
const sectionHeader = document.getElementById('sectionHeader');
const cartBtn = document.getElementById('cartBtn');
const cartPanel = document.getElementById('cartPanel');
const overlay = document.getElementById('overlay');
const closeCart = document.getElementById('closeCart');
const cartCount = document.getElementById('cartCount');
const cartItemsDiv = document.getElementById('cartItems');
const cartTotalSpan = document.getElementById('cartTotal');

// ========================
// Функции отображения
// ========================

// Показать все товары
function showAllProducts() {
    productList.innerHTML = '';
    products.forEach(prod => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <i class="fas ${prod.icon}" style="font-size:32px;color:#b48ad1"></i>
            <h3>${prod.name}</h3>
            <div class="product-price">${prod.price} ₽</div>
            <button class="add-to-cart" data-id="${prod.id}">
                <i class="fas fa-cart-plus"></i> В корзину
            </button>
        `;
        productList.appendChild(card);
    });

    // Добавляем слушатели на кнопки
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = +e.target.closest('button').dataset.id;
            addToCart(id);
        });
    });

    categoryTitle.textContent = 'Все товары';
    backBtn.style.display = 'none';
}

// Показать товары категории
function showCategory(cat) {
    if (cat === 'reviews') {
        showReviews();
        return;
    }

    const filtered = products.filter(p => p.cat === cat);
    productList.innerHTML = '';

    filtered.forEach(prod => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <i class="fas ${prod.icon}" style="font-size:32px;color:#b48ad1"></i>
            <h3>${prod.name}</h3>
            <div class="product-price">${prod.price} ₽</div>
            <button class="add-to-cart" data-id="${prod.id}">
                <i class="fas fa-cart-plus"></i> В корзину
            </button>
        `;
        productList.appendChild(card);
    });

    // Обновляем заголовок
    const catNames = {
        vases: 'Вазы', candles: 'Свечи', textile: 'Текстиль', paintings: 'Картины'
    };
    categoryTitle.textContent = catNames[cat] || 'Товары';
    backBtn.style.display = 'inline-block';

    // Слушатели
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = +e.target.closest('button').dataset.id;
            addToCart(id);
        });
    });
}

// Показать отзывы
function showReviews() {
    productList.innerHTML = '';
    reviews.forEach(r => {
        const revEl = document.createElement('div');
        revEl.className = 'review-card';
        revEl.innerHTML = `
            <div class="review-header">
                <i class="fas fa-user-circle"></i>
                <div>
                    <strong>${r.author}</strong> 
                    ${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}
                </div>
            </div>
            <p class="review-text">"${r.text}"</p>
        `;
        productList.appendChild(revEl);
    });

    categoryTitle.textContent = 'Отзывы';
    backBtn.style.display = 'inline-block';
}

// ========================
// Корзина
// ========================
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existing = cart.find(item => item.id === productId);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCartUI();
    tg.HapticFeedback.impactOccurred('light');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
    tg.HapticFeedback.impactOccurred('light');
}

function updateCartUI() {
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    cartCount.textContent = totalItems;

    if (cart.length === 0) {
        cartItemsDiv.innerHTML = '<p class="empty-cart">Корзина пока пуста...</p>';
        cartTotalSpan.textContent = '0 ₽';
        return;
    }

    let html = '';
    let total = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;
        html += `
            <div class="cart-item">
                <span>${item.name} x${item.quantity}</span>
                <span>${item.price * item.quantity} ₽ <i class="fas fa-trash" data-id="${item.id}" style="color:#c479c4;margin-left:10px;cursor:pointer;"></i></span>
            </div>
        `;
    });

    cartItemsDiv.innerHTML = html;
    cartTotalSpan.textContent = total + ' ₽';

    // Удаление по клику на корзинку
    document.querySelectorAll('.fa-trash').forEach(icon => {
        icon.addEventListener('click', (e) => {
            const id = +e.target.dataset.id;
            removeFromCart(id);
        });
    });
}

// ========================
// События
// ========================

// Категории
document.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', () => {
        const cat = card.dataset.cat;
        showCategory(cat);
    });
});

// Кнопка "Назад"
backBtn.addEventListener('click', showAllProducts);

// Корзина: открыть
cartBtn.addEventListener('click', () => {
    cartPanel.classList.add('open');
    overlay.classList.add('show');
});

// Закрыть корзину
function closeCartPanel() {
    cartPanel.classList.remove('open');
    overlay.classList.remove('show');
}

closeCart.addEventListener('click', closeCartPanel);
overlay.addEventListener('click', closeCartPanel);

// Оформление заказа
document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (cart.length === 0) {
        tg.showPopup({ title: 'Корзина пуста', message: 'Добавьте товары перед оформлением', buttons: [{ type: 'ok' }] });
        return;
    }
    tg.showPopup({
        title: 'Спасибо за заказ!',
        message: 'Скоро с вами свяжутся для уточнения деталей',
        buttons: [{ type: 'ok' }]
    });
    cart = [];
    updateCartUI();
    closeCartPanel();
});

// ========================
// Старт
// ========================
showAllProducts();
updateCartUI();