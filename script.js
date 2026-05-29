(function() {
    // Элементы DOM
    const addBtn = document.getElementById('addBtn');
    const formOverlay = document.getElementById('formOverlay');
    const formTitle = document.getElementById('formTitle');
    
    
    // Контейнеры для записей по группам
    const entriesMain = document.getElementById('entries-main');
    const entriesReferee = document.getElementById('entries-referee');
    const entriesSupport = document.getElementById('entries-support');
    
    // Группы целиком
    const groupMain = document.getElementById('group-main');
    const groupReferee = document.getElementById('group-referee');
    const groupSupport = document.getElementById('group-support');
    
    const saveBtn = document.getElementById('saveBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const formError = document.getElementById('formError');
    const resetFiltersBtn = document.getElementById('resetFiltersBtn');

    // Кнопки навигации
    const navBtns = document.querySelectorAll('.nav-btn');

    // Контейнеры для фильтров
    const subjectFilter = document.getElementById('subjectFilter');
    const districtFilter = document.getElementById('districtFilter');
    const refereeFilter = document.getElementById('refereeFilter');
    const positionFilter = document.getElementById('positionFilter');
    const categoryFilter = document.getElementById('categoryFilter');

    // Кнопки фильтров
    const subjectFilterBtn = document.getElementById('subjectFilterBtn');
    const districtFilterBtn = document.getElementById('districtFilterBtn');
    const refereeFilterBtn = document.getElementById('refereeFilterBtn');
    const positionFilterBtn = document.getElementById('positionFilterBtn');
    const categoryFilterBtn = document.getElementById('categoryFilterBtn');

    // Поля формы
    const fioInput = document.getElementById('fio');
    const birthdate = document.getElementById('birthdate');
    const cityInput = document.getElementById('city');
    const districtSelect = document.getElementById('district');
    const refereeSelect = document.getElementById('referee');
    const refereePositionSelect = document.getElementById('refereePosition');
    const refereeCategorySelect = document.getElementById('refereeCategory');

    // Поиск по ФИО
    const searchFio = document.getElementById('searchFio');

    // Окно подтверждения удаления
    const confirmOverlay = document.getElementById('confirmOverlay');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const confirmCancelBtn = document.getElementById('confirmCancelBtn');
    let cardToDelete = null;

    // Состояние фильтров
    let filters = {
        subject: null,
        district: null,
        referee: null,
        position: null,
        category: null
    };

    // Состояние сворачивания групп
    let collapsedGroups = {
        main: false,
        referee: false,
        support: false
    };

    // Ключ для localStorage
    const STORAGE_KEY = 'judgesData';
    const COLLAPSED_KEY = 'collapsedGroups';

    // Словарь должностей для каждой коллегии
    const positionsByReferee = {
        "Главная судейская коллегия": [
            "Технический делегат федерации бокса России",
            "Главный судья соревнований",
            "Главный секретарь соревнований",
            "Заместитель главного судьи",
            "Специалист по оценке работы рефери и боковых судей",
            "Заместитель главного судьи по мед. обеспечению",
            "Заместитель главного секретаря соревнований",
            "Оператор судейской электронной аппаратуры"
        ],
        "Рефери и боковые судьи": [
            "—"
        ],
        "Судейский вспомогательный аппарат": [
            "Судья - информатор",
            "Судья - хронометрист",
            "Судья выдающий перчатки",
            "Судья при участниках",
            "Судья выводящий судей",
            "Секретарь",
            "Секретарь - машинист",
            "Мед. персонал"
        ]
    };

    // Данные субъектов РФ с типами
    const subjectsData = [
        // Республики
        { name: "Адыгея", type: "Республики" },
        { name: "Алтай", type: "Республики" },
        { name: "Башкортостан", type: "Республики" },
        { name: "Бурятия", type: "Республики" },
        { name: "Дагестан", type: "Республики" },
        { name: "Донецкая Народная Республика", type: "Республики" },
        { name: "Ингушетия", type: "Республики" },
        { name: "Кабардино-Балкария", type: "Республики" },
        { name: "Калмыкия", type: "Республики" },
        { name: "Карачаево-Черкесия", type: "Республики" },
        { name: "Карелия", type: "Республики" },
        { name: "Коми", type: "Республики" },
        { name: "Крым", type: "Республики" },
        { name: "Луганская Народная Республика", type: "Республики" },
        { name: "Марий Эл", type: "Республики" },
        { name: "Мордовия", type: "Республики" },
        { name: "Саха (Якутия)", type: "Республики" },
        { name: "Северная Осетия", type: "Республики" },
        { name: "Татарстан", type: "Республики" },
        { name: "Тыва", type: "Республики" },
        { name: "Удмуртия", type: "Республики" },
        { name: "Хакасия", type: "Республики" },
        { name: "Чечня", type: "Республики" },
        { name: "Чувашия", type: "Республики" },
        
        // Края
        { name: "Алтайский край", type: "Края" },
        { name: "Забайкальский край", type: "Края" },
        { name: "Камчатский край", type: "Края" },
        { name: "Краснодарский край", type: "Края" },
        { name: "Красноярский край", type: "Края" },
        { name: "Пермский край", type: "Края" },
        { name: "Приморский край", type: "Края" },
        { name: "Ставропольский край", type: "Края" },
        { name: "Хабаровский край", type: "Края" },
        
        // Области
        { name: "Амурская область", type: "Области" },
        { name: "Архангельская область", type: "Области" },
        { name: "Астраханская область", type: "Области" },
        { name: "Белгородская область", type: "Области" },
        { name: "Брянская область", type: "Области" },
        { name: "Владимирская область", type: "Области" },
        { name: "Волгоградская область", type: "Области" },
        { name: "Вологодская область", type: "Области" },
        { name: "Воронежская область", type: "Области" },
        { name: "Запорожская область", type: "Области" },
        { name: "Ивановская область", type: "Области" },
        { name: "Иркутская область", type: "Области" },
        { name: "Калининградская область", type: "Области" },
        { name: "Калужская область", type: "Области" },
        { name: "Кемеровская область", type: "Области" },
        { name: "Кировская область", type: "Области" },
        { name: "Костромская область", type: "Области" },
        { name: "Курганская область", type: "Области" },
        { name: "Курская область", type: "Области" },
        { name: "Ленинградская область", type: "Области" },
        { name: "Липецкая область", type: "Области" },
        { name: "Магаданская область", type: "Области" },
        { name: "Московская область", type: "Области" },
        { name: "Мурманская область", type: "Области" },
        { name: "Нижегородская область", type: "Области" },
        { name: "Новгородская область", type: "Области" },
        { name: "Новосибирская область", type: "Области" },
        { name: "Омская область", type: "Области" },
        { name: "Оренбургская область", type: "Области" },
        { name: "Орловская область", type: "Области" },
        { name: "Пензенская область", type: "Области" },
        { name: "Псковская область", type: "Области" },
        { name: "Ростовская область", type: "Области" },
        { name: "Рязанская область", type: "Области" },
        { name: "Самарская область", type: "Области" },
        { name: "Саратовская область", type: "Области" },
        { name: "Сахалинская область", type: "Области" },
        { name: "Свердловская область", type: "Области" },
        { name: "Смоленская область", type: "Области" },
        { name: "Тамбовская область", type: "Области" },
        { name: "Тверская область", type: "Области" },
        { name: "Томская область", type: "Области" },
        { name: "Тульская область", type: "Области" },
        { name: "Тюменская область", type: "Области" },
        { name: "Ульяновская область", type: "Области" },
        { name: "Челябинская область", type: "Области" },
        { name: "Ярославская область", type: "Области" },
        
        // Города федерального значения
        { name: "Москва", type: "Города федерального значения" },
        { name: "Санкт-Петербург", type: "Города федерального значения" },
        { name: "Севастополь", type: "Города федерального значения" },
        
        // Автономная область
        { name: "Еврейская АО", type: "Автономная область" },
        
        // Автономные округа
        { name: "Ненецкий АО", type: "Автономные округа" },
        { name: "Ханты-Мансийский АО", type: "Автономные округа" },
        { name: "Чукотский АО", type: "Автономные округа" },
        { name: "Ямало-Ненецкий АО", type: "Автономные округа" }
    ];

    const typeOrder = [
        "Республики",
        "Края",
        "Области", 
        "Автономная область",
        "Автономные округа",
        "Города федерального значения"
    ];

    // Новые сокращенные названия федеральных округов
    const districtOptions = [
        "ЦФО", "СЗФО", "СКФО", "ЮФО", "ПФО", "УФО", "СФО", "ДФО", "НТ", "МСК", "СПБ"
    ];

    // Функция сохранения данных
    function saveData() {
        const cards = document.querySelectorAll('.entry-card');
        const data = [];
        
        cards.forEach(card => {
            data.push({
                fio: card.dataset.fio,
                birthdate: card.dataset.birthdate,
                city: card.dataset.city,
                subject: card.dataset.subject,
                district: card.dataset.district,
                referee: card.dataset.referee,
                refereePosition: card.dataset.refereePosition,
                refereeCategory: card.dataset.refereeCategory
            });
        });
        
const reportId = localStorage.getItem('currentReportId');
localStorage.setItem(`${STORAGE_KEY}_${reportId}`, JSON.stringify(data));
        updateAllTables();
    }

    // Функция загрузки данных
    function loadData() {
const reportId = localStorage.getItem('currentReportId');
const saved = localStorage.getItem(STORAGE_KEY + '_' + reportId);
        if (!saved) return;
        
        try {
            const data = JSON.parse(saved);
            data.forEach(item => {
                const card = createEntryCard(
                    item.fio,
                    item.birthdate,
                    item.city,
                    item.subject,
                    item.district,
                    item.referee,
                    item.refereePosition,
                    item.refereeCategory
                );
                const container = getContainerByReferee(item.referee);
                container.appendChild(card);
            });
            updateAllTables();
        } catch (e) {
            console.error('Ошибка загрузки данных:', e);
        }
    }

    // Сохранение состояния сворачивания
    function saveCollapsedState() {
        localStorage.setItem(COLLAPSED_KEY, JSON.stringify(collapsedGroups));
    }

    // Загрузка состояния сворачивания
    function loadCollapsedState() {
        const saved = localStorage.getItem(COLLAPSED_KEY);
        if (saved) {
            try {
                collapsedGroups = JSON.parse(saved);
                
                if (collapsedGroups.main) {
                    groupMain.classList.add('collapsed');
                }
                if (collapsedGroups.referee) {
                    groupReferee.classList.add('collapsed');
                }
                if (collapsedGroups.support) {
                    groupSupport.classList.add('collapsed');
                }
            } catch (e) {
                console.error('Ошибка загрузки состояния сворачивания:', e);
            }
        }
    }

    // Функция обновления таблицы состава главной судейской коллегии
    function updateMainRefereeTable() {
        const tableBody = document.getElementById('main-referee-table-body');
        if (!tableBody) return;
        
        const cards = document.querySelectorAll('.entry-card');
        
        // Определяем порядок должностей для главной коллегии
        const positionOrder = [
            "Технический делегат федерации бокса России",
            "Главный судья соревнований",
            "Главный секретарь соревнований",
            "Заместитель главного судьи",
            "Специалист по оценке работы рефери и боковых судей",
            "Заместитель главного судьи по мед. обеспечению",
            "Заместитель главного секретаря соревнований",
            "Оператор судейской электронной аппаратуры"
        ];
        
        // Фильтруем только карточки с коллегией "Главная судейская коллегия"
        const mainRefereeCards = [];
        cards.forEach(card => {
            if (card.dataset.referee === 'Главная судейская коллегия') {
                mainRefereeCards.push(card);
            }
        });
        
        // Сортируем карточки согласно порядку должностей
        mainRefereeCards.sort((a, b) => {
            const posA = a.dataset.refereePosition;
            const posB = b.dataset.refereePosition;
            
            const indexA = positionOrder.indexOf(posA);
            const indexB = positionOrder.indexOf(posB);
            
            // Если должность не найдена в списке, отправляем в конец
            if (indexA === -1) return 1;
            if (indexB === -1) return -1;
            
            return indexA - indexB;
        });
        
        tableBody.innerHTML = '';
        
        // Добавляем отсортированные карточки в таблицу
        mainRefereeCards.forEach(card => {
            const row = document.createElement('tr');
            
            const positionCell = document.createElement('td');
            positionCell.textContent = card.dataset.refereePosition;
            
            const fioCell = document.createElement('td');
            fioCell.textContent = card.dataset.fio;
            
            const categoryCell = document.createElement('td');
            categoryCell.textContent = card.dataset.refereeCategory;
            
            // Объединяем субъект РФ и город в одной ячейке
            const locationCell = document.createElement('td');
            locationCell.textContent = `${card.dataset.subject}, ${card.dataset.city}`;
            
            const districtCell = document.createElement('td');
            districtCell.textContent = card.dataset.district;
            
            row.appendChild(positionCell);
            row.appendChild(fioCell);
            row.appendChild(categoryCell);
            row.appendChild(locationCell);
            row.appendChild(districtCell);
            
            tableBody.appendChild(row);
        });
    }

    // Функция обновления таблицы рефери и боковых судей
    function updateRefereeTable() {
        const tableBody = document.getElementById('referee-table-body');
        if (!tableBody) return;
        
        const cards = document.querySelectorAll('.entry-card');
        
        // Фильтруем только карточки с коллегией "Рефери и боковые судьи"
        const refereeCards = [];
        cards.forEach(card => {
            if (card.dataset.referee === 'Рефери и боковые судьи') {
                refereeCards.push(card);
            }
        });
        
        tableBody.innerHTML = '';
        
        // Добавляем карточки в таблицу с нумерацией строк
        refereeCards.forEach((card, index) => {
            const row = document.createElement('tr');
            
            const numberCell = document.createElement('td');
            numberCell.textContent = index + 1;
            
            const fioCell = document.createElement('td');
            fioCell.textContent = card.dataset.fio;
            
            const categoryCell = document.createElement('td');
            categoryCell.textContent = card.dataset.refereeCategory;
            
            // Объединяем субъект РФ и город в одной ячейке
            const locationCell = document.createElement('td');
            locationCell.textContent = `${card.dataset.subject}, ${card.dataset.city}`;
            
            const districtCell = document.createElement('td');
            districtCell.textContent = card.dataset.district;
            
            row.appendChild(numberCell);
            row.appendChild(fioCell);
            row.appendChild(categoryCell);
            row.appendChild(locationCell);
            row.appendChild(districtCell);
            
            tableBody.appendChild(row);
        });
    }

    // Функция обновления таблицы вспомогательного аппарата
    function updateSupportTable() {
        const tableBody = document.getElementById('support-table-body');
        if (!tableBody) return;
        
        const cards = document.querySelectorAll('.entry-card');
        
        // Фильтруем только карточки с коллегией "Судейский вспомогательный аппарат"
        const supportCards = [];
        cards.forEach(card => {
            if (card.dataset.referee === 'Судейский вспомогательный аппарат') {
                supportCards.push(card);
            }
        });
        
        tableBody.innerHTML = '';
        
        // Добавляем карточки в таблицу (без нумерации)
        supportCards.forEach(card => {
            const row = document.createElement('tr');
            
            const positionCell = document.createElement('td');
            positionCell.textContent = card.dataset.refereePosition;
            
            const fioCell = document.createElement('td');
            fioCell.textContent = card.dataset.fio;
            
            // Объединяем субъект РФ и город в одной ячейке
            const locationCell = document.createElement('td');
            locationCell.textContent = `${card.dataset.subject}, ${card.dataset.city}`;
            
            row.appendChild(positionCell);
            row.appendChild(fioCell);
            row.appendChild(locationCell);
            
            tableBody.appendChild(row);
        });
    }

    // Функция обновления всех таблиц
    function updateAllTables() {
        updateMainRefereeTable();
        updateRefereeTable();
        updateSupportTable();
    }

    // ========== КАСТОМНЫЙ СЕЛЕКТ СУБЪЕКТА РФ ==========
const subjectCustomSelect = document.getElementById('subjectCustomSelect');
const subjectTrigger = subjectCustomSelect.querySelector('.custom-select-trigger');
const subjectText = subjectCustomSelect.querySelector('.custom-select-text');
const subjectOptions = document.getElementById('subjectOptions');

function populateSubjectSelect() {
    subjectOptions.innerHTML = '';
    
    typeOrder.forEach(type => {
        const subjectsOfType = subjectsData.filter(s => s.type === type).sort((a, b) => a.name.localeCompare(b.name));
        if (subjectsOfType.length > 0) {
            const header = document.createElement('div');
            header.className = 'category-header';
            header.textContent = type;
            subjectOptions.appendChild(header);
            
            subjectsOfType.forEach(s => {
                const option = document.createElement('div');
                option.className = 'custom-select-option';
                option.textContent = s.name;
                option.dataset.value = s.name;
                option.addEventListener('click', function() {
                    subjectText.textContent = s.name;
                    subjectText.classList.add('selected');
                    subjectOptions.querySelectorAll('.custom-select-option').forEach(o => o.classList.remove('selected'));
                    this.classList.add('selected');
                    subjectOptions.classList.remove('visible');
                });
                subjectOptions.appendChild(option);
            });
        }
    });
}

// Открытие/закрытие списка
subjectTrigger.addEventListener('click', function(e) {
    e.stopPropagation();
    subjectOptions.classList.toggle('visible');
});

// Закрытие по клику вне списка
document.addEventListener('click', function(e) {
    if (!subjectCustomSelect.contains(e.target)) {
        subjectOptions.classList.remove('visible');
    }
});

// Сохраняем выбранное значение для использования в других функциях
function getSubjectValue() {
    return subjectText.classList.contains('selected') ? subjectText.textContent : '';
}

    // Функция заполнения фильтра с группировкой
    function populateSubjectFilter() {
        subjectFilter.innerHTML = '';
        
        typeOrder.forEach(type => {
            const subjectsOfType = subjectsData.filter(s => s.type === type).sort((a, b) => a.name.localeCompare(b.name));
            if (subjectsOfType.length > 0) {
                const header = document.createElement('div');
                header.className = 'category-header';
                header.textContent = type;
                subjectFilter.appendChild(header);
                
                subjectsOfType.forEach(s => {
                    const link = document.createElement('a');
                    link.href = '#';
                    link.textContent = s.name;
                    link.setAttribute('data-value', s.name);
                    link.addEventListener('click', (e) => {
                        e.preventDefault();
                        filters.subject = s.name;
                        applyFilters();
                    });
                    subjectFilter.appendChild(link);
                });
            }
        });
    }

    function populateDistrictSelect() {
        districtSelect.innerHTML = '<option value="">-- Выберите округ --</option>';
        districtOptions.forEach(district => {
            const option = document.createElement('option');
            option.value = district;
            option.textContent = district;
            districtSelect.appendChild(option);
        });
    }

    // Функция заполнения фильтра федеральных округов
    function populateDistrictFilter() {
        districtFilter.innerHTML = '';
        districtOptions.forEach(district => {
            const link = document.createElement('a');
            link.href = '#';
            link.textContent = district;
            link.setAttribute('data-value', district);
            link.addEventListener('click', (e) => {
                e.preventDefault();
                filters.district = district;
                applyFilters();
            });
            districtFilter.appendChild(link);
        });
    }

    // Функция обновления списка должностей
    function updateRefereePositions() {
        const selectedReferee = refereeSelect.value;
        const positionSelect = refereePositionSelect;
        
        positionSelect.innerHTML = '';

        if (!selectedReferee) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = '-- Сначала выберите коллегию --';
            positionSelect.appendChild(option);
            return;
        }

        const positions = positionsByReferee[selectedReferee] || [];
        
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = '-- Выберите должность --';
        positionSelect.appendChild(defaultOption);

        positions.forEach(pos => {
            const option = document.createElement('option');
            option.value = pos;
            option.textContent = pos;
            positionSelect.appendChild(option);
        });
    }

    refereeSelect.addEventListener('change', updateRefereePositions);

    let editingCard = null;

    // ========== ПОИСК ПО ФИО ==========
    let searchFioText = '';

    searchFio.addEventListener('input', function() {
        searchFioText = this.value.trim().toLowerCase();
        applyFilters();
    });

   // Календарь
const birthdatePicker = document.getElementById('birthdatePicker');
const calendarIcon = document.getElementById('calendarIcon');        

    // Функция применения всех фильтров
function applyFilters() {
        const allCards = document.querySelectorAll('.entry-card');
        
        allCards.forEach(card => {
            let show = true;
            
            // Фильтр по ФИО
            if (searchFioText && !card.dataset.fio.toLowerCase().includes(searchFioText)) {
                show = false;
            }
            
            // Фильтр по субъекту
            if (show && filters.subject && card.dataset.subject !== filters.subject) {
                show = false;
            }
            
            // Фильтр по округу
            if (show && filters.district && card.dataset.district !== filters.district) {
                show = false;
            }
            
            // Фильтр по коллегии
            if (show && filters.referee && card.dataset.referee !== filters.referee) {
                show = false;
            }
            
            // Фильтр по должности
            if (show && filters.position && card.dataset.refereePosition !== filters.position) {
                show = false;
            }
            
            // Фильтр по категории
            if (show && filters.category && card.dataset.refereeCategory !== filters.category) {
                show = false;
            }
            
            card.style.display = show ? 'flex' : 'none';
        });

        updateFilterButtons();
    }

function updateFilterButtons() {
subjectFilterBtn.textContent = filters.subject ? `Субъект: ${filters.subject}` : 'Субъект РФ';
districtFilterBtn.textContent = filters.district ? `Округ: ${filters.district}` : 'Федеральный округ';
refereeFilterBtn.textContent = filters.referee ? `Коллегия: ${filters.referee}` : 'Судейская коллегия';
positionFilterBtn.textContent = filters.position ? `Должность: ${filters.position}` : 'Судейская должность';
categoryFilterBtn.textContent = filters.category ? `Категория: ${filters.category}` : 'Судейская категория';        
refereeFilterBtn.textContent = filters.referee ? `Коллегия: ${filters.referee}` : 'Судейская коллегия';
positionFilterBtn.textContent = filters.position ? `Должность: ${filters.position}` : 'Судейская должность';
categoryFilterBtn.textContent = filters.category ? `Категория: ${filters.category}` : 'Судейская категория';
}

    function resetAllFilters() {
        filters = {
            subject: null,
            district: null,
            referee: null,
            position: null,
            category: null
        };
        searchFioText = '';
        searchFio.value = '';
        applyFilters();
    }

    function initOtherFilters() {
        // Судейские коллегии
        const refereeOptions = Array.from(refereeSelect.options).slice(1);
        refereeOptions.forEach(opt => {
            const link = document.createElement('a');
            link.href = '#';
            link.textContent = opt.textContent;
            link.setAttribute('data-value', opt.value);
            link.addEventListener('click', (e) => {
                e.preventDefault();
                filters.referee = opt.value;
                applyFilters();
            });
            refereeFilter.appendChild(link);
        });

        // Судейские должности
        const allPositions = new Set();
        Object.values(positionsByReferee).forEach(posArray => {
            posArray.forEach(pos => allPositions.add(pos));
        });
        Array.from(allPositions).sort().forEach(position => {
            const link = document.createElement('a');
            link.href = '#';
            link.textContent = position;
            link.setAttribute('data-value', position);
            link.addEventListener('click', (e) => {
                e.preventDefault();
                filters.position = position;
                applyFilters();
            });
            positionFilter.appendChild(link);
        });

        // Судейские категории
        const categoryOptions = Array.from(refereeCategorySelect.options).slice(1);
        categoryOptions.forEach(opt => {
            const link = document.createElement('a');
            link.href = '#';
            link.textContent = opt.textContent;
            link.setAttribute('data-value', opt.value);
            link.addEventListener('click', (e) => {
                e.preventDefault();
                filters.category = opt.value;
                applyFilters();
            });
            categoryFilter.appendChild(link);
        });
    }

    // Функция получения контейнера для записи по типу коллегии
    function getContainerByReferee(referee) {
        switch(referee) {
            case 'Главная судейская коллегия':
                return entriesMain;
            case 'Рефери и боковые судьи':
                return entriesReferee;
            case 'Судейский вспомогательный аппарат':
                return entriesSupport;
            default:
                return entriesMain;
        }
    }

    // Создание карточки
    function createEntryCard(fio, birthdate, city, subject, district, referee, refereePosition, refereeCategory) {
        const card = document.createElement('div');
        card.className = 'entry-card';

        const fioSpan = document.createElement('span');
        fioSpan.className = 'fio';
        fioSpan.textContent = fio;

        const iconBtn = document.createElement('div');
        iconBtn.className = 'entry-icon';

        const iconImg = document.createElement('img');
        iconImg.src = 'img_musorka/musorka.svg';  // ← Поменяй путь
        iconImg.alt = 'Иконка';

        iconBtn.appendChild(iconImg);

        card.appendChild(fioSpan);
        card.appendChild(iconBtn);

        iconBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            showConfirmDialog(card, e);
        });

        card.dataset.fio = fio;
        card.dataset.birthdate = birthdate;
        card.dataset.city = city;
        card.dataset.subject = subject;
        card.dataset.district = district;
        card.dataset.referee = referee;
        card.dataset.refereePosition = refereePosition;
        card.dataset.refereeCategory = refereeCategory;

        card.addEventListener('dblclick', function(e) {
            if (e.target.classList.contains('delete-btn')) return;

            fioInput.value = card.dataset.fio;
            birthdate.value = card.dataset.birthdate;
            cityInput.value = card.dataset.city;
            
// Устанавливаем значение кастомного селекта
subjectText.textContent = card.dataset.subject;
subjectText.classList.add('selected');
            districtSelect.value = card.dataset.district;
            
            refereeSelect.value = card.dataset.referee;
            updateRefereePositions();
            
            const positionValue = card.dataset.refereePosition;
            if (positionValue) {
                let optionExists = false;
                for (let i = 0; i < refereePositionSelect.options.length; i++) {
                    if (refereePositionSelect.options[i].value === positionValue) {
                        optionExists = true;
                        break;
                    }
                }
                if (optionExists) {
                    refereePositionSelect.value = positionValue;
                } else {
                    refereePositionSelect.value = '';
                }
            }

            refereeCategorySelect.value = card.dataset.refereeCategory || '';

            editingCard = card;
            formTitle.textContent = 'Редактирование записи';
            formOverlay.classList.add('visible');
            formError.style.display = 'none';
        });

        return card;
    }

