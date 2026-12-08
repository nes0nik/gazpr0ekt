(() => {
    // ================= 1. ПОДКЛЮЧЕНИЕ К БАЗЕ ДАННЫХ SUPABASE =================
    const cfg = window.GAZPROEKT_CONFIG || {};
    
    // Проверяем, заполнены ли URL и ключ в config.js
    const configured = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
        !cfg.SUPABASE_URL.includes("ВСТАВЬТЕ") && !cfg.SUPABASE_ANON_KEY.includes("ВСТАВЬТЕ");
        
    // Создаем клиент для работы с базой данных
    const client = configured && window.supabase 
        ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) 
        : null;
    
    window.gpClient = client; // Сохраняем клиент глобально, чтобы другие скрипты могли его использовать

    // Вспомогательные функции
    const $ = (s, root = document) => root.querySelector(s);
    const msg = (el, text, cls = '') => { 
        if (el) { 
            el.textContent = text; 
            el.className = cls; 
        } 
    };
    const showSetup = () => 'Сначала подключите Supabase: заполните URL и ключ в config.js.';
    
    // Функция получения текущего авторизованного пользователя
    async function getUser() { 
        if (!client) return null; 
        const { data: { user } } = await client.auth.getUser(); 
        return user; 
    }

    // ================= 2. РАБОТА С ШАПКОЙ САЙТА =================
    // Если пользователь авторизован, кнопка "Вход" меняется на "Профиль"
    document.addEventListener('DOMContentLoaded', async () => {
        const loginBtn = $('#loginBtn');
        if (loginBtn && client) {
            try {
                const user = await getUser();
                if (user) {
                    loginBtn.textContent = 'Профиль';
                    loginBtn.href = 'profile.html';
                }
            } catch (e) {
                console.warn(e);
            }
        }
    });

    // ================= 3. АВТОРИЗАЦИЯ И РЕГИСТРАЦИЯ (Страница auth.html) =================
    const loginForm = $('#loginForm'), registerForm = $('#registerForm');
    if (loginForm && registerForm) {
        const tabs = document.querySelectorAll('[data-auth-tab]'), message = $('#authMessage');
        
        // Переключение вкладок "Вход" / "Регистрация"
        tabs.forEach(tab => tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.toggle('active', t === tab));
            const reg = tab.dataset.authTab === 'register';
            loginForm.hidden = reg;
            registerForm.hidden = !reg;
            msg(message, '');
        }));

        // Обработка формы входа
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!client) { msg(message, showSetup(), 'gp-error'); return; }
            
            const f = new FormData(loginForm);
            const btn = $('button[type="submit"]', loginForm);
            btn.disabled = true;
            btn.textContent = 'Входим…';
            
            // Запрос к Supabase Auth на вход
            const { error } = await client.auth.signInWithPassword({ 
                email: f.get('email').trim(), 
                password: f.get('password') 
            });
            
            btn.disabled = false;
            btn.textContent = 'Войти';
            
            if (error) {
                msg(message, 'Не удалось войти: ' + error.message, 'gp-error');
                return;
            }
            // Если вход успешен, перенаправляем в личный кабинет
            location.href = sessionStorage.getItem('gp_return_after_login') || 'profile.html';
            sessionStorage.removeItem('gp_return_after_login');
        });

        // Обработка формы регистрации
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!client) { msg(message, showSetup(), 'gp-error'); return; }
            
            const f = new FormData(registerForm);
            const password = f.get('password');
            if (password.length < 6) {
                msg(message, 'Пароль должен содержать не менее 6 символов.', 'gp-error');
                return;
            }
            
            const btn = $('button[type="submit"]', registerForm);
            btn.disabled = true;
            btn.textContent = 'Создаём аккаунт…';
            
            // Запрос на создание аккаунта в Supabase
            const { data, error } = await client.auth.signUp({ 
                email: f.get('email').trim(), 
                password, 
                options: { data: { full_name: f.get('full_name').trim(), phone: f.get('phone').trim() } } 
            });
            
            btn.disabled = false;
            btn.textContent = 'Зарегистрироваться';
            
            if (error) {
                msg(message, 'Ошибка регистрации: ' + error.message, 'gp-error');
                return;
            }
            
            if (data.session) {
                location.href = sessionStorage.getItem('gp_return_after_login') || 'profile.html';
                sessionStorage.removeItem('gp_return_after_login');
            } else {
                msg(message, 'Аккаунт создан. Проверьте почту и подтвердите адрес.', 'gp-success');
            }
        });
        if (!client) msg(message, showSetup(), 'gp-error');
    }

    // ================= 4. КАТАЛОГ: ФИЛЬТРЫ, СОРТИРОВКА И МОДАЛКА ЗАКАЗА =================
    const grid = $('#productsGrid');
    let selectedProduct = null; // Храним карточку товара, на который кликнули

    if (grid) {
        const cards = [...grid.querySelectorAll('.product-card')];

        // Функция применения фильтров и сортировки
        function apply() {
            const q = ($('#searchInput')?.value || '').toLowerCase().trim();
            const cats = [...document.querySelectorAll('.filter-cat:checked')].map(x => x.value);
            const powers = [...document.querySelectorAll('.filter-power:checked')].map(x => x.value);
            const visible = [];
            
            cards.forEach(c => { 
                const ok = (!q || (c.dataset.name || '').includes(q)) && 
                           (!cats.length || cats.includes(c.dataset.category)) && 
                           (!powers.length || powers.includes(c.dataset.power)); 
                c.style.display = ok ? 'flex' : 'none'; 
                if (ok) visible.push(c); 
            });
            
            const sort = $('#sortSelect')?.value;
            if (sort === 'cheap' || sort === 'expensive') {
                visible.sort((a, b) => { 
                    const pa = Number(a.querySelector('.product-price').textContent.replace(/\D/g, '')), 
                          pb = Number(b.querySelector('.product-price').textContent.replace(/\D/g, '')); 
                    return sort === 'cheap' ? pa - pb : pb - pa; 
                });
            }
            if (sort === 'name') {
                visible.sort((a, b) => (a.dataset.name || '').localeCompare(b.dataset.name || '', 'ru'));
            }
            visible.forEach(c => grid.appendChild(c));
            
            const h = $('.catalog-header h2');
            if (h) h.textContent = 'Найдено товаров: ' + visible.length;
        }

        $('#applyFiltersBtn')?.addEventListener('click', apply);
        $('#sortSelect')?.addEventListener('change', apply);
        $('#searchInput')?.addEventListener('input', apply);
        $('#resetFiltersBtn')?.addEventListener('click', () => { 
            $('#searchInput').value = ''; 
            document.querySelectorAll('.filter-cat,.filter-power').forEach(x => x.checked = false); 
            $('#sortSelect').value = 'popular'; 
            apply(); 
        });
        apply();

        // ОТКРЫТИЕ МОДАЛЬНОГО ОКНА ЗАКАЗА
        window.openOrderModal = async (btn) => {
            selectedProduct = btn.closest('.product-card');
            if (!selectedProduct) return;
            
            const name = $('.product-name', selectedProduct)?.textContent.trim();
            $('#orderProductName').textContent = name || 'Выбранное оборудование';
            $('#orderMessage').textContent = '';
            
            const form = $('#orderForm');
            form.elements.quantity.value = '1';
            $('#orderModal').classList.add('show');
            
            if (!client) {
                $('#orderMessage').textContent = showSetup();
                return;
            }
            
            // Если пользователь вошел, подставляем его данные из профиля
            try {
                const user = await getUser();
                if (user) {
                    const { data: profile } = await client.from('profiles')
                        .select('full_name,phone')
                        .eq('id', user.id)
                        .maybeSingle();
                    form.elements.customer_name.value = profile?.full_name || user.user_metadata?.full_name || '';
                    form.elements.phone.value = profile?.phone || user.user_metadata?.phone || '';
                }
            } catch (err) {
                console.warn('Не удалось загрузить данные профиля', err);
            }
        };

        window.closeOrderModal = () => $('#orderModal')?.classList.remove('show');
        
        // Закрытие по клику на фон
        $('#orderModal')?.addEventListener('click', e => { 
            if (e.target.id === 'orderModal') window.closeOrderModal(); 
        });

        // ОТПРАВКА ЗАКАЗА В БАЗУ
        $('#orderForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const m = $('#orderMessage');
            
            if (!client || !selectedProduct) {
                msg(m, showSetup(), 'gp-error');
                return;
            }
            
            const user = await getUser();
            const f = new FormData(e.currentTarget);
            const priceText = $('.product-price', selectedProduct).textContent;
            const priceDigits = priceText.replace(/\D/g, '');
            const price = priceDigits ? Number(priceDigits) : 0;
            
            const payload = { 
                user_id: user?.id || null, 
                product_name: $('.product-name', selectedProduct).textContent.trim(), 
                product_price: price, 
                quantity: Number(f.get('quantity')), 
                customer_name: f.get('customer_name').trim(), 
                phone: f.get('phone').trim(), 
                comment: f.get('comment').trim(), 
                status: 'Новая заявка' 
            };
            
            const btn = $('button[type="submit"]', e.currentTarget);
            btn.disabled = true;
            btn.textContent = 'Отправляем…';
            
            // Запрос insert в таблицу orders
            const { error } = await client.from('orders').insert(payload);
            
            btn.disabled = false;
            btn.textContent = 'Отправить заявку';
            
            if (error) {
                msg(m, 'Не удалось сохранить заявку: ' + error.message, 'gp-error');
                return;
            }
            
            msg(m, user ? 'Заявка отправлена! Она появилась в личном кабинете.' : 'Заявка отправлена! Оператор свяжется с вами.', 'gp-success');
            e.currentTarget.reset();
            setTimeout(() => window.closeOrderModal(), 1400);
        });
    }

    // ================= 5. ЛИЧНЫЙ КАБИНЕТ (Страница profile.html) =================
    if ($('#ordersList')) {
        (async () => {
            if (!client) {
                $('#ordersList').textContent = showSetup();
                return;
            }
            
            const { data: { user } } = await client.auth.getUser();
            if (!user) {
                location.href = 'auth.html'; // Если не авторизован, кидаем на страницу входа
                return;
            }
            
            // Приветствие
            const welcome = $('#welcomeText');
            welcome.textContent = 'Здравствуйте, ' + (user.user_metadata?.full_name || user.email) + '!';
            
            // Загрузка профиля
            const { data: profile } = await client.from('profiles').select('full_name,phone').eq('id', user.id).maybeSingle();
            $('#profileForm').elements.full_name.value = profile?.full_name || user.user_metadata?.full_name || '';
            $('#profileForm').elements.phone.value = profile?.phone || user.user_metadata?.phone || '';

            // Функция рендера списка заказов (для пользователя или для админа)
            async function renderOrders(target, admin = false) {
                const query = client.from('orders').select('*').order('created_at', { ascending: false });
                const { data, error } = admin ? await query : await query.eq('user_id', user.id);
                
                if (error) {
                    target.textContent = 'Ошибка загрузки заявок: ' + error.message;
                    return;
                }
                if (!data?.length) {
                    target.textContent = admin ? 'Пока нет заявок.' : 'У вас пока нет заказов.';
                    return;
                }
                
                target.innerHTML = data.map(o => `
                    <article class="gp-order">
                        <div class="gp-order-head">
                            <span>Заявка №${String(o.id).slice(0, 8)}</span>
                            <span class="gp-status">${escapeHtml(o.status)}</span>
                        </div>
                        <p><b>${escapeHtml(o.product_name)}</b> — ${o.quantity} шт.</p>
                        <p>Сумма: ${Number(o.product_price) > 0 ? (Number(o.product_price) * Number(o.quantity)).toLocaleString('ru-RU') + ' ₽' : 'по запросу'}</p>
                        <p class="gp-muted">${new Date(o.created_at).toLocaleString('ru-RU')}</p>
                        ${admin ? `<p>Клиент: ${escapeHtml(o.customer_name)} · ${escapeHtml(o.phone)}</p>
                        <label>Статус: 
                            <select data-order-status="${o.id}">
                                <option ${o.status === 'Новая заявка' ? 'selected' : ''}>Новая заявка</option>
                                <option ${o.status === 'Ожидает звонка' ? 'selected' : ''}>Ожидает звонка</option>
                                <option ${o.status === 'Заказ подтверждён' ? 'selected' : ''}>Заказ подтверждён</option>
                                <option ${o.status === 'В обработке' ? 'selected' : ''}>В обработке</option>
                                <option ${o.status === 'Выполнен' ? 'selected' : ''}>Выполнен</option>
                                <option ${o.status === 'Отменён' ? 'selected' : ''}>Отменён</option>
                            </select>
                        </label>` : ''}
                    </article>
                `).join('');
            }
            
            await renderOrders($('#ordersList'));

            // Проверка, является ли пользователь оператором (админом)
            const { data: operator } = await client.from('operators').select('user_id').eq('user_id', user.id).maybeSingle();
            if (operator) {
                $('#operatorTab').hidden = false; // Показываем вкладку оператора
                await renderOrders($('#allOrdersList'), true);
                
                // Смена статуса заказа в админке
                $('#allOrdersList').addEventListener('change', async (e) => { 
                    const id = e.target.dataset.orderStatus; 
                    if (!id) return; 
                    const { error } = await client.from('orders').update({ status: e.target.value }).eq('id', id); 
                    if (error) alert('Не удалось изменить статус: ' + error.message);
                    else await renderOrders($('#allOrdersList'), true); 
                });
                
                // Загрузка обращений (leads) для админа
                const { data: leads, error: leadError } = await client.from('leads').select('*').order('created_at', { ascending: false });
                const leadsBox = $('#allLeadsList');
                if (leadError) leadsBox.textContent = 'Ошибка загрузки обращений: ' + leadError.message;
                else if (!leads?.length) leadsBox.textContent = 'Обращений пока нет.';
                else leadsBox.innerHTML = leads.map(l => `<article class="gp-order"><div class="gp-order-head"><b>${escapeHtml(l.name)}</b><span>${new Date(l.created_at).toLocaleString('ru-RU')}</span></div><p>${escapeHtml(l.phone)} · ${escapeHtml(l.email)}</p><p>${escapeHtml(l.equipment)} — ${escapeHtml(l.task)}</p><p>${escapeHtml(l.comment)}</p></article>`).join('');
            }
        })();
        
        // Функция защиты от XSS (чтобы злоумышленники не вставили скрипт через текст)
        function escapeHtml(s) { 
            return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); 
        }
        
        // Переключение вкладок в профиле
        document.querySelectorAll('[data-tab]').forEach(btn => btn.addEventListener('click', () => { 
            document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b === btn)); 
            ['orders', 'settings', 'operator'].forEach(t => { 
                const el = $('#tab-' + t); 
                if (el) el.hidden = t !== btn.dataset.tab; 
            }); 
        }));
        
        // Сохранение профиля
        $('#profileForm')?.addEventListener('submit', async (e) => { 
            e.preventDefault(); 
            const user = await getUser(); 
            const f = new FormData(e.currentTarget); 
            const { error } = await client.from('profiles').upsert({ id: user.id, full_name: f.get('full_name').trim(), phone: f.get('phone').trim() }); 
            msg($('#profileMessage'), error ? 'Ошибка сохранения: ' + error.message : 'Данные сохранены.', '' + (error ? 'gp-error' : 'gp-success')); 
        });
        
        // Выход из аккаунта
        $('#logoutBtn')?.addEventListener('click', async () => { 
            if (client) await client.auth.signOut(); 
            location.href = 'index.html'; 
        });
    }

    // ================= 6. ФОРМА НА ГЛАВНОЙ (Отправка заявки на консультацию) =================
    window.submitLeadForm = async () => {
        const form = $('#mainForm');
        if (!form) return;
        if (!form.reportValidity()) return;
        if (!client) { alert(showSetup()); return; }
        
        const f = new FormData(form);
        const data = { 
            name: f.get('name'), 
            phone: f.get('phone'), 
            email: f.get('email'), 
            equipment: f.get('equipment'), 
            task: f.get('task'), 
            comment: f.get('comment') 
        };
        
        // Запись в таблицу leads
        const { error } = await client.from('leads').insert(data);
        if (error) { 
            alert('Не удалось отправить заявку: ' + error.message); 
            return; 
        }
        
        form.hidden = true;
        $('#formSuccess')?.classList.add('show');
    };

    // ================= 7. ДОПОЛНИТЕЛЬНЫЕ ИНТЕРАКТИВНЫЕ ЭЛЕМЕНТЫ (Слайдеры, модалки фото) =================
    // Смена фото в блоке услуг
    document.querySelectorAll('.service-item').forEach(item => item.addEventListener('click', () => { 
        document.querySelectorAll('.service-item').forEach(i => i.classList.remove('active')); 
        item.classList.add('active'); 
        const img = $('#serviceImage'); 
        const files = ['./images/usl1.png', './images/usl2.png', './images/usl3.png', './images/usl4.png']; 
        if (img) img.src = files[Number(item.dataset.service) || 0]; 
    }));

    window.openDoc = name => alert('Файл документации «' + name + '» нужно добавить в папку docs.');
    window.openModal = src => { 
        const modal = $('#modal'), body = $('#modalBody'); 
        if (!modal || !body) return; 
        body.innerHTML = ''; 
        const img = document.createElement('img'); 
        img.src = src; 
        img.style.maxWidth = '100%'; 
        body.appendChild(img); 
        modal.classList.add('show'); 
    };
    
    window.closeModal = e => { 
        if (e.target.id === 'modal') $('#modal').classList.remove('show'); 
    };
    
    window.openReviewModal = () => { 
        const modal = $('#reviewModal'); 
        if (modal) modal.classList.add('show'); 
    };
    
    window.closeReviewModal = () => $('#reviewModal')?.classList.remove('show');
})();