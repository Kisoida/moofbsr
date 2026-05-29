(function() {

    // Элементы DOM
    const addBtn = document.getElementById('addBtn');
    const formOverlay = document.getElementById('formOverlay');
    const formTitle = document.getElementById('formTitle');
    const athletesContainer = document.getElementById('athletes-container');
    const saveBtn = document.getElementById('saveBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const formError = document.getElementById('formError');
    const resetFiltersBtn = document.getElementById('resetFiltersBtn');
    const backBtn = document.getElementById('back-btn');
    const navBtns = document.querySelectorAll('.navigation > .nav-btn');

    // Элементы поиска и фильтров
    const searchFio = document.getElementById('searchFio');
    const searchCity = document.getElementById('searchCity');
    const genderFilterBtn = document.getElementById('genderFilterBtn');
    const ageGroupFilterBtn = document.getElementById('ageGroupFilterBtn');
    const weightFilterBtn = document.getElementById('weightFilterBtn');
    const districtFilterBtn = document.getElementById('districtFilterBtn');
    const subjectFilterBtn = document.getElementById('subjectFilterBtn');
    const rankFilterBtn = document.getElementById('rankFilterBtn');
    const fsoFilterBtn = document.getElementById('fsoFilterBtn');
    const orgFilterBtn = document.getElementById('orgFilterBtn');
    const numberFilterBtn = document.getElementById('numberFilterBtn');

    // Контейнеры фильтров
    const genderFilter = document.getElementById('genderFilter');
    const ageGroupFilter = document.getElementById('ageGroupFilter');
    const weightFilter = document.getElementById('weightFilter');
    const districtFilter = document.getElementById('districtFilter');
    const subjectFilter = document.getElementById('subjectFilter');
    const rankFilter = document.getElementById('rankFilter');
    const fsoFilter = document.getElementById('fsoFilter');
    const orgFilter = document.getElementById('orgFilter');
    const numberFilter = document.getElementById('numberFilter');

    // Поля формы
    const genderSelect = document.getElementById('gender');
    const ageGroupSelect = document.getElementById('ageGroup');
    const weightCategorySelect = document.getElementById('weightCategory');
    const fioInput = document.getElementById('fio');
    const districtSelect = document.getElementById('district');
    const subjectSelect = document.getElementById('subject');
    const cityInput = document.getElementById('city');
    const birthdateInput = document.getElementById('birthdate');
    const rankSelect = document.getElementById('rank');
    const fsoSelect = document.getElementById('fso');
    const sportsOrgSelect = document.getElementById('sportsOrg');
    const otherOrgInput = document.getElementById('otherOrg');
    const otherOrgContainer = document.getElementById('otherOrgContainer');
    const athleteNumberInput = document.getElementById('athleteNumber');

    // Данные
    const STORAGE_KEY = 'athletesData';
    const tableNavGroup = document.getElementById('tableNavGroup');
    // Регламент: сохранение
    let reglamentData = {};
    let reglamentChanged = false;
    let pendingPage = null;
        
    // Состояние фильтров
    let filters = {
        gender: null,
        ageGroup: null,
        weight: null,
        district: null,
        subject: null,
        rank: null,
        fso: null,
        org: null,
        number: null,
        searchFio: '',
        searchCity: ''
    };

    // Массив для хранения всех карточек
    let allCards = [];
    // Массив для хранения состояния свернутых групп
    let collapsedGroupsState = new Set();
    
    // Данные для графиков боев (сохраняем результаты)
    let bracketsData = {};

    // Данные субъектов РФ (полный массив - нужно восстановить)
    const subjectsData = [/* ... ваш полный массив ... */];
    const typeOrder = ["Республики", "Края", "Области", "Автономная область", "Автономные округа", "Города федерального значения"];
    const districtOptions = ["ЦФО", "СЗФО", "СКФО", "ЮФО", "ПФО", "УФО", "СФО", "ДФО", "НТ", "МСК", "СПБ"];
    const fullDistrictNames = {
        "ЦФО": "Центральный федеральный округ", "СЗФО": "Северо-Западный федеральный округ",
        "СКФО": "Северо-Кавказский федеральный округ", "ЮФО": "Южный федеральный округ",
        "ПФО": "Приволжский федеральный округ", "УФО": "Уральский федеральный округ",
        "СФО": "Сибирский федеральный округ", "ДФО": "Дальневосточный федеральный округ",
        "НТ": "Новые территории", "МСК": "Москва", "СПБ": "Санкт-Петербург"
    };
    const ageGroupsByGender = {
        "Мужской": ["Юноши 13-14 лет", "Юноши 15-16 лет", "Юниоры 17-18 лет", "Юниоры 19-22 года", "Мужчины 19-40 лет"],
        "Женский": ["Девушки 13-14 лет", "Девушки 15-16 лет", "Юниорки 17-18 лет", "Юниорки 19-22 года", "Женщины 19-40 лет"]
    };
    const weightCategoriesByAgeGroup = {
        "Юноши 13-14 лет": ["37-40 кг", "42 кг", "44 кг", "46 кг", "48 кг", "50 кг", "52 кг", "54 кг", "57 кг", "60 кг", "63 кг", "66 кг", "70 кг", "75 кг", "80 кг", "90 кг"],
        "Девушки 13-14 лет": ["34-36 кг", "38 кг", "40 кг", "42 кг", "44 кг", "46 кг", "48 кг", "51 кг", "54 кг", "57 кг", "60 кг", "64 кг", "70 кг"],
        "Юноши 15-16 лет": ["44-46 кг", "48 кг", "50 кг", "52 кг", "54 кг", "57 кг", "60 кг", "63 кг", "66 кг", "70 кг", "75 кг", "80 кг", "80+ кг"],
        "Девушки 15-16 лет": ["44-46 кг", "48 кг", "50 кг", "52 кг", "54 кг", "57 кг", "60 кг", "63 кг", "66 кг", "70 кг", "75 кг", "80 кг", "80+ кг"],
        "Юниорки 17-18 лет": ["48 кг", "50 кг", "52 кг", "54 кг", "57 кг", "60 кг", "63 кг", "66 кг", "70 кг", "75 кг", "81 кг", "81+ кг"],
        "Юниорки 19-22 года": ["48 кг", "50 кг", "52 кг", "54 кг", "57 кг", "60 кг", "63 кг", "66 кг", "70 кг", "75 кг", "81 кг", "81+ кг"],
        "Женщины 19-40 лет": ["48 кг", "50 кг", "52 кг", "54 кг", "57 кг", "60 кг", "63 кг", "66 кг", "70 кг", "75 кг", "81 кг", "81+ кг"],
        "Юниоры 17-18 лет": ["48 кг", "51 кг", "54 кг", "57 кг", "60 кг", "63,5 кг", "67 кг", "71 кг", "75 кг", "80 кг", "86 кг", "92 кг", "92+ кг"],
        "Юниоры 19-22 года": ["48 кг", "51 кг", "54 кг", "57 кг", "60 кг", "63,5 кг", "67 кг", "71 кг", "75 кг", "80 кг", "86 кг", "92 кг", "92+ кг"],
        "Мужчины 19-40 лет": ["48 кг", "51 кг", "54 кг", "57 кг", "60 кг", "63,5 кг", "67 кг", "71 кг", "75 кг", "80 кг", "86 кг", "92 кг", "92+ кг"]
    };
    const allAgeGroups = [
        "Юноши 13-14 лет", "Девушки 13-14 лет", "Юноши 15-16 лет", "Девушки 15-16 лет",
        "Юниоры 17-18 лет", "Юниорки 17-18 лет", "Юниоры 19-22 года", "Юниорки 19-22 года",
        "Мужчины 19-40 лет", "Женщины 19-40 лет"
    ];

    // Текущая активная страница таблиц
    let currentTablePage = 'subject';
    
    // Для страницы графиков боев
    let currentBracketAgeGroup = '';
    let currentBracketWeight = '';

    // Функция для получения года из даты рождения
    function getBirthYear(birthdate) {
        if (!birthdate) return null;
        return new Date(birthdate).getFullYear();
    }

    // Сохранение состояния свернутых групп
function saveCollapsedState() {
    collapsedGroupsState.clear();
    document.querySelectorAll('.group-container, .subgroup-container').forEach(container => {
        if (container.classList.contains('collapsed')) {
            let groupId = '';
            const genderTitle = container.querySelector('.group-title');
            if (genderTitle && genderTitle.tagName === 'H2') {
                groupId = 'gender_' + genderTitle.textContent;
            } else if (genderTitle && genderTitle.tagName === 'H3') {
                const parentGender = container.closest('.group-container');
                const parentGenderTitle = parentGender ? parentGender.querySelector('h2')?.textContent : '';
                groupId = 'age_' + parentGenderTitle + '_' + genderTitle.textContent;
            } else if (genderTitle && genderTitle.tagName === 'H4') {
                const parentGender = container.closest('.group-container');
                const parentAge = container.closest('.subgroup-container');
                const parentGenderTitle = parentGender ? parentGender.querySelector('h2')?.textContent : '';
                const parentAgeTitle = parentAge ? parentAge.querySelector('h3')?.textContent : '';
                groupId = 'weight_' + parentGenderTitle + '_' + parentAgeTitle + '_' + genderTitle.textContent;
            }
            if (groupId) collapsedGroupsState.add(groupId);
        }
    });
    console.log('Сохранено состояние:', [...collapsedGroupsState]); // Добавь эту строку
}

function restoreCollapsedState() {
        document.querySelectorAll('.group-container, .subgroup-container').forEach(container => {
            let groupId = '';
            const genderTitle = container.querySelector('.group-title');
            if (genderTitle && genderTitle.tagName === 'H2') {
                groupId = 'gender_' + genderTitle.textContent;
            } else if (genderTitle && genderTitle.tagName === 'H3') {
                const parentGender = container.closest('.group-container');
                const parentGenderTitle = parentGender ? parentGender.querySelector('h2')?.textContent : '';
                groupId = 'age_' + parentGenderTitle + '_' + genderTitle.textContent;
            } else if (genderTitle && genderTitle.tagName === 'H4') {
                const parentGender = container.closest('.group-container');
                const parentAge = container.closest('.subgroup-container');
                const parentGenderTitle = parentGender ? parentGender.querySelector('h2')?.textContent : '';
                const parentAgeTitle = parentAge ? parentAge.querySelector('h3')?.textContent : '';
                groupId = 'weight_' + parentGenderTitle + '_' + parentAgeTitle + '_' + genderTitle.textContent;
            }
            if (groupId && collapsedGroupsState.has(groupId)) {
    container.classList.add('collapsed');
    const icon = container.querySelector('.collapse-icon img');
    if (icon) icon.style.transform = 'rotate(-90deg)';
    }
        });
}

    // Функции инициализации
function populateSubjectSelect() {
    subjectSelect.innerHTML = '<option value="">-- Выберите субъект --</option>';
    
    const typeOrder = ["Республики", "Края", "Области", "Автономная область", "Автономные округа", "Города федерального значения"];
    
    const subjectsData = [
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
        { name: "Алтайский край", type: "Края" },
        { name: "Забайкальский край", type: "Края" },
        { name: "Камчатский край", type: "Края" },
        { name: "Краснодарский край", type: "Края" },
        { name: "Красноярский край", type: "Края" },
        { name: "Пермский край", type: "Края" },
        { name: "Приморский край", type: "Края" },
        { name: "Ставропольский край", type: "Края" },
        { name: "Хабаровский край", type: "Края" },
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
        { name: "Москва", type: "Города федерального значения" },
        { name: "Санкт-Петербург", type: "Города федерального значения" },
        { name: "Севастополь", type: "Города федерального значения" },
        { name: "Еврейская АО", type: "Автономная область" },
        { name: "Ненецкий АО", type: "Автономные округа" },
        { name: "Ханты-Мансийский АО", type: "Автономные округа" },
        { name: "Чукотский АО", type: "Автономные округа" },
        { name: "Ямало-Ненецкий АО", type: "Автономные округа" }
    ];
    
    typeOrder.forEach(type => {
        const subjectsOfType = subjectsData.filter(s => s.type === type).sort((a, b) => a.name.localeCompare(b.name));
        if (subjectsOfType.length > 0) {
            const optgroup = document.createElement('optgroup');
            optgroup.label = type;
            subjectsOfType.forEach(s => {
                const option = document.createElement('option');
                option.value = s.name;
                option.textContent = s.name;
                optgroup.appendChild(option);
            });
            subjectSelect.appendChild(optgroup);
        }
    });
}

    function populateDistrictSelect() {
        districtSelect.innerHTML = '<option value="">-- Выберите округ --</option>';
        districtOptions.forEach(d => {
            const option = document.createElement('option');
            option.value = d;
            option.textContent = d;
            districtSelect.appendChild(option);
        });
    }

    
// ========== ОБНОВЛЕНИЕ КНОПОК ФИЛЬТРОВ ==========
function updateFilterButtons() {
    genderFilterBtn.textContent = filters.gender ? `Пол: ${filters.gender}` : 'Пол';
    ageGroupFilterBtn.textContent = filters.ageGroup ? `Возраст: ${filters.ageGroup}` : 'Возрастная группа';
    weightFilterBtn.textContent = filters.weight ? `Вес: ${filters.weight}` : 'Весовая категория';
    districtFilterBtn.textContent = filters.district ? `Округ: ${filters.district}` : 'Федеральный округ';
    subjectFilterBtn.textContent = filters.subject ? `Субъект: ${filters.subject}` : 'Субъект РФ';
    rankFilterBtn.textContent = filters.rank ? `Разряд: ${filters.rank}` : 'Разряд/Звание';
    fsoFilterBtn.textContent = filters.fso ? `ФСО: ${filters.fso}` : 'ФСО и Ведомства';
    orgFilterBtn.textContent = filters.org ? `Орг: ${filters.org}` : 'Спортивная организация';
    numberFilterBtn.textContent = filters.number ? `Номер: #${filters.number}` : 'Номер спортсмена';
}    
    // Обновление возрастных групп при выборе пола
    genderSelect.addEventListener('change', function() {
        const selectedGender = this.value;
        ageGroupSelect.innerHTML = '<option value="">-- Выберите возрастную группу --</option>';
        weightCategorySelect.innerHTML = '<option value="">-- Сначала выберите возрастную группу --</option>';
        if (selectedGender && ageGroupsByGender[selectedGender]) {
            ageGroupsByGender[selectedGender].forEach(group => {
                const option = document.createElement('option');
                option.value = group;
                option.textContent = group;
                ageGroupSelect.appendChild(option);
            });
        }
    });

// ========== ЗАПОЛНЕНИЕ ФИЛЬТРОВ ==========

function populateGenderFilter() {
    genderFilter.innerHTML = '';
    ['Мужской', 'Женский'].forEach(g => {
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = g;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            filters.gender = g;
            applyFilters();
        });
        genderFilter.appendChild(a);
    });
}

function populateAgeGroupFilter() {
    ageGroupFilter.innerHTML = '';
    allAgeGroups.forEach(group => {
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = group;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            filters.ageGroup = group;
            applyFilters();
        });
        ageGroupFilter.appendChild(a);
    });
}

function populateWeightFilter() {
    weightFilter.innerHTML = '';
    const allWeights = new Set();
    Object.values(weightCategoriesByAgeGroup).forEach(arr => arr.forEach(w => allWeights.add(w)));
    Array.from(allWeights).sort().forEach(weight => {
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = weight;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            filters.weight = weight;
            applyFilters();
        });
        weightFilter.appendChild(a);
    });
}

function populateDistrictFilter() {
    districtFilter.innerHTML = '';
    districtOptions.forEach(d => {
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = d;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            filters.district = d;
            applyFilters();
        });
        districtFilter.appendChild(a);
    });
}

function populateSubjectFilter() {
    subjectFilter.innerHTML = '';
    // Берём список субъектов из data (если subjectsData пуст, то берём из формы)
    const subs = subjectsData && subjectsData.length > 0 
        ? [...new Set(subjectsData.map(s => s.name))].sort()
        : ["Москва", "Санкт-Петербург", "Московская область", "Ленинградская область"];
    subs.forEach(subj => {
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = subj;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            filters.subject = subj;
            applyFilters();
        });
        subjectFilter.appendChild(a);
    });
}

function populateRankFilter() {
    rankFilter.innerHTML = '';
    const ranks = ["б/р", "3 юн.", "2 юн.", "1 юн.", "3 р.", "2 р.", "1 р.", "КМС", "МС", "МСМК", "ЗМС"];
    ranks.forEach(r => {
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = r;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            filters.rank = r;
            applyFilters();
        });
        rankFilter.appendChild(a);
    });
}

function populateFsoFilter() {
    fsoFilter.innerHTML = '';
    const fsos = [
        "Без общества (БО)", "Динамо (ДН)", "Спартак (СП)", "Локомотив (ЛК)",
        "Профсоюзы (ПФ)", "Вооружённые силы (ВС)", "Юность России (ЮР)", "НСЛБ", "МГФСО"
    ];
    fsos.forEach(f => {
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = f;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            filters.fso = f;
            applyFilters();
        });
        fsoFilter.appendChild(a);
    });
}

function populateOrgFilter() {
    orgFilter.innerHTML = '';
    const orgs = ["ДЮСШ", "СШОР", "СШ", "УОР", "ЦСП", "СК", "Другие организации"];
    orgs.forEach(o => {
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = o;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            filters.org = o;
            applyFilters();
        });
        orgFilter.appendChild(a);
    });
}

function populateNumberFilter() {
    numberFilter.innerHTML = '';
    // Собираем уникальные номера из карточек
    const nums = [...new Set(allCards.map(c => c.dataset.athleteNumber))].filter(n => n).sort((a,b) => a-b);
    if (nums.length === 0) {
        numberFilter.innerHTML = '<a href="#" style="color:#999;">Нет номеров</a>';
        return;
    }
    nums.forEach(n => {
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = '#' + n;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            filters.number = n;
            applyFilters();
        });
        numberFilter.appendChild(a);
    });
}

    ageGroupSelect.addEventListener('change', function() {
        const selectedAgeGroup = this.value;
        weightCategorySelect.innerHTML = '<option value="">-- Выберите весовую категорию --</option>';
        if (selectedAgeGroup && weightCategoriesByAgeGroup[selectedAgeGroup]) {
            weightCategoriesByAgeGroup[selectedAgeGroup].forEach(weight => {
                const option = document.createElement('option');
                option.value = weight;
                option.textContent = weight;
                weightCategorySelect.appendChild(option);
            });
        }
        loadCustomWeightsFromStorage();
    });

    sportsOrgSelect.addEventListener('change', function() {
        if (this.value === 'Другие организации') {
            otherOrgContainer.style.display = 'block';
            otherOrgInput.required = true;
        } else {
            otherOrgContainer.style.display = 'none';
            otherOrgInput.required = false;
            otherOrgInput.value = '';
        }
    });

    // Функция создания карточки
    function createAthleteCard(gender, ageGroup, weightCategory, fio, district, subject, city, birthdate, rank, fso, sportsOrg, otherOrg, athleteNumber) {
        const card = document.createElement('div');
        card.className = 'athlete-card';
        const infoSpan = document.createElement('span');
        infoSpan.className = 'athlete-info';
        let displayText = `${fio}`;
        if (athleteNumber) displayText = `#${athleteNumber} ${displayText}`;
        infoSpan.textContent = displayText;
        const deleteBtn = document.createElement('div');
        deleteBtn.className = 'entry-icon';

        const iconImg = document.createElement('img');
        iconImg.src = 'img_musorka/Musorka.svg';
        iconImg.alt = 'Удалить';

        deleteBtn.appendChild(iconImg);
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            showConfirmDialog(card, e);
        });
        card.appendChild(infoSpan);
        card.appendChild(deleteBtn);
        card.dataset.gender = gender;
        card.dataset.ageGroup = ageGroup;
        card.dataset.weightCategory = weightCategory;
         console.log('Создана карточка:', ageGroup, weightCategory, fio);
        card.dataset.fio = fio;
        card.dataset.district = district;
        card.dataset.subject = subject;
        card.dataset.city = city;
        card.dataset.birthdate = birthdate;
        card.dataset.rank = rank;
        card.dataset.fso = fso;
        card.dataset.sportsOrg = sportsOrg;
        card.dataset.otherOrg = otherOrg || '';
        card.dataset.athleteNumber = athleteNumber;
        
        card.addEventListener('dblclick', function() {
            genderSelect.value = card.dataset.gender;
            genderSelect.dispatchEvent(new Event('change'));
            setTimeout(() => {
                ageGroupSelect.value = card.dataset.ageGroup;
                ageGroupSelect.dispatchEvent(new Event('change'));
                setTimeout(() => {
                    weightCategorySelect.value = card.dataset.weightCategory;
                    const selectedWeight = card.dataset.weightCategory;
                    let weightFound = false;
                    for (let i = 0; i < weightCategorySelect.options.length; i++) {
                        if (weightCategorySelect.options[i].value === selectedWeight) {
                            weightFound = true;
                            break;
                        }
                    }
                    if (!weightFound && selectedWeight) {
                        const option = document.createElement('option');
                        option.value = selectedWeight;
                        option.textContent = selectedWeight;
                        weightCategorySelect.appendChild(option);
                        weightCategorySelect.value = selectedWeight;
                        for (const ageGroup in weightCategoriesByAgeGroup) {
                            if (!weightCategoriesByAgeGroup[ageGroup].includes(selectedWeight)) {
                                weightCategoriesByAgeGroup[ageGroup].push(selectedWeight);
                                weightCategoriesByAgeGroup[ageGroup].sort((a, b) => {
                                    const numA = parseFloat(a) || 0;
                                    const numB = parseFloat(b) || 0;
                                    return numA - numB;
                                });
                            }
                        }
                        saveWeightCategoriesToStorage();
                        saveCustomWeightsToStorage();
                    }
                }, 50);
            }, 50);
            fioInput.value = card.dataset.fio;
            districtSelect.value = card.dataset.district;
            subjectSelect.value = card.dataset.subject;
            cityInput.value = card.dataset.city;
            birthdateInput.value = card.dataset.birthdate;
            rankSelect.value = card.dataset.rank;
            fsoSelect.value = card.dataset.fso;
            sportsOrgSelect.value = card.dataset.sportsOrg;
            if (card.dataset.sportsOrg === 'Другие организации') {
                otherOrgContainer.style.display = 'block';
                otherOrgInput.value = card.dataset.otherOrg || '';
            } else {
                otherOrgContainer.style.display = 'none';
                otherOrgInput.value = '';
            }
            athleteNumberInput.value = card.dataset.athleteNumber;
            editingCard = card;
            formTitle.textContent = 'Редактирование спортсмена';
            formOverlay.classList.add('visible');
            formError.style.display = 'none';
        });
        return card;
    }

function loadData() {
    const reportId = localStorage.getItem('currentReportId');
    loadBracketsData();
    const savedReglament = localStorage.getItem(`reglamentData_${reportId}`);
    if (savedReglament) {
        try { reglamentData = JSON.parse(savedReglament); } catch(e) {}
    }
    const saved = localStorage.getItem(STORAGE_KEY + '_' + reportId);
    console.log('loadData: saved data length:', saved ? JSON.parse(saved).length : 0);
    if (!saved) return;
    try {
        const data = JSON.parse(saved);
        allCards = [];
        data.forEach(item => {
            const card = createAthleteCard(
                item.gender, item.ageGroup, item.weightCategory, item.fio,
                item.district, item.subject, item.city, item.birthdate,
                item.rank, item.fso, item.sportsOrg, item.otherOrg, item.athleteNumber
            );
            allCards.push(card);
        });
        console.log('loadData: allCards length after load:', allCards.length);
        renderGroupedAthletes();
        populateBracketFilters();
        updateOtherPageTable();
        populateBracketAgeGroupSelect();
        populateNumberFilter();
    } catch (e) {
        console.error('Ошибка загрузки данных:', e);
    }
}

    function loadBracketsData() {
        const reportId = localStorage.getItem('currentReportId');
const saved = localStorage.getItem(`bracketsData_${reportId}`);
        if (saved) {
            try {
                bracketsData = JSON.parse(saved);
            } catch (e) { console.error(e); }
        }
    }

function saveData() {
    const data = allCards.map(card => ({
        gender: card.dataset.gender,
        ageGroup: card.dataset.ageGroup,
        weightCategory: card.dataset.weightCategory,
        fio: card.dataset.fio,
        district: card.dataset.district,
        subject: card.dataset.subject,
        city: card.dataset.city,
        birthdate: card.dataset.birthdate,
        rank: card.dataset.rank,
        fso: card.dataset.fso,
        sportsOrg: card.dataset.sportsOrg,
        otherOrg: card.dataset.otherOrg || '',
        athleteNumber: card.dataset.athleteNumber
    }));
const reportId = localStorage.getItem('currentReportId');
localStorage.setItem(`${STORAGE_KEY}_${reportId}`, JSON.stringify(data));
}

    function updateOtherPageTable() {
        const otherPage = document.getElementById('other-page');
        if (!otherPage) return;
        otherPage.innerHTML = '';
        const contentContainer = document.createElement('div');
        contentContainer.id = 'other-page-content';
        otherPage.appendChild(contentContainer);
        document.querySelectorAll('.table-nav-btn').forEach(btn => {
            const pageType = btn.dataset.pageType;
            if (pageType === currentTablePage) btn.classList.add('active');
            else btn.classList.remove('active');
        });
        allAgeGroups.forEach(ageGroup => {
            const cardsInAgeGroup = allCards.filter(card => card.dataset.ageGroup === ageGroup);
            if (cardsInAgeGroup.length === 0) return;
            const allWeights = weightCategoriesByAgeGroup[ageGroup] || [];
            const weightsWithData = [];
            allWeights.forEach(weight => {
                if (cardsInAgeGroup.some(card => card.dataset.weightCategory === weight)) weightsWithData.push(weight);
            });
            const weights = weightsWithData;
            if (weights.length === 0) return;
            let groupedData = {};
            if (currentTablePage === 'subject') {
                cardsInAgeGroup.forEach(card => {
                    const key = card.dataset.subject;
                    const weight = card.dataset.weightCategory;
                    if (weights.includes(weight)) {
                        if (!groupedData[key]) groupedData[key] = {};
                        if (!groupedData[key][weight]) groupedData[key][weight] = 0;
                        groupedData[key][weight]++;
                    }
                });
            }
            // ... остальные случаи (rank, org, fso, district, birthyear) добавьте по аналогии
            let sortedKeys = Object.keys(groupedData).sort();
            const tableContainer = document.createElement('div');
            tableContainer.className = 'table-container';
            const title = document.createElement('h2');
            title.className = 'table-title';
            title.textContent = ageGroup;
            tableContainer.appendChild(title);
            const table = document.createElement('table');
            table.className = 'data-table';
            const thead = document.createElement('thead');
            const headerRow1 = document.createElement('tr');
            const headerRow2 = document.createElement('tr');
            let firstColumnTitle = 'Субъекты РФ';
            const thNumber = document.createElement('th');
            thNumber.innerHTML = '№<br>п/п';
            thNumber.rowSpan = 2;
            headerRow1.appendChild(thNumber);
            const thFirstColumn = document.createElement('th');
            thFirstColumn.textContent = firstColumnTitle;
            thFirstColumn.rowSpan = 2;
            headerRow1.appendChild(thFirstColumn);
            const thCount = document.createElement('th');
            thCount.innerHTML = 'Кол-во<br>уч-ков';
            thCount.rowSpan = 2;
            headerRow1.appendChild(thCount);
            const thWeightGroup = document.createElement('th');
            thWeightGroup.textContent = 'Весовые категории кг.';
            thWeightGroup.colSpan = weights.length;
            headerRow1.appendChild(thWeightGroup);
            weights.forEach(weight => {
                const th = document.createElement('th');
                let cleanWeight = weight.replace(' кг', '');
                th.textContent = cleanWeight;
                headerRow2.appendChild(th);
            });
            thead.appendChild(headerRow1);
            thead.appendChild(headerRow2);
            table.appendChild(thead);
            const tbody = document.createElement('tbody');
            let rowNumber = 1;
            sortedKeys.forEach(key => {
                const row = document.createElement('tr');
                const tdNumber = document.createElement('td');
                tdNumber.textContent = rowNumber++;
                row.appendChild(tdNumber);
                const tdCategory = document.createElement('td');
                tdCategory.textContent = key;
                row.appendChild(tdCategory);
                const totalCount = Object.values(groupedData[key]).reduce((sum, count) => sum + count, 0);
                const tdCount = document.createElement('td');
                tdCount.textContent = totalCount;
                row.appendChild(tdCount);
                weights.forEach(weight => {
                    const td = document.createElement('td');
                    td.textContent = groupedData[key][weight] || 0;
                    row.appendChild(td);
                });
                tbody.appendChild(row);
            });
            const totalRow = document.createElement('tr');
            totalRow.style.fontWeight = 'bold';
            totalRow.style.backgroundColor = '#f0f0f0';
            const tdTotalLabel = document.createElement('td');
            tdTotalLabel.textContent = 'Итого:';
            tdTotalLabel.colSpan = 2;
            totalRow.appendChild(tdTotalLabel);
            const tdTotalCount = document.createElement('td');
            tdTotalCount.textContent = cardsInAgeGroup.length;
            totalRow.appendChild(tdTotalCount);
            weights.forEach(weight => {
                const td = document.createElement('td');
                td.textContent = cardsInAgeGroup.filter(card => card.dataset.weightCategory === weight).length;
                totalRow.appendChild(td);
            });
            tbody.appendChild(totalRow);
            table.appendChild(tbody);
            tableContainer.appendChild(table);
            contentContainer.appendChild(tableContainer);
        });
        if (contentContainer.children.length === 0) {
            const emptyMessage = document.createElement('div');
            emptyMessage.className = 'table-container';
            emptyMessage.innerHTML = '<p style="text-align: center; padding: 40px;">Нет добавленных спортсменов</p>';
            contentContainer.appendChild(emptyMessage);
        }
    }