function clearForm() {
    fioInput.value = '';
    birthdate.value = '';
    cityInput.value = '';
    subjectText.textContent = '-- Выберите субъект --';
    subjectText.classList.remove('selected');
    subjectOptions.querySelectorAll('.custom-select-option').forEach(o => o.classList.remove('selected'));
    districtSelect.value = '';
    refereeSelect.value = '';
    refereeCategorySelect.value = '';
    updateRefereePositions();
}

    function showAddForm() {
        editingCard = null;
        formTitle.textContent = 'Новая запись';
        clearForm();
        formOverlay.classList.add('visible');
        formError.style.display = 'none';
    }

    function hideForm() {
        formOverlay.classList.remove('visible');
        formError.style.display = 'none';
        editingCard = null;
    }

    // Функция для сворачивания/разворачивания группы
    function toggleGroup(group, groupName) {
        group.classList.toggle('collapsed');
        collapsedGroups[groupName] = group.classList.contains('collapsed');
        saveCollapsedState();
    }

    // Добавляем обработчики для сворачивания групп
    document.querySelectorAll('.group-header').forEach(header => {
        header.addEventListener('click', function() {
            const group = this.closest('.group-container');
            let groupName = '';
            if (group.id === 'group-main') groupName = 'main';
            else if (group.id === 'group-referee') groupName = 'referee';
            else if (group.id === 'group-support') groupName = 'support';
            
            toggleGroup(group, groupName);
        });
    });

    addBtn.addEventListener('click', showAddForm);
    cancelBtn.addEventListener('click', hideForm);
    resetFiltersBtn.addEventListener('click', resetAllFilters);

    // Навигация
    navBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const page = this.dataset.page;
            
            navBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            saveData();
            
            if (page === 'judges') {
                document.getElementById('judges-page').style.display = 'flex';
                document.getElementById('other-page').style.display = 'none';
                document.querySelector('.right-section').style.display = 'flex';
            } else {
                document.getElementById('judges-page').style.display = 'none';
                document.getElementById('other-page').style.display = 'block';
                document.querySelector('.right-section').style.display = 'none';
                updateAllTables();
            }
        });
    });

    saveBtn.addEventListener('click', function() {
        const fio = fioInput.value.trim();
        const birthdateValue = birthdate.value;
        const city = cityInput.value.trim();
        const subject = getSubjectValue();
        const district = districtSelect.value;
        const referee = refereeSelect.value;
        const refereePosition = refereePositionSelect.value;
        const refereeCategory = refereeCategorySelect.value;

        if (!fio || !birthdateValue || !city || !subject || !district || !referee || !refereePosition || !refereeCategory) {
            formError.style.display = 'block';
            return;
        }

        formError.style.display = 'none';

        if (editingCard) {
            editingCard.dataset.fio = fio;
            editingCard.dataset.birthdate = birthdateValue;
            editingCard.dataset.city = city;
            editingCard.dataset.subject = subject;
            editingCard.dataset.district = district;
            editingCard.dataset.referee = referee;
            editingCard.dataset.refereePosition = refereePosition;
            editingCard.dataset.refereeCategory = refereeCategory;

            const fioSpan = editingCard.querySelector('.fio');
            if (fioSpan) fioSpan.textContent = fio;
            
            const oldReferee = editingCard.dataset.referee;
            if (oldReferee !== referee) {
                const newContainer = getContainerByReferee(referee);
                newContainer.appendChild(editingCard);
            }
        } else {
            const entryCard = createEntryCard(fio, birthdateValue, city, subject, district, referee, refereePosition, refereeCategory);
            const container = getContainerByReferee(referee);
            container.appendChild(entryCard);
        }

        hideForm();
        applyFilters();
        saveData();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && formOverlay.classList.contains('visible')) {
            hideForm();
        }
    });

    // Инициализация
    populateSubjectSelect();
    populateSubjectFilter();
    populateDistrictSelect();
    populateDistrictFilter();
    initOtherFilters();
    updateRefereePositions();
    
    loadData();
    loadCollapsedState();
    applyFilters();

    document.getElementById('back-btn').onclick = function() {
        window.location.href = 'razvilka.html';
    };

    // ========== ОКНО ПОДТВЕРЖДЕНИЯ УДАЛЕНИЯ ==========

    function showConfirmDialog(card, event) {
        cardToDelete = card;
        
        const x = event.clientX - 80;
        const y = event.clientY - 51;
        
        confirmOverlay.style.justifyContent = 'flex-start';
        confirmOverlay.style.alignItems = 'flex-start';
        
        const box = confirmOverlay.querySelector('.confirm-box');
        box.style.position = 'fixed';
        box.style.left = x + 'px';
        box.style.top = y + 'px';
        
        confirmOverlay.classList.add('visible');
    }

    function hideConfirmDialog() {
        confirmOverlay.classList.remove('visible');
        confirmOverlay.style.justifyContent = 'center';
        confirmOverlay.style.alignItems = 'center';
        
        const box = confirmOverlay.querySelector('.confirm-box');
        box.style.position = '';
        box.style.left = '';
        box.style.top = '';
        
        cardToDelete = null;
    }

    confirmDeleteBtn.addEventListener('click', function() {
        if (cardToDelete) {
            cardToDelete.remove();
            applyFilters();
            saveData();
        }
        hideConfirmDialog();
    });

    confirmCancelBtn.addEventListener('click', hideConfirmDialog);

    confirmOverlay.addEventListener('click', function(e) {
        if (e.target === confirmOverlay) {
            hideConfirmDialog();
        }
    });
    


