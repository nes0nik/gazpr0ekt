document.addEventListener('DOMContentLoaded', () => {
    // ================= БЛОК 1: ЛОГИКА ШАПКИ И КОРЗИНЫ (УСТАРЕВШИЙ/ДЕКОРАТИВНЫЙ) =================
    // ВНИМАНИЕ: Настоящей авторизации и корзины на сайте НЕТ. 
    // Этот код остался от старой версии и просто меняет внешний вид кнопок в шапке.
    const loginBtn = document.getElementById('loginBtn');
    const cartBtn = document.getElementById('cartBtn');
    const cartCountSpan = document.getElementById('cartCount');
    const authModal = document.getElementById('authModal');

    // Проверяем статус (всегда false, если не нажали "Войти")
    let isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

    // Функция обновления вида шапки (кнопка "Вход" / "Профиль" и корзина)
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
                if (cartCountSpan) cartCountSpan.textContent = cart.length;
            }
        } else {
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

    // Открытие модалки "Вход" (чисто визуально)
    if (loginBtn) {
        loginBtn.addEventListener('click', (e) => {
            if (!isLoggedIn) {
                e.preventDefault();
                if (authModal) authModal.classList.add('show');
            }
        });
    }

    // Функции модалки (имитация входа)
    window.closeAuthModal = function () {
        if (authModal) authModal.classList.remove('show');
    };
    window.switchTab = function (tab) {
        const tabs = document.querySelectorAll('.auth-tab');
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        if (!tabs.length) return;
        tabs.forEach(t => t.classList.remove('active'));
        if (tab === 'login') {
            tabs[0].classList.add('active');
            loginForm.style.display = 'flex';
            registerForm.style.display = 'none';
        } else {
            tabs[1].classList.add('active');
            loginForm.style.display = 'none';
            registerForm.style.display = 'flex';
        }
    };
    window.loginUser = function () {
        isLoggedIn = true;
        localStorage.setItem('isLoggedIn', 'true'); // Просто сохраняем флаг в браузере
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

    // ================= БЛОК 2: ЗАЩИТА СТРАНИЦЫ ПРОФИЛЯ =================
    // Если пользователь не нажал "Войти", его перекинет с profile.html на главную.
    if (window.location.pathname.includes('profile.html') && !isLoggedIn) {
        alert('Для доступа в личный кабинет необходимо войти.');
        window.location.href = 'index.html';
    }

    // ================= БЛОК 3: СЛАЙДЕР УСЛУГ (РАБОТАЕТ) =================
    // Меняет картинку справа при клике на пункт списка услуг.
    const serviceImages = ['./images/usl1.png', './images/usl2.png', './images/usl3.png', './images/usl4.png'];
    document.querySelectorAll('.service-item').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.service-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            const idx = parseInt(item.dataset.service);
            const imgElement = document.getElementById('serviceImage');
            if (imgElement) imgElement.src = serviceImages[idx];
        });
    });

    // ================= БЛОК 4: FAQ АККОРДЕОН (РАБОТАЕТ) =================
    // Раскрывает/скрывает ответы на вопросы.
    const faqList = document.querySelector('.faq-list');
    if (faqList) {
        faqList.addEventListener('click', (event) => {
            const question = event.target.closest('.faq-question');
            if (!question || !faqList.contains(question)) return;
            const item = question.closest('.faq-item');
            if (!item) return;
            const opening = !item.classList.contains('active');
            faqList.querySelectorAll('.faq-item.active').forEach((openItem) => {
                openItem.classList.remove('active');
                const openQuestion = openItem.querySelector('.faq-question');
                if (openQuestion) openQuestion.setAttribute('aria-expanded', 'false');
            });
            if (opening) {
                item.classList.add('active');
                question.setAttribute('aria-expanded', 'true');
            }
        });
    }

    // ================= БЛОК 5: ПЛАВНЫЙ СКРОЛЛ (РАБОТАЕТ) =================
    // Плавно прокручивает страницу к нужному блоку при клике на ссылки (#about, #services и т.д.).
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ================= БЛОК 6: КНОПКА "НАВЕРХ" (РАБОТАЕТ) =================
    // Показывает кнопку при прокрутке ниже 500px.
    window.addEventListener('scroll', () => {
        const btn = document.getElementById('scrollTop');
        if (btn) {
            if (window.scrollY > 500) btn.classList.add('visible');
            else btn.classList.remove('visible');
        }
    });

    // ================= БЛОК 7: МОДАЛЬНОЕ ОКНО ОТЗЫВА (РАБОТАЕТ С БД) =================
    // Открытие окна и выбор оценки (огоньки).
    window.openReviewModal = function () {
        const modal = document.getElementById('reviewModal');
        if (modal) {
            modal.classList.add('show');
            const status = document.getElementById('reviewSubmitStatus');
            if (status) status.hidden = true;
        }
    };
    let selectedReviewRating = 1;
    const starsSelect = document.getElementById('starsSelect');
    if (starsSelect) {
        // Логика выбора рейтинга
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
        // Инициализация первого огонька
        starsSelect.querySelectorAll('button[data-value]').forEach(item => {
            const active = Number(item.dataset.value) === 1;
            item.classList.toggle('selected', active);
            item.setAttribute('aria-pressed', String(active));
        });
    }

    // Загрузка фото в отзыве (превью)
    const reviewPhotosInput = document.getElementById('reviewPhotosInput');
    const reviewPhotoPreview = document.getElementById('reviewPhotoPreview');
    if (reviewPhotosInput && reviewPhotoPreview) {
        reviewPhotosInput.addEventListener('change', () => {
            reviewPhotoPreview.replaceChildren();
            const files = Array.from(reviewPhotosInput.files || []);
            if (files.length > 3) {
                alert('Можно прикрепить не более 3 фотографий.');
                reviewPhotosInput.value = '';
                return;
            }
            for (const file of files) {
                if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
                    alert('Выберите JPG, PNG или WebP размером не более 5 МБ каждый.');
                    reviewPhotosInput.value = '';
                    reviewPhotoPreview.replaceChildren();
                    return;
                }
                const img = document.createElement('img');
                img.alt = 'Предпросмотр фотографии';
                img.src = URL.createObjectURL(file);
                reviewPhotoPreview.append(img);
            }
        });
    }

    // Отправка отзыва в Supabase
    window.submitReview = async function () {
        const author = document.getElementById('reviewAuthor')?.value.trim();
        const text = document.getElementById('reviewText')?.value.trim();
        const consent = document.getElementById('reviewPersonalConsent')?.checked;
        const status = document.getElementById('reviewSubmitStatus');
        const files = Array.from(reviewPhotosInput?.files || []);

        // Валидация
        if (!author || !text) { alert('Укажите имя и напишите отзыв.'); return; }
        if (!consent) { alert('Необходимо согласие на обработку персональных данных.'); return; }
        
        const client = window.gpClient;
        if (!client) { alert('Не удалось подключиться к базе данных.'); return; }

        const button = document.querySelector('.review-submit-button');
        if (button) { button.disabled = true; button.textContent = 'Отправляем…'; }

        try {
            // 1. Загружаем фото в хранилище Supabase
            const uploadedPaths = [];
            for (const file of files) {
                const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
                const path = `${crypto.randomUUID()}.${ext}`;
                const { error: uploadError } = await client.storage.from('review-photos').upload(path, file, { contentType: file.type, upsert: false });
                if (uploadError) throw uploadError;
                uploadedPaths.push(path);
            }
            
            // 2. Сохраняем сам отзыв в таблицу reviews
            const { error } = await client.from('reviews').insert({ 
                author, 
                review_text: text, 
                rating: selectedReviewRating, 
                status: 'На проверке', 
                photo_paths: uploadedPaths 
            });
            if (error) throw error;
            
        } catch (error) {
            alert('Не удалось отправить отзыв: ' + (error.message || error));
            if (button) { button.disabled = false; button.textContent = 'Отправить отзыв'; }
            return;
        }

        if (button) { button.disabled = false; button.textContent = 'Отправить отзыв'; }
        if (status) { status.hidden = false; status.textContent = 'Спасибо! Отзыв отправлен на проверку.'; }
        
        // Очистка формы
        document.getElementById('reviewAuthor').value = '';
        document.getElementById('reviewText').value = '';
        document.getElementById('reviewPersonalConsent').checked = false;
        if (reviewPhotosInput) reviewPhotosInput.value = '';
        if (reviewPhotoPreview) reviewPhotoPreview.replaceChildren();
    };

    window.closeReviewModal = function () {
        document.getElementById('reviewModal').classList.remove('show');
    };

    // ================= БЛОК 8: ДОБАВЛЕНИЕ В КОРЗИНУ (УСТАРЕВШИЙ) =================
    // Этот код остался от старой версии. Сейчас заказы идут через модалку в каталоге (openOrderModal).
    window.addToCart = function (btn) {
        if (!isLoggedIn) {
            if (authModal) authModal.classList.add('show');
        } else {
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

    // ================= БЛОК 9: ФИЛЬТРЫ И СОРТИРОВКА КАТАЛОГА (РАБОТАЕТ) =================
    // Фильтрация по чекбоксам и сортировка по цене/названию.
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
                } else {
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
            } else if (sortValue === 'name') {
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
        if (applyBtn) applyBtn.addEventListener('click', applyFiltersAndSort);
        if (sortSelect) sortSelect.addEventListener('change', applyFiltersAndSort);
        applyFiltersAndSort();
    }
});