function renderGroupedAthletes() {
    saveCollapsedState();
    athletesContainer.innerHTML = '';
    const filteredCards = allCards.filter(card => {
        if (filters.searchFio && !card.dataset.fio.toLowerCase().includes(filters.searchFio.toLowerCase())) return false;
        if (filters.searchCity && !card.dataset.city.toLowerCase().includes(filters.searchCity.toLowerCase())) return false;
        if (filters.gender && card.dataset.gender !== filters.gender) return false;
        if (filters.ageGroup && card.dataset.ageGroup !== filters.ageGroup) return false;
        if (filters.weight && card.dataset.weightCategory !== filters.weight) return false;
        if (filters.district && card.dataset.district !== filters.district) return false;
        if (filters.subject && card.dataset.subject !== filters.subject) return false;
        if (filters.rank && card.dataset.rank !== filters.rank) return false;
        if (filters.fso && card.dataset.fso !== filters.fso) return false;
        if (filters.org && card.dataset.sportsOrg !== filters.org) return false;
        if (filters.number && card.dataset.athleteNumber !== filters.number) return false;
        return true;
    });
    const groupedByGender = {};
    filteredCards.forEach(card => {
        const gender = card.dataset.gender;
        if (!groupedByGender[gender]) groupedByGender[gender] = {};
        const ageGroup = card.dataset.ageGroup;
        if (!groupedByGender[gender][ageGroup]) groupedByGender[gender][ageGroup] = {};
        const weight = card.dataset.weightCategory;
        if (!groupedByGender[gender][ageGroup][weight]) groupedByGender[gender][ageGroup][weight] = [];
        groupedByGender[gender][ageGroup][weight].push(card);
    });
    Object.keys(groupedByGender).sort().forEach(gender => {
        const genderGroup = document.createElement('div');
        genderGroup.className = 'group-container';
        const genderHeader = document.createElement('div');
        genderHeader.className = 'group-header';
        let genderCount = 0;
Object.keys(groupedByGender[gender]).forEach(ag => {
    Object.keys(groupedByGender[gender][ag]).forEach(w => {
        genderCount += groupedByGender[gender][ag][w].length;
    });
});
        genderHeader.innerHTML = `<h2 class="group-title">${gender.toUpperCase()} <span class="group-count">${genderCount}</span></h2><span class="collapse-icon"><img src="img_musorka/arrow-down.svg" alt="стрелочка"></span>`;
        const genderContent = document.createElement('div');
        genderContent.className = 'group-entries';
        Object.keys(groupedByGender[gender]).sort().forEach(ageGroup => {
            const ageGroupContainer = document.createElement('div');
            ageGroupContainer.className = 'subgroup-container';
            ageGroupContainer.style.marginLeft = '20px';
            const ageGroupHeader = document.createElement('div');
            ageGroupHeader.className = 'group-header';
            let ageCount = 0;
Object.keys(groupedByGender[gender][ageGroup]).forEach(w => {
    ageCount += groupedByGender[gender][ageGroup][w].length;
});
            ageGroupHeader.innerHTML = `<h3 class="group-title" style="font-size: 18px;">${ageGroup} <span class="group-count">${ageCount}</span></h3><span class="collapse-icon"><img src="img_musorka/arrow-down.svg" alt="стрелочка"></span>`;
            const ageGroupContent = document.createElement('div');
            ageGroupContent.className = 'group-entries';
            Object.keys(groupedByGender[gender][ageGroup]).sort().forEach(weight => {
                const weightContainer = document.createElement('div');
                weightContainer.className = 'subgroup-container';
                weightContainer.style.marginLeft = '20px';
                const weightHeader = document.createElement('div');
                weightHeader.className = 'group-header';
                const weightCount = Object.values(groupedByGender[gender][ageGroup][weight]).length;
                weightHeader.innerHTML = `<h4 class="group-title" style="font-size: 16px;">${weight} <span class="group-count">${weightCount}</span></h4><span class="collapse-icon"><img src="img_musorka/arrow-down.svg" alt="стрелочка"></span>`;
                const weightContent = document.createElement('div');
                weightContent.className = 'group-entries';
                groupedByGender[gender][ageGroup][weight].forEach(card => { weightContent.appendChild(card); });
                weightContainer.appendChild(weightHeader);
                weightContainer.appendChild(weightContent);
                ageGroupContent.appendChild(weightContainer);
            });
            ageGroupContainer.appendChild(ageGroupHeader);
            ageGroupContainer.appendChild(ageGroupContent);
            genderContent.appendChild(ageGroupContainer);
        });
        genderGroup.appendChild(genderHeader);
        genderGroup.appendChild(genderContent);
        athletesContainer.appendChild(genderGroup);
    });
    restoreCollapsedState();
    addCollapseHandlers();
    updateFilterButtons();
}

function addCollapseHandlers() {
    document.querySelectorAll('.group-header').forEach(header => {
        header.addEventListener('click', function(e) {
            e.stopPropagation();
            e.preventDefault();
            
            // Ищем родительский контейнер — идём вверх по DOM
            let container = this.parentElement;
            
            // Поднимаемся пока не найдём group-container или subgroup-container
            while (container && !container.classList.contains('group-container') && !container.classList.contains('subgroup-container')) {
                container = container.parentElement;
            }
            
            if (container) {
                container.classList.toggle('collapsed');
                
                const icon = this.querySelector('.collapse-icon img');
                if (icon) {
                    if (container.classList.contains('collapsed')) {
                        icon.style.transform = 'rotate(-90deg)';
                    } else {
                        icon.style.transform = 'rotate(0deg)';
                    }
                }
            }
        });
    });
}

    function applyFilters() { renderGroupedAthletes(); updateFilterButtons(); }
    function resetAllFilters() { filters = { gender: null, ageGroup: null, weight: null, district: null, subject: null, rank: null, fso: null, org: null, number: null, searchFio: '', searchCity: '' }; searchFio.value = ''; searchCity.value = ''; applyFilters(); }

    searchFio.addEventListener('input', function() { filters.searchFio = this.value; applyFilters(); });
    searchCity.addEventListener('input', function() { filters.searchCity = this.value; applyFilters(); });

    let editingCard = null;
    let customWeightAdded = false;
    let tempWeightValue = '';

    function clearForm() {
        genderSelect.value = '';
        ageGroupSelect.innerHTML = '<option value="">-- Сначала выберите пол --</option>';
        weightCategorySelect.innerHTML = '<option value="">-- Сначала выберите возрастную группу --</option>';
        fioInput.value = '';
        districtSelect.value = '';
        subjectSelect.value = '';
        cityInput.value = '';
        birthdateInput.value = '';
        rankSelect.value = '';
        fsoSelect.value = '';
        sportsOrgSelect.value = '';
        otherOrgContainer.style.display = 'none';
        otherOrgInput.value = '';
        athleteNumberInput.value = '';
        const weightInputContainer = document.getElementById('weightInputContainer');
        if (weightInputContainer) weightInputContainer.style.display = 'none';
        const customWeightInput = document.getElementById('customWeight');
        if (customWeightInput) customWeightInput.value = '';
    }
    function showAddForm() { editingCard = null; formTitle.textContent = 'Новый спортсмен'; clearForm(); formOverlay.classList.add('visible'); formError.style.display = 'none'; }
    function hideForm() { formOverlay.classList.remove('visible'); formError.style.display = 'none'; editingCard = null; }

    addBtn.addEventListener('click', showAddForm);
    cancelBtn.addEventListener('click', hideForm);
    resetFiltersBtn.addEventListener('click', resetAllFilters);

    const addWeightBtn = document.getElementById('addWeightBtn');
    const saveWeightBtn = document.getElementById('saveWeightBtn');
    const cancelWeightBtn = document.getElementById('cancelWeightBtn');
    if (addWeightBtn) {
        addWeightBtn.addEventListener('click', function() {
            document.getElementById('weightInputContainer').style.display = 'flex';
            document.getElementById('customWeight').focus();
        });
    }
    function saveCustomWeight() {
        const customWeightInput = document.getElementById('customWeight');
        const newWeight = customWeightInput.value.trim();
        if (!newWeight) { alert('Введите весовую категорию'); return; }
        const weightSelect = document.getElementById('weightCategory');
        let exists = false;
        for (let i = 0; i < weightSelect.options.length; i++) {
            if (weightSelect.options[i].value === newWeight) { exists = true; break; }
        }
        if (!exists) {
            const option = document.createElement('option');
            option.value = newWeight;
            option.textContent = newWeight;
            weightSelect.appendChild(option);
        }
        weightSelect.value = newWeight;
        document.getElementById('weightInputContainer').style.display = 'none';
        customWeightInput.value = '';
        saveCustomWeightsToStorage();
    }
    function cancelCustomWeight() {
        document.getElementById('weightInputContainer').style.display = 'none';
        document.getElementById('customWeight').value = '';
    }
    if (saveWeightBtn) saveWeightBtn.addEventListener('click', saveCustomWeight);
    if (cancelWeightBtn) cancelWeightBtn.addEventListener('click', cancelCustomWeight);

navBtns.forEach(btn => {
    btn.addEventListener('click', function() {
        const page = this.dataset.page;
        
        // Если есть несохранённые изменения в регламенте
        if (reglamentChanged && document.getElementById('reglament-save-btns').style.display === 'flex') {
            document.getElementById('reglamentWarnOverlay').style.display = 'flex';
            return;
        }
        
        navBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        
        document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
        document.querySelectorAll('.right-section').forEach(f => f.style.display = 'none');
        
        if (page === 'athletes') {
            document.getElementById('athletes-page').style.display = 'flex';
            document.getElementById('filters-athletes').style.display = 'flex';
        } else if (page === 'other') {
            document.getElementById('other-page').style.display = 'block';
            document.getElementById('filters-other').style.display = 'flex';
            renderProtocol();
            applyProtocolFilter(); // Применяем активный фильтр
        } else if (page === 'reglament') {
            document.getElementById('reglament-page').style.display = 'block';
            document.getElementById('reglament-save-btns').style.display = 'none';
            renderReglament();
        } else if (page === 'winners') {
            document.getElementById('winners-page').style.display = 'block';
            document.getElementById('filters-winners').style.display = 'flex';
        } else if (page === 'brackets') {
            document.getElementById('brackets-page').style.display = 'flex';
            document.getElementById('filters-brackets').style.display = 'flex';
            renderAllBrackets();
            setTimeout(() => populateBracketFilters(), 200);
        }
    });
});
// ========== СОХРАНЕНИЕ РЕГЛАМЕНТА ==========

document.getElementById('reglamentSaveBtn').addEventListener('click', function() {
    document.querySelectorAll('#reglament-content .reglament-table').forEach(table => {
        const ageGroup = table.dataset.agegroup;
        const data = {};
        const allCells = table.querySelectorAll('.editable-reg');
        allCells.forEach((cell, idx) => {
            const rowIndex = Array.from(table.querySelectorAll('tr')).indexOf(cell.parentElement);
            const key = `${rowIndex}_${idx}`;
            data[key] = cell.textContent;
        });
        reglamentData[ageGroup] = data;
    });
    const reportId = localStorage.getItem('currentReportId');
localStorage.setItem(`reglamentData_${reportId}`, JSON.stringify(reglamentData));
    reglamentChanged = false;
    document.getElementById('reglament-save-btns').style.display = 'none';
});

// Закрытие окна предупреждения
document.getElementById('reglamentWarnOverlay').addEventListener('click', function(e) {
    if (e.target === this) {
        this.style.display = 'none';
    }
});


// ========== РЕНДЕР РЕГЛАМЕНТА ==========
function renderReglament() {
    const container = document.getElementById('reglament-content');
    if (!container) return;
    container.innerHTML = '';
    
    const startDateStr = localStorage.getItem('startDate');
    const endDateStr = localStorage.getItem('endDate');
    
    if (!startDateStr || !endDateStr) {
        container.innerHTML = '<p style="text-align:center;padding:40px;">Сначала создайте отчёт с датами соревнований</p>';
        return;
    }
    
    const startParts = startDateStr.split('.');
    const endParts = endDateStr.split('.');
    const startDate = new Date(startParts[2], startParts[1] - 1, startParts[0]);
    const endDate = new Date(endParts[2], endParts[1] - 1, endParts[0]);
    const totalDays = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
    
    const weekDays = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
    const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    
    // Порядок: женские от младших к старшим, потом мужские от младших к старшим
    const genderOrder = [
        "Девушки 13-14 лет", "Девушки 15-16 лет", "Юниорки 17-18 лет", "Юниорки 19-22 года", "Женщины 19-40 лет",
        "Юноши 13-14 лет", "Юноши 15-16 лет", "Юниоры 17-18 лет", "Юниоры 19-22 года", "Мужчины 19-40 лет"
    ];

    const ageGroups = [...new Set(allCards.map(c => c.dataset.ageGroup))]
        .sort((a, b) => genderOrder.indexOf(a) - genderOrder.indexOf(b));
    
    if (ageGroups.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:40px;">Нет добавленных спортсменов</p>';
        return;
    }
    
    const dayColumns = [];
    for (let d = 1; d < totalDays - 1; d++) {
        const dayDate = new Date(startDate);
        dayDate.setDate(dayDate.getDate() + d);
        dayColumns.push({
            date: dayDate,
            dateStr: dayDate.getDate() + ' ' + months[dayDate.getMonth()],
            weekDay: weekDays[dayDate.getDay()],
            dayNum: d + 1
        });
    }
    
    const prelDaysCount = totalDays > 4 ? totalDays - 4 : 0;
    const hasSemi = totalDays >= 4;
    const hasFinal = true;
    const totalDataCols = prelDaysCount + (hasSemi ? 1 : 0) + (hasFinal ? 1 : 0) + 1; // +1 = Всего боёв
    
        let currentPage = null;
    const maxPageHeight = 842; // высота листа А4
    const pagePadding = 70;    // 50px сверху + 20px снизу
    const titleHeight = 20;    // примерная высота заголовка с отступом
    const rowHeight = 20;      // примерная высота строки таблицы
    const tableGap = 10;       // отступ между таблицами на одном листе
    
    let usedHeight = 0;
    
    ageGroups.forEach(ageGroup => {
        const weightsInGroup = {};
        allCards.forEach(card => {
            if (card.dataset.ageGroup === ageGroup) {
                const w = card.dataset.weightCategory;
                weightsInGroup[w] = (weightsInGroup[w] || 0) + 1;
            }
        });
        
        const weights = Object.keys(weightsInGroup).sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0));
        if (weights.length === 0) return;
        
        // Примерная высота таблицы: 6 строк заголовков + N весовых + 1 итого = 7 + N
        const estimatedTableHeight = (7 + weights.length) * rowHeight + titleHeight + tableGap;
        
        // Если таблица не влезает на текущую страницу — создаём новую
        if (!currentPage || usedHeight + estimatedTableHeight > maxPageHeight - pagePadding) {
            currentPage = document.createElement('div');
            currentPage.className = 'reglament-page-sheet';
            currentPage.style.cssText = 'width:595px;min-height:842px;margin:0 auto 10px;padding:30px 25px 10px;background:#fff;box-shadow:0 0 10px rgba(0,0,0,0.1);box-sizing:border-box;';
            container.appendChild(currentPage);
            usedHeight = 0;
        }
        
        // Создаём таблицу
        const table = document.createElement('table');
        table.className = 'reglament-table';
        table.style.cssText = 'width:100%;border-collapse:collapse;font-size:9px;margin:0 0 10px;';
        table.setAttribute('data-agegroup', ageGroup);
        
        // Заголовок таблицы
        const title = document.createElement('h2');
        const ageGroupUpper = ageGroup.replace(/лет/g, 'лет').replace(/года/g, 'года');
        title.textContent = `РЕГЛАМЕНТ БОЕВ ПО ДНЯМ ${ageGroup.toUpperCase().replace(/ЛЕТ/g, 'лет').replace(/ГОДА/g, 'года')}`;
        title.style.cssText = 'text-align:center;font-size:16px;color:#000744;margin:0 0 1px;';
        currentPage.appendChild(title);
        
        // === СТРОКА 1 ===
        const row1 = document.createElement('tr');
        let html = '<th colspan="2" style="border:1px solid #000;padding:3px;">Стадия</th>';
        if (prelDaysCount > 0) html += `<th colspan="${prelDaysCount}" style="border:1px solid #000;padding:3px;">ПРЕДВАРИТЕЛЬНЫЕ БОИ</th>`;
        if (hasSemi) html += '<th style="border:1px solid #000;padding:3px;">ПОЛУФИНАЛ</th>';
        if (hasFinal) html += '<th style="border:1px solid #000;padding:3px;">ФИНАЛ</th>';
        html += '<th rowspan="6" style="border:1px solid #000;padding:3px;vertical-align:middle;">ВСЕГО БОЁВ</th>';
        row1.innerHTML = html;
        table.appendChild(row1);
        
        // === СТРОКА 2 ===
        const row2 = document.createElement('tr');
        html = '<th colspan="2" style="border:1px solid #000;padding:3px;">Дата</th>';
        for (let i = 0; i < prelDaysCount; i++) html += `<th style="border:1px solid #000;padding:3px;">${dayColumns[i].dateStr}</th>`;
        if (hasSemi) html += `<th style="border:1px solid #000;padding:3px;">${dayColumns[prelDaysCount]?.dateStr || ''}</th>`;
        if (hasFinal) html += `<th style="border:1px solid #000;padding:3px;">${dayColumns[dayColumns.length-1]?.dateStr || ''}</th>`;
        row2.innerHTML = html;
        table.appendChild(row2);
        
        // === СТРОКА 3 ===
        const row3 = document.createElement('tr');
        html = '<th colspan="2" style="border:1px solid #000;padding:3px;">ВЗВЕШИВАНИЕ</th>';
        for (let i = 0; i < totalDataCols - 1; i++) {
            html += '<td class="editable-reg" style="border:1px solid #000;padding:3px;cursor:pointer;">-</td>';
        }
        row3.innerHTML = html;
        table.appendChild(row3);
        
        // === СТРОКА 4 ===
        const row4 = document.createElement('tr');
        html = '<th colspan="2" style="border:1px solid #000;padding:3px;">НАЧАЛО БОЕВ</th>';
        for (let i = 0; i < totalDataCols - 1; i++) {
            html += '<td class="editable-reg" style="border:1px solid #000;padding:3px;cursor:pointer;">-</td>';
        }
        row4.innerHTML = html;
        table.appendChild(row4);
        
        // === СТРОКА 5 ===
        const row5 = document.createElement('tr');
        html = '<th colspan="2" style="border:1px solid #000;padding:3px;">Сессия</th>';
        let sessNum = 1;
        for (let i = 0; i < totalDataCols - 1; i++) {
            html += `<td style="border:1px solid #000;padding:3px;">${sessNum++}</td>`;
        }
        row5.innerHTML = html;
        table.appendChild(row5);
        
        // === СТРОКА 6 ===
        const row6 = document.createElement('tr');
        html = '<th style="border:1px solid #000;padding:3px;">Вес. категория</th>';
        html += '<th style="border:1px solid #000;padding:3px;">Кол-во</th>';
        for (let i = 0; i < prelDaysCount; i++) html += `<th style="border:1px solid #000;padding:3px;">${dayColumns[i].weekDay}</th>`;
        if (hasSemi) html += `<th style="border:1px solid #000;padding:3px;">${dayColumns[prelDaysCount]?.weekDay || ''}</th>`;
        if (hasFinal) html += `<th style="border:1px solid #000;padding:3px;">${dayColumns[dayColumns.length-1]?.weekDay || ''}</th>`;
        row6.innerHTML = html;
        table.appendChild(row6);
        
        // === СТРОКИ ВЕСОВЫХ КАТЕГОРИЙ ===
        weights.forEach(weight => {
            const count = weightsInGroup[weight];
            const row = document.createElement('tr');
            html = `
                <td style="border:1px solid #000;padding:3px;">${weight.replace(' кг', '')}</td>
                <td style="border:1px solid #000;padding:3px;">${count}</td>
            `;
            for (let i = 0; i < prelDaysCount; i++) {
                html += '<td class="fight-cell editable-reg" style="border:1px solid #000;padding:3px;cursor:pointer;">-</td>';
            }
            if (hasSemi) html += '<td class="fight-cell editable-reg" style="border:1px solid #000;padding:3px;cursor:pointer;">-</td>';
            if (hasFinal) html += '<td class="fight-cell editable-reg" style="border:1px solid #000;padding:3px;cursor:pointer;">-</td>';
            html += '<td class="row-total" style="border:1px solid #000;padding:3px;font-weight:bold;">-</td>';
            row.innerHTML = html;
            table.appendChild(row);
        });
        
        // === СТРОКА ИТОГО ===
        const totalRow = document.createElement('tr');
        totalRow.style.fontWeight = 'bold';
        totalRow.style.backgroundColor = '#f0f0f0';
        const totalCount = Object.values(weightsInGroup).reduce((a, b) => a + b, 0);
        html = '<td style="border:1px solid #000;padding:3px;text-align:right;">Итого:</td>';
        html += `<td style="border:1px solid #000;padding:3px;">${totalCount}</td>`;
        const dataColsWithoutTotal = totalDataCols - 1;
        for (let i = 0; i < dataColsWithoutTotal; i++) {
            html += '<td class="col-sum" style="border:1px solid #000;padding:3px;">-</td>';
        }
        html += '<td class="col-sum" style="border:1px solid #000;padding:3px;">-</td>';
        totalRow.innerHTML = html;
        table.appendChild(totalRow);
        
        currentPage.appendChild(table);

        // Загружаем сохранённые данные для этой таблицы
        const savedData = reglamentData[ageGroup];
        if (savedData) {
            const allCells = table.querySelectorAll('.editable-reg');
            allCells.forEach(cell => {
                const cellIndex = Array.from(table.querySelectorAll('.editable-reg')).indexOf(cell);
                const rowIndex = Array.from(table.querySelectorAll('tr')).indexOf(cell.parentElement);
                const key = `${rowIndex}_${cellIndex}`;
                if (savedData[key] !== undefined) {
                    cell.textContent = savedData[key];
                }
            });
            updateReglamentSums(table);
        }

        usedHeight += estimatedTableHeight;
    });
    
// ========== ФИНАЛЬНАЯ СТРОКА "ВСЕГО" ==========
if (ageGroups.length > 0) {
    const allTables = container.querySelectorAll('.reglament-table');
    
    if (allTables.length > 0) {
        const lastTable = allTables[allTables.length - 1];
        
        const finalRow = document.createElement('tr');
        finalRow.style.fontWeight = 'bold';
        finalRow.style.backgroundColor = '#e0e0e0';
        
        let finalHtml = '<td style="border:1px solid #000;padding:3px;text-align:right;">ВСЕГО:</td>';
        
        // Получаем количество столбцов из последней таблицы
        const totalRow = lastTable.querySelector('tr:last-child');
        const totalCols = totalRow ? totalRow.querySelectorAll('td').length : 0;
        
        // Вторая ячейка (под Кол-во) — сумма всех спортсменов
        let totalAthletes = 0;
        allTables.forEach(table => {
            const rows = table.querySelectorAll('tr');
            // Ищем строку "Итого:" и берём вторую ячейку (количество)
            for (let r = 0; r < rows.length; r++) {
                const firstCell = rows[r].querySelector('td');
                if (firstCell && firstCell.textContent.trim() === 'Итого:') {
                    const cells = rows[r].querySelectorAll('td');
                    if (cells[1]) {
                        const val = parseFloat(cells[1].textContent);
                        if (!isNaN(val)) totalAthletes += val;
                    }
                    break;
                }
            }
        });
        finalHtml += `<td style="border:1px solid #000;padding:3px;text-align:center;">${totalAthletes}</td>`;
        
        // Суммируем по каждому столбцу (начиная с 3-го)
        for (let c = 2; c < totalCols; c++) {
            let sum = 0;
            allTables.forEach(table => {
                const lastRow = table.querySelector('tr:last-child');
                if (lastRow) {
                    const cells = lastRow.querySelectorAll('td');
                    if (cells[c]) {
                        const val = parseFloat(cells[c].textContent);
                        if (!isNaN(val)) sum += val;
                    }
                }
            });
            finalHtml += `<td style="border:1px solid #000;padding:3px;text-align:center;">${sum > 0 ? sum : '-'}</td>`;
        }
        
        finalRow.innerHTML = finalHtml;
        lastTable.appendChild(finalRow);
    }
}

    // Навешиваем обработчики на все редактируемые ячейки
    container.querySelectorAll('.editable-reg').forEach(cell => {
        cell.addEventListener('click', function() {
            makeEditableReg(this);
        });
    });
}