// ========== КАЛЕНДАРЬ ==========

// Маска ввода: авто-точки
birthdate.addEventListener('input', function() {
    let value = this.value.replace(/[^0-9]/g, '');
    
    if (value.length > 2) {
        value = value.slice(0, 2) + '.' + value.slice(2);
    }
    if (value.length > 5) {
        value = value.slice(0, 5) + '.' + value.slice(5);
    }
    if (value.length > 10) {
        value = value.slice(0, 10);
    }
    
    this.value = value;
});

// Клик на иконку — открывает календарь под иконкой
calendarIcon.addEventListener('click', function(e) {
    e.stopPropagation();
    // Позиционируем скрытый инпут под иконкой
    const iconRect = calendarIcon.getBoundingClientRect();
    birthdatePicker.style.position = 'fixed';
    birthdatePicker.style.left = iconRect.left + 'px';
    birthdatePicker.style.top = (iconRect.bottom + 4) + 'px';
    birthdatePicker.style.width = '0px';
    birthdatePicker.style.height = '0px';
    birthdatePicker.style.opacity = '0';
    birthdatePicker.style.pointerEvents = 'auto';
    birthdatePicker.showPicker();
});

// При выборе даты — записываем в текстовое поле
birthdatePicker.addEventListener('change', function() {
    if (this.value) {
        const date = new Date(this.value);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        birthdate.value = `${day}.${month}.${year}`;
    }
    // Прячем обратно
    birthdatePicker.style.position = 'absolute';
    birthdatePicker.style.left = '0';
    birthdatePicker.style.top = '0';
    birthdatePicker.style.width = '0';
    birthdatePicker.style.height = '0';
    birthdatePicker.style.opacity = '0';
    birthdatePicker.style.pointerEvents = 'none';
});
    
})();