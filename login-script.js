// ========== СКРИПТ СТРАНИЦЫ АВТОРИЗАЦИИ ==========

(function() {
    
    // Элементы форм
    const loginForm = document.getElementById('loginForm');
    const forgotForm = document.getElementById('forgotForm');
    
    // Элементы формы входа
    const loginEmail = document.getElementById('loginEmail');
    const loginPassword = document.getElementById('loginPassword');
    const loginBtn = document.getElementById('loginBtn');
    const forgotPasswordLink = document.getElementById('forgotPasswordLink');
    
    // Элементы формы восстановления пароля
    const forgotEmail = document.getElementById('forgotEmail');
    const forgotBtn = document.getElementById('forgotBtn');
    
    // ========== СОЗДАЁМ ВРЕМЕННУЮ КНОПКУ "НАЗАД" ==========
    const backBtn = document.createElement('button');
    backBtn.textContent = 'Назад';
    backBtn.style.cssText = `
        position: absolute;
        top: 20px;
        left: 20px;
        color: #FFFFFF;
        background: none;
        border: none;
        font-size: 14px;
        cursor: pointer;
        z-index: 10;
    `;
    backBtn.style.display = 'none'; // Изначально скрыта
    forgotForm.appendChild(backBtn);
    
    // ========== ПЕРЕКЛЮЧЕНИЕ НА ФОРМУ ВОССТАНОВЛЕНИЯ ПАРОЛЯ ==========
    forgotPasswordLink.addEventListener('click', function(e) {
        e.preventDefault();
        loginForm.style.display = 'none';
        forgotForm.style.display = 'flex';
        backBtn.style.display = 'block'; // Показываем кнопку "Назад"
    });
    
    // ========== ВОЗВРАТ НА ФОРМУ ВХОДА ==========
    backBtn.addEventListener('click', function() {
        forgotForm.style.display = 'none';
        loginForm.style.display = 'flex';
        backBtn.style.display = 'none';
        forgotEmail.value = '';
    });
    
    // ========== ОБРАБОТЧИК КНОПКИ "ВОЙТИ" ==========
    loginBtn.addEventListener('click', function() {
        const email = loginEmail.value.trim();
        const password = loginPassword.value.trim();
        
        if (!email) {
            alert('Введите почту');
            return;
        }
        
        if (!password) {
            alert('Введите пароль');
            return;
        }
        
        console.log('Вход в систему:', email);
        // При успешной авторизации — переход на главную
        // window.location.href = 'index.html';
    });
    
    // ========== ОБРАБОТЧИК КНОПКИ "ОТПРАВИТЬ" (ВОССТАНОВЛЕНИЕ ПАРОЛЯ) ==========
    forgotBtn.addEventListener('click', function() {
        const email = forgotEmail.value.trim();
        
        if (!email) {
            alert('Введите почту для восстановления пароля');
            return;
        }
        
        console.log('Восстановление пароля для:', email);
        alert('Инструкция по восстановлению пароля отправлена на указанную почту');
        forgotForm.style.display = 'none';
        loginForm.style.display = 'flex';
        backBtn.style.display = 'none';
        forgotEmail.value = '';
    });
    
    // ========== ВХОД ПО НАЖАТИЮ ENTER ==========
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            if (loginForm.style.display !== 'none') {
                loginBtn.click();
            }
            if (forgotForm.style.display === 'flex') {
                forgotBtn.click();
            }
        }
    });
    
})();
// ========== ПЕРЕКЛЮЧЕНИЕ ВИДИМОСТИ ПАРОЛЯ (ГЛАЗИК) ==========
const passwordToggle = document.getElementById('passwordToggle');

passwordToggle.addEventListener('click', function() {
    const passwordInput = document.getElementById('loginPassword');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        passwordToggle.textContent = '👁️‍🗨️';  // Глаз перечёркнутый
    } else {
        passwordInput.type = 'password';
        passwordToggle.textContent = '👁️';      // Глаз обычный
    }
});
// В функции обработчика кнопки "Войти"
loginBtn.addEventListener('click', function() {
    const email = loginEmail.value.trim();
    const password = loginPassword.value.trim();
    
    if (!email) {
        alert('Введите почту');
        return;
    }
    
    if (!password) {
        alert('Введите пароль');
        return;
    }
    
    // Переход на главную страницу
    window.location.href = 'index.html';
});