// Обновление сумм в таблице регламента
function updateReglamentSums(table) {
    const rows = table.querySelectorAll('tr');
    const numRows = rows.length;
    
    let totalRow = -1;
    let dataStartRow = -1;
    
    for (let r = 0; r < numRows; r++) {
        const firstCell = rows[r].querySelector('td');
        if (firstCell && firstCell.textContent.trim() === 'Итого:') {
            totalRow = r;
        }
        const headerCell = rows[r].querySelector('th');
        if (headerCell && headerCell.textContent.trim() === 'Вес. категория') {
            dataStartRow = r + 1;
        }
    }
    
    if (totalRow === -1 || dataStartRow === -1) return;
    
    const totalCells = rows[totalRow].querySelectorAll('td');
    
    // Сначала обновляем столбец "Всего боёв" для каждой строки
    for (let r = dataStartRow; r < totalRow; r++) {
        const cells = rows[r].querySelectorAll('td');
        if (cells.length < 3) continue;
        let rowSum = 0;
        for (let c = 2; c < cells.length - 1; c++) {
            const val = parseFloat(cells[c].textContent);
            if (!isNaN(val)) rowSum += val;
        }
        cells[cells.length - 1].textContent = rowSum > 0 ? rowSum : '-';
    }
    
    // Суммируем по столбцам (начиная с 3-й ячейки)
    const numDataCols = totalCells.length;
    const colSums = new Array(numDataCols).fill(0);
    
    for (let r = dataStartRow; r < totalRow; r++) {
        const cells = rows[r].querySelectorAll('td');
        for (let c = 2; c < cells.length; c++) {
            const val = parseFloat(cells[c].textContent);
            if (!isNaN(val)) colSums[c] += val;
        }
    }
    
    // Обновляем итоговую строку (пропускаем первые 2 ячейки)
    for (let c = 2; c < totalCells.length; c++) {
        totalCells[c].textContent = colSums[c] > 0 ? colSums[c] : '-';
    }
    
    // Крайняя правая нижняя ячейка
    let grandTotal = 0;
    for (let c = 2; c < totalCells.length - 1; c++) {
        const val = parseFloat(totalCells[c].textContent);
        if (!isNaN(val)) grandTotal += val;
    }
    totalCells[totalCells.length - 1].textContent = grandTotal > 0 ? grandTotal : '-';
// Обновляем финальную строку "ВСЕГО" в последней таблице
const allTables = document.querySelectorAll('#reglament-content .reglament-table');
if (allTables.length > 0) {
    const lastTable = allTables[allTables.length - 1];
    const allRows = lastTable.querySelectorAll('tr');
    const lastRow = allRows[allRows.length - 1];
    const firstCell = lastRow.querySelector('td');
    
    if (firstCell && firstCell.textContent.trim() === 'ВСЕГО:') {
        const finalCells = lastRow.querySelectorAll('td');
        
        // Сумма спортсменов
        let totalAthletes = 0;
        for (let i = 0; i < allTables.length; i++) {
            const rows = allTables[i].querySelectorAll('tr');
            for (let r = 0; r < rows.length; r++) {
                const fc = rows[r].querySelector('td');
                if (fc && fc.textContent.trim() === 'Итого:') {
                    const cells = rows[r].querySelectorAll('td');
                    if (cells[1]) {
                        const val = parseFloat(cells[1].textContent);
                        if (!isNaN(val)) totalAthletes += val;
                    }
                    break;
                }
            }
        }
        if (finalCells[1]) finalCells[1].textContent = totalAthletes;
        
        // Суммы по столбцам
        for (let c = 2; c < finalCells.length; c++) {
            let sum = 0;
            for (let i = 0; i < allTables.length; i++) {
                const rows = allTables[i].querySelectorAll('tr');
                for (let r = 0; r < rows.length; r++) {
                    const fc = rows[r].querySelector('td');
                    if (fc && fc.textContent.trim() === 'Итого:') {
                        const cells = rows[r].querySelectorAll('td');
                        if (cells[c]) {
                            const val = parseFloat(cells[c].textContent);
                            if (!isNaN(val)) sum += val;
                        }
                        break;
                    }
                }
            }
            finalCells[c].textContent = sum > 0 ? sum : '-';
        }
    }
}
}

function makeEditableReg(cell) {
    if (cell.querySelector('input')) return;
    
    const currentValue = cell.textContent.trim();
    const input = document.createElement('input');
    input.type = 'text';
    input.style.cssText = 'width:100%;border:none;text-align:center;font-size:9px;padding:0;';
    if (currentValue !== '-') input.value = currentValue;
    
    cell.textContent = '';
    cell.appendChild(input);
    input.focus();
    
    input.addEventListener('blur', function() {
        let val = this.value.trim();
        if (val === '') val = '-';
        cell.textContent = val;
        reglamentChanged = true;
        document.getElementById('reglament-save-btns').style.display = 'flex';
        updateReglamentSums(cell.closest('table'));
    });
    
    input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') this.blur();
    });
}
// ========== ФИЛЬТРЫ РАЗДЕЛОВ 2, 4, 5 ==========

// Активируем "Общее" по умолчанию
document.querySelectorAll('.filter-btn[data-filter="common"]').forEach(btn => {
    btn.classList.add('active');
});

// Функция обновления иконок стрелок внутри кнопки
function updateFilterArrows(btn) {
    const arrow = btn.querySelector('.filter-arrow');
    if (!arrow) return;
    if (btn.classList.contains('active')) {
        arrow.src = 'img_musorka/arrow-down-white.svg';
    } else {
        arrow.src = 'img_musorka/arrow-down.svg';
    }
}

// Обработчики для всех кнопок-фильтров
document.querySelectorAll('.filter-btn').forEach(btn => {
    // Обновляем стрелки при загрузке
    updateFilterArrows(btn);
    
    btn.addEventListener('click', function() {
        const filter = this.dataset.filter;
        
        if (filter === 'common') {
            const section = this.closest('.right-section');
            section.querySelectorAll('.filter-btn').forEach(b => {
                b.classList.remove('active');
                updateFilterArrows(b);
            });
            this.classList.add('active');
            updateFilterArrows(this);
        } else {
            const section = this.closest('.right-section');
            const commonBtn = section.querySelector('.filter-btn[data-filter="common"]');
            if (commonBtn) {
                commonBtn.classList.remove('active');
                updateFilterArrows(commonBtn);
            }
            
            this.classList.toggle('active');
            updateFilterArrows(this);
            
            const activeFilters = section.querySelectorAll('.filter-btn.active');
            if (activeFilters.length === 0 && commonBtn) {
                commonBtn.classList.add('active');
                updateFilterArrows(commonBtn);
            }
        }
    });
});

// Переключатели раздела 2 (только один активен)
document.querySelectorAll('#filters-other .filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const section = document.getElementById('filters-other');
        section.querySelectorAll('.filter-btn').forEach(b => {
            b.classList.remove('active');
            updateFilterArrows(b);
        });
        this.classList.add('active');
        updateFilterArrows(this);
        applyProtocolFilter(); // Применяем фильтр к таблицам
    });
});

document.getElementById('resetFiltersWinnersBtn')?.addEventListener('click', function() {
    const section = document.getElementById('filters-winners');
    section.querySelectorAll('.filter-btn').forEach(b => {
        b.classList.remove('active');
        updateFilterArrows(b);
    });
    const commonBtn = section.querySelector('.filter-btn[data-filter="common"]');
    if (commonBtn) {
        commonBtn.classList.add('active');
        updateFilterArrows(commonBtn);
    }
});

document.getElementById('resetFiltersBracketsBtn')?.addEventListener('click', function() {
    const section = document.getElementById('filters-brackets');
    section.querySelectorAll('.filter-btn').forEach(b => {
        b.classList.remove('active');
        updateFilterArrows(b);
    });
    const commonBtn = section.querySelector('.filter-btn[data-filter="common"]');
    if (commonBtn) {
        commonBtn.classList.add('active');
        updateFilterArrows(commonBtn);
    }
});



    const exportWordBtn = document.getElementById('exportWordBtn');
    if (exportWordBtn) exportWordBtn.addEventListener('click', function(e) { e.stopPropagation(); exportToWord(); });
    const generateBracketBtn = document.getElementById('generateBracketBtn');
    if (generateBracketBtn) generateBracketBtn.addEventListener('click', function() { renderTournamentBracket(); });

    const bracketAgeGroupSelect = document.getElementById('bracketAgeGroupSelect');
    if (bracketAgeGroupSelect) {
        bracketAgeGroupSelect.addEventListener('change', function() {
            const selectedAgeGroup = this.value;
            populateBracketWeightSelect(selectedAgeGroup);
            const bracketsContainer = document.getElementById('brackets-container');
            if (bracketsContainer) bracketsContainer.innerHTML = '<p style="text-align: center; padding: 40px;">Выберите весовую категорию и нажмите "Сформировать сетку"</p>';
        });
    }

    const bracketWeightSelect = document.getElementById('bracketWeightSelect');
    if (bracketWeightSelect) bracketWeightSelect.addEventListener('change', function() { if (this.value) {} });

    if (backBtn) backBtn.addEventListener('click', function(e) {
    if (reglamentChanged && document.getElementById('reglament-save-btns').style.display === 'flex') {
        e.preventDefault();
        document.getElementById('reglamentWarnOverlay').style.display = 'flex';
        return;
    }
    window.location.href = 'razvilka.html';
    });

    saveBtn.addEventListener('click', function() {
        const gender = genderSelect.value;
        const ageGroup = ageGroupSelect.value;
        const weightCategory = weightCategorySelect.value;
        const fio = fioInput.value.trim();
        const district = districtSelect.value;
        const subject = subjectSelect.value;
        const city = cityInput.value.trim();
        const birthdate = birthdateInput.value;
        const rank = rankSelect.value;
        const fso = fsoSelect.value;
        const sportsOrg = sportsOrgSelect.value;
        const otherOrg = otherOrgInput.value.trim();
        const athleteNumber = athleteNumberInput.value;
        if (!gender || !ageGroup || !weightCategory || !fio || !district || !subject || !city || !birthdate || !rank || !fso || !sportsOrg || !athleteNumber) {
            formError.style.display = 'block';
            return;
        }
        if (sportsOrg === 'Другие организации' && !otherOrg) {
            formError.style.display = 'block';
            return;
        }
        formError.style.display = 'none';
        if (editingCard) {
            const index = allCards.indexOf(editingCard);
            editingCard.dataset.gender = gender;
            editingCard.dataset.ageGroup = ageGroup;
            editingCard.dataset.weightCategory = weightCategory;
            editingCard.dataset.fio = fio;
            editingCard.dataset.district = district;
            editingCard.dataset.subject = subject;
            editingCard.dataset.city = city;
            editingCard.dataset.birthdate = birthdate;
            editingCard.dataset.rank = rank;
            editingCard.dataset.fso = fso;
            editingCard.dataset.sportsOrg = sportsOrg;
            editingCard.dataset.otherOrg = otherOrg;
            editingCard.dataset.athleteNumber = athleteNumber;
            const infoSpan = editingCard.querySelector('.athlete-info');
            infoSpan.textContent = athleteNumber ? `#${athleteNumber} ${fio}` : fio;
            if (index !== -1) allCards[index] = editingCard;
        } else {
            const newCard = createAthleteCard(gender, ageGroup, weightCategory, fio, district, subject, city, birthdate, rank, fso, sportsOrg, otherOrg, athleteNumber);
            allCards.push(newCard);
        }
saveBtn.addEventListener('click', function() {
    // ... вся валидация ...
    
hideForm();
renderGroupedAthletes();
updateOtherPageTable();
saveData();
});
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && formOverlay.classList.contains('visible')) hideForm();
    });

        populateSubjectSelect();
        populateSubjectFilter();
        populateDistrictSelect();
        populateDistrictFilter();
        populateGenderFilter();
        populateAgeGroupFilter();
        populateWeightFilter();
        populateRankFilter();
        populateFsoFilter();
        populateOrgFilter();
        populateNumberFilter();
        loadData();

    // ========== ФУНКЦИИ ДЛЯ РАБОТЫ С ВЕСОВЫМИ КАТЕГОРИЯМИ ==========
    function getAllStandardWeights() {
        const allWeights = new Set();
        Object.values(weightCategoriesByAgeGroup).forEach(weights => {
            weights.forEach(weight => allWeights.add(weight));
        });
        return Array.from(allWeights);
    }
    function saveCustomWeightsToStorage() {
        const weightSelect = document.getElementById('weightCategory');
        const standardWeights = getAllStandardWeights();
        const customWeights = [];
        for (let i = 0; i < weightSelect.options.length; i++) {
            const value = weightSelect.options[i].value;
            if (value && !standardWeights.includes(value) && value !== '-- Сначала выберите возрастную группу --' && value !== '-- Выберите весовую категорию --') {
                customWeights.push(value);
            }
        }
        const reportId = localStorage.getItem('currentReportId');
localStorage.setItem(`customWeights_${reportId}`, JSON.stringify(customWeights));
    }
    function loadCustomWeightsFromStorage() {
        const reportId = localStorage.getItem('currentReportId');
const savedWeights = localStorage.getItem(`weightCategoriesByAgeGroup_${reportId}`);
        if (savedWeights) {
            try {
                const loadedWeights = JSON.parse(savedWeights);
                for (const ageGroup in loadedWeights) {
                    if (weightCategoriesByAgeGroup[ageGroup]) {
                        const mergedWeights = [...new Set([...weightCategoriesByAgeGroup[ageGroup], ...loadedWeights[ageGroup]])];
                        mergedWeights.sort((a, b) => {
                            const numA = parseFloat(a) || 0;
                            const numB = parseFloat(b) || 0;
                            return numA - numB;
                        });
                        weightCategoriesByAgeGroup[ageGroup] = mergedWeights;
                    }
                }
                return;
            } catch (e) { console.error(e); }
        }
        const saved = localStorage.getItem(`customWeights_${reportId}`);
        if (!saved) return;
        try {
            const customWeights = JSON.parse(saved);
            const standardWeights = getAllStandardWeights();
            customWeights.forEach(weight => {
                if (!standardWeights.includes(weight)) {
                    for (const ageGroup in weightCategoriesByAgeGroup) {
                        if (!weightCategoriesByAgeGroup[ageGroup].includes(weight)) {
                            weightCategoriesByAgeGroup[ageGroup].push(weight);
                            weightCategoriesByAgeGroup[ageGroup].sort((a, b) => {
                                const numA = parseFloat(a) || 0;
                                const numB = parseFloat(b) || 0;
                                return numA - numB;
                            });
                        }
                    }
                }
            });
            saveWeightCategoriesToStorage();
        } catch (e) { console.error(e); }
    }
    function saveWeightCategoriesToStorage() {
        const reportId = localStorage.getItem('currentReportId');
localStorage.setItem(`weightCategoriesByAgeGroup_${reportId}`, JSON.stringify(weightCategoriesByAgeGroup));
    }
    function exportToWord() {
        alert('Экспорт в Word');
    }

    // ========== ФУНКЦИИ ДЛЯ ГРАФИКОВ БОЕВ ==========
    function populateBracketAgeGroupSelect() {
        const ageGroupSelect = document.getElementById('bracketAgeGroupSelect');
        if (!ageGroupSelect) return;
        const ageGroupsSet = new Set();
        allCards.forEach(card => {
            const ageGroup = card.dataset.ageGroup;
            if (ageGroup) ageGroupsSet.add(ageGroup);
        });
        const ageGroups = Array.from(ageGroupsSet).sort();
        ageGroupSelect.innerHTML = '<option value="">-- Выберите возрастную группу --</option>';
        ageGroups.forEach(ageGroup => {
            const option = document.createElement('option');
            option.value = ageGroup;
            option.textContent = ageGroup;
            ageGroupSelect.appendChild(option);
        });
    }
    function populateBracketWeightSelect(selectedAgeGroup) {
        const weightSelect = document.getElementById('bracketWeightSelect');
        if (!weightSelect) return;
        if (!selectedAgeGroup) {
            weightSelect.innerHTML = '<option value="">-- Сначала выберите возрастную группу --</option>';
            weightSelect.disabled = true;
            return;
        }
        const weightsSet = new Set();
        allCards.forEach(card => {
            if (card.dataset.ageGroup === selectedAgeGroup) {
                const weight = card.dataset.weightCategory;
                if (weight) weightsSet.add(weight);
            }
        });
        const weights = Array.from(weightsSet).sort((a, b) => {
            const numA = parseFloat(a) || 0;
            const numB = parseFloat(b) || 0;
            return numA - numB;
        });
        weightSelect.innerHTML = '<option value="">-- Выберите весовую категорию --</option>';
        weights.forEach(weight => {
            const option = document.createElement('option');
            option.value = weight;
            option.textContent = weight;
            weightSelect.appendChild(option);
        });
        weightSelect.disabled = false;
    }

    // ========== ФУНКЦИЯ: getMatchResult ==========
    function getMatchResult(bracketKey, matchId) {
        if (!bracketsData[bracketKey]) return null;
        if (bracketsData[bracketKey].semiFinals) {
            const semi = bracketsData[bracketKey].semiFinals.find(m => m.matchId === matchId);
            if (semi) return semi;
        }
        if (bracketsData[bracketKey].final && bracketsData[bracketKey].final.matchId === matchId) {
            return bracketsData[bracketKey].final;
        }
        return null;
    }

