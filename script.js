document.addEventListener('DOMContentLoaded', () => {
    // ================= ГЛОБАЛЬНАЯ ЛОГИКА АВТОРИЗАЦИИ И ШАПКИ =================
    const loginBtn = document.getElementById('loginBtn');
    const cartBtn = document.getElementById('cartBtn');
    const cartCountSpan = document.getElementById('cartCount');
    const authModal = document.getElementById('authModal');
    // Проверяем, вошел ли пользователь
    let isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    function updateHeaderUI() {
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        if (isLoggedIn) {
            if (loginBtn) {
                loginBtn.textContent = 'Профиль';
                loginBtn.href = 'profile.html';
                loginBtn.style.background = '#2e9e5b'; // Зеленый
            }
            if (cartBtn) {
                cartBtn.style.display = 'inline-block';
                if (cartCountSpan)
                    cartCountSpan.textContent = cart.length;
            }
        }
        else {
            if (loginBtn) {
                loginBtn.textContent = 'Вход';
                loginBtn.href = '#';
                loginBtn.style.background = '#E97400'; // Оранжевый
            }
            if (cartBtn) {
                cartBtn.style.display = 'none';
            }
        }
    }
    updateHeaderUI();
    // Открытие модалки по клику на "Вход"
    if (loginBtn) {
        loginBtn.addEventListener('click', (e) => {
            if (!isLoggedIn) {
                e.preventDefault();
                if (authModal)
                    authModal.classList.add('show');
            }
        });
    }
    // Функции для модалки
    window.closeAuthModal = function () {
        if (authModal)
            authModal.classList.remove('show');
    };
    window.switchTab = function (tab) {
        const tabs = document.querySelectorAll('.auth-tab');
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        if (!tabs.length)
            return;
        tabs.forEach(t => t.classList.remove('active'));
        if (tab === 'login') {
            tabs[0].classList.add('active');
            loginForm.style.display = 'flex';
            registerForm.style.display = 'none';
        }
        else {
            tabs[1].classList.add('active');
            loginForm.style.display = 'none';
            registerForm.style.display = 'flex';
        }
    };
    window.loginUser = function () {
        isLoggedIn = true;
        localStorage.setItem('isLoggedIn', 'true');
        closeAuthModal();
        alert('Вы успешно вошли!');
        updateHeaderUI();
    };
    window.registerUser = function () {
        isLoggedIn = true;
        localStorage.setItem('isLoggedIn', 'true');
        closeAuthModal();
        alert('Регистрация успешна!');
        updateHeaderUI();
    };
    // ================= ЗАЩИТА СТРАНИЦЫ ПРОФИЛЯ =================
    if (window.location.pathname.includes('profile.html') && !isLoggedIn) {
        alert('Для доступа в личный кабинет необходимо войти.');
        window.location.href = 'index.html';
    }
    // ================= УСЛУГИ (СЛАЙДЕР) =================
    const serviceImages = [
        './images/usl1.png', './images/usl2.png', './images/usl3.png', './images/usl4.png'
    ];
    document.querySelectorAll('.service-item').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.service-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            const idx = parseInt(item.dataset.service);
            const imgElement = document.getElementById('serviceImage');
            if (imgElement)
                imgElement.src = serviceImages[idx];
        });
    });
    // ================= FAQ АККОРДЕОН =================
    document.querySelectorAll('.faq-item').forEach(item => {
        item.addEventListener('click', () => {
            const wasActive = item.classList.contains('active');
            document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));
            if (!wasActive)
                item.classList.add('active');
        });
    });
    // ================= ПЛАВНЫЙ СКРОЛЛ =================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#')
                return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
    // ================= КНОПКА "НАВЕРХ" =================
    window.addEventListener('scroll', () => {
        const btn = document.getElementById('scrollTop');
        if (btn) {
            if (window.scrollY > 500)
                btn.classList.add('visible');
            else
                btn.classList.remove('visible');
        }
    });
    // Отзывы доступны без аккаунта; публикация только после проверки менеджером.
    window.openReviewModal = function () {
        const modal = document.getElementById('reviewModal');
        if (modal) {
            modal.classList.add('show');
            const status = document.getElementById('reviewSubmitStatus');
            if (status)
                status.hidden = true;
        }
    };
    let selectedReviewRating = 1;
    const starsSelect = document.getElementById('starsSelect');
    if (starsSelect) {
        starsSelect.querySelectorAll('button[data-value]').forEach(button => {
            button.addEventListener('click', () => {
                selectedReviewRating = Number(button.dataset.value);
                starsSelect.querySelectorAll('button[data-value]').forEach(item => {
                    const active = Number(item.dataset.value) <= selectedReviewRating;
                    item.classList.toggle('selected', active);
                    item.setAttribute('aria-pressed', String(Number(item.dataset.value) === selectedReviewRating));
                });
            });
        });
        starsSelect.querySelectorAll('button[data-value]').forEach(item => { const active = Number(item.dataset.value) === 1; item.classList.toggle('selected', active); item.setAttribute('aria-pressed', String(active)); });
    }
    window.submitReview = async function () {
        const author = document.getElementById('reviewAuthor')?.value.trim();
        const text = document.getElementById('reviewText')?.value.trim();
        const consent = document.getElementById('reviewPersonalConsent')?.checked;
        const status = document.getElementById('reviewSubmitStatus');
        if (!author || !text) {
            alert('Укажите имя и напишите отзыв.');
            return;
        }
        if (!consent) {
            alert('Необходимо согласие на обработку персональных данных.');
            return;
        }
        const client = window.gpClient;
        if (!client) {
            alert('Не удалось подключиться к базе данных. Проверьте config.js и интернет-соединение.');
            return;
        }
        const button = document.querySelector('.review-submit-button');
        if (button) {
            button.disabled = true;
            button.textContent = 'Отправляем…';
        }
        const { error } = await client.from('reviews').insert({ author, review_text: text, rating: selectedReviewRating, status: 'На проверке' });
        if (button) {
            button.disabled = false;
            button.textContent = 'Отправить отзыв';
        }
        if (error) {
            alert('Не удалось отправить отзыв: ' + error.message);
            return;
        }
        if (status) {
            status.hidden = false;
            status.textContent = 'Спасибо! Отзыв отправлен на проверку.';
        }
        document.getElementById('reviewAuthor').value = '';
        document.getElementById('reviewText').value = '';
        document.getElementById('reviewPersonalConsent').checked = false;
    };
    window.closeReviewModal = function () {
        document.getElementById('reviewModal').classList.remove('show');
    };
    // ================= КАТАЛОГ: ДОБАВЛЕНИЕ В КОРЗИНУ =================
    window.addToCart = function (btn) {
        if (!isLoggedIn) {
            if (authModal)
                authModal.classList.add('show');
        }
        else {
            const card = btn.closest('.product-card');
            const name = card.querySelector('.product-name').textContent;
            const price = parseInt(card.querySelector('.product-price').textContent.replace(/\D/g, ''));
            const img = card.querySelector('.product-image img').src;
            let cart = JSON.parse(localStorage.getItem('cart')) || [];
            cart.push({ name: name, price: price, image: img });
            localStorage.setItem('cart', JSON.stringify(cart));
            updateHeaderUI();
            let originalText = btn.textContent;
            btn.textContent = '✓ В корзине';
            btn.style.background = '#2e9e5b';
            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.background = '';
            }, 2000);
        }
    };
    // ================= КАТАЛОГ: ФИЛЬТРЫ =================
    const productsGrid = document.getElementById('productsGrid');
    if (productsGrid) {
        const applyBtn = document.getElementById('applyFiltersBtn');
        const resetBtn = document.getElementById('resetFiltersBtn');
        const sortSelect = document.getElementById('sortSelect');
        const productCards = Array.from(document.querySelectorAll('.product-card'));
        function applyFiltersAndSort() {
            const searchText = document.getElementById('searchInput').value.toLowerCase().trim();
            const activeCats = Array.from(document.querySelectorAll('.filter-cat:checked')).map(cb => cb.value);
            const activePowers = Array.from(document.querySelectorAll('.filter-power:checked')).map(cb => cb.value);
            let visibleCards = [];
            productCards.forEach(card => {
                const name = card.dataset.name || '';
                const cat = card.dataset.category || '';
                const power = card.dataset.power || '';
                const matchSearch = searchText === '' || name.includes(searchText);
                const matchCat = activeCats.length === 0 || activeCats.includes(cat);
                const matchPower = activePowers.length === 0 || activePowers.includes(power);
                if (matchSearch && matchCat && matchPower) {
                    card.style.display = 'flex';
                    visibleCards.push(card);
                }
                else {
                    card.style.display = 'none';
                }
            });
            const sortValue = sortSelect ? sortSelect.value : 'popular';
            if (sortValue === 'cheap' || sortValue === 'expensive') {
                visibleCards.sort((a, b) => {
                    const priceA = parseInt(a.querySelector('.product-price').textContent.replace(/\D/g, ''));
                    const priceB = parseInt(b.querySelector('.product-price').textContent.replace(/\D/g, ''));
                    return sortValue === 'cheap' ? priceA - priceB : priceB - priceA;
                });
            }
            else if (sortValue === 'name') {
                visibleCards.sort((a, b) => a.dataset.name.localeCompare(b.dataset.name));
            }
            visibleCards.forEach(card => productsGrid.appendChild(card));
        }
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                document.getElementById('searchInput').value = '';
                document.querySelectorAll('.filter-cat').forEach(cb => cb.checked = false);
                document.querySelectorAll('.filter-power').forEach(cb => cb.checked = false);
                sortSelect.value = 'popular';
                applyFiltersAndSort();
            });
        }
        if (applyBtn)
            applyBtn.addEventListener('click', applyFiltersAndSort);
        if (sortSelect)
            sortSelect.addEventListener('change', applyFiltersAndSort);
        applyFiltersAndSort();
    }
});
// ================= СТАРЫЕ ФУНКЦИИ (ДЛЯ ГЛАВНОЙ) =================
async function submitForm() {
    const form = document.getElementById('mainForm');
    if (!form)
        return;
    const checkbox = document.getElementById('formCheckbox');
    if (!form.reportValidity() || !checkbox.checked) {
        alert('Пожалуйста, заполните все обязательные поля и подтвердите согласие.');
        return;
    }
    const client = window.gpClient;
    if (!client) {
        alert('Подключение к базе данных не настроено.');
        return;
    }
    const f = new FormData(form);
    const payload = { name: f.get('name').trim(), phone: f.get('phone').trim(), email: f.get('email').trim(), equipment: f.get('equipment'), task: f.get('task'), comment: f.get('comment') };
    const button = form.querySelector('.form-submit-btn');
    if (button) {
        button.disabled = true;
        button.textContent = 'Отправляем…';
    }
    const { error } = await client.from('leads').insert(payload);
    if (button) {
        button.disabled = false;
        button.textContent = 'Отправить заявку';
    }
    if (error) {
        alert('Не удалось отправить заявку: ' + error.message);
        return;
    }
    form.hidden = true;
    form.querySelector('.form-bottom')?.classList.add('is-hidden');
    document.getElementById('formSuccess')?.classList.add('show');
}
async function submitFaqForm() {
    const form = document.getElementById('faqForm');
    if (!form)
        return;
    if (!form.reportValidity()) {
        alert('Пожалуйста, заполните все поля и подтвердите согласие.');
        return;
    }
    const client = window.gpClient;
    if (!client) {
        alert('Подключение к базе данных не настроено.');
        return;
    }
    const f = new FormData(form);
    const payload = { name: f.get('name').trim(), phone: f.get('phone').trim(), question: f.get('question').trim() };
    const button = form.querySelector('button');
    if (button) {
        button.disabled = true;
        button.textContent = 'Отправляем…';
    }
    const { error } = await client.from('questions').insert(payload);
    if (button) {
        button.disabled = false;
        button.textContent = 'Отправить вопрос';
    }
    if (error) {
        alert('Не удалось отправить вопрос: ' + error.message);
        return;
    }
    form.hidden = true;
    document.getElementById('faqSuccess')?.classList.add('show');
}
function openModal(src) {
    const modal = document.getElementById('modal');
    const body = document.getElementById('modalBody');
    body.innerHTML = '';
    const img = document.createElement('img');
    img.src = src;
    img.className = 'modal-content-image';
    body.appendChild(img);
    modal.classList.add('show');
}
function closeModal(e) {
    if (e.target.id === 'modal') {
        document.getElementById('modal').classList.remove('show');
    }
}
document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const category = params.get("category");
    if (!category)
        return;
    const categoryButton = document.querySelector(`.category-btn[data-category="${category}"]`);
    if (categoryButton) {
        categoryButton.click();
    }
});
// Показываем пользовательские отзывы только после одобрения в Supabase.
document.addEventListener('DOMContentLoaded', async () => {
    const slider = document.getElementById('reviewsSlider');
    const client = window.gpClient;
    if (!slider || !client)
        return;
    const { data, error } = await client.from('reviews').select('author,review_text,rating,created_at').eq('status', 'Опубликован').order('created_at', { ascending: false });
    if (error) {
        console.warn('Отзывы не загружены:', error.message);
        return;
    }
    (data || []).forEach(review => { const card = document.createElement('article'); card.className = 'review-card review-card-user'; const header = document.createElement('div'); header.className = 'review-header'; const rating = document.createElement('div'); rating.className = 'review-rating'; rating.dataset.rating = String(review.rating); for (let i = 0; i < 5; i++) {
        const flame = document.createElement('img');
        flame.src = './images/flame.png';
        flame.alt = '';
        flame.className = i < Number(review.rating)
    ? 'flame'
    : 'flame empty';
    ? 'flame'
    : 'flame empty';
        rating.append(flame);
    } const meta = document.createElement('div'); meta.className = 'review-meta'; const author = document.createElement('span'); author.className = 'review-author'; author.textContent = review.author || 'Пользователь'; const date = document.createElement('span'); date.className = 'review-date'; date.textContent = review.created_at ? new Date(review.created_at).toLocaleDateString('ru-RU') : ''; meta.append(author, date); header.append(rating, meta); const text = document.createElement('div'); text.className = 'review-text'; text.textContent = review.review_text || ''; card.append(header, text); slider.append(card); });
});