// ================= БЛОК 10: ФОРМЫ НА ГЛАВНОЙ (РАБОТАЮТ С БД) =================
// Отправка формы подбора оборудования в Supabase.
async function submitForm() {
    const form = document.getElementById('mainForm');
    if (!form) return;
    const checkbox = document.getElementById('formCheckbox');
    if (!form.reportValidity() || !checkbox.checked) {
        alert('Пожалуйста, заполните все обязательные поля и подтвердите согласие.');
        return;
    }
    const client = window.gpClient;
    if (!client) { alert('Подключение к базе данных не настроено.'); return; }

    const f = new FormData(form);
    const payload = { 
        name: f.get('name').trim(), 
        phone: f.get('phone').trim(), 
        email: f.get('email').trim(), 
        equipment: f.get('equipment'), 
        task: f.get('task'), 
        comment: f.get('comment') 
    };

    const button = form.querySelector('.form-submit-btn');
    if (button) { button.disabled = true; button.textContent = 'Отправляем…'; }

    const { error } = await client.from('leads').insert(payload);

    if (button) { button.disabled = false; button.textContent = 'Отправить заявку'; }
    if (error) { alert('Не удалось отправить заявку: ' + error.message); return; }

    form.hidden = true;
    form.querySelector('.form-bottom')?.classList.add('is-hidden');
    document.getElementById('formSuccess')?.classList.add('show');
}