// ========== ФУНКЦИЯ: renderBracketHTML ==========
function renderBracketHTML(container, data, bracketKey) {
    const weight = data.weight;
    const participants = data.participants;
    const bracketType = data.type || 'full';
    
    const savedSemi1 = getMatchResult(bracketKey, 1);
    const savedSemi2 = getMatchResult(bracketKey, 2);
    const savedFinal = getMatchResult(bracketKey, 3);
    
    if (!data.final) data.final = { matchId: 3, participant1: null, participant2: null, winner: null, result: '', date: '' };
    
    if (savedSemi1 && bracketType === 'full') {
        if (!data.semiFinals) data.semiFinals = [];
        data.semiFinals[0] = data.semiFinals[0] || {};
        data.semiFinals[0].winner = savedSemi1.winner;
        data.semiFinals[0].result = savedSemi1.result;
    }
    if (savedSemi2 && bracketType === 'full') {
        if (!data.semiFinals) data.semiFinals = [];
        data.semiFinals[1] = data.semiFinals[1] || {};
        data.semiFinals[1].winner = savedSemi2.winner;
        data.semiFinals[1].result = savedSemi2.result;
    }
    if (savedFinal) {
        data.final.winner = savedFinal.winner;
        data.final.result = savedFinal.result;
    }
    const renderEmptyParticipant = () => {
    return `<div class="full-participant" style="visibility: hidden;">
                <div class="participant-number">—</div>
                <div class="participant-main">
                    <div class="participant-top">
                        <div class="participant-name">—</div>
                    </div>
                </div>
            </div>`;
};
const renderFullParticipant = (p, pid, num) => {
    const bd = p.birthdate ? p.birthdate.split('-').reverse().join('.') : '';
    const orgName = p.sportsOrg === 'Другие организации' && p.otherOrg ? p.otherOrg : (p.sportsOrg || '');
    return `<div class="full-participant">
                <div class="participant-number">${num || pid + 1}</div>
                <div class="participant-main">
                    <div class="participant-top">
                        <div class="participant-name">${p.name}</div>
                        <div class="participant-birthdate">${bd}</div>
                    </div>
                    <div class="participant-divider"></div>
                    <div class="participant-bottom">
                        <div class="participant-city">${p.city || ''}</div>
                        <div class="participant-org">${orgName} ${p.rank || ''}</div>
                    </div>
                </div>
            </div>`;
};
    
    const renderWinner = (winner, result, matchId, p1Id, p2Id, p1Name, p2Name) => {
        const onclick = `onclick="window.selectWinnerHandler('${bracketKey}', ${matchId}, ${p1Id}, ${p2Id}, '${p1Name.replace(/'/g, "\\'")}', '${p2Name.replace(/'/g, "\\'")}', '${bracketType}', ${participants.length})"`;
        const getLastName = (n) => n && n !== '—' ? n.trim().split(' ')[0] : n;
        if (winner === undefined || winner === null) {
            return `<div class="winner-box" ${onclick} style="cursor:pointer;"><div class="winner-name">—</div><div class="winner-result">—</div></div>`;
        }
        return `<div class="winner-box" ${onclick} style="cursor:pointer;"><div class="winner-name">${getLastName(winner == p1Id ? p1Name : p2Name)}</div><div class="winner-result">${result || ''}</div></div>`;
    };
    
    let html = `<div class="tournament-bracket"><div class="bracket-container">`;
    
// SINGLE
if (bracketType === 'single') {
        const p = participants[0];
        html += `<div class="bracket-row"><div class="bracket-participants-column">${renderFullParticipant(p, 0, p.number)}</div></div>`;
}  
// FINAL (2)
else if (bracketType === 'final') {
        const fm = data.final;
        const p1 = participants[fm.participant1];
        const p2 = participants[fm.participant2];
        html += `<div class="bracket-row final-bracket">
                    <div class="bracket-participants-column">${renderFullParticipant(p1, fm.participant1, p1.number)}${renderFullParticipant(p2, fm.participant2, p2.number)}</div>
                    <div class="bracket-winner-column final-winner" style="align-self:center;">${renderWinner(fm.winner, fm.result, 1, fm.participant1, fm.participant2, p1?.name||'', p2?.name||'')}</div>
                </div>`;
} 
// THREE (3)
else if (bracketType === 'three') {
        const sf = data.semiFinal;
        const fm = data.final;
        const p0 = participants[0], p1 = participants[1], p2 = participants[2];
        const sfW = sf?.winner;
        const sfR = sf?.result || '';
        const fW = fm?.winner;
        const fR = fm?.result || '';
        const sfWinnerName = (sfW !== null && participants[sfW]) ? participants[sfW].name : '—';
        html += `<div class="bracket-row three-participants-row">
                    <div class="bracket-participants-column full-participants-column" style="align-self:flex-end;"> ${renderEmptyParticipant()} ${renderEmptyParticipant()}${renderFullParticipant(p0,0)}${renderFullParticipant(p1,1)}</div>
                    <div class="bracket-winner-column middle-column">
                        <div class="full-participant-wrapper">${renderFullParticipant(p2,2)}</div>
                        <div class="winner-wrapper">${renderWinner(sfW, sfR, 1, 0, 1, p0?.name||'', p1?.name||'')}</div>
                    </div>
                    <div class="bracket-winner-column final-column">${renderWinner(fW, fR, 2, sfW, 2, sfWinnerName, p2?.name||'')}</div>
                </div>`;
}
// FOUR (4)
else if (bracketType === 'full') {
        if (!data.semiFinals || data.semiFinals.length < 2) {
            data.semiFinals = [{matchId:1,participant1:0,participant2:1,winner:null,result:''},{matchId:2,participant1:2,participant2:3,winner:null,result:''}];
        }
        const s1 = data.semiFinals[0], s2 = data.semiFinals[1];
        const p0=participants[0], p1=participants[1], p2=participants[2], p3=participants[3];
        const w1 = s1.winner, w2 = s2.winner;
        const fw = data.final?.winner, fr = data.final?.result || '';
        const fn1 = (w1!==null&&participants[w1])?participants[w1].name:'—';
        const fn2 = (w2!==null&&participants[w2])?participants[w2].name:'—';
        html += `<div class="bracket-row four-participants-row">
                    <div class="bracket-participants-column full-participants-column" style="align-self:flex-end;">${renderFullParticipant(p0,0)}${renderFullParticipant(p1,1)}${renderFullParticipant(p2,2)}${renderFullParticipant(p3,3)}</div>
                    <div class="bracket-winner-column">${renderWinner(w1,s1.result,1,s1.participant1,s1.participant2,participants[s1.participant1]?.name||'',participants[s1.participant2]?.name||'')}<div style="margin-top:20px;"></div>${renderWinner(w2,s2.result,2,s2.participant1,s2.participant2,participants[s2.participant1]?.name||'',participants[s2.participant2]?.name||'')}</div>
                    <div class="bracket-winner-column final-column">${renderWinner(fw,fr,3,w1,w2,fn1,fn2)}</div>
                </div>`;
}
// FIVE
else if (bracketType === 'five') {
        const m1=data.match1, m2=data.match2, m3=data.match3, m4=data.match4;
        const p0=participants[0],p1=participants[1],p2=participants[2],p3=participants[3],p4=participants[4];
        const w1=m1?.winner,w2=m2?.winner,w3=m3?.winner,w4=m4?.winner;
        const wn1=(w1!==null&&participants[w1])?participants[w1].name:'—';
        const wn2=(w2!==null&&participants[w2])?participants[w2].name:'—';
        const wn3=(w3!==null&&participants[w3])?participants[w3].name:'—';
        html += `<div class="bracket-row five-participants-row">
                    <div class="bracket-participants-column first-column" style="align-self:flex-end;"><div class="spacer"></div><div class="bottom-participants">${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}${renderFullParticipant(p0,0,'1')}${renderFullParticipant(p1,1,'2')}</div></div>
                    <div class="bracket-winner-column second-column"><div class="top-participants">${renderFullParticipant(p2,2,'3')}${renderFullParticipant(p3,3,'4')}${renderFullParticipant(p4,4,'5')}</div><div class="winner-wrapper">${renderWinner(w1,m1?.result||'',1,0,1,p0?.name||'',p1?.name||'')}</div></div>
                    <div class="bracket-winner-column third-column"><div class="winner-wrapper top-winner">${renderWinner(w2,m2?.result||'',2,2,3,p2?.name||'',p3?.name||'')}</div><div class="winner-wrapper bottom-winner">${renderWinner(w3,m3?.result||'',3,w1,4,wn1,p4?.name||'')}</div></div>
                    <div class="bracket-winner-column final-column">${renderWinner(w4,m4?.result||'',4,w2,w3,wn2,wn3)}</div>
                </div>`;
} 
// SIX
else if (bracketType === 'six') {
        const m1=data.match1,m2=data.match2,m3=data.match3,m4=data.match4,m5=data.match5;
        const p0=participants[0],p1=participants[1],p2=participants[2],p3=participants[3],p4=participants[4],p5=participants[5];
        const w1=m1?.winner,w2=m2?.winner,w3=m3?.winner,w4=m4?.winner,w5=m5?.winner;
        const wn1=(w1!==null&&participants[w1])?participants[w1].name:'—';
        const wn2=(w2!==null&&participants[w2])?participants[w2].name:'—';
        const wn3=(w3!==null&&participants[w3])?participants[w3].name:'—';
        const wn4=(w4!==null&&participants[w4])?participants[w4].name:'—';
        html += `<div class="bracket-row six-participants-row">
                    <div class="bracket-participants-column first-column-six" style="align-self:flex-end;">${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}${renderFullParticipant(p0,0,'1')}${renderFullParticipant(p1,1,'2')}${renderFullParticipant(p2,2,'3')}${renderFullParticipant(p3,3,'4')}</div>
                    <div class="bracket-winner-column second-column-six"><div class="top-participants-six">${renderFullParticipant(p4,4,'5')}${renderFullParticipant(p5,5,'6')}</div><div class="winners-middle-six"><div class="winner-wrapper-six">${renderWinner(w1,m1?.result||'',1,0,1,p0?.name||'',p1?.name||'')}</div><div class="winner-wrapper-six">${renderWinner(w2,m2?.result||'',2,2,3,p2?.name||'',p3?.name||'')}</div></div></div>
                    <div class="bracket-winner-column third-column-six"><div class="winner-wrapper-six">${renderWinner(w3,m3?.result||'',3,4,5,p4?.name||'',p5?.name||'')}</div><div class="winner-wrapper-six">${renderWinner(w4,m4?.result||'',4,w1,w2,wn1,wn2)}</div></div>
                    <div class="bracket-winner-column fourth-column-six">${renderWinner(w5,m5?.result||'',5,w3,w4,wn3,wn4)}</div>
                </div>`;
} 
// SEVEN
else if (bracketType === 'seven') {
        const m1=data.match1,m2=data.match2,m3=data.match3,m4=data.match4,m5=data.match5,m6=data.match6;
        const p0=participants[0],p1=participants[1],p2=participants[2],p3=participants[3],p4=participants[4],p5=participants[5],p6=participants[6];
        const w1=m1?.winner,w2=m2?.winner,w3=m3?.winner,w4=m4?.winner,w5=m5?.winner,w6=m6?.winner;
        const wn1=(w1!==null&&participants[w1])?participants[w1].name:'—';
        const wn2=(w2!==null&&participants[w2])?participants[w2].name:'—';
        const wn3=(w3!==null&&participants[w3])?participants[w3].name:'—';
        const wn4=(w4!==null&&participants[w4])?participants[w4].name:'—';
        const wn5=(w5!==null&&participants[w5])?participants[w5].name:'—';
        html += `<div class="bracket-row seven-participants-row">
                    <div class="bracket-participants-column first-column-seven" style="align-self:flex-end;">${renderFullParticipant(p0,0,'1')}${renderFullParticipant(p1,1,'2')}${renderFullParticipant(p2,2,'3')}${renderFullParticipant(p3,3,'4')}${renderFullParticipant(p4,4,'5')}${renderFullParticipant(p5,5,'6')}<div class="line-3"></div></div>
                    <div class="bracket-winner-column second-column-seven"><div class="participant-seven-wrapper">${renderFullParticipant(p6,6,'7')}</div><div class="winners-seven"><div class="winner-wrapper-seven">${renderWinner(w1,m1?.result||'',1,0,1,p0?.name||'',p1?.name||'')}</div><div class="winner-wrapper-seven">${renderWinner(w2,m2?.result||'',2,2,3,p2?.name||'',p3?.name||'')}</div><div class="winner-wrapper-seven">${renderWinner(w3,m3?.result||'',3,4,5,p4?.name||'',p5?.name||'')}</div></div></div>
                    <div class="bracket-winner-column third-column-seven"><div class="winner-wrapper-seven">${renderWinner(w4,m4?.result||'',4,6,w1,p6?.name||'',wn1)}</div><div class="winner-wrapper-seven">${renderWinner(w5,m5?.result||'',5,w2,w3,wn2,wn3)}</div></div>
                    <div class="bracket-winner-column fourth-column-seven">${renderWinner(w6,m6?.result||'',6,w4,w5,wn4,wn5)}</div>
                </div>`;
}
// EIGHT
else if (bracketType === 'eight') {
        const m1=data.match1,m2=data.match2,m3=data.match3,m4=data.match4,m5=data.match5,m6=data.match6,m7=data.match7;
        const p0=participants[0],p1=participants[1],p2=participants[2],p3=participants[3],p4=participants[4],p5=participants[5],p6=participants[6],p7=participants[7];
        const w1=m1?.winner,w2=m2?.winner,w3=m3?.winner,w4=m4?.winner,w5=m5?.winner,w6=m6?.winner,w7=m7?.winner;
        const wn1=(w1!==null&&participants[w1])?participants[w1].name:'—';
        const wn2=(w2!==null&&participants[w2])?participants[w2].name:'—';
        const wn3=(w3!==null&&participants[w3])?participants[w3].name:'—';
        const wn4=(w4!==null&&participants[w4])?participants[w4].name:'—';
        const wn5=(w5!==null&&participants[w5])?participants[w5].name:'—';
        const wn6=(w6!==null&&participants[w6])?participants[w6].name:'—';
        html += `<div class="bracket-row eight-participants-row">
                    <div class="bracket-participants-column first-column-eight" style="align-self:flex-end;">
    <div class="line-1-2"></div><div class="line-1-3"></div>
    ${renderFullParticipant(p0,0,'1')}${renderFullParticipant(p1,1,'2')}${renderFullParticipant(p2,2,'3')}${renderFullParticipant(p3,3,'4')}${renderFullParticipant(p4,4,'5')}${renderFullParticipant(p5,5,'6')}${renderFullParticipant(p6,6,'7')}${renderFullParticipant(p7,7,'8')}</div>
                    <div class="bracket-winner-column second-column-eight"><div class="winner-wrapper-eight">${renderWinner(w1,m1?.result||'',1,0,1,p0?.name||'',p1?.name||'')}</div><div class="winner-wrapper-eight">${renderWinner(w2,m2?.result||'',2,2,3,p2?.name||'',p3?.name||'')}</div><div class="winner-wrapper-eight">${renderWinner(w3,m3?.result||'',3,4,5,p4?.name||'',p5?.name||'')}</div><div class="winner-wrapper-eight">${renderWinner(w4,m4?.result||'',4,6,7,p6?.name||'',p7?.name||'')}</div></div>
                    <div class="bracket-winner-column third-column-eight"><div class="winner-wrapper-eight">${renderWinner(w5,m5?.result||'',5,w1,w2,wn1,wn2)}</div><div class="winner-wrapper-eight">${renderWinner(w6,m6?.result||'',6,w3,w4,wn3,wn4)}</div></div>
                    <div class="bracket-winner-column fourth-column-eight">${renderWinner(w7,m7?.result||'',7,w5,w6,wn5,wn6)}</div>
                </div>`;
}
// NINE
else if (bracketType === 'nine') {
        const m1=data.match1,m2=data.match2,m3=data.match3,m4=data.match4,m5=data.match5,m6=data.match6,m7=data.match7,m8=data.match8;
        const p0=participants[0],p1=participants[1],p2=participants[2],p3=participants[3],p4=participants[4],p5=participants[5],p6=participants[6],p7=participants[7],p8=participants[8];
        const w1=m1?.winner,w2=m2?.winner,w3=m3?.winner,w4=m4?.winner,w5=m5?.winner,w6=m6?.winner,w7=m7?.winner,w8=m8?.winner;
        const wn1=(w1!==null&&participants[w1])?participants[w1].name:'—';
        const wn2=(w2!==null&&participants[w2])?participants[w2].name:'—';
        const wn3=(w3!==null&&participants[w3])?participants[w3].name:'—';
        const wn4=(w4!==null&&participants[w4])?participants[w4].name:'—';
        const wn5=(w5!==null&&participants[w5])?participants[w5].name:'—';
        const wn6=(w6!==null&&participants[w6])?participants[w6].name:'—';
        const wn7=(w7!==null&&participants[w7])?participants[w7].name:'—';
        html += `<div class="bracket-row nine-participants-row">
                    <div class="bracket-participants-column first-column-nine" style="align-self:flex-end;">${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}${renderFullParticipant(p0,0,'1')}${renderFullParticipant(p1,1,'2')}</div>
                    <div class="bracket-winner-column second-column-nine"><div class="line-2-1"></div><div class="line-2-2"></div><div class="participants-nine">${renderFullParticipant(p2,2,'3')}${renderFullParticipant(p3,3,'4')}${renderFullParticipant(p4,4,'5')}${renderFullParticipant(p5,5,'6')}${renderFullParticipant(p6,6,'7')}${renderFullParticipant(p7,7,'8')}${renderFullParticipant(p8,8,'9')}</div><div class="winner-nine-wrapper">${renderWinner(w1,m1?.result||'',1,0,1,p0?.name||'',p1?.name||'')}</div></div>
                    <div class="bracket-winner-column third-column-nine"><div class="winner-wrapper-nine">${renderWinner(w2,m2?.result||'',2,2,3,p2?.name||'',p3?.name||'')}</div><div class="winner-wrapper-nine">${renderWinner(w3,m3?.result||'',3,4,5,p4?.name||'',p5?.name||'')}</div><div class="winner-wrapper-nine">${renderWinner(w4,m4?.result||'',4,6,7,p6?.name||'',p7?.name||'')}</div><div class="winner-wrapper-nine">${renderWinner(w5,m5?.result||'',5,8,w1,p8?.name||'',wn1)}</div></div>
                    <div class="bracket-winner-column fourth-column-nine"><div class="winner-wrapper-nine">${renderWinner(w6,m6?.result||'',6,w2,w3,wn2,wn3)}</div><div class="winner-wrapper-nine">${renderWinner(w7,m7?.result||'',7,w4,w5,wn4,wn5)}</div></div>
                    <div class="bracket-winner-column fifth-column-nine">${renderWinner(w8,m8?.result||'',8,w6,w7,wn6,wn7)}</div>
                </div>`;
}
// TEN (10 участников)
else if (bracketType === 'ten') {
    const m1=data.match1, m2=data.match2, m3=data.match3, m4=data.match4;
    const m5=data.match5, m6=data.match6, m7=data.match7, m8=data.match8, m9=data.match9;
    const p0=participants[0],p1=participants[1],p2=participants[2],p3=participants[3];
    const p4=participants[4],p5=participants[5],p6=participants[6],p7=participants[7];
    const p8=participants[8],p9=participants[9];
    
    const w1=m1?.winner, w2=m2?.winner, w3=m3?.winner, w4=m4?.winner;
    const w5=m5?.winner, w6=m6?.winner, w7=m7?.winner, w8=m8?.winner, w9=m9?.winner;
    
    const wn1=(w1!==null&&participants[w1])?participants[w1].name:'—';
    const wn2=(w2!==null&&participants[w2])?participants[w2].name:'—';
    const wn3=(w3!==null&&participants[w3])?participants[w3].name:'—';
    const wn4=(w4!==null&&participants[w4])?participants[w4].name:'—';
    const wn5=(w5!==null&&participants[w5])?participants[w5].name:'—';
    const wn6=(w6!==null&&participants[w6])?participants[w6].name:'—';
    const wn7=(w7!==null&&participants[w7])?participants[w7].name:'—';
    const wn8=(w8!==null&&participants[w8])?participants[w8].name:'—';
    
    html += `<div class="bracket-row ten-participants-row">
        <!-- Колонна 1: участники 1-4 (смещены вниз) -->
        <div class="bracket-participants-column first-column-ten" style="align-self:flex-end;">
            ${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}
            ${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}
            ${renderFullParticipant(p0,0,'1')}${renderFullParticipant(p1,1,'2')}
            ${renderFullParticipant(p2,2,'3')}${renderFullParticipant(p3,3,'4')}
        </div>
        
        <!-- Колонна 2: участники 5-10 + окна победы между 1-2 и 3-4 -->
        <div class="bracket-winner-column second-column-ten">
            <div class="line-2-mid"></div><div class="line-2-mid2"></div>
            <div class="participants-ten">
                ${renderFullParticipant(p4,4,'5')}${renderFullParticipant(p5,5,'6')}
                ${renderFullParticipant(p6,6,'7')}${renderFullParticipant(p7,7,'8')}
                ${renderFullParticipant(p8,8,'9')}${renderFullParticipant(p9,9,'10')}
            </div>
            <div class="winner-wrapper-ten">
                ${renderWinner(w1,m1?.result||'',1,0,1,p0?.name||'',p1?.name||'')}
            </div>
            <div class="winner-wrapper-ten">
                ${renderWinner(w2,m2?.result||'',2,2,3,p2?.name||'',p3?.name||'')}
            </div>
        </div>
        
        <!-- Колонна 3: окна победы между 5-6, 7-8, 9-10 и победители из колонны 2 -->
        <div class="bracket-winner-column third-column-ten">
            <div class="winner-wrapper-ten">
                ${renderWinner(w3,m3?.result||'',3,4,5,p4?.name||'',p5?.name||'')}
            </div>
            <div class="winner-wrapper-ten">
                ${renderWinner(w4,m4?.result||'',4,6,7,p6?.name||'',p7?.name||'')}
            </div>
            <div class="winner-wrapper-ten">
                ${renderWinner(w5,m5?.result||'',5,8,9,p8?.name||'',p9?.name||'')}
            </div>
            <div class="winner-wrapper-ten">
                ${renderWinner(w6,m6?.result||'',6,w1,w2,wn1,wn2)}
            </div>
        </div>
        
        <!-- Колонна 4: полуфиналы -->
        <div class="bracket-winner-column fourth-column-ten">
            <div class="winner-wrapper-ten">
                ${renderWinner(w7,m7?.result||'',7,w3,w6,wn3,wn6)}
            </div>
            <div class="winner-wrapper-ten">
                ${renderWinner(w8,m8?.result||'',8,w4,w5,wn4,wn5)}
            </div>
        </div>
        
        <!-- Колонна 5: финал -->
        <div class="bracket-winner-column fifth-column-ten">
            ${renderWinner(w9,m9?.result||'',9,w7,w8,wn7,wn8)}
        </div>
    </div>`;
}
// ELEVEN
else if (bracketType === 'eleven') {
    const m1=data.match1, m2=data.match2, m3=data.match3, m4=data.match4;
    const m5=data.match5, m6=data.match6, m7=data.match7, m8=data.match8;
    const m9=data.match9, m10=data.match10;
    const p0=participants[0],p1=participants[1],p2=participants[2],p3=participants[3];
    const p4=participants[4],p5=participants[5],p6=participants[6],p7=participants[7];
    const p8=participants[8],p9=participants[9],p10=participants[10];
    
    const w1=m1?.winner, w2=m2?.winner, w3=m3?.winner, w4=m4?.winner;
    const w5=m5?.winner, w6=m6?.winner, w7=m7?.winner, w8=m8?.winner;
    const w9=m9?.winner, w10=m10?.winner;
    
    const wn1=(w1!==null&&participants[w1])?participants[w1].name:'—';
    const wn2=(w2!==null&&participants[w2])?participants[w2].name:'—';
    const wn3=(w3!==null&&participants[w3])?participants[w3].name:'—';
    const wn4=(w4!==null&&participants[w4])?participants[w4].name:'—';
    const wn5=(w5!==null&&participants[w5])?participants[w5].name:'—';
    const wn6=(w6!==null&&participants[w6])?participants[w6].name:'—';
    const wn7=(w7!==null&&participants[w7])?participants[w7].name:'—';
    const wn8=(w8!==null&&participants[w8])?participants[w8].name:'—';
    const wn9=(w9!==null&&participants[w9])?participants[w9].name:'—';
    
    html += `<div class="bracket-row eleven-participants-row">
        <div class="bracket-participants-column first-column-eleven" style="align-self:flex-end;">
            <div class="line-1-mid"></div>
            ${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}
            ${renderEmptyParticipant()}${renderEmptyParticipant()}
            ${renderFullParticipant(p0,0,'1')}${renderFullParticipant(p1,1,'2')}
            ${renderFullParticipant(p2,2,'3')}${renderFullParticipant(p3,3,'4')}
            ${renderFullParticipant(p4,4,'5')}${renderFullParticipant(p5,5,'6')}
        </div>
        <div class="bracket-winner-column second-column-eleven">
            <div class="line-2-mid"></div>
            <div class="line-2-mid2"></div>
            <div class="participants-eleven">
                ${renderFullParticipant(p6,6,'7')}${renderFullParticipant(p7,7,'8')}
                ${renderFullParticipant(p8,8,'9')}${renderFullParticipant(p9,9,'10')}
                ${renderFullParticipant(p10,10,'11')}
            </div>
            <div class="winner-wrapper-eleven">${renderWinner(w1,m1?.result||'',1,0,1,p0?.name||'',p1?.name||'')}</div>
            <div class="winner-wrapper-eleven">${renderWinner(w2,m2?.result||'',2,2,3,p2?.name||'',p3?.name||'')}</div>
            <div class="winner-wrapper-eleven">${renderWinner(w3,m3?.result||'',3,4,5,p4?.name||'',p5?.name||'')}</div>
        </div>
        <div class="bracket-winner-column third-column-eleven">
            <div class="winner-wrapper-eleven">${renderWinner(w4,m4?.result||'',4,6,7,p6?.name||'',p7?.name||'')}</div>
            <div class="winner-wrapper-eleven">${renderWinner(w5,m5?.result||'',5,8,9,p8?.name||'',p9?.name||'')}</div>
            <div class="winner-wrapper-eleven">${renderWinner(w6,m6?.result||'',6,10,w1,p10?.name||'',wn1)}</div>
            <div class="winner-wrapper-eleven">${renderWinner(w7,m7?.result||'',7,w2,w3,wn2,wn3)}</div>
        </div>
        <div class="bracket-winner-column fourth-column-eleven">
            <div class="winner-wrapper-eleven">${renderWinner(w8,m8?.result||'',8,w4,w6,wn4,wn6)}</div>
            <div class="winner-wrapper-eleven">${renderWinner(w9,m9?.result||'',9,w5,w7,wn5,wn7)}</div>
        </div>
        <div class="bracket-winner-column fifth-column-eleven">
            ${renderWinner(w10,m10?.result||'',10,w8,w9,wn8,wn9)}
        </div>
    </div>`;
}
// TWELVE
else if (bracketType === 'twelve') {
    const m1=data.match1, m2=data.match2, m3=data.match3, m4=data.match4;
    const m5=data.match5, m6=data.match6, m7=data.match7, m8=data.match8;
    const m9=data.match9, m10=data.match10, m11=data.match11;
    const p0=participants[0],p1=participants[1],p2=participants[2],p3=participants[3];
    const p4=participants[4],p5=participants[5],p6=participants[6],p7=participants[7];
    const p8=participants[8],p9=participants[9],p10=participants[10],p11=participants[11];
    
    const w1=m1?.winner, w2=m2?.winner, w3=m3?.winner, w4=m4?.winner;
    const w5=m5?.winner, w6=m6?.winner, w7=m7?.winner, w8=m8?.winner;
    const w9=m9?.winner, w10=m10?.winner, w11=m11?.winner;
    
    const wn1=(w1!==null&&participants[w1])?participants[w1].name:'—';
    const wn2=(w2!==null&&participants[w2])?participants[w2].name:'—';
    const wn3=(w3!==null&&participants[w3])?participants[w3].name:'—';
    const wn4=(w4!==null&&participants[w4])?participants[w4].name:'—';
    const wn5=(w5!==null&&participants[w5])?participants[w5].name:'—';
    const wn6=(w6!==null&&participants[w6])?participants[w6].name:'—';
    const wn7=(w7!==null&&participants[w7])?participants[w7].name:'—';
    const wn8=(w8!==null&&participants[w8])?participants[w8].name:'—';
    const wn9=(w9!==null&&participants[w9])?participants[w9].name:'—';
    const wn10=(w10!==null&&participants[w10])?participants[w10].name:'—';
    
    html += `<div class="bracket-row twelve-participants-row">
        <div class="bracket-participants-column first-column-twelve" style="align-self:flex-end;">
            <div class="line-1-mid1"></div>
            <div class="line-1-mid2"></div>
            ${renderFullParticipant(p0,0,'1')}${renderFullParticipant(p1,1,'2')}
            ${renderFullParticipant(p2,2,'3')}${renderFullParticipant(p3,3,'4')}
            ${renderFullParticipant(p4,4,'5')}${renderFullParticipant(p5,5,'6')}
            ${renderFullParticipant(p6,6,'7')}${renderFullParticipant(p7,7,'8')}
        </div>
        <div class="bracket-winner-column second-column-twelve">
            <div class="line-2-mid1"></div>
            <div class="line-2-mid2"></div>
            <div class="participants-twelve">
                ${renderFullParticipant(p8,8,'9')}${renderFullParticipant(p9,9,'10')}
                ${renderFullParticipant(p10,10,'11')}${renderFullParticipant(p11,11,'12')}
            </div>
            <div class="winner-wrapper-twelve">${renderWinner(w1,m1?.result||'',1,0,1,p0?.name||'',p1?.name||'')}</div>
            <div class="winner-wrapper-twelve">${renderWinner(w2,m2?.result||'',2,2,3,p2?.name||'',p3?.name||'')}</div>
            <div class="winner-wrapper-twelve">${renderWinner(w3,m3?.result||'',3,4,5,p4?.name||'',p5?.name||'')}</div>
            <div class="winner-wrapper-twelve">${renderWinner(w4,m4?.result||'',4,6,7,p6?.name||'',p7?.name||'')}</div>
        </div>
        <div class="bracket-winner-column third-column-twelve">
            <div class="winner-wrapper-twelve">${renderWinner(w5,m5?.result||'',5,8,9,p8?.name||'',p9?.name||'')}</div>
            <div class="winner-wrapper-twelve">${renderWinner(w6,m6?.result||'',6,10,11,p10?.name||'',p11?.name||'')}</div>
            <div class="winner-wrapper-twelve">${renderWinner(w7,m7?.result||'',7,w1,w2,wn1,wn2)}</div>
            <div class="winner-wrapper-twelve">${renderWinner(w8,m8?.result||'',8,w3,w4,wn3,wn4)}</div>
        </div>
        <div class="bracket-winner-column fourth-column-twelve">
            <div class="winner-wrapper-twelve">${renderWinner(w9,m9?.result||'',9,w5,w7,wn5,wn7)}</div>
            <div class="winner-wrapper-twelve">${renderWinner(w10,m10?.result||'',10,w6,w8,wn6,wn8)}</div>
        </div>
        <div class="bracket-winner-column fifth-column-twelve">
            ${renderWinner(w11,m11?.result||'',11,w9,w10,wn9,wn10)}
        </div>
    </div>`;
}    
// THIRTEEN
else if (bracketType === 'thirteen') {
    const m1=data.match1, m2=data.match2, m3=data.match3, m4=data.match4;
    const m5=data.match5, m6=data.match6, m7=data.match7, m8=data.match8;
    const m9=data.match9, m10=data.match10, m11=data.match11, m12=data.match12;
    const p0=participants[0],p1=participants[1],p2=participants[2],p3=participants[3];
    const p4=participants[4],p5=participants[5],p6=participants[6],p7=participants[7];
    const p8=participants[8],p9=participants[9],p10=participants[10],p11=participants[11],p12=participants[12];
    
    const w1=m1?.winner, w2=m2?.winner, w3=m3?.winner, w4=m4?.winner;
    const w5=m5?.winner, w6=m6?.winner, w7=m7?.winner, w8=m8?.winner;
    const w9=m9?.winner, w10=m10?.winner, w11=m11?.winner, w12=m12?.winner;
    
    const wn1=(w1!==null&&participants[w1])?participants[w1].name:'—';
    const wn2=(w2!==null&&participants[w2])?participants[w2].name:'—';
    const wn3=(w3!==null&&participants[w3])?participants[w3].name:'—';
    const wn4=(w4!==null&&participants[w4])?participants[w4].name:'—';
    const wn5=(w5!==null&&participants[w5])?participants[w5].name:'—';
    const wn6=(w6!==null&&participants[w6])?participants[w6].name:'—';
    const wn7=(w7!==null&&participants[w7])?participants[w7].name:'—';
    const wn8=(w8!==null&&participants[w8])?participants[w8].name:'—';
    const wn9=(w9!==null&&participants[w9])?participants[w9].name:'—';
    const wn10=(w10!==null&&participants[w10])?participants[w10].name:'—';
    const wn11=(w11!==null&&participants[w11])?participants[w11].name:'—';
    
    html += `<div class="bracket-row thirteen-participants-row">
        <div class="bracket-participants-column first-column-thirteen" style="align-self:flex-end;">
            <div class="line-1-1"></div><div class="line-1-2"></div><div class="line-1-3"></div><div class="line-1-4"></div>
            ${renderFullParticipant(p0,0,'1')}${renderFullParticipant(p1,1,'2')}
            ${renderFullParticipant(p2,2,'3')}${renderFullParticipant(p3,3,'4')}
            ${renderFullParticipant(p4,4,'5')}${renderFullParticipant(p5,5,'6')}
            ${renderFullParticipant(p6,6,'7')}${renderFullParticipant(p7,7,'8')}
            ${renderFullParticipant(p8,8,'9')}${renderFullParticipant(p9,9,'10')}
        </div>
        <div class="bracket-winner-column second-column-thirteen">
            <div class="line-2-1"></div><div class="line-2-2"></div><div class="line-2-3"></div>
            <div class="participants-thirteen">
                ${renderFullParticipant(p10,10,'11')}${renderFullParticipant(p11,11,'12')}
                ${renderFullParticipant(p12,12,'13')}
            </div>
            <div class="winner-wrapper-thirteen">${renderWinner(w1,m1?.result||'',1,0,1,p0?.name||'',p1?.name||'')}</div>
            <div class="winner-wrapper-thirteen">${renderWinner(w2,m2?.result||'',2,2,3,p2?.name||'',p3?.name||'')}</div>
            <div class="winner-wrapper-thirteen">${renderWinner(w3,m3?.result||'',3,4,5,p4?.name||'',p5?.name||'')}</div>
            <div class="winner-wrapper-thirteen">${renderWinner(w4,m4?.result||'',4,6,7,p6?.name||'',p7?.name||'')}</div>
            <div class="winner-wrapper-thirteen">${renderWinner(w5,m5?.result||'',5,8,9,p8?.name||'',p9?.name||'')}</div>
        </div>
        <div class="bracket-winner-column third-column-thirteen">
            <div class="winner-wrapper-thirteen">${renderWinner(w6,m6?.result||'',6,10,11,p10?.name||'',p11?.name||'')}</div>
            <div class="winner-wrapper-thirteen">${renderWinner(w7,m7?.result||'',7,12,w1,p12?.name||'',wn1)}</div>
            <div class="winner-wrapper-thirteen">${renderWinner(w8,m8?.result||'',8,w2,w3,wn2,wn3)}</div>
            <div class="winner-wrapper-thirteen">${renderWinner(w9,m9?.result||'',9,w4,w5,wn4,wn5)}</div>
        </div>
        <div class="bracket-winner-column fourth-column-thirteen">
            <div class="winner-wrapper-thirteen">${renderWinner(w10,m10?.result||'',10,w6,w7,wn6,wn7)}</div>
            <div class="winner-wrapper-thirteen">${renderWinner(w11,m11?.result||'',11,w8,w9,wn8,wn9)}</div>
        </div>
        <div class="bracket-winner-column fifth-column-thirteen">
            ${renderWinner(w12,m12?.result||'',12,w10,w11,wn10,wn11)}
        </div>
    </div>`;
}
// FOURTEEN
else if (bracketType === 'fourteen') {
    const m1=data.match1, m2=data.match2, m3=data.match3, m4=data.match4;
    const m5=data.match5, m6=data.match6, m7=data.match7, m8=data.match8;
    const m9=data.match9, m10=data.match10, m11=data.match11, m12=data.match12, m13=data.match13;
    const p0=participants[0],p1=participants[1],p2=participants[2],p3=participants[3];
    const p4=participants[4],p5=participants[5],p6=participants[6],p7=participants[7];
    const p8=participants[8],p9=participants[9],p10=participants[10],p11=participants[11];
    const p12=participants[12],p13=participants[13];
    
    const w1=m1?.winner, w2=m2?.winner, w3=m3?.winner, w4=m4?.winner;
    const w5=m5?.winner, w6=m6?.winner, w7=m7?.winner, w8=m8?.winner;
    const w9=m9?.winner, w10=m10?.winner, w11=m11?.winner, w12=m12?.winner, w13=m13?.winner;
    
    const wn1=(w1!==null&&participants[w1])?participants[w1].name:'—';
    const wn2=(w2!==null&&participants[w2])?participants[w2].name:'—';
    const wn3=(w3!==null&&participants[w3])?participants[w3].name:'—';
    const wn4=(w4!==null&&participants[w4])?participants[w4].name:'—';
    const wn5=(w5!==null&&participants[w5])?participants[w5].name:'—';
    const wn6=(w6!==null&&participants[w6])?participants[w6].name:'—';
    const wn7=(w7!==null&&participants[w7])?participants[w7].name:'—';
    const wn8=(w8!==null&&participants[w8])?participants[w8].name:'—';
    const wn9=(w9!==null&&participants[w9])?participants[w9].name:'—';
    const wn10=(w10!==null&&participants[w10])?participants[w10].name:'—';
    const wn11=(w11!==null&&participants[w11])?participants[w11].name:'—';
    const wn12=(w12!==null&&participants[w12])?participants[w12].name:'—';
    
    html += `<div class="bracket-row fourteen-participants-row">
        <div class="bracket-participants-column first-column-fourteen" style="align-self:flex-end;">
            <div class="line-1-1"></div><div class="line-1-2"></div><div class="line-1-3"></div><div class="line-1-4"></div><div class="line-1-5"></div>
            ${renderFullParticipant(p0,0,'1')}${renderFullParticipant(p1,1,'2')}
            ${renderFullParticipant(p2,2,'3')}${renderFullParticipant(p3,3,'4')}
            ${renderFullParticipant(p4,4,'5')}${renderFullParticipant(p5,5,'6')}
            ${renderFullParticipant(p6,6,'7')}${renderFullParticipant(p7,7,'8')}
            ${renderFullParticipant(p8,8,'9')}${renderFullParticipant(p9,9,'10')}
            ${renderFullParticipant(p10,10,'11')}${renderFullParticipant(p11,11,'12')}
        </div>
        <div class="bracket-winner-column second-column-fourteen">
            <div class="line-2-1"></div><div class="line-2-2"></div><div class="line-2-3"></div>
            <div class="participants-fourteen">
                ${renderFullParticipant(p12,12,'13')}${renderFullParticipant(p13,13,'14')}
            </div>
            <div class="winner-wrapper-fourteen">${renderWinner(w1,m1?.result||'',1,0,1,p0?.name||'',p1?.name||'')}</div>
            <div class="winner-wrapper-fourteen">${renderWinner(w2,m2?.result||'',2,2,3,p2?.name||'',p3?.name||'')}</div>
            <div class="winner-wrapper-fourteen">${renderWinner(w3,m3?.result||'',3,4,5,p4?.name||'',p5?.name||'')}</div>
            <div class="winner-wrapper-fourteen">${renderWinner(w4,m4?.result||'',4,6,7,p6?.name||'',p7?.name||'')}</div>
            <div class="winner-wrapper-fourteen">${renderWinner(w5,m5?.result||'',5,8,9,p8?.name||'',p9?.name||'')}</div>
            <div class="winner-wrapper-fourteen">${renderWinner(w6,m6?.result||'',6,10,11,p10?.name||'',p11?.name||'')}</div>
        </div>
        <div class="bracket-winner-column third-column-fourteen">
            <div class="winner-wrapper-fourteen">${renderWinner(w7,m7?.result||'',7,12,13,p12?.name||'',p13?.name||'')}</div>
            <div class="winner-wrapper-fourteen">${renderWinner(w8,m8?.result||'',8,w1,w2,wn1,wn2)}</div>
            <div class="winner-wrapper-fourteen">${renderWinner(w9,m9?.result||'',9,w3,w4,wn3,wn4)}</div>
            <div class="winner-wrapper-fourteen">${renderWinner(w10,m10?.result||'',10,w5,w6,wn5,wn6)}</div>
        </div>
        <div class="bracket-winner-column fourth-column-fourteen">
            <div class="winner-wrapper-fourteen">${renderWinner(w11,m11?.result||'',11,w7,w8,wn7,wn8)}</div>
            <div class="winner-wrapper-fourteen">${renderWinner(w12,m12?.result||'',12,w9,w10,wn9,wn10)}</div>
        </div>
        <div class="bracket-winner-column fifth-column-fourteen">
            ${renderWinner(w13,m13?.result||'',13,w11,w12,wn11,wn12)}
        </div>
    </div>`;
}
// FIFTEEN
else if (bracketType === 'fifteen') {
    const m1=data.match1, m2=data.match2, m3=data.match3, m4=data.match4;
    const m5=data.match5, m6=data.match6, m7=data.match7, m8=data.match8;
    const m9=data.match9, m10=data.match10, m11=data.match11, m12=data.match12;
    const m13=data.match13, m14=data.match14;
    const p0=participants[0],p1=participants[1],p2=participants[2],p3=participants[3];
    const p4=participants[4],p5=participants[5],p6=participants[6],p7=participants[7];
    const p8=participants[8],p9=participants[9],p10=participants[10],p11=participants[11];
    const p12=participants[12],p13=participants[13],p14=participants[14];
    
    const w1=m1?.winner, w2=m2?.winner, w3=m3?.winner, w4=m4?.winner;
    const w5=m5?.winner, w6=m6?.winner, w7=m7?.winner, w8=m8?.winner;
    const w9=m9?.winner, w10=m10?.winner, w11=m11?.winner, w12=m12?.winner;
    const w13=m13?.winner, w14=m14?.winner;
    
    const wn1=(w1!==null&&participants[w1])?participants[w1].name:'—';
    const wn2=(w2!==null&&participants[w2])?participants[w2].name:'—';
    const wn3=(w3!==null&&participants[w3])?participants[w3].name:'—';
    const wn4=(w4!==null&&participants[w4])?participants[w4].name:'—';
    const wn5=(w5!==null&&participants[w5])?participants[w5].name:'—';
    const wn6=(w6!==null&&participants[w6])?participants[w6].name:'—';
    const wn7=(w7!==null&&participants[w7])?participants[w7].name:'—';
    const wn8=(w8!==null&&participants[w8])?participants[w8].name:'—';
    const wn9=(w9!==null&&participants[w9])?participants[w9].name:'—';
    const wn10=(w10!==null&&participants[w10])?participants[w10].name:'—';
    const wn11=(w11!==null&&participants[w11])?participants[w11].name:'—';
    const wn12=(w12!==null&&participants[w12])?participants[w12].name:'—';
    const wn13=(w13!==null&&participants[w13])?participants[w13].name:'—';
    
    html += `<div class="bracket-row fifteen-participants-row">
        <div class="bracket-participants-column first-column-fifteen" style="align-self:flex-end;">
            <div class="line-1-1"></div><div class="line-1-2"></div><div class="line-1-3"></div><div class="line-1-4"></div><div class="line-1-5"></div><div class="line-1-6"></div>
            ${renderFullParticipant(p0,0,'1')}${renderFullParticipant(p1,1,'2')}
            ${renderFullParticipant(p2,2,'3')}${renderFullParticipant(p3,3,'4')}
            ${renderFullParticipant(p4,4,'5')}${renderFullParticipant(p5,5,'6')}
            ${renderFullParticipant(p6,6,'7')}${renderFullParticipant(p7,7,'8')}
            ${renderFullParticipant(p8,8,'9')}${renderFullParticipant(p9,9,'10')}
            ${renderFullParticipant(p10,10,'11')}${renderFullParticipant(p11,11,'12')}
            ${renderFullParticipant(p12,12,'13')}${renderFullParticipant(p13,13,'14')}
        </div>
        <div class="bracket-winner-column second-column-fifteen">
            <div class="line-2-1"></div><div class="line-2-2"></div><div class="line-2-3"></div>
            <div class="participants-fifteen">
                ${renderFullParticipant(p14,14,'15')}
            </div>
            <div class="winner-wrapper-fifteen">${renderWinner(w1,m1?.result||'',1,0,1,p0?.name||'',p1?.name||'')}</div>
            <div class="winner-wrapper-fifteen">${renderWinner(w2,m2?.result||'',2,2,3,p2?.name||'',p3?.name||'')}</div>
            <div class="winner-wrapper-fifteen">${renderWinner(w3,m3?.result||'',3,4,5,p4?.name||'',p5?.name||'')}</div>
            <div class="winner-wrapper-fifteen">${renderWinner(w4,m4?.result||'',4,6,7,p6?.name||'',p7?.name||'')}</div>
            <div class="winner-wrapper-fifteen">${renderWinner(w5,m5?.result||'',5,8,9,p8?.name||'',p9?.name||'')}</div>
            <div class="winner-wrapper-fifteen">${renderWinner(w6,m6?.result||'',6,10,11,p10?.name||'',p11?.name||'')}</div>
            <div class="winner-wrapper-fifteen">${renderWinner(w7,m7?.result||'',7,12,13,p12?.name||'',p13?.name||'')}</div>
        </div>
        <div class="bracket-winner-column third-column-fifteen">
            <div class="winner-wrapper-fifteen">${renderWinner(w8,m8?.result||'',8,14,w1,p14?.name||'',wn1)}</div>
            <div class="winner-wrapper-fifteen">${renderWinner(w9,m9?.result||'',9,w2,w3,wn2,wn3)}</div>
            <div class="winner-wrapper-fifteen">${renderWinner(w10,m10?.result||'',10,w4,w5,wn4,wn5)}</div>
            <div class="winner-wrapper-fifteen">${renderWinner(w11,m11?.result||'',11,w6,w7,wn6,wn7)}</div>
        </div>
        <div class="bracket-winner-column fourth-column-fifteen">
            <div class="winner-wrapper-fifteen">${renderWinner(w12,m12?.result||'',12,w8,w9,wn8,wn9)}</div>
            <div class="winner-wrapper-fifteen">${renderWinner(w13,m13?.result||'',13,w10,w11,wn10,wn11)}</div>
        </div>
        <div class="bracket-winner-column fifth-column-fifteen">
            ${renderWinner(w14,m14?.result||'',14,w12,w13,wn12,wn13)}
        </div>
    </div>`;
}
// SIXTEEN
else if (bracketType === 'sixteen') {
    const m1=data.match1, m2=data.match2, m3=data.match3, m4=data.match4;
    const m5=data.match5, m6=data.match6, m7=data.match7, m8=data.match8;
    const m9=data.match9, m10=data.match10, m11=data.match11, m12=data.match12;
    const m13=data.match13, m14=data.match14, m15=data.match15;
    const p0=participants[0],p1=participants[1],p2=participants[2],p3=participants[3];
    const p4=participants[4],p5=participants[5],p6=participants[6],p7=participants[7];
    const p8=participants[8],p9=participants[9],p10=participants[10],p11=participants[11];
    const p12=participants[12],p13=participants[13],p14=participants[14],p15=participants[15];
    
    const w1=m1?.winner, w2=m2?.winner, w3=m3?.winner, w4=m4?.winner;
    const w5=m5?.winner, w6=m6?.winner, w7=m7?.winner, w8=m8?.winner;
    const w9=m9?.winner, w10=m10?.winner, w11=m11?.winner, w12=m12?.winner;
    const w13=m13?.winner, w14=m14?.winner, w15=m15?.winner;
    
    const wn1=(w1!==null&&participants[w1])?participants[w1].name:'—';
    const wn2=(w2!==null&&participants[w2])?participants[w2].name:'—';
    const wn3=(w3!==null&&participants[w3])?participants[w3].name:'—';
    const wn4=(w4!==null&&participants[w4])?participants[w4].name:'—';
    const wn5=(w5!==null&&participants[w5])?participants[w5].name:'—';
    const wn6=(w6!==null&&participants[w6])?participants[w6].name:'—';
    const wn7=(w7!==null&&participants[w7])?participants[w7].name:'—';
    const wn8=(w8!==null&&participants[w8])?participants[w8].name:'—';
    const wn9=(w9!==null&&participants[w9])?participants[w9].name:'—';
    const wn10=(w10!==null&&participants[w10])?participants[w10].name:'—';
    const wn11=(w11!==null&&participants[w11])?participants[w11].name:'—';
    const wn12=(w12!==null&&participants[w12])?participants[w12].name:'—';
    const wn13=(w13!==null&&participants[w13])?participants[w13].name:'—';
    const wn14=(w14!==null&&participants[w14])?participants[w14].name:'—';
    
    html += `<div class="bracket-row sixteen-participants-row">
        <div class="bracket-participants-column first-column-sixteen" style="align-self:flex-end;">
            <div class="line-1-1"></div><div class="line-1-2"></div><div class="line-1-3"></div><div class="line-1-4"></div><div class="line-1-5"></div><div class="line-1-6"></div><div class="line-1-7"></div>
            ${renderFullParticipant(p0,0,'1')}${renderFullParticipant(p1,1,'2')}
            ${renderFullParticipant(p2,2,'3')}${renderFullParticipant(p3,3,'4')}
            ${renderFullParticipant(p4,4,'5')}${renderFullParticipant(p5,5,'6')}
            ${renderFullParticipant(p6,6,'7')}${renderFullParticipant(p7,7,'8')}
            ${renderFullParticipant(p8,8,'9')}${renderFullParticipant(p9,9,'10')}
            ${renderFullParticipant(p10,10,'11')}${renderFullParticipant(p11,11,'12')}
            ${renderFullParticipant(p12,12,'13')}${renderFullParticipant(p13,13,'14')}
            ${renderFullParticipant(p14,14,'15')}${renderFullParticipant(p15,15,'16')}
        </div>
        <div class="bracket-winner-column second-column-sixteen">
            <div class="line-2-2"></div><div class="line-2-3"></div>
            <div class="winner-wrapper-sixteen">${renderWinner(w1,m1?.result||'',1,0,1,p0?.name||'',p1?.name||'')}</div>
            <div class="winner-wrapper-sixteen">${renderWinner(w2,m2?.result||'',2,2,3,p2?.name||'',p3?.name||'')}</div>
            <div class="winner-wrapper-sixteen">${renderWinner(w3,m3?.result||'',3,4,5,p4?.name||'',p5?.name||'')}</div>
            <div class="winner-wrapper-sixteen">${renderWinner(w4,m4?.result||'',4,6,7,p6?.name||'',p7?.name||'')}</div>
            <div class="winner-wrapper-sixteen">${renderWinner(w5,m5?.result||'',5,8,9,p8?.name||'',p9?.name||'')}</div>
            <div class="winner-wrapper-sixteen">${renderWinner(w6,m6?.result||'',6,10,11,p10?.name||'',p11?.name||'')}</div>
            <div class="winner-wrapper-sixteen">${renderWinner(w7,m7?.result||'',7,12,13,p12?.name||'',p13?.name||'')}</div>
            <div class="winner-wrapper-sixteen">${renderWinner(w8,m8?.result||'',8,14,15,p14?.name||'',p15?.name||'')}</div>
        </div>
        <div class="bracket-winner-column third-column-sixteen">
            <div class="winner-wrapper-sixteen">${renderWinner(w9,m9?.result||'',9,w1,w2,wn1,wn2)}</div>
            <div class="winner-wrapper-sixteen">${renderWinner(w10,m10?.result||'',10,w3,w4,wn3,wn4)}</div>
            <div class="winner-wrapper-sixteen">${renderWinner(w11,m11?.result||'',11,w5,w6,wn5,wn6)}</div>
            <div class="winner-wrapper-sixteen">${renderWinner(w12,m12?.result||'',12,w7,w8,wn7,wn8)}</div>
        </div>
        <div class="bracket-winner-column fourth-column-sixteen">
            <div class="winner-wrapper-sixteen">${renderWinner(w13,m13?.result||'',13,w9,w10,wn9,wn10)}</div>
            <div class="winner-wrapper-sixteen">${renderWinner(w14,m14?.result||'',14,w11,w12,wn11,wn12)}</div>
        </div>
        <div class="bracket-winner-column fifth-column-sixteen">
            ${renderWinner(w15,m15?.result||'',15,w13,w14,wn13,wn14)}
        </div>
    </div>`;
}
// SEVENTEEN
else if (bracketType === 'seventeen') {
    const m1=data.match1, m2=data.match2, m3=data.match3, m4=data.match4;
    const m5=data.match5, m6=data.match6, m7=data.match7, m8=data.match8;
    const m9=data.match9, m10=data.match10, m11=data.match11, m12=data.match12;
    const m13=data.match13, m14=data.match14, m15=data.match15, m16=data.match16;
    const p0=participants[0],p1=participants[1],p2=participants[2],p3=participants[3];
    const p4=participants[4],p5=participants[5],p6=participants[6],p7=participants[7];
    const p8=participants[8],p9=participants[9],p10=participants[10],p11=participants[11];
    const p12=participants[12],p13=participants[13],p14=participants[14],p15=participants[15],p16=participants[16];
    
    const w1=m1?.winner, w2=m2?.winner, w3=m3?.winner, w4=m4?.winner;
    const w5=m5?.winner, w6=m6?.winner, w7=m7?.winner, w8=m8?.winner;
    const w9=m9?.winner, w10=m10?.winner, w11=m11?.winner, w12=m12?.winner;
    const w13=m13?.winner, w14=m14?.winner, w15=m15?.winner, w16=m16?.winner;
    
    const wn1=(w1!==null&&participants[w1])?participants[w1].name:'—';
    const wn2=(w2!==null&&participants[w2])?participants[w2].name:'—';
    const wn3=(w3!==null&&participants[w3])?participants[w3].name:'—';
    const wn4=(w4!==null&&participants[w4])?participants[w4].name:'—';
    const wn5=(w5!==null&&participants[w5])?participants[w5].name:'—';
    const wn6=(w6!==null&&participants[w6])?participants[w6].name:'—';
    const wn7=(w7!==null&&participants[w7])?participants[w7].name:'—';
    const wn8=(w8!==null&&participants[w8])?participants[w8].name:'—';
    const wn9=(w9!==null&&participants[w9])?participants[w9].name:'—';
    const wn10=(w10!==null&&participants[w10])?participants[w10].name:'—';
    const wn11=(w11!==null&&participants[w11])?participants[w11].name:'—';
    const wn12=(w12!==null&&participants[w12])?participants[w12].name:'—';
    const wn13=(w13!==null&&participants[w13])?participants[w13].name:'—';
    const wn14=(w14!==null&&participants[w14])?participants[w14].name:'—';
    const wn15=(w15!==null&&participants[w15])?participants[w15].name:'—';
    
    html += `<div class="bracket-row seventeen-participants-row">
        <div class="bracket-participants-column first-column-seventeen" style="align-self:flex-end;">
            ${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}
            ${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}
            ${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}
            ${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}
            ${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}
            ${renderFullParticipant(p0,0,'1')}${renderFullParticipant(p1,1,'2')}
        </div>
        <div class="bracket-winner-column second-column-seventeen">
            <div class="line-2-1"></div><div class="line-2-2"></div><div class="line-2-3"></div><div class="line-2-4"></div><div class="line-2-5"></div><div class="line-2-6"></div><div class="line-2-7"></div>
            <div class="participants-seventeen">
                ${renderFullParticipant(p2,2,'3')}${renderFullParticipant(p3,3,'4')}
                ${renderFullParticipant(p4,4,'5')}${renderFullParticipant(p5,5,'6')}
                ${renderFullParticipant(p6,6,'7')}${renderFullParticipant(p7,7,'8')}
                ${renderFullParticipant(p8,8,'9')}${renderFullParticipant(p9,9,'10')}
                ${renderFullParticipant(p10,10,'11')}${renderFullParticipant(p11,11,'12')}
                ${renderFullParticipant(p12,12,'13')}${renderFullParticipant(p13,13,'14')}
                ${renderFullParticipant(p14,14,'15')}${renderFullParticipant(p15,15,'16')}
                ${renderFullParticipant(p16,16,'17')}
            </div>
            <div class="winner-wrapper-seventeen">${renderWinner(w1,m1?.result||'',1,0,1,p0?.name||'',p1?.name||'')}</div>
        </div>
        <div class="bracket-winner-column third-column-seventeen">
            <div class="line-3-2"></div><div class="line-3-3"></div>
            <div class="winner-wrapper-seventeen">${renderWinner(w2,m2?.result||'',2,2,3,p2?.name||'',p3?.name||'')}</div>
            <div class="winner-wrapper-seventeen">${renderWinner(w3,m3?.result||'',3,4,5,p4?.name||'',p5?.name||'')}</div>
            <div class="winner-wrapper-seventeen">${renderWinner(w4,m4?.result||'',4,6,7,p6?.name||'',p7?.name||'')}</div>
            <div class="winner-wrapper-seventeen">${renderWinner(w5,m5?.result||'',5,8,9,p8?.name||'',p9?.name||'')}</div>
            <div class="winner-wrapper-seventeen">${renderWinner(w6,m6?.result||'',6,10,11,p10?.name||'',p11?.name||'')}</div>
            <div class="winner-wrapper-seventeen">${renderWinner(w7,m7?.result||'',7,12,13,p12?.name||'',p13?.name||'')}</div>
            <div class="winner-wrapper-seventeen">${renderWinner(w8,m8?.result||'',8,14,15,p14?.name||'',p15?.name||'')}</div>
            <div class="winner-wrapper-seventeen">${renderWinner(w9,m9?.result||'',9,16,w1,p16?.name||'',wn1)}</div>
        </div>
        <div class="bracket-winner-column fourth-column-seventeen">
            <div class="winner-wrapper-seventeen">${renderWinner(w10,m10?.result||'',10,w2,w3,wn2,wn3)}</div>
            <div class="winner-wrapper-seventeen">${renderWinner(w11,m11?.result||'',11,w4,w5,wn4,wn5)}</div>
            <div class="winner-wrapper-seventeen">${renderWinner(w12,m12?.result||'',12,w6,w7,wn6,wn7)}</div>
            <div class="winner-wrapper-seventeen">${renderWinner(w13,m13?.result||'',13,w8,w9,wn8,wn9)}</div>
        </div>
        <div class="bracket-winner-column fifth-column-seventeen">
            <div class="winner-wrapper-seventeen">${renderWinner(w14,m14?.result||'',14,w10,w11,wn10,wn11)}</div>
            <div class="winner-wrapper-seventeen">${renderWinner(w15,m15?.result||'',15,w12,w13,wn12,wn13)}</div>
        </div>
        <div class="bracket-winner-column sixth-column-seventeen">
            ${renderWinner(w16,m16?.result||'',16,w14,w15,wn14,wn15)}
        </div>
    </div>`;
}
// EIGHTEEN
else if (bracketType === 'eighteen') {
    const m1=data.match1, m2=data.match2, m3=data.match3, m4=data.match4;
    const m5=data.match5, m6=data.match6, m7=data.match7, m8=data.match8;
    const m9=data.match9, m10=data.match10, m11=data.match11, m12=data.match12;
    const m13=data.match13, m14=data.match14, m15=data.match15, m16=data.match16, m17=data.match17;
    const p0=participants[0],p1=participants[1],p2=participants[2],p3=participants[3];
    const p4=participants[4],p5=participants[5],p6=participants[6],p7=participants[7];
    const p8=participants[8],p9=participants[9],p10=participants[10],p11=participants[11];
    const p12=participants[12],p13=participants[13],p14=participants[14],p15=participants[15];
    const p16=participants[16],p17=participants[17];
    
    const w1=m1?.winner, w2=m2?.winner, w3=m3?.winner, w4=m4?.winner;
    const w5=m5?.winner, w6=m6?.winner, w7=m7?.winner, w8=m8?.winner;
    const w9=m9?.winner, w10=m10?.winner, w11=m11?.winner, w12=m12?.winner;
    const w13=m13?.winner, w14=m14?.winner, w15=m15?.winner, w16=m16?.winner, w17=m17?.winner;
    
    const wn1=(w1!==null&&participants[w1])?participants[w1].name:'—';
    const wn2=(w2!==null&&participants[w2])?participants[w2].name:'—';
    const wn3=(w3!==null&&participants[w3])?participants[w3].name:'—';
    const wn4=(w4!==null&&participants[w4])?participants[w4].name:'—';
    const wn5=(w5!==null&&participants[w5])?participants[w5].name:'—';
    const wn6=(w6!==null&&participants[w6])?participants[w6].name:'—';
    const wn7=(w7!==null&&participants[w7])?participants[w7].name:'—';
    const wn8=(w8!==null&&participants[w8])?participants[w8].name:'—';
    const wn9=(w9!==null&&participants[w9])?participants[w9].name:'—';
    const wn10=(w10!==null&&participants[w10])?participants[w10].name:'—';
    const wn11=(w11!==null&&participants[w11])?participants[w11].name:'—';
    const wn12=(w12!==null&&participants[w12])?participants[w12].name:'—';
    const wn13=(w13!==null&&participants[w13])?participants[w13].name:'—';
    const wn14=(w14!==null&&participants[w14])?participants[w14].name:'—';
    const wn15=(w15!==null&&participants[w15])?participants[w15].name:'—';
    const wn16=(w16!==null&&participants[w16])?participants[w16].name:'—';
    
    html += `<div class="bracket-row eighteen-participants-row">
        <div class="bracket-participants-column first-column-eighteen" style="align-self:flex-end;">
            ${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}
            ${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}
            ${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}
            ${renderEmptyParticipant()}${renderEmptyParticipant()}${renderEmptyParticipant()}
            ${renderEmptyParticipant()}${renderEmptyParticipant()}
            ${renderFullParticipant(p0,0,'1')}${renderFullParticipant(p1,1,'2')}
            ${renderFullParticipant(p2,2,'3')}${renderFullParticipant(p3,3,'4')}
        </div>
        <div class="bracket-winner-column second-column-eighteen">
            <div class="line-2-1"></div><div class="line-2-2"></div><div class="line-2-3"></div><div class="line-2-4"></div><div class="line-2-5"></div><div class="line-2-6"></div><div class="line-2-7"></div>
            <div class="participants-eighteen">
                ${renderFullParticipant(p4,4,'5')}${renderFullParticipant(p5,5,'6')}
                ${renderFullParticipant(p6,6,'7')}${renderFullParticipant(p7,7,'8')}
                ${renderFullParticipant(p8,8,'9')}${renderFullParticipant(p9,9,'10')}
                ${renderFullParticipant(p10,10,'11')}${renderFullParticipant(p11,11,'12')}
                ${renderFullParticipant(p12,12,'13')}${renderFullParticipant(p13,13,'14')}
                ${renderFullParticipant(p14,14,'15')}${renderFullParticipant(p15,15,'16')}
                ${renderFullParticipant(p16,16,'17')}${renderFullParticipant(p17,17,'18')}
            </div>
            <div class="winner-wrapper-eighteen">${renderWinner(w1,m1?.result||'',1,0,1,p0?.name||'',p1?.name||'')}</div>
            <div class="winner-wrapper-eighteen">${renderWinner(w2,m2?.result||'',2,2,3,p2?.name||'',p3?.name||'')}</div>
        </div>
        <div class="bracket-winner-column third-column-eighteen">
            <div class="line-3-2"></div><div class="line-3-3"></div>
            <div class="winner-wrapper-eighteen">${renderWinner(w3,m3?.result||'',3,4,5,p4?.name||'',p5?.name||'')}</div>
            <div class="winner-wrapper-eighteen">${renderWinner(w4,m4?.result||'',4,6,7,p6?.name||'',p7?.name||'')}</div>
            <div class="winner-wrapper-eighteen">${renderWinner(w5,m5?.result||'',5,8,9,p8?.name||'',p9?.name||'')}</div>
            <div class="winner-wrapper-eighteen">${renderWinner(w6,m6?.result||'',6,10,11,p10?.name||'',p11?.name||'')}</div>
            <div class="winner-wrapper-eighteen">${renderWinner(w7,m7?.result||'',7,12,13,p12?.name||'',p13?.name||'')}</div>
            <div class="winner-wrapper-eighteen">${renderWinner(w8,m8?.result||'',8,14,15,p14?.name||'',p15?.name||'')}</div>
            <div class="winner-wrapper-eighteen">${renderWinner(w9,m9?.result||'',9,16,17,p16?.name||'',p17?.name||'')}</div>
        </div>
        <div class="bracket-winner-column fourth-column-eighteen">
            <div class="winner-wrapper-eighteen">${renderWinner(w10,m10?.result||'',10,w3,w4,wn3,wn4)}</div>
            <div class="winner-wrapper-eighteen">${renderWinner(w11,m11?.result||'',11,w5,w6,wn5,wn6)}</div>
            <div class="winner-wrapper-eighteen">${renderWinner(w12,m12?.result||'',12,w7,w8,wn7,wn8)}</div>
            <div class="winner-wrapper-eighteen">${renderWinner(w13,m13?.result||'',13,w9,w1,wn9,wn1)}</div>
        </div>
        <div class="bracket-winner-column fifth-column-eighteen">
            <div class="winner-wrapper-eighteen">${renderWinner(w14,m14?.result||'',14,w10,w11,wn10,wn11)}</div>
            <div class="winner-wrapper-eighteen">${renderWinner(w15,m15?.result||'',15,w12,w13,wn12,wn13)}</div>
        </div>
        <div class="bracket-winner-column sixth-column-eighteen">
            ${renderWinner(w16,m16?.result||'',16,w14,w15,wn14,wn15)}
        </div>
    </div>`;
}
    html += `</div></div>`;
    container.innerHTML = html;
    // Выравниваем ширину .full-participant в каждой колонке
setTimeout(() => {
    container.querySelectorAll('.bracket-participants-column').forEach(column => {
        const cards = column.querySelectorAll('.full-participant');
        if (cards.length === 0) return;
        
        // Сбрасываем фиксированную ширину
        cards.forEach(card => {
            card.style.width = 'auto';
            card.style.minWidth = '0';
            card.style.maxWidth = 'none';
        });
        
        // Находим максимальную ширину
        let maxWidth = 0;
        cards.forEach(card => {
            const width = card.getBoundingClientRect().width;
            if (width > maxWidth) maxWidth = width;
        });
        
        // Устанавливаем одинаковую ширину
        cards.forEach(card => {
            card.style.width = maxWidth + 'px';
            card.style.minWidth = maxWidth + 'px';
            card.style.flexShrink = '0';
        });
    });
}, 50);
}
    
    

// ========== ФУНКЦИЯ: renderTournamentBracket ==========
function renderTournamentBracket() {
    console.log('=== renderTournamentBracket START ===');
    
    const ageGroupSelect = document.getElementById('bracketAgeGroupSelect');
    const weightSelect = document.getElementById('bracketWeightSelect');
    const container = document.getElementById('brackets-container');
    
    console.log('ageGroupSelect.value:', ageGroupSelect ? ageGroupSelect.value : 'null');
    console.log('weightSelect.value:', weightSelect ? weightSelect.value : 'null');
    console.log('allCards.length:', allCards ? allCards.length : 'allCards not defined');

    if (!container || !ageGroupSelect || !weightSelect) return;
    const selectedAgeGroup = ageGroupSelect.value;
    const selectedWeight = weightSelect.value;
    if (!selectedAgeGroup || !selectedWeight) {
        container.innerHTML = '<p style="text-align: center; padding: 40px;">Выберите возрастную группу и весовую категорию</p>';
        return;
    }
    
    let athletes = allCards.filter(card => card.dataset.ageGroup === selectedAgeGroup && card.dataset.weightCategory === selectedWeight);
    console.log('Найдено спортсменов:', athletes.length);
    athletes.forEach(a => console.log('  -', a.dataset.fio));
    
    if (athletes.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 40px;">Нет спортсменов в этой возрастной и весовой категории</p>';
        return;
    }
    
    // Сортируем по номеру спортсмена
    athletes.sort((a, b) => {
        const numA = parseInt(a.dataset.athleteNumber) || 0;
        const numB = parseInt(b.dataset.athleteNumber) || 0;
        return numA - numB;
    });
    
    const participantCount = athletes.length;
    const bracketKey = `${selectedAgeGroup}_${selectedWeight}`;
    
    // Загружаем сохранённые результаты для этого ключа
    const savedData = bracketsData[bracketKey];
    
    let bracketData = {
        key: bracketKey,
        ageGroup: selectedAgeGroup,
        weight: selectedWeight,
        participants: athletes.map((p, idx) => ({
            id: idx,
            number: p.dataset.athleteNumber,
            name: p.dataset.fio,
            birthdate: p.dataset.birthdate,
            city: p.dataset.city,
            sportsOrg: p.dataset.sportsOrg,
            rank: p.dataset.rank
        }))
    };
    
    if (participantCount === 1) {
        bracketData.type = 'single';
} else if (participantCount === 2) {
        bracketData.type = 'final';
        if (savedData && savedData.final && savedData.final.participant1 !== undefined) {
            bracketData.final = savedData.final;
        } else {
            bracketData.final = { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
        }
} else if (participantCount === 3) {
        bracketData.type = 'three';
        if (savedData) {
            bracketData.semiFinal = savedData.semiFinal || { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
            bracketData.final = savedData.final || { matchId: 2, participant1: null, participant2: 2, winner: null, result: '', date: '' };
        } else {
            bracketData.semiFinal = { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
            bracketData.final = { matchId: 2, participant1: null, participant2: 2, winner: null, result: '', date: '' };
        }
} else if (participantCount === 4) {
        bracketData.type = 'full';
        if (savedData && savedData.semiFinals && savedData.semiFinals.length === 2) {
            let semiValid = true;
            for (let i = 0; i < savedData.semiFinals.length; i++) {
                if (savedData.semiFinals[i].participant1 === undefined || 
                    savedData.semiFinals[i].participant2 === undefined) {
                    semiValid = false;
                    break;
                }
            }
            if (semiValid) {
                bracketData.semiFinals = savedData.semiFinals;
            } else {
                bracketData.semiFinals = [
                    { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' },
                    { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' }
                ];
            }
            bracketData.final = savedData.final || { matchId: 3, participant1: null, participant2: null, winner: null, result: '', date: '' };
        } else {
            bracketData.semiFinals = [
                { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' },
                { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' }
            ];
            bracketData.final = { matchId: 3, participant1: null, participant2: null, winner: null, result: '', date: '' };
        }
} else if (participantCount === 5) {
        bracketData.type = 'five';
        if (savedData) {
            bracketData.match1 = savedData.match1 || { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
            bracketData.match2 = savedData.match2 || { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
            bracketData.match3 = savedData.match3 || { matchId: 3, participant1: null, participant2: 4, winner: null, result: '', date: '' };
            bracketData.match4 = savedData.match4 || { matchId: 4, participant1: null, participant2: null, winner: null, result: '', date: '' };
        } else {
            bracketData.match1 = { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
            bracketData.match2 = { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
            bracketData.match3 = { matchId: 3, participant1: null, participant2: 4, winner: null, result: '', date: '' };
            bracketData.match4 = { matchId: 4, participant1: null, participant2: null, winner: null, result: '', date: '' };
        }
} else if (participantCount === 6) {
        bracketData.type = 'six';
        if (savedData) {
            bracketData.match1 = savedData.match1 || { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
            bracketData.match2 = savedData.match2 || { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
            bracketData.match3 = savedData.match3 || { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
            bracketData.match4 = savedData.match4 || { matchId: 4, participant1: null, participant2: null, winner: null, result: '', date: '' };
            bracketData.match5 = savedData.match5 || { matchId: 5, participant1: null, participant2: null, winner: null, result: '', date: '' };
        } else {
            bracketData.match1 = { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
            bracketData.match2 = { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
            bracketData.match3 = { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
            bracketData.match4 = { matchId: 4, participant1: null, participant2: null, winner: null, result: '', date: '' };
            bracketData.match5 = { matchId: 5, participant1: null, participant2: null, winner: null, result: '', date: '' };
        }
} else if (participantCount === 7) {
        bracketData.type = 'seven';
        if (savedData) {
            bracketData.match1 = savedData.match1 || { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
            bracketData.match2 = savedData.match2 || { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
            bracketData.match3 = savedData.match3 || { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
            bracketData.match4 = savedData.match4 || { matchId: 4, participant1: 6, participant2: null, winner: null, result: '', date: '' };
            bracketData.match5 = savedData.match5 || { matchId: 5, participant1: null, participant2: null, winner: null, result: '', date: '' };
            bracketData.match6 = savedData.match6 || { matchId: 6, participant1: null, participant2: null, winner: null, result: '', date: '' };
        } else {
            bracketData.match1 = { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
            bracketData.match2 = { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
            bracketData.match3 = { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
            bracketData.match4 = { matchId: 4, participant1: 6, participant2: null, winner: null, result: '', date: '' };
            bracketData.match5 = { matchId: 5, participant1: null, participant2: null, winner: null, result: '', date: '' };
            bracketData.match6 = { matchId: 6, participant1: null, participant2: null, winner: null, result: '', date: '' };
        }
} else if (participantCount === 8) {
        bracketData.type = 'eight';
        if (savedData) {
            bracketData.match1 = savedData.match1 || { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
            bracketData.match2 = savedData.match2 || { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
            bracketData.match3 = savedData.match3 || { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
            bracketData.match4 = savedData.match4 || { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
            bracketData.match5 = savedData.match5 || { matchId: 5, participant1: null, participant2: null, winner: null, result: '', date: '' };
            bracketData.match6 = savedData.match6 || { matchId: 6, participant1: null, participant2: null, winner: null, result: '', date: '' };
            bracketData.match7 = savedData.match7 || { matchId: 7, participant1: null, participant2: null, winner: null, result: '', date: '' };
        } else {
            bracketData.match1 = { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
            bracketData.match2 = { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
            bracketData.match3 = { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
            bracketData.match4 = { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
            bracketData.match5 = { matchId: 5, participant1: null, participant2: null, winner: null, result: '', date: '' };
            bracketData.match6 = { matchId: 6, participant1: null, participant2: null, winner: null, result: '', date: '' };
            bracketData.match7 = { matchId: 7, participant1: null, participant2: null, winner: null, result: '', date: '' };
        }
} else if (participantCount === 9) {
        bracketData.type = 'nine';
        if (savedData) {
            bracketData.match1 = savedData.match1 || { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
            bracketData.match2 = savedData.match2 || { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
            bracketData.match3 = savedData.match3 || { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
            bracketData.match4 = savedData.match4 || { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
            bracketData.match5 = savedData.match5 || { matchId: 5, participant1: 8, participant2: null, winner: null, result: '', date: '' };
            bracketData.match6 = savedData.match6 || { matchId: 6, participant1: null, participant2: null, winner: null, result: '', date: '' };
            bracketData.match7 = savedData.match7 || { matchId: 7, participant1: null, participant2: null, winner: null, result: '', date: '' };
            bracketData.match8 = savedData.match8 || { matchId: 8, participant1: null, participant2: null, winner: null, result: '', date: '' };
        } else {
            bracketData.match1 = { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
            bracketData.match2 = { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
            bracketData.match3 = { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
            bracketData.match4 = { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
            bracketData.match5 = { matchId: 5, participant1: 8, participant2: null, winner: null, result: '', date: '' };
            bracketData.match6 = { matchId: 6, participant1: null, participant2: null, winner: null, result: '', date: '' };
            bracketData.match7 = { matchId: 7, participant1: null, participant2: null, winner: null, result: '', date: '' };
            bracketData.match8 = { matchId: 8, participant1: null, participant2: null, winner: null, result: '', date: '' };
        }
} else if (participantCount === 10) {
    bracketData.type = 'ten';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (participantCount === 11) {
    bracketData.type = 'eleven';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: 10, participant2: null, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match10 = (savedData && savedData.match10) ? savedData.match10 : { matchId: 10, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (participantCount === 12) {
    bracketData.type = 'twelve';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: 10, participant2: 11, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match10 = (savedData && savedData.match10) ? savedData.match10 : { matchId: 10, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match11 = (savedData && savedData.match11) ? savedData.match11 : { matchId: 11, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (participantCount === 13) {
    bracketData.type = 'thirteen';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: 10, participant2: 11, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: 12, participant2: null, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match10 = (savedData && savedData.match10) ? savedData.match10 : { matchId: 10, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match11 = (savedData && savedData.match11) ? savedData.match11 : { matchId: 11, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match12 = (savedData && savedData.match12) ? savedData.match12 : { matchId: 12, participant1: null, participant2: null, winner: null, result: '', date: '' };
}   else if (participantCount === 14) {
    bracketData.type = 'fourteen';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: 10, participant2: 11, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: 12, participant2: 13, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match10 = (savedData && savedData.match10) ? savedData.match10 : { matchId: 10, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match11 = (savedData && savedData.match11) ? savedData.match11 : { matchId: 11, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match12 = (savedData && savedData.match12) ? savedData.match12 : { matchId: 12, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match13 = (savedData && savedData.match13) ? savedData.match13 : { matchId: 13, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (participantCount === 15) {
    bracketData.type = 'fifteen';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: 10, participant2: 11, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: 12, participant2: 13, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: 14, participant2: null, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match10 = (savedData && savedData.match10) ? savedData.match10 : { matchId: 10, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match11 = (savedData && savedData.match11) ? savedData.match11 : { matchId: 11, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match12 = (savedData && savedData.match12) ? savedData.match12 : { matchId: 12, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match13 = (savedData && savedData.match13) ? savedData.match13 : { matchId: 13, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match14 = (savedData && savedData.match14) ? savedData.match14 : { matchId: 14, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (participantCount === 16) {
    bracketData.type = 'sixteen';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: 10, participant2: 11, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: 12, participant2: 13, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: 14, participant2: 15, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match10 = (savedData && savedData.match10) ? savedData.match10 : { matchId: 10, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match11 = (savedData && savedData.match11) ? savedData.match11 : { matchId: 11, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match12 = (savedData && savedData.match12) ? savedData.match12 : { matchId: 12, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match13 = (savedData && savedData.match13) ? savedData.match13 : { matchId: 13, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match14 = (savedData && savedData.match14) ? savedData.match14 : { matchId: 14, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match15 = (savedData && savedData.match15) ? savedData.match15 : { matchId: 15, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (participantCount === 17) {
    bracketData.type = 'seventeen';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: 10, participant2: 11, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: 12, participant2: 13, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: 14, participant2: 15, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: 16, participant2: null, winner: null, result: '', date: '' };
    bracketData.match10 = (savedData && savedData.match10) ? savedData.match10 : { matchId: 10, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match11 = (savedData && savedData.match11) ? savedData.match11 : { matchId: 11, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match12 = (savedData && savedData.match12) ? savedData.match12 : { matchId: 12, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match13 = (savedData && savedData.match13) ? savedData.match13 : { matchId: 13, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match14 = (savedData && savedData.match14) ? savedData.match14 : { matchId: 14, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match15 = (savedData && savedData.match15) ? savedData.match15 : { matchId: 15, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match16 = (savedData && savedData.match16) ? savedData.match16 : { matchId: 16, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (participantCount === 18) {
    bracketData.type = 'eighteen';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: 10, participant2: 11, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: 12, participant2: 13, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: 14, participant2: 15, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: 16, participant2: 17, winner: null, result: '', date: '' };
    bracketData.match10 = (savedData && savedData.match10) ? savedData.match10 : { matchId: 10, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match11 = (savedData && savedData.match11) ? savedData.match11 : { matchId: 11, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match12 = (savedData && savedData.match12) ? savedData.match12 : { matchId: 12, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match13 = (savedData && savedData.match13) ? savedData.match13 : { matchId: 13, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match14 = (savedData && savedData.match14) ? savedData.match14 : { matchId: 14, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match15 = (savedData && savedData.match15) ? savedData.match15 : { matchId: 15, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match16 = (savedData && savedData.match16) ? savedData.match16 : { matchId: 16, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match17 = (savedData && savedData.match17) ? savedData.match17 : { matchId: 17, participant1: null, participant2: null, winner: null, result: '', date: '' };
}

else {
    bracketData.type = 'full';
    bracketData.semiFinals = [
        { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' },
        { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' }
    ];
    bracketData.final = { matchId: 3, participant1: null, participant2: null, winner: null, result: '', date: '' };
}
    
    console.log('bracketData перед renderBracketHTML:', bracketData);
    console.log('bracketData.participants:', bracketData.participants);
    renderBracketHTML(container, bracketData, bracketKey);
    setTimeout(() => {
    fixWinnerBoxWidth();
}, 100);
}

// ========== ОТОБРАЖЕНИЕ ВСЕХ ГРАФИКОВ НА ОСНОВЕ СПОРТСМЕНОВ ==========
function renderAllBrackets() {
    const container = document.getElementById('brackets-container');
    if (!container) return;
    container.innerHTML = '';
    if (allCards.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:40px;">Нет добавленных спортсменов</p>';
        return;
    }
    const genderOrder = [
        "Девушки 13-14 лет", "Девушки 15-16 лет", "Юниорки 17-18 лет", "Юниорки 19-22 года", "Женщины 19-40 лет",
        "Юноши 13-14 лет", "Юноши 15-16 лет", "Юниоры 17-18 лет", "Юниоры 19-22 года", "Мужчины 19-40 лет"
    ];
    // Группируем спортсменов по возрастным и весовым категориям
    const grouped = {};
    allCards.forEach(card => {
        const ag = card.dataset.ageGroup;
        const w = card.dataset.weightCategory;
        if (!ag || !w) return;
        if (!grouped[ag]) grouped[ag] = {};
        if (!grouped[ag][w]) grouped[ag][w] = [];
        grouped[ag][w].push(card);
    });
    const sortedAgeGroups = Object.keys(grouped).sort((a, b) => genderOrder.indexOf(a) - genderOrder.indexOf(b));
    if (sortedAgeGroups.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:40px;">Нет данных для построения графиков</p>';
        return;
    }
    let currentPage = null;
    let usedHeight = 0;
    const maxPageHeight = 842;
    const pagePadding = 70;
    const titleHeight = 40;
    const subtitleHeight = 30;
    const bracketHeight = 300;
    const tableGap = 20;
    sortedAgeGroups.forEach(ageGroup => {
        const weights = Object.keys(grouped[ageGroup]).sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0));
        weights.forEach((weight, wIdx) => {
            const athletes = grouped[ageGroup][weight];
            if (athletes.length === 0) return;
            const estimatedHeight = subtitleHeight + (athletes.length <= 2 ? 100 : athletes.length <= 4 ? 180 : bracketHeight) + tableGap + (wIdx === 0 ? titleHeight : 0);
            if (!currentPage || usedHeight + estimatedHeight > maxPageHeight - pagePadding) {
                currentPage = document.createElement('div');
                currentPage.className = 'reglament-page-sheet';
                currentPage.style.cssText = 'width:595px;min-height:842px;margin:0 auto 10px;padding:50px 25px 20px;background:#fff;box-shadow:0 0 10px rgba(0,0,0,0.1);box-sizing:border-box;';
                container.appendChild(currentPage);
                usedHeight = 0;
            }
            // Заголовок возрастной группы
            if (wIdx === 0) {
                const ageTitle = document.createElement('h2');
                ageTitle.textContent = ageGroup.toUpperCase();
                ageTitle.style.cssText = 'text-align:center;font-size:16px;color:#000744;margin:0 0 15px;';
                currentPage.appendChild(ageTitle);
                usedHeight += titleHeight;
            }
            // Подзаголовок
            const subTitle = document.createElement('h3');
            subTitle.textContent = `Весовая категория: ${weight}`;
            subTitle.style.cssText = 'text-align:center;font-size:14px;color:#000744;margin:0 0 10px;';
            currentPage.appendChild(subTitle);
            // Сортируем по номеру
            athletes.sort((a, b) => (parseInt(a.dataset.athleteNumber) || 0) - (parseInt(b.dataset.athleteNumber) || 0)); 
            // Формируем данные для графика
            const bracketKey = `${ageGroup}_${weight}`;
            const savedData = bracketsData[bracketKey]; 
const participants = athletes.map((p, idx) => ({
    id: idx,
    number: p.dataset.athleteNumber,
    name: p.dataset.fio,
    birthdate: p.dataset.birthdate,
    city: p.dataset.city,
    sportsOrg: p.dataset.sportsOrg,
    otherOrg: p.dataset.otherOrg || '',
    rank: p.dataset.rank
}));
            const count = participants.length;
            let bracketData = {
                key: bracketKey,
                ageGroup: ageGroup,
                weight: weight,
                participants: participants
            };
// Определяем тип сетки
if (count === 1) {
                bracketData.type = 'single';
} else if (count === 2) {
                bracketData.type = 'final';
                bracketData.final = (savedData && savedData.final) ? savedData.final : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
} else if (count === 3) {
                bracketData.type = 'three';
                bracketData.semiFinal = (savedData && savedData.semiFinal) ? savedData.semiFinal : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
                bracketData.final = (savedData && savedData.final) ? savedData.final : { matchId: 2, participant1: null, participant2: 2, winner: null, result: '', date: '' };
} else if (count === 4) {
                bracketData.type = 'full';
                bracketData.semiFinals = (savedData && savedData.semiFinals) ? savedData.semiFinals : [
                    { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' },
                    { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' }
                ];
                bracketData.final = (savedData && savedData.final) ? savedData.final : { matchId: 3, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (count === 5) {
    bracketData.type = 'five';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: null, participant2: 4, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (count === 6) {
    bracketData.type = 'six';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (count === 7) {
    bracketData.type = 'seven';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: null, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (count === 8) {
    bracketData.type = 'eight';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (count === 9) {
    bracketData.type = 'nine';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: null, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (count === 10) {
    bracketData.type = 'ten';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (count === 10) {
    bracketData.type = 'ten';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (count === 11) {
    bracketData.type = 'eleven';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: 10, participant2: null, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match10 = (savedData && savedData.match10) ? savedData.match10 : { matchId: 10, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (count === 12) {
    bracketData.type = 'twelve';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: 10, participant2: 11, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match10 = (savedData && savedData.match10) ? savedData.match10 : { matchId: 10, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match11 = (savedData && savedData.match11) ? savedData.match11 : { matchId: 11, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (count === 13) {
    bracketData.type = 'thirteen';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: 10, participant2: 11, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: 12, participant2: null, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match10 = (savedData && savedData.match10) ? savedData.match10 : { matchId: 10, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match11 = (savedData && savedData.match11) ? savedData.match11 : { matchId: 11, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match12 = (savedData && savedData.match12) ? savedData.match12 : { matchId: 12, participant1: null, participant2: null, winner: null, result: '', date: '' };
}  else if (count === 14) {
    bracketData.type = 'fourteen';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: 10, participant2: 11, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: 12, participant2: 13, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match10 = (savedData && savedData.match10) ? savedData.match10 : { matchId: 10, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match11 = (savedData && savedData.match11) ? savedData.match11 : { matchId: 11, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match12 = (savedData && savedData.match12) ? savedData.match12 : { matchId: 12, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match13 = (savedData && savedData.match13) ? savedData.match13 : { matchId: 13, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (count === 15) {
    bracketData.type = 'fifteen';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: 10, participant2: 11, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: 12, participant2: 13, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: 14, participant2: null, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match10 = (savedData && savedData.match10) ? savedData.match10 : { matchId: 10, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match11 = (savedData && savedData.match11) ? savedData.match11 : { matchId: 11, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match12 = (savedData && savedData.match12) ? savedData.match12 : { matchId: 12, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match13 = (savedData && savedData.match13) ? savedData.match13 : { matchId: 13, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match14 = (savedData && savedData.match14) ? savedData.match14 : { matchId: 14, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (count === 16) {
    bracketData.type = 'sixteen';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: 10, participant2: 11, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: 12, participant2: 13, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: 14, participant2: 15, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match10 = (savedData && savedData.match10) ? savedData.match10 : { matchId: 10, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match11 = (savedData && savedData.match11) ? savedData.match11 : { matchId: 11, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match12 = (savedData && savedData.match12) ? savedData.match12 : { matchId: 12, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match13 = (savedData && savedData.match13) ? savedData.match13 : { matchId: 13, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match14 = (savedData && savedData.match14) ? savedData.match14 : { matchId: 14, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match15 = (savedData && savedData.match15) ? savedData.match15 : { matchId: 15, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (count === 17) {
    bracketData.type = 'seventeen';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: 10, participant2: 11, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: 12, participant2: 13, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: 14, participant2: 15, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: 16, participant2: null, winner: null, result: '', date: '' };
    bracketData.match10 = (savedData && savedData.match10) ? savedData.match10 : { matchId: 10, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match11 = (savedData && savedData.match11) ? savedData.match11 : { matchId: 11, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match12 = (savedData && savedData.match12) ? savedData.match12 : { matchId: 12, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match13 = (savedData && savedData.match13) ? savedData.match13 : { matchId: 13, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match14 = (savedData && savedData.match14) ? savedData.match14 : { matchId: 14, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match15 = (savedData && savedData.match15) ? savedData.match15 : { matchId: 15, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match16 = (savedData && savedData.match16) ? savedData.match16 : { matchId: 16, participant1: null, participant2: null, winner: null, result: '', date: '' };
} else if (count === 18) {
    bracketData.type = 'eighteen';
    bracketData.match1 = (savedData && savedData.match1) ? savedData.match1 : { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' };
    bracketData.match2 = (savedData && savedData.match2) ? savedData.match2 : { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' };
    bracketData.match3 = (savedData && savedData.match3) ? savedData.match3 : { matchId: 3, participant1: 4, participant2: 5, winner: null, result: '', date: '' };
    bracketData.match4 = (savedData && savedData.match4) ? savedData.match4 : { matchId: 4, participant1: 6, participant2: 7, winner: null, result: '', date: '' };
    bracketData.match5 = (savedData && savedData.match5) ? savedData.match5 : { matchId: 5, participant1: 8, participant2: 9, winner: null, result: '', date: '' };
    bracketData.match6 = (savedData && savedData.match6) ? savedData.match6 : { matchId: 6, participant1: 10, participant2: 11, winner: null, result: '', date: '' };
    bracketData.match7 = (savedData && savedData.match7) ? savedData.match7 : { matchId: 7, participant1: 12, participant2: 13, winner: null, result: '', date: '' };
    bracketData.match8 = (savedData && savedData.match8) ? savedData.match8 : { matchId: 8, participant1: 14, participant2: 15, winner: null, result: '', date: '' };
    bracketData.match9 = (savedData && savedData.match9) ? savedData.match9 : { matchId: 9, participant1: 16, participant2: 17, winner: null, result: '', date: '' };
    bracketData.match10 = (savedData && savedData.match10) ? savedData.match10 : { matchId: 10, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match11 = (savedData && savedData.match11) ? savedData.match11 : { matchId: 11, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match12 = (savedData && savedData.match12) ? savedData.match12 : { matchId: 12, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match13 = (savedData && savedData.match13) ? savedData.match13 : { matchId: 13, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match14 = (savedData && savedData.match14) ? savedData.match14 : { matchId: 14, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match15 = (savedData && savedData.match15) ? savedData.match15 : { matchId: 15, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match16 = (savedData && savedData.match16) ? savedData.match16 : { matchId: 16, participant1: null, participant2: null, winner: null, result: '', date: '' };
    bracketData.match17 = (savedData && savedData.match17) ? savedData.match17 : { matchId: 17, participant1: null, participant2: null, winner: null, result: '', date: '' };
}

else {
    bracketData.type = 'full';
    bracketData.semiFinals = [
        { matchId: 1, participant1: 0, participant2: 1, winner: null, result: '', date: '' },
        { matchId: 2, participant1: 2, participant2: 3, winner: null, result: '', date: '' }
    ];
    bracketData.final = { matchId: 3, participant1: null, participant2: null, winner: null, result: '', date: '' };
}           
            // Контейнер для графика
            const bracketDiv = document.createElement('div');
            bracketDiv.style.cssText = 'margin-bottom:20px;overflow-x:auto;';
            currentPage.appendChild(bracketDiv);
            renderBracketHTML(bracketDiv, bracketData, bracketKey);
            setTimeout(() => {
    fixWinnerBoxWidth();
}, 100);
            usedHeight += estimatedHeight;
        });
    });
}

function fixWinnerBoxWidth() {
    document.querySelectorAll('.seventeen-participants-row, .eighteen-participants-row').forEach(row => {
        if (row.dataset.fixed === 'true') return;
        row.dataset.fixed = 'true';
        
        const firstColumn = row.querySelector('.bracket-participants-column');
        const secondColumn = row.querySelector('[class*="second-column"]');
        const winnerBoxes = secondColumn ? secondColumn.querySelectorAll('.winner-box') : [];
        
        if (!firstColumn || !secondColumn || winnerBoxes.length === 0) return;
        
        const firstColRight = firstColumn.getBoundingClientRect().right;
        const secondColRight = secondColumn.getBoundingClientRect().right;
        const secondColLeft = secondColumn.getBoundingClientRect().left;
        const newWidth = secondColRight - firstColRight;
        const marginLeft = firstColRight - secondColLeft;
        
        winnerBoxes.forEach(box => {
            box.style.width = newWidth + 'px';
            box.style.minWidth = newWidth + 'px';
            box.style.maxWidth = newWidth + 'px';
            box.style.marginLeft = marginLeft + 'px';
        });
    });
}

function saveMatchResult(bracketKey, matchId, winnerId, result, date, bracketType, participantCount) {
        console.log('=== saveMatchResult called ===');
        console.log('bracketKey:', bracketKey);
        console.log('matchId:', matchId);
        console.log('winnerId:', winnerId);
        console.log('result:', result);
        console.log('participantCount:', participantCount);
        let existingData = bracketsData[bracketKey] || { semiFinals: [], final: null };
        if (!existingData.semiFinals) existingData.semiFinals = [];
if (participantCount === 2) {
            existingData.final = {
                matchId: matchId,
                participant1: 0,
                participant2: 1,
                winner: winnerId,
                result: result,
                date: date
            };
            console.log('Сохранение как ФИНАЛ для 2 участников');
} else if (participantCount === 3) {
            if (matchId === 1) {
                // Полуфинал (между 1 и 2)
                existingData.semiFinal = {
                    matchId: 1,
                    participant1: 0,
                    participant2: 1,
                    winner: winnerId,
                    result: result,
                    date: date
                };
                console.log('Сохранение как ПОЛУФИНАЛ для 3 участников');
            } else if (matchId === 2) {
                // Финал (между победителем полуфинала и участником 3)
                const semiWinnerId = existingData.semiFinal ? existingData.semiFinal.winner : null;
                existingData.final = {
                    matchId: 2,
                    participant1: semiWinnerId,
                    participant2: 2,
                    winner: winnerId,
                    result: result,
                    date: date
                };
                console.log('Сохранение как ФИНАЛ для 3 участников');
            }
} else if (participantCount === 4) {
            if (matchId === 1 || matchId === 2) {
                // Полуфинал
                let semiExists = false;
                for (let i = 0; i < existingData.semiFinals.length; i++) {
                    if (existingData.semiFinals[i].matchId === matchId) {
                        existingData.semiFinals[i] = {
                            matchId: matchId,
                            participant1: existingData.semiFinals[i].participant1,
                            participant2: existingData.semiFinals[i].participant2,
                            winner: winnerId,
                            result: result,
                            date: date
                        };
                        semiExists = true;
                        break;
                    }
                }
                if (!semiExists) {
                    const participant1 = (matchId === 1) ? 0 : 2;
                    const participant2 = (matchId === 1) ? 1 : 3;
                    existingData.semiFinals.push({
                        matchId: matchId,
                        participant1: participant1,
                        participant2: participant2,
                        winner: winnerId,
                        result: result,
                        date: date
                    });
                }
                console.log('Сохранение как ПОЛУФИНАЛ для 4 участников');
            } else if (matchId === 3) {
                // Финал
                const semi1 = existingData.semiFinals.find(m => m.matchId === 1);
                const semi2 = existingData.semiFinals.find(m => m.matchId === 2);
                
                const winner1Id = semi1 ? semi1.winner : null;
                const winner2Id = semi2 ? semi2.winner : null;
                
                existingData.final = {
                    matchId: 3,
                    participant1: winner1Id,
                    participant2: winner2Id,
                    winner: winnerId,
                    result: result,
                    date: date
                };
                console.log('Сохранение как ФИНАЛ для 4 участников');
            }
} else if (participantCount === 5) {
            if (matchId === 1) {
                existingData.match1 = {
                    matchId: 1,
                    participant1: 0,
                    participant2: 1,
                    winner: winnerId,
                    result: result,
                    date: date
                };
                console.log('Сохранение как МАТЧ 1 для 5 участников (1 vs 2)');
            } else if (matchId === 2) {
                existingData.match2 = {
                    matchId: 2,
                    participant1: 2,
                    participant2: 3,
                    winner: winnerId,
                    result: result,
                    date: date
                };
                console.log('Сохранение как МАТЧ 2 для 5 участников (3 vs 4)');
            } else if (matchId === 3) {
                const winner1Id = existingData.match1 ? existingData.match1.winner : null;
                existingData.match3 = {
                    matchId: 3,
                    participant1: winner1Id,
                    participant2: 4,
                    winner: winnerId,
                    result: result,
                    date: date
                };
                console.log('Сохранение как МАТЧ 3 для 5 участников (победитель 1-2 vs 5)');
            } else if (matchId === 4) {
                const winner2Id = existingData.match2 ? existingData.match2.winner : null;
                const winner3Id = existingData.match3 ? existingData.match3.winner : null;
                existingData.match4 = {
                    matchId: 4,
                    participant1: winner2Id,
                    participant2: winner3Id,
                    winner: winnerId,
                    result: result,
                    date: date
                };
                console.log('Сохранение как МАТЧ 4 для 5 участников (финал)');
            }
} else if (participantCount === 6) {
    if (matchId === 1) {
        existingData.match1 = {
            matchId: 1,
            participant1: 0,
            participant2: 1,
            winner: winnerId,
            result: result,
            date: date
        };
        console.log('Сохранение как МАТЧ 1 для 6 участников (1 vs 2)');
    } else if (matchId === 2) {
        existingData.match2 = {
            matchId: 2,
            participant1: 2,
            participant2: 3,
            winner: winnerId,
            result: result,
            date: date
        };
        console.log('Сохранение как МАТЧ 2 для 6 участников (3 vs 4)');
    } else if (matchId === 3) {
        existingData.match3 = {
            matchId: 3,
            participant1: 4,
            participant2: 5,
            winner: winnerId,
            result: result,
            date: date
        };
        console.log('Сохранение как МАТЧ 3 для 6 участников (5 vs 6)');
    } else if (matchId === 4) {
        const winner1Id = existingData.match1 ? existingData.match1.winner : null;
        const winner2Id = existingData.match2 ? existingData.match2.winner : null;
        existingData.match4 = {
            matchId: 4,
            participant1: winner1Id,
            participant2: winner2Id,
            winner: winnerId,
            result: result,
            date: date
        };
        console.log('Сохранение как МАТЧ 4 для 6 участников (победитель 1-2 vs победитель 3-4)');
    } else if (matchId === 5) {
        const winner3Id = existingData.match3 ? existingData.match3.winner : null;
        const winner4Id = existingData.match4 ? existingData.match4.winner : null;
        existingData.match5 = {
            matchId: 5,
            participant1: winner3Id,
            participant2: winner4Id,
            winner: winnerId,
            result: result,
            date: date
        };
        console.log('Сохранение как МАТЧ 5 для 6 участников (финал)');
    }
} else if (participantCount === 7) {
    if (matchId === 1) {
        existingData.match1 = {
            matchId: 1,
            participant1: 0,
            participant2: 1,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 2) {
        existingData.match2 = {
            matchId: 2,
            participant1: 2,
            participant2: 3,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 3) {
        existingData.match3 = {
            matchId: 3,
            participant1: 4,
            participant2: 5,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 4) {
        const winner1Id = existingData.match1 ? existingData.match1.winner : null;
        existingData.match4 = {
            matchId: 4,
            participant1: 6,
            participant2: winner1Id,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 5) {
        const winner2Id = existingData.match2 ? existingData.match2.winner : null;
        const winner3Id = existingData.match3 ? existingData.match3.winner : null;
        existingData.match5 = {
            matchId: 5,
            participant1: winner2Id,
            participant2: winner3Id,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 6) {
        const winner4Id = existingData.match4 ? existingData.match4.winner : null;
        const winner5Id = existingData.match5 ? existingData.match5.winner : null;
        existingData.match6 = {
            matchId: 6,
            participant1: winner4Id,
            participant2: winner5Id,
            winner: winnerId,
            result: result,
            date: date
        };
    }
} else if (participantCount === 8) {
    if (matchId === 1) {
        existingData.match1 = {
            matchId: 1,
            participant1: 0,
            participant2: 1,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 2) {
        existingData.match2 = {
            matchId: 2,
            participant1: 2,
            participant2: 3,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 3) {
        existingData.match3 = {
            matchId: 3,
            participant1: 4,
            participant2: 5,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 4) {
        existingData.match4 = {
            matchId: 4,
            participant1: 6,
            participant2: 7,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 5) {
        const winner1Id = existingData.match1 ? existingData.match1.winner : null;
        const winner2Id = existingData.match2 ? existingData.match2.winner : null;
        existingData.match5 = {
            matchId: 5,
            participant1: winner1Id,
            participant2: winner2Id,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 6) {
        const winner3Id = existingData.match3 ? existingData.match3.winner : null;
        const winner4Id = existingData.match4 ? existingData.match4.winner : null;
        existingData.match6 = {
            matchId: 6,
            participant1: winner3Id,
            participant2: winner4Id,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 7) {
        const winner5Id = existingData.match5 ? existingData.match5.winner : null;
        const winner6Id = existingData.match6 ? existingData.match6.winner : null;
        existingData.match7 = {
            matchId: 7,
            participant1: winner5Id,
            participant2: winner6Id,
            winner: winnerId,
            result: result,
            date: date
        };
    }
} else if (participantCount === 9) {
    if (matchId === 1) {
        existingData.match1 = {
            matchId: 1,
            participant1: 0,
            participant2: 1,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 2) {
        existingData.match2 = {
            matchId: 2,
            participant1: 2,
            participant2: 3,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 3) {
        existingData.match3 = {
            matchId: 3,
            participant1: 4,
            participant2: 5,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 4) {
        existingData.match4 = {
            matchId: 4,
            participant1: 6,
            participant2: 7,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 5) {
        const winner1Id = existingData.match1 ? existingData.match1.winner : null;
        existingData.match5 = {
            matchId: 5,
            participant1: 8,
            participant2: winner1Id,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 6) {
        const winner2Id = existingData.match2 ? existingData.match2.winner : null;
        const winner3Id = existingData.match3 ? existingData.match3.winner : null;
        existingData.match6 = {
            matchId: 6,
            participant1: winner2Id,
            participant2: winner3Id,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 7) {
        const winner4Id = existingData.match4 ? existingData.match4.winner : null;
        const winner5Id = existingData.match5 ? existingData.match5.winner : null;
        existingData.match7 = {
            matchId: 7,
            participant1: winner4Id,
            participant2: winner5Id,
            winner: winnerId,
            result: result,
            date: date
        };
    } else if (matchId === 8) {
        const winner6Id = existingData.match6 ? existingData.match6.winner : null;
        const winner7Id = existingData.match7 ? existingData.match7.winner : null;
        existingData.match8 = {
            matchId: 8,
            participant1: winner6Id,
            participant2: winner7Id,
            winner: winnerId,
            result: result,
            date: date
        };
    }
} else if (participantCount === 10) {
    if (matchId === 1) {
        existingData.match1 = { matchId: 1, participant1: 0, participant2: 1, winner: winnerId, result: result, date: date };
    } else if (matchId === 2) {
        existingData.match2 = { matchId: 2, participant1: 2, participant2: 3, winner: winnerId, result: result, date: date };
    } else if (matchId === 3) {
        existingData.match3 = { matchId: 3, participant1: 4, participant2: 5, winner: winnerId, result: result, date: date };
    } else if (matchId === 4) {
        existingData.match4 = { matchId: 4, participant1: 6, participant2: 7, winner: winnerId, result: result, date: date };
    } else if (matchId === 5) {
        existingData.match5 = { matchId: 5, participant1: 8, participant2: 9, winner: winnerId, result: result, date: date };
    } else if (matchId === 6) {
        const winner1Id = existingData.match1 ? existingData.match1.winner : null;
        const winner2Id = existingData.match2 ? existingData.match2.winner : null;
        existingData.match6 = { matchId: 6, participant1: winner1Id, participant2: winner2Id, winner: winnerId, result: result, date: date };
    } else if (matchId === 7) {
        const winner3Id = existingData.match3 ? existingData.match3.winner : null;
        const winner6Id = existingData.match6 ? existingData.match6.winner : null;
        existingData.match7 = { matchId: 7, participant1: winner3Id, participant2: winner6Id, winner: winnerId, result: result, date: date };
    } else if (matchId === 8) {
        const winner4Id = existingData.match4 ? existingData.match4.winner : null;
        const winner5Id = existingData.match5 ? existingData.match5.winner : null;
        existingData.match8 = { matchId: 8, participant1: winner4Id, participant2: winner5Id, winner: winnerId, result: result, date: date };
    } else if (matchId === 9) {
        const winner7Id = existingData.match7 ? existingData.match7.winner : null;
        const winner8Id = existingData.match8 ? existingData.match8.winner : null;
        existingData.match9 = { matchId: 9, participant1: winner7Id, participant2: winner8Id, winner: winnerId, result: result, date: date };
    }
} else if (participantCount === 11) {
    if (matchId === 1) {
        existingData.match1 = { matchId: 1, participant1: 0, participant2: 1, winner: winnerId, result: result, date: date };
    } else if (matchId === 2) {
        existingData.match2 = { matchId: 2, participant1: 2, participant2: 3, winner: winnerId, result: result, date: date };
    } else if (matchId === 3) {
        existingData.match3 = { matchId: 3, participant1: 4, participant2: 5, winner: winnerId, result: result, date: date };
    } else if (matchId === 4) {
        existingData.match4 = { matchId: 4, participant1: 6, participant2: 7, winner: winnerId, result: result, date: date };
    } else if (matchId === 5) {
        existingData.match5 = { matchId: 5, participant1: 8, participant2: 9, winner: winnerId, result: result, date: date };
    } else if (matchId === 6) {
        const w1 = existingData.match1 ? existingData.match1.winner : null;
        existingData.match6 = { matchId: 6, participant1: 10, participant2: w1, winner: winnerId, result: result, date: date };
    } else if (matchId === 7) {
        const w2 = existingData.match2 ? existingData.match2.winner : null;
        const w3 = existingData.match3 ? existingData.match3.winner : null;
        existingData.match7 = { matchId: 7, participant1: w2, participant2: w3, winner: winnerId, result: result, date: date };
    } else if (matchId === 8) {
        const w4 = existingData.match4 ? existingData.match4.winner : null;
        const w6 = existingData.match6 ? existingData.match6.winner : null;
        existingData.match8 = { matchId: 8, participant1: w4, participant2: w6, winner: winnerId, result: result, date: date };
    } else if (matchId === 9) {
        const w5 = existingData.match5 ? existingData.match5.winner : null;
        const w7 = existingData.match7 ? existingData.match7.winner : null;
        existingData.match9 = { matchId: 9, participant1: w5, participant2: w7, winner: winnerId, result: result, date: date };
    } else if (matchId === 10) {
        const w8 = existingData.match8 ? existingData.match8.winner : null;
        const w9 = existingData.match9 ? existingData.match9.winner : null;
        existingData.match10 = { matchId: 10, participant1: w8, participant2: w9, winner: winnerId, result: result, date: date };
    }
} else if (participantCount === 12) {
    if (matchId === 1) {
        existingData.match1 = { matchId: 1, participant1: 0, participant2: 1, winner: winnerId, result: result, date: date };
    } else if (matchId === 2) {
        existingData.match2 = { matchId: 2, participant1: 2, participant2: 3, winner: winnerId, result: result, date: date };
    } else if (matchId === 3) {
        existingData.match3 = { matchId: 3, participant1: 4, participant2: 5, winner: winnerId, result: result, date: date };
    } else if (matchId === 4) {
        existingData.match4 = { matchId: 4, participant1: 6, participant2: 7, winner: winnerId, result: result, date: date };
    } else if (matchId === 5) {
        existingData.match5 = { matchId: 5, participant1: 8, participant2: 9, winner: winnerId, result: result, date: date };
    } else if (matchId === 6) {
        existingData.match6 = { matchId: 6, participant1: 10, participant2: 11, winner: winnerId, result: result, date: date };
    } else if (matchId === 7) {
        const w1 = existingData.match1 ? existingData.match1.winner : null;
        const w2 = existingData.match2 ? existingData.match2.winner : null;
        existingData.match7 = { matchId: 7, participant1: w1, participant2: w2, winner: winnerId, result: result, date: date };
    } else if (matchId === 8) {
        const w3 = existingData.match3 ? existingData.match3.winner : null;
        const w4 = existingData.match4 ? existingData.match4.winner : null;
        existingData.match8 = { matchId: 8, participant1: w3, participant2: w4, winner: winnerId, result: result, date: date };
    } else if (matchId === 9) {
        const w5 = existingData.match5 ? existingData.match5.winner : null;
        const w7 = existingData.match7 ? existingData.match7.winner : null;
        existingData.match9 = { matchId: 9, participant1: w5, participant2: w7, winner: winnerId, result: result, date: date };
    } else if (matchId === 10) {
        const w6 = existingData.match6 ? existingData.match6.winner : null;
        const w8 = existingData.match8 ? existingData.match8.winner : null;
        existingData.match10 = { matchId: 10, participant1: w6, participant2: w8, winner: winnerId, result: result, date: date };
    } else if (matchId === 11) {
        const w9 = existingData.match9 ? existingData.match9.winner : null;
        const w10 = existingData.match10 ? existingData.match10.winner : null;
        existingData.match11 = { matchId: 11, participant1: w9, participant2: w10, winner: winnerId, result: result, date: date };
    }
} else if (participantCount === 13) {
    if (matchId === 1) {
        existingData.match1 = { matchId: 1, participant1: 0, participant2: 1, winner: winnerId, result: result, date: date };
    } else if (matchId === 2) {
        existingData.match2 = { matchId: 2, participant1: 2, participant2: 3, winner: winnerId, result: result, date: date };
    } else if (matchId === 3) {
        existingData.match3 = { matchId: 3, participant1: 4, participant2: 5, winner: winnerId, result: result, date: date };
    } else if (matchId === 4) {
        existingData.match4 = { matchId: 4, participant1: 6, participant2: 7, winner: winnerId, result: result, date: date };
    } else if (matchId === 5) {
        existingData.match5 = { matchId: 5, participant1: 8, participant2: 9, winner: winnerId, result: result, date: date };
    } else if (matchId === 6) {
        existingData.match6 = { matchId: 6, participant1: 10, participant2: 11, winner: winnerId, result: result, date: date };
    } else if (matchId === 7) {
        const w1 = existingData.match1 ? existingData.match1.winner : null;
        existingData.match7 = { matchId: 7, participant1: 12, participant2: w1, winner: winnerId, result: result, date: date };
    } else if (matchId === 8) {
        const w2 = existingData.match2 ? existingData.match2.winner : null;
        const w3 = existingData.match3 ? existingData.match3.winner : null;
        existingData.match8 = { matchId: 8, participant1: w2, participant2: w3, winner: winnerId, result: result, date: date };
    } else if (matchId === 9) {
        const w4 = existingData.match4 ? existingData.match4.winner : null;
        const w5 = existingData.match5 ? existingData.match5.winner : null;
        existingData.match9 = { matchId: 9, participant1: w4, participant2: w5, winner: winnerId, result: result, date: date };
    } else if (matchId === 10) {
        const w6 = existingData.match6 ? existingData.match6.winner : null;
        const w7 = existingData.match7 ? existingData.match7.winner : null;
        existingData.match10 = { matchId: 10, participant1: w6, participant2: w7, winner: winnerId, result: result, date: date };
    } else if (matchId === 11) {
        const w8 = existingData.match8 ? existingData.match8.winner : null;
        const w9 = existingData.match9 ? existingData.match9.winner : null;
        existingData.match11 = { matchId: 11, participant1: w8, participant2: w9, winner: winnerId, result: result, date: date };
    } else if (matchId === 12) {
        const w10 = existingData.match10 ? existingData.match10.winner : null;
        const w11 = existingData.match11 ? existingData.match11.winner : null;
        existingData.match12 = { matchId: 12, participant1: w10, participant2: w11, winner: winnerId, result: result, date: date };
    }
} else if (participantCount === 14) {
    if (matchId === 1) {
        existingData.match1 = { matchId: 1, participant1: 0, participant2: 1, winner: winnerId, result: result, date: date };
    } else if (matchId === 2) {
        existingData.match2 = { matchId: 2, participant1: 2, participant2: 3, winner: winnerId, result: result, date: date };
    } else if (matchId === 3) {
        existingData.match3 = { matchId: 3, participant1: 4, participant2: 5, winner: winnerId, result: result, date: date };
    } else if (matchId === 4) {
        existingData.match4 = { matchId: 4, participant1: 6, participant2: 7, winner: winnerId, result: result, date: date };
    } else if (matchId === 5) {
        existingData.match5 = { matchId: 5, participant1: 8, participant2: 9, winner: winnerId, result: result, date: date };
    } else if (matchId === 6) {
        existingData.match6 = { matchId: 6, participant1: 10, participant2: 11, winner: winnerId, result: result, date: date };
    } else if (matchId === 7) {
        existingData.match7 = { matchId: 7, participant1: 12, participant2: 13, winner: winnerId, result: result, date: date };
    } else if (matchId === 8) {
        const w1 = existingData.match1 ? existingData.match1.winner : null;
        const w2 = existingData.match2 ? existingData.match2.winner : null;
        existingData.match8 = { matchId: 8, participant1: w1, participant2: w2, winner: winnerId, result: result, date: date };
    } else if (matchId === 9) {
        const w3 = existingData.match3 ? existingData.match3.winner : null;
        const w4 = existingData.match4 ? existingData.match4.winner : null;
        existingData.match9 = { matchId: 9, participant1: w3, participant2: w4, winner: winnerId, result: result, date: date };
    } else if (matchId === 10) {
        const w5 = existingData.match5 ? existingData.match5.winner : null;
        const w6 = existingData.match6 ? existingData.match6.winner : null;
        existingData.match10 = { matchId: 10, participant1: w5, participant2: w6, winner: winnerId, result: result, date: date };
    } else if (matchId === 11) {
        const w7 = existingData.match7 ? existingData.match7.winner : null;
        const w8 = existingData.match8 ? existingData.match8.winner : null;
        existingData.match11 = { matchId: 11, participant1: w7, participant2: w8, winner: winnerId, result: result, date: date };
    } else if (matchId === 12) {
        const w9 = existingData.match9 ? existingData.match9.winner : null;
        const w10 = existingData.match10 ? existingData.match10.winner : null;
        existingData.match12 = { matchId: 12, participant1: w9, participant2: w10, winner: winnerId, result: result, date: date };
    } else if (matchId === 13) {
        const w11 = existingData.match11 ? existingData.match11.winner : null;
        const w12 = existingData.match12 ? existingData.match12.winner : null;
        existingData.match13 = { matchId: 13, participant1: w11, participant2: w12, winner: winnerId, result: result, date: date };
    }
} else if (participantCount === 15) {
    if (matchId === 1) {
        existingData.match1 = { matchId: 1, participant1: 0, participant2: 1, winner: winnerId, result: result, date: date };
    } else if (matchId === 2) {
        existingData.match2 = { matchId: 2, participant1: 2, participant2: 3, winner: winnerId, result: result, date: date };
    } else if (matchId === 3) {
        existingData.match3 = { matchId: 3, participant1: 4, participant2: 5, winner: winnerId, result: result, date: date };
    } else if (matchId === 4) {
        existingData.match4 = { matchId: 4, participant1: 6, participant2: 7, winner: winnerId, result: result, date: date };
    } else if (matchId === 5) {
        existingData.match5 = { matchId: 5, participant1: 8, participant2: 9, winner: winnerId, result: result, date: date };
    } else if (matchId === 6) {
        existingData.match6 = { matchId: 6, participant1: 10, participant2: 11, winner: winnerId, result: result, date: date };
    } else if (matchId === 7) {
        existingData.match7 = { matchId: 7, participant1: 12, participant2: 13, winner: winnerId, result: result, date: date };
    } else if (matchId === 8) {
        const w1 = existingData.match1 ? existingData.match1.winner : null;
        existingData.match8 = { matchId: 8, participant1: 14, participant2: w1, winner: winnerId, result: result, date: date };
    } else if (matchId === 9) {
        const w2 = existingData.match2 ? existingData.match2.winner : null;
        const w3 = existingData.match3 ? existingData.match3.winner : null;
        existingData.match9 = { matchId: 9, participant1: w2, participant2: w3, winner: winnerId, result: result, date: date };
    } else if (matchId === 10) {
        const w4 = existingData.match4 ? existingData.match4.winner : null;
        const w5 = existingData.match5 ? existingData.match5.winner : null;
        existingData.match10 = { matchId: 10, participant1: w4, participant2: w5, winner: winnerId, result: result, date: date };
    } else if (matchId === 11) {
        const w6 = existingData.match6 ? existingData.match6.winner : null;
        const w7 = existingData.match7 ? existingData.match7.winner : null;
        existingData.match11 = { matchId: 11, participant1: w6, participant2: w7, winner: winnerId, result: result, date: date };
    } else if (matchId === 12) {
        const w8 = existingData.match8 ? existingData.match8.winner : null;
        const w9 = existingData.match9 ? existingData.match9.winner : null;
        existingData.match12 = { matchId: 12, participant1: w8, participant2: w9, winner: winnerId, result: result, date: date };
    } else if (matchId === 13) {
        const w10 = existingData.match10 ? existingData.match10.winner : null;
        const w11 = existingData.match11 ? existingData.match11.winner : null;
        existingData.match13 = { matchId: 13, participant1: w10, participant2: w11, winner: winnerId, result: result, date: date };
    } else if (matchId === 14) {
        const w12 = existingData.match12 ? existingData.match12.winner : null;
        const w13 = existingData.match13 ? existingData.match13.winner : null;
        existingData.match14 = { matchId: 14, participant1: w12, participant2: w13, winner: winnerId, result: result, date: date };
    }
} else if (participantCount === 16) {
    if (matchId === 1) {
        existingData.match1 = { matchId: 1, participant1: 0, participant2: 1, winner: winnerId, result: result, date: date };
    } else if (matchId === 2) {
        existingData.match2 = { matchId: 2, participant1: 2, participant2: 3, winner: winnerId, result: result, date: date };
    } else if (matchId === 3) {
        existingData.match3 = { matchId: 3, participant1: 4, participant2: 5, winner: winnerId, result: result, date: date };
    } else if (matchId === 4) {
        existingData.match4 = { matchId: 4, participant1: 6, participant2: 7, winner: winnerId, result: result, date: date };
    } else if (matchId === 5) {
        existingData.match5 = { matchId: 5, participant1: 8, participant2: 9, winner: winnerId, result: result, date: date };
    } else if (matchId === 6) {
        existingData.match6 = { matchId: 6, participant1: 10, participant2: 11, winner: winnerId, result: result, date: date };
    } else if (matchId === 7) {
        existingData.match7 = { matchId: 7, participant1: 12, participant2: 13, winner: winnerId, result: result, date: date };
    } else if (matchId === 8) {
        existingData.match8 = { matchId: 8, participant1: 14, participant2: 15, winner: winnerId, result: result, date: date };
    } else if (matchId === 9) {
        const w1 = existingData.match1 ? existingData.match1.winner : null;
        const w2 = existingData.match2 ? existingData.match2.winner : null;
        existingData.match9 = { matchId: 9, participant1: w1, participant2: w2, winner: winnerId, result: result, date: date };
    } else if (matchId === 10) {
        const w3 = existingData.match3 ? existingData.match3.winner : null;
        const w4 = existingData.match4 ? existingData.match4.winner : null;
        existingData.match10 = { matchId: 10, participant1: w3, participant2: w4, winner: winnerId, result: result, date: date };
    } else if (matchId === 11) {
        const w5 = existingData.match5 ? existingData.match5.winner : null;
        const w6 = existingData.match6 ? existingData.match6.winner : null;
        existingData.match11 = { matchId: 11, participant1: w5, participant2: w6, winner: winnerId, result: result, date: date };
    } else if (matchId === 12) {
        const w7 = existingData.match7 ? existingData.match7.winner : null;
        const w8 = existingData.match8 ? existingData.match8.winner : null;
        existingData.match12 = { matchId: 12, participant1: w7, participant2: w8, winner: winnerId, result: result, date: date };
    } else if (matchId === 13) {
        const w9 = existingData.match9 ? existingData.match9.winner : null;
        const w10 = existingData.match10 ? existingData.match10.winner : null;
        existingData.match13 = { matchId: 13, participant1: w9, participant2: w10, winner: winnerId, result: result, date: date };
    } else if (matchId === 14) {
        const w11 = existingData.match11 ? existingData.match11.winner : null;
        const w12 = existingData.match12 ? existingData.match12.winner : null;
        existingData.match14 = { matchId: 14, participant1: w11, participant2: w12, winner: winnerId, result: result, date: date };
    } else if (matchId === 15) {
        const w13 = existingData.match13 ? existingData.match13.winner : null;
        const w14 = existingData.match14 ? existingData.match14.winner : null;
        existingData.match15 = { matchId: 15, participant1: w13, participant2: w14, winner: winnerId, result: result, date: date };
    }
} else if (participantCount === 17) {
    if (matchId === 1) {
        existingData.match1 = { matchId: 1, participant1: 0, participant2: 1, winner: winnerId, result: result, date: date };
    } else if (matchId === 2) {
        existingData.match2 = { matchId: 2, participant1: 2, participant2: 3, winner: winnerId, result: result, date: date };
    } else if (matchId === 3) {
        existingData.match3 = { matchId: 3, participant1: 4, participant2: 5, winner: winnerId, result: result, date: date };
    } else if (matchId === 4) {
        existingData.match4 = { matchId: 4, participant1: 6, participant2: 7, winner: winnerId, result: result, date: date };
    } else if (matchId === 5) {
        existingData.match5 = { matchId: 5, participant1: 8, participant2: 9, winner: winnerId, result: result, date: date };
    } else if (matchId === 6) {
        existingData.match6 = { matchId: 6, participant1: 10, participant2: 11, winner: winnerId, result: result, date: date };
    } else if (matchId === 7) {
        existingData.match7 = { matchId: 7, participant1: 12, participant2: 13, winner: winnerId, result: result, date: date };
    } else if (matchId === 8) {
        existingData.match8 = { matchId: 8, participant1: 14, participant2: 15, winner: winnerId, result: result, date: date };
    } else if (matchId === 9) {
        const w1 = existingData.match1 ? existingData.match1.winner : null;
        existingData.match9 = { matchId: 9, participant1: 16, participant2: w1, winner: winnerId, result: result, date: date };
    } else if (matchId === 10) {
        const w2 = existingData.match2 ? existingData.match2.winner : null;
        const w3 = existingData.match3 ? existingData.match3.winner : null;
        existingData.match10 = { matchId: 10, participant1: w2, participant2: w3, winner: winnerId, result: result, date: date };
    } else if (matchId === 11) {
        const w4 = existingData.match4 ? existingData.match4.winner : null;
        const w5 = existingData.match5 ? existingData.match5.winner : null;
        existingData.match11 = { matchId: 11, participant1: w4, participant2: w5, winner: winnerId, result: result, date: date };
    } else if (matchId === 12) {
        const w6 = existingData.match6 ? existingData.match6.winner : null;
        const w7 = existingData.match7 ? existingData.match7.winner : null;
        existingData.match12 = { matchId: 12, participant1: w6, participant2: w7, winner: winnerId, result: result, date: date };
    } else if (matchId === 13) {
        const w8 = existingData.match8 ? existingData.match8.winner : null;
        const w9 = existingData.match9 ? existingData.match9.winner : null;
        existingData.match13 = { matchId: 13, participant1: w8, participant2: w9, winner: winnerId, result: result, date: date };
    } else if (matchId === 14) {
        const w10 = existingData.match10 ? existingData.match10.winner : null;
        const w11 = existingData.match11 ? existingData.match11.winner : null;
        existingData.match14 = { matchId: 14, participant1: w10, participant2: w11, winner: winnerId, result: result, date: date };
    } else if (matchId === 15) {
        const w12 = existingData.match12 ? existingData.match12.winner : null;
        const w13 = existingData.match13 ? existingData.match13.winner : null;
        existingData.match15 = { matchId: 15, participant1: w12, participant2: w13, winner: winnerId, result: result, date: date };
    } else if (matchId === 16) {
        const w14 = existingData.match14 ? existingData.match14.winner : null;
        const w15 = existingData.match15 ? existingData.match15.winner : null;
        existingData.match16 = { matchId: 16, participant1: w14, participant2: w15, winner: winnerId, result: result, date: date };
    }
} else if (participantCount === 18) {
    if (matchId === 1) {
        existingData.match1 = { matchId: 1, participant1: 0, participant2: 1, winner: winnerId, result: result, date: date };
    } else if (matchId === 2) {
        existingData.match2 = { matchId: 2, participant1: 2, participant2: 3, winner: winnerId, result: result, date: date };
    } else if (matchId === 3) {
        existingData.match3 = { matchId: 3, participant1: 4, participant2: 5, winner: winnerId, result: result, date: date };
    } else if (matchId === 4) {
        existingData.match4 = { matchId: 4, participant1: 6, participant2: 7, winner: winnerId, result: result, date: date };
    } else if (matchId === 5) {
        existingData.match5 = { matchId: 5, participant1: 8, participant2: 9, winner: winnerId, result: result, date: date };
    } else if (matchId === 6) {
        existingData.match6 = { matchId: 6, participant1: 10, participant2: 11, winner: winnerId, result: result, date: date };
    } else if (matchId === 7) {
        existingData.match7 = { matchId: 7, participant1: 12, participant2: 13, winner: winnerId, result: result, date: date };
    } else if (matchId === 8) {
        existingData.match8 = { matchId: 8, participant1: 14, participant2: 15, winner: winnerId, result: result, date: date };
    } else if (matchId === 9) {
        existingData.match9 = { matchId: 9, participant1: 16, participant2: 17, winner: winnerId, result: result, date: date };
    } else if (matchId === 10) {
        const w3 = existingData.match3 ? existingData.match3.winner : null;
        const w4 = existingData.match4 ? existingData.match4.winner : null;
        existingData.match10 = { matchId: 10, participant1: w3, participant2: w4, winner: winnerId, result: result, date: date };
    } else if (matchId === 11) {
        const w5 = existingData.match5 ? existingData.match5.winner : null;
        const w6 = existingData.match6 ? existingData.match6.winner : null;
        existingData.match11 = { matchId: 11, participant1: w5, participant2: w6, winner: winnerId, result: result, date: date };
    } else if (matchId === 12) {
        const w7 = existingData.match7 ? existingData.match7.winner : null;
        const w8 = existingData.match8 ? existingData.match8.winner : null;
        existingData.match12 = { matchId: 12, participant1: w7, participant2: w8, winner: winnerId, result: result, date: date };
    } else if (matchId === 13) {
        const w9 = existingData.match9 ? existingData.match9.winner : null;
        const w1 = existingData.match1 ? existingData.match1.winner : null;
        existingData.match13 = { matchId: 13, participant1: w9, participant2: w1, winner: winnerId, result: result, date: date };
    } else if (matchId === 14) {
        const w10 = existingData.match10 ? existingData.match10.winner : null;
        const w11 = existingData.match11 ? existingData.match11.winner : null;
        existingData.match14 = { matchId: 14, participant1: w10, participant2: w11, winner: winnerId, result: result, date: date };
    } else if (matchId === 15) {
        const w12 = existingData.match12 ? existingData.match12.winner : null;
        const w13 = existingData.match13 ? existingData.match13.winner : null;
        existingData.match15 = { matchId: 15, participant1: w12, participant2: w13, winner: winnerId, result: result, date: date };
    } else if (matchId === 16) {
        const w14 = existingData.match14 ? existingData.match14.winner : null;
        const w15 = existingData.match15 ? existingData.match15.winner : null;
        existingData.match16 = { matchId: 16, participant1: w14, participant2: w15, winner: winnerId, result: result, date: date };
    }
}

        bracketsData[bracketKey] = existingData;
        const reportId = localStorage.getItem('currentReportId');
localStorage.setItem(`bracketsData_${reportId}`, JSON.stringify(bracketsData));
        renderAllBrackets();
    }

        // ========== ФУНКЦИЯ: showResultModal ==========
    function showResultModal(bracketKey, matchId, participant1Id, participant2Id, participant1Name, participant2Name, bracketType, participantCount) {
        // Проверяем, нет ли уже открытого модального окна
        if (document.querySelector('.result-modal')) {
            return;
        }
        
        // Создаём модальное окно
        const modal = document.createElement('div');
        modal.className = 'result-modal';
        modal.style.cssText = 'position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 10000;';
        
        modal.innerHTML = '<div style="background: white; padding: 25px; border-radius: 8px; min-width: 320px; max-width: 400px;">' +
                '<h3 style="margin-top: 0; margin-bottom: 20px;">Результат поединка</h3>' +
                '<div style="margin-bottom: 15px;"><label style="display: block; margin-bottom: 5px; font-weight: bold;">Победитель:</label>' +
                '<select id="winnerSelect" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">' +
                    '<option value="">-- Выберите победителя --</option>' +
                    '<option value="' + participant1Id + '">' + participant1Name + '</option>' +
                    '<option value="' + participant2Id + '">' + participant2Name + '</option>' +
                '</select></div>' +
                '<div style="margin-bottom: 20px;"><label style="display: block; margin-bottom: 5px; font-weight: bold;">Тип победы:</label>' +
                '<select id="resultType" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">' +
                    '<option value="">-- Выберите тип победы --</option>' +
                    '<option value="ЯП 1р">Явное преимущество (ЯП) 1 раунд</option>' +
                    '<option value="ЯП 2р">Явное преимущество (ЯП) 2 раунд</option>' +
                    '<option value="ЯП 3р">Явное преимущество (ЯП) 3 раунд</option>' +
                    '<option value="3:0">3:0 (единогласное решение)</option>' +
                    '<option value="2:1">2:1 (раздельное решение)</option>' +
                    '<option value="Нокаут 1р">Нокаут 1 раунд</option>' +
                    '<option value="Нокаут 2р">Нокаут 2 раунд</option>' +
                    '<option value="Нокаут 3р">Нокаут 3 раунд</option>' +
                    '<option value="Технический нокаут">Технический нокаут</option>' +
                    '<option value="Отказ">Отказ</option>' +
                    '<option value="Неявка">Неявка</option>' +
                '</select></div>' +
                '<div style="display: flex; gap: 10px; justify-content: flex-end;">' +
                    '<button id="cancelResultBtn" style="padding: 8px 15px; background: #f44336; color: white; border: none; border-radius: 4px; cursor: pointer;">Отмена</button>' +
                    '<button id="saveResultBtn" style="padding: 8px 15px; background: #4CAF50; color: white; border: none; border-radius: 4px; cursor: pointer;">Сохранить</button>' +
                '</div>' +
            '</div>';
        
        document.body.appendChild(modal);
        
        // Получаем элементы
        const winnerSelect = modal.querySelector('#winnerSelect');
        const resultTypeSelect = modal.querySelector('#resultType');
        const saveBtnModal = modal.querySelector('#saveResultBtn');
        const cancelBtnModal = modal.querySelector('#cancelResultBtn');
        
        // Флаг, чтобы предотвратить повторное сохранение
        let isSaving = false;
        
        // Обработчик сохранения
        saveBtnModal.addEventListener('click', function() {
            if (isSaving) return;
            isSaving = true;
            
            const selectedWinnerId = winnerSelect.value;
            const selectedResultType = resultTypeSelect.value;
            
            if (!selectedWinnerId) {
                alert('Выберите победителя');
                isSaving = false;
                return;
            }
            if (!selectedResultType) {
                alert('Выберите тип победы');
                isSaving = false;
                return;
            }
            
            // Сначала закрываем модальное окно
            if (modal && modal.parentNode) {
                document.body.removeChild(modal);
            }
            
            // Затем сохраняем результат
            saveMatchResult(bracketKey, matchId, parseInt(selectedWinnerId), selectedResultType, '', bracketType, participantCount);
        });
        
        // Обработчик отмены
        cancelBtnModal.addEventListener('click', function() {
            if (modal && modal.parentNode) {
                document.body.removeChild(modal);
            }
        });
        
        // Закрытие по клику вне окна
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                if (modal && modal.parentNode) {
                    document.body.removeChild(modal);
                }
            }
        });
    }

    // ========== ФУНКЦИЯ: selectWinnerHandler ==========
    window.selectWinnerHandler = function(bracketKey, matchId, participant1Id, participant2Id, participant1Name, participant2Name, bracketType, participantCount) {
        showResultModal(bracketKey, matchId, participant1Id, participant2Id, participant1Name, participant2Name, bracketType, participantCount);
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
        const index = allCards.indexOf(cardToDelete);
        if (index > -1) allCards.splice(index, 1);
renderGroupedAthletes();
updateOtherPageTable();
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


// ========== РЕНДЕР ПРОТОКОЛА (РАЗДЕЛ 2) ==========
function renderProtocol() {
    const container = document.getElementById('other-page');
    if (!container) return;
    container.innerHTML = '';
    
    if (allCards.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:40px;">Нет добавленных спортсменов</p>';
        return;
    }
    
    // Порядок возрастных групп
    const genderOrder = [
        "Девушки 13-14 лет", "Девушки 15-16 лет", "Юниорки 17-18 лет", "Юниорки 19-22 года", "Женщины 19-40 лет",
        "Юноши 13-14 лет", "Юноши 15-16 лет", "Юниоры 17-18 лет", "Юниоры 19-22 года", "Мужчины 19-40 лет"
    ];
    
    const ageGroups = [...new Set(allCards.map(c => c.dataset.ageGroup))]
        .sort((a, b) => genderOrder.indexOf(a) - genderOrder.indexOf(b));
    
    // 5 типов таблиц
    const tableTypes = [
        { id: 'subject', title: 'Количественный состав участников по субъектам РФ', colName: 'Субъект РФ', dataKey: 'subject' },
        { id: 'birthyear', title: 'Количественный состав участников по годам рождения', colName: 'Год рождения', dataKey: 'birthyear' },
        { id: 'rank', title: 'Количественный состав участников по спортивной квалификации', colName: 'Спортивная квалификация', dataKey: 'rank' },
        { id: 'org', title: 'Количественный состав участников по спортивным организациям', colName: 'Спортивные организации', dataKey: 'sportsOrg' },
        { id: 'fso', title: 'Количественный состав участников по ФСО и Ведомствам', colName: 'ФСО и Ведомства', dataKey: 'fso' }
    ];
    
    let currentPage = null;
    const maxPageHeight = 842;
    const pagePadding = 70;
    const titleHeight = 40;
    const subtitleHeight = 30;
    const rowHeight = 22;
    const tableGap = 20;
    let usedHeight = 0;
    
    ageGroups.forEach(ageGroup => {
        const cardsInGroup = allCards.filter(c => c.dataset.ageGroup === ageGroup);
        if (cardsInGroup.length === 0) return;
        
        // Собираем весовые категории для этой возрастной группы
        const weights = [...new Set(cardsInGroup.map(c => c.dataset.weightCategory))]
            .sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0));
        
        tableTypes.forEach(tableType => {
            // Группируем данные
            const groups = {};
            cardsInGroup.forEach(card => {
                let key;
                if (tableType.dataKey === 'birthyear') {
    if (card.dataset.birthdate && card.dataset.birthdate.includes('.')) {
        const parts = card.dataset.birthdate.split('.');
        key = parts.length === 3 ? parts[2] : '—';
    } else {
        key = card.dataset.birthdate ? new Date(card.dataset.birthdate).getFullYear() : '—';
    }
} else {
                    key = card.dataset[tableType.dataKey] || '—';
                }
                if (!groups[key]) {
                    groups[key] = { total: 0, weights: {} };
                    weights.forEach(w => { groups[key].weights[w] = 0; });
                }
                groups[key].total++;
                const w = card.dataset.weightCategory;
                if (groups[key].weights[w] !== undefined) {
                    groups[key].weights[w]++;
                }
            });
            
            const groupKeys = Object.keys(groups).sort();
            if (groupKeys.length === 0) return;
            
            // Высота таблицы: заголовок (2 строки) + N групп + 1 ВСЕГО + подзаголовок
            const estimatedHeight = (2 + groupKeys.length + 1) * rowHeight + subtitleHeight + tableGap;
            
// Проверяем, нужна ли новая страница
if (!currentPage || usedHeight + estimatedHeight > maxPageHeight - pagePadding) {
    currentPage = document.createElement('div');
    currentPage.className = 'reglament-page-sheet';
    currentPage.style.cssText = 'width:595px;min-height:842px;margin:0 auto 10px;padding:50px 25px 20px;background:#fff;box-shadow:0 0 10px rgba(0,0,0,0.1);box-sizing:border-box;';
    container.appendChild(currentPage);
    usedHeight = 0;
}
                
// Заголовок возрастной группы — перед первой таблицей или при переносе на новую страницу
const isFirstTable = (tableType.id === 'subject');
const isNewPage = (usedHeight === 0); // Только что создали новую страницу

if (isFirstTable || isNewPage) {
    const ageTitle = document.createElement('h2');
    ageTitle.textContent = ageGroup.toUpperCase();
    ageTitle.style.cssText = 'text-align:center;font-size:16px;color:#000744;margin:0 0 15px;';
    currentPage.appendChild(ageTitle);
    usedHeight += titleHeight;
}            
            // Подзаголовок таблицы
            const subTitle = document.createElement('h3');
            subTitle.textContent = tableType.title;
            subTitle.style.cssText = 'text-align:center;font-size:12px;color:#000744;margin:0 0 1px;font-weight:bold;';
            currentPage.appendChild(subTitle);
            
            // Создаём таблицу
            const table = document.createElement('table');
            table.className = 'reglament-table';
            table.setAttribute('data-type', tableType.id);
            table.style.cssText = 'width:100%;border-collapse:collapse;font-size:9px;margin:0 0 10px;table-layout:fixed;';

            // Фиксированные ширины столбцов
            const colgroup = document.createElement('colgroup');
            colgroup.innerHTML = `
                <col style="width:30px;">
                <col style="width:180px;">
                <col style="width:50px;">
                ${weights.map(() => '<col style="width:auto;">').join('')}
            `;
            table.appendChild(colgroup);
                        
            // СТРОКА 1: Заголовки
            const row1 = document.createElement('tr');
            let html = '<th rowspan="2" style="border:1px solid #000;padding:3px;width:30px;">№<br>п/п</th>';
            html += `<th rowspan="2" style="border:1px solid #000;padding:3px;">${tableType.colName}</th>`;
            html += '<th rowspan="2" style="border:1px solid #000;padding:3px;width:50px;">Всего<br>уч-ков</th>';
            html += `<th colspan="${weights.length}" style="border:1px solid #000;padding:3px;text-align:center;">Весовые категории (кг)</th>`;
            row1.innerHTML = html;
            table.appendChild(row1);
            
            // СТРОКА 2: Весовые категории
            const row2 = document.createElement('tr');
            weights.forEach(w => {
                html = `<th style="border:1px solid #000;padding:3px;text-align:center;">${w.replace(' кг', '')}</th>`;
                row2.innerHTML += html;
            });
            table.appendChild(row2);
            
            // СТРОКИ ДАННЫХ
            let num = 1;
            let totalSum = 0;
            const colSums = {};
            weights.forEach(w => { colSums[w] = 0; });
            
            groupKeys.forEach(key => {
                const row = document.createElement('tr');
                const count = groups[key].total;
                totalSum += count;
                
                let rowHtml = `<td style="border:1px solid #000;padding:3px;text-align:center;">${num++}</td>`;
                rowHtml += `<td style="border:1px solid #000;padding:3px;">${key}</td>`;
                rowHtml += `<td style="border:1px solid #000;padding:3px;text-align:center;">${count}</td>`;
                
                weights.forEach(w => {
                    const wCount = groups[key].weights[w] || 0;
                    colSums[w] += wCount;
                    rowHtml += `<td style="border:1px solid #000;padding:3px;text-align:center;">${wCount > 0 ? wCount : '-'}</td>`;
                });
                
                row.innerHTML = rowHtml;
                table.appendChild(row);
            });
            
            // СТРОКА ВСЕГО
            const totalRow = document.createElement('tr');
            totalRow.style.fontWeight = 'bold';
            totalRow.style.backgroundColor = '#f0f0f0';
            let totalHtml = '<td colspan="2" style="border:1px solid #000;padding:3px;text-align:center;">ВСЕГО:</td>';
            totalHtml += `<td style="border:1px solid #000;padding:3px;text-align:center;">${totalSum}</td>`;
            weights.forEach(w => {
                totalHtml += `<td style="border:1px solid #000;padding:3px;text-align:center;">${colSums[w] > 0 ? colSums[w] : '-'}</td>`;
            });
            totalRow.innerHTML = totalHtml;
            table.appendChild(totalRow);
            
            currentPage.appendChild(table);
            usedHeight += estimatedHeight;
        });
    });
}
// ========== ФИЛЬТРАЦИЯ ТАБЛИЦ ПРОТОКОЛА ==========
function applyProtocolFilter() {
    const activeBtn = document.querySelector('#filters-other .filter-btn.active');
    if (!activeBtn) return;
    
    const filter = activeBtn.dataset.filter;
    const allTables = document.querySelectorAll('#other-page .reglament-table');
    const allSubtitles = document.querySelectorAll('#other-page h3');
    const allAgeTitles = document.querySelectorAll('#other-page h2');
    
    if (filter === 'common') {
        // Показываем все таблицы
        allTables.forEach(t => t.style.display = '');
        allSubtitles.forEach(t => t.style.display = '');
        allAgeTitles.forEach(t => t.style.display = '');
        return;
    }
    
    // Скрываем все таблицы и подзаголовки
    allTables.forEach(t => t.style.display = 'none');
    allSubtitles.forEach(t => t.style.display = 'none');
    
    // Показываем только соответствующие фильтру
    allTables.forEach(table => {
        if (table.dataset.type === filter) {
            table.style.display = '';
            // Показываем подзаголовок перед таблицей
            const prevH3 = table.previousElementSibling;
            if (prevH3 && prevH3.tagName === 'H3') {
                prevH3.style.display = '';
            }
            // Показываем заголовок возрастной группы (h2) который выше
            let prev = table.previousElementSibling;
            while (prev) {
                if (prev.tagName === 'H2') {
                    prev.style.display = '';
                    break;
                }
                if (prev.tagName === 'TABLE') break; // дошли до другой таблицы
                prev.style.display = '';
                prev = prev.previousElementSibling;
            }
        }
    });
    
    // Показываем заголовки возрастных групп для видимых таблиц
    allAgeTitles.forEach(title => {
        let next = title.nextElementSibling;
        let hasVisible = false;
        while (next && next.tagName !== 'H2') {
            if (next.tagName === 'TABLE' && next.style.display !== 'none') {
                hasVisible = true;
                break;
            }
            next = next.nextElementSibling;
        }
        title.style.display = hasVisible ? '' : 'none';
    });
}
// Выравнивание ширины .full-participant в колонках
function equalizeFullParticipantWidths() {
    document.querySelectorAll('.bracket-participants-column').forEach(column => {
        const cards = column.querySelectorAll('.full-participant');
        if (cards.length === 0) return;

        // Сбрасываем ширины
        cards.forEach(card => {
            card.style.width = 'auto';
            card.style.minWidth = '0';
            card.style.maxWidth = 'none';
        });

        // Ищем максимальную ширину
        let maxWidth = 0;
        cards.forEach(card => {
            const width = card.getBoundingClientRect().width;
            if (width > maxWidth) maxWidth = width;
        });

        // Устанавливаем всем одинаковую ширину
        cards.forEach(card => {
            card.style.width = maxWidth + 'px';
            card.style.minWidth = maxWidth + 'px';
            card.style.maxWidth = maxWidth + 'px';
            card.style.flexShrink = '0';
        });
    });
}
function initReportData(reportId) {
    localStorage.setItem(`judgesData_${reportId}`, '[]');
    localStorage.setItem(`athletesData_${reportId}`, '[]');
    localStorage.setItem(`reglamentData_${reportId}`, '{}');
    localStorage.setItem(`bracketsData_${reportId}`, '{}');
}
// ========== ФИЛЬТРЫ ГРАФИКОВ БОЁВ ==========
let activeBracketFilters = {
    ageGroup: null,
    weight: null
};

function populateBracketFilters() {
    const ageGroupDropdown = document.querySelector('#filters-brackets .filter-btn[data-filter="ageGroup"] .filter-dropdown');
    const weightDropdown = document.querySelector('#filters-brackets .filter-btn[data-filter="weight"] .filter-dropdown');
    
    // Создаём выпадающие списки если их нет
    document.querySelectorAll('#filters-brackets .filter-btn--dropdown').forEach(btn => {
        if (!btn.querySelector('.filter-dropdown')) {
            const dropdown = document.createElement('div');
            dropdown.className = 'filter-dropdown';
            btn.appendChild(dropdown);
        }
    });
    
    // Заполняем возрастные группы
    if (ageGroupDropdown) {
        const ageGroups = [...new Set(allCards.map(c => c.dataset.ageGroup))].sort();
        ageGroupDropdown.innerHTML = '';
        ageGroups.forEach(ag => {
            const a = document.createElement('a');
            a.href = '#';
            a.textContent = ag;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                activeBracketFilters.ageGroup = ag;
                activeBracketFilters.weight = null;
                document.querySelector('#filters-brackets .filter-btn[data-filter="ageGroup"]').classList.add('active');
                document.querySelector('#filters-brackets .filter-btn[data-filter="common"]').classList.remove('active');
                updateBracketFilterButtons();
                populateWeightFilterOptions();
                filterBrackets();
                ageGroupDropdown.classList.remove('visible');
            });
            ageGroupDropdown.appendChild(a);
        });
    }
}

function populateWeightFilterOptions() {
    const weightDropdown = document.querySelector('#filters-brackets .filter-btn[data-filter="weight"] .filter-dropdown');
    if (!weightDropdown) return;
    
    weightDropdown.innerHTML = '';
    
    if (!activeBracketFilters.ageGroup) {
        weightDropdown.innerHTML = '<a href="#" style="color:#999;">Сначала выберите возраст</a>';
        return;
    }
    
    const weights = [...new Set(allCards
        .filter(c => c.dataset.ageGroup === activeBracketFilters.ageGroup)
        .map(c => c.dataset.weightCategory))]
        .sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0));
    
    weights.forEach(w => {
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = w;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            activeBracketFilters.weight = w;
            document.querySelector('#filters-brackets .filter-btn[data-filter="weight"]').classList.add('active');
            updateBracketFilterButtons();
            filterBrackets();
            weightDropdown.classList.remove('visible');
        });
        weightDropdown.appendChild(a);
    });
}

function updateBracketFilterButtons() {
    const ageBtn = document.querySelector('#filters-brackets .filter-btn[data-filter="ageGroup"]');
    const weightBtn = document.querySelector('#filters-brackets .filter-btn[data-filter="weight"]');
    
    if (ageBtn) {
        ageBtn.innerHTML = activeBracketFilters.ageGroup 
            ? `Возраст: ${activeBracketFilters.ageGroup} <img src="img_musorka/arrow-down.svg" alt="▼" class="filter-arrow">`
            : 'Возрастная категория <img src="img_musorka/arrow-down.svg" alt="▼" class="filter-arrow">';
    }
    if (weightBtn) {
        weightBtn.innerHTML = activeBracketFilters.weight 
            ? `Вес: ${activeBracketFilters.weight} <img src="img_musorka/arrow-down.svg" alt="▼" class="filter-arrow">`
            : 'Весовая категория <img src="img_musorka/arrow-down.svg" alt="▼" class="filter-arrow">';
    }
}

function filterBrackets() {
    const container = document.getElementById('brackets-container');
    if (!container) return;
    
    const allBrackets = container.querySelectorAll('.tournament-bracket');
    
    if (!activeBracketFilters.ageGroup && !activeBracketFilters.weight) {
        allBrackets.forEach(b => b.style.display = '');
        return;
    }
    
    allBrackets.forEach(bracket => {
        const title = bracket.querySelector('.bracket-title');
        const subtitle = bracket.closest('.reglament-page-sheet')?.querySelector('h3');
        
        let show = true;
        
        if (activeBracketFilters.ageGroup) {
            const ageTitle = bracket.closest('.reglament-page-sheet')?.querySelector('h2');
            if (ageTitle && !ageTitle.textContent.includes(activeBracketFilters.ageGroup.toUpperCase())) {
                show = false;
            }
        }
        
        if (activeBracketFilters.weight && subtitle) {
            if (!subtitle.textContent.includes(activeBracketFilters.weight)) {
                show = false;
            }
        }
        
        bracket.style.display = show ? '' : 'none';
    });
    
    // Скрываем пустые листы
    container.querySelectorAll('.reglament-page-sheet').forEach(sheet => {
        const visibleBrackets = sheet.querySelectorAll('.tournament-bracket[style*="display: none"]');
        const allBrackets = sheet.querySelectorAll('.tournament-bracket');
        if (visibleBrackets.length === allBrackets.length && allBrackets.length > 0) {
            sheet.style.display = 'none';
        } else {
            sheet.style.display = '';
        }
    });
}

function resetBracketFilters() {
    activeBracketFilters = { ageGroup: null, weight: null };
    document.querySelectorAll('#filters-brackets .filter-btn').forEach(b => b.classList.remove('active'));
    document.querySelector('#filters-brackets .filter-btn[data-filter="common"]').classList.add('active');
    updateBracketFilterButtons();
    filterBrackets();
}
// Обработчики для кнопок-фильтров в разделе "Графики боев"
document.querySelector('#filters-brackets .filter-btn[data-filter="common"]').addEventListener('click', resetBracketFilters);

document.querySelector('#filters-brackets .filter-btn[data-filter="ageGroup"]').addEventListener('click', function(e) {
    e.stopPropagation();
    const dropdown = this.querySelector('.filter-dropdown');
    if (dropdown) {
        dropdown.classList.toggle('visible');
        document.querySelector('#filters-brackets .filter-btn[data-filter="weight"] .filter-dropdown')?.classList.remove('visible');
    }
});

document.querySelector('#filters-brackets .filter-btn[data-filter="weight"]').addEventListener('click', function(e) {
    e.stopPropagation();
    const dropdown = this.querySelector('.filter-dropdown');
    if (dropdown) {
        populateWeightFilterOptions();
        dropdown.classList.toggle('visible');
        document.querySelector('#filters-brackets .filter-btn[data-filter="ageGroup"] .filter-dropdown')?.classList.remove('visible');
    }
});

document.getElementById('resetFiltersBracketsBtn').addEventListener('click', resetBracketFilters);

// Закрытие выпадающих списков при клике вне
document.addEventListener('click', () => {
    document.querySelectorAll('#filters-brackets .filter-dropdown').forEach(d => d.classList.remove('visible'));
});

})();