// Отправка вопроса из FAQ в Supabase.
async function submitFaqForm() {
    const form = document.getElementById('faqForm');
    if (!form) return;
    if (!form.reportValidity()) { alert('Пожалуйста, заполните все поля и подтвердите согласие.'); return; }
    
    const client = window.gpClient;
    if (!client) { alert('Подключение к базе данных не настроено.'); return; }

    const f = new FormData(form);
    const payload = { name: f.get('name').trim(), phone: f.get('phone').trim(), question: f.get('question').trim() };

    const button = form.querySelector('button');
    if (button) { button.disabled = true; button.textContent = 'Отправляем…'; }

    const { error } = await client.from('questions').insert(payload);

    if (button) { button.disabled = false; button.textContent = 'Отправить вопрос'; }
    if (error) { alert('Не удалось отправить вопрос: ' + error.message); return; }

    form.hidden = true;
    document.getElementById('faqSuccess')?.classList.add('show');
}

window.submitForm = submitForm;
window.submitFaqForm = submitFaqForm;

// ================= БЛОК 11: МОДАЛКА ДЛЯ ФОТО (РАБОТАЕТ) =================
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

// ================= БЛОК 12: ЗАГРУЗКА ОТЗЫВОВ ИЗ БД НА ГЛАВНУЮ =================
// Показывает на сайте только те отзывы, у которых статус "Опубликован".
document.addEventListener('DOMContentLoaded', async () => {
    const slider = document.getElementById('reviewsSlider');
    const client = window.gpClient;
    if (!slider || !client) return;

    const { data, error } = await client
        .from('reviews')
        .select('author,review_text,rating,created_at,photo_paths')
        .eq('status', 'Опубликован')
        .order('created_at', { ascending: false });

    if (error) {
        console.warn('Отзывы не загружены:', error.message);
        return;
    }

    (data || []).forEach(async review => {
        const card = document.createElement('article');
        card.className = 'review-card';

        const header = document.createElement('div');
        header.className = 'review-header';

        const rating = document.createElement('div');
        rating.className = 'review-rating';
        rating.dataset.rating = String(review.rating);
        const score = Math.max(0, Math.min(5, Number(review.rating) || 0));
        for (let i = 0; i < 5; i++) {
            const flame = document.createElement('img');
            flame.src = i < score ? './images/flame.png' : './images/flame2.png';
            flame.alt = i < score ? 'Огонь' : 'Пусто';
            flame.className = i < score ? 'flame' : 'flame empty';
            rating.append(flame);
        }

        const meta = document.createElement('div');
        const author = document.createElement('span');
        author.className = 'review-author';
        author.textContent = review.author || 'Пользователь';
        const date = document.createElement('span');
        date.className = 'review-date';
        date.textContent = review.created_at ? new Date(review.created_at).toLocaleDateString('ru-RU') : '';
        meta.append(author, date);
        header.append(rating, meta);

        const text = document.createElement('div');
        text.className = 'review-text';
        text.textContent = review.review_text || '';
        card.append(header, text);

        // Загрузка фото из хранилища Supabase
        const paths = Array.isArray(review.photo_paths) ? review.photo_paths : [];
        if (paths.length) {
            const photos = document.createElement('div');
            photos.className = 'review-photos';
            for (const path of paths.slice(0, 3)) {
                const { data: signed, error: signedError } = await client.storage.from('review-photos').createSignedUrl(path, 60 * 60);
                if (signedError || !signed?.signedUrl) continue;
                const image = document.createElement('img');
                image.src = signed.signedUrl;
                image.alt = 'Фотография к отзыву';
                image.loading = 'lazy';
                image.addEventListener('click', () => window.openModal(image.src));
                photos.append(image);
            }
            if (photos.childElementCount) card.append(photos);
        }
        slider.append(card);
    });
});