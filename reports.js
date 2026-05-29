(function() {
    
    const STORAGE_KEY = 'reportsList';
    
    // Элементы
    const addReportBtn = document.getElementById('addReportBtn');
    const reportsActions = document.getElementById('reportsActions');
    const reportsEmpty = document.getElementById('reportsEmpty');
    const reportsForm = document.getElementById('reportsForm');
    const reportsList = document.getElementById('reportsList');
    const backToListBtn = document.getElementById('backToListBtn');
    const createReportBtn = document.getElementById('createReportBtn');
    const startDateInput = document.getElementById('startDate');
    const startDatePicker = document.getElementById('startDatePicker');
    const endDateInput = document.getElementById('endDate');
    const endDatePicker = document.getElementById('endDatePicker');
    
    // Окно подтверждения удаления
    const confirmOverlay = document.getElementById('confirmOverlay');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const confirmCancelBtn = document.getElementById('confirmCancelBtn');
    let cardToDelete = null;
    
    // Скрываем окно при загрузке
    confirmOverlay.classList.remove('visible');
    confirmOverlay.style.display = 'none';
    
    // Загрузка списка отчётов
    function loadReports() {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) return [];
        try { return JSON.parse(saved); } catch (e) { return []; }
    }
    
    // Сохранение списка отчётов
    function saveReports(reports) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    }
    
    // Рендер списка отчётов
    function renderReports() {
        const reports = loadReports();
        
        if (reports.length === 0) {
            reportsList.style.display = 'none';
            reportsEmpty.style.display = 'block';
            return;
        }
        
        reportsEmpty.style.display = 'none';
        reportsList.style.display = 'flex';
        reportsList.innerHTML = '';
        
        reports.forEach((report, index) => {
            const card = document.createElement('div');
            card.className = 'report-card';
            
            const title = document.createElement('div');
            title.className = 'report-card__title';
            title.textContent = report.name;
            
            const divider = document.createElement('div');
            divider.className = 'report-card__divider';
            
            const icons = document.createElement('div');
            icons.className = 'report-card__icons';
            
            const exportIcon = document.createElement('div');
            exportIcon.className = 'report-card__icon report-card__icon--export';
            exportIcon.innerHTML = '<img src="img_musorka/word-icon.svg" alt="Экспорт">';
            exportIcon.title = 'Скачать в Word';
            exportIcon.addEventListener('click', (e) => {
                e.stopPropagation();
                exportToWord(report.id);
            });
            
            const pdfIcon = document.createElement('div');
            pdfIcon.className = 'report-card__icon report-card__icon--pdf';
            pdfIcon.innerHTML = '<img src="img_musorka/pdf-icon.svg" alt="Просмотр">';
            pdfIcon.title = 'Просмотреть отчёт';
            pdfIcon.addEventListener('click', (e) => {
                e.stopPropagation();
                viewReport(report.id);
            });
            
            const deleteIcon = document.createElement('div');
            deleteIcon.className = 'report-card__icon report-card__icon--delete';
            deleteIcon.innerHTML = '<img src="img_musorka/Musorka.svg" alt="Удалить">';
            deleteIcon.title = 'Удалить отчёт';
            deleteIcon.addEventListener('click', (e) => {
                e.stopPropagation();
                showConfirmDialog(card, report.id, e);
            });
            
            icons.appendChild(exportIcon);
            icons.appendChild(pdfIcon);
            icons.appendChild(deleteIcon);
            
            card.appendChild(title);
            card.appendChild(divider);
            card.appendChild(icons);
            
            card.addEventListener('dblclick', () => {
                openReport(report.id);
            });
            
            reportsList.appendChild(card);
        });
    }
function initReportData(reportId) {
    localStorage.setItem(`judgesData_${reportId}`, '[]');
    localStorage.setItem(`athletesData_${reportId}`, '[]');
    localStorage.setItem(`reglamentData_${reportId}`, '{}');
    localStorage.setItem(`bracketsData_${reportId}`, '{}');
    localStorage.setItem(`weightCategoriesByAgeGroup_${reportId}`, '{}');
    localStorage.setItem(`customWeights_${reportId}`, '[]');
}
    
    function createReport(name, startDate, endDate) {
        const reports = loadReports();
        const newReport = {
            id: Date.now().toString(),
            name: name,
            startDate: startDate,
            endDate: endDate,
            createdAt: new Date().toISOString()
        };
        reports.push(newReport);
        saveReports(reports);
        return newReport;
    }
    
    function deleteReport(id) {
        let reports = loadReports();
        reports = reports.filter(r => r.id !== id);
        saveReports(reports);
        renderReports();
    }
    
    function openReport(id) {
        const reports = loadReports();
        const report = reports.find(r => r.id === id);
        if (report) {
            localStorage.setItem('competitionName', report.name);
            localStorage.setItem('startDate', report.startDate);
            localStorage.setItem('endDate', report.endDate);
            localStorage.setItem('currentReportId', report.id);
            window.location.href = 'razvilka.html';
        }
    }
    
async function exportToWord(id) {
    const reports = loadReports();
    const report = reports.find(r => r.id === id);
    if (!report) return;
    
    localStorage.setItem('competitionName', report.name);
    localStorage.setItem('startDate', report.startDate);
    localStorage.setItem('endDate', report.endDate);
    localStorage.setItem('currentReportId', report.id);
    
    const { Document, Packer, Paragraph, AlignmentType, HeadingLevel, convertInchesToTwip } = window.docx;
    
    const athletesData = JSON.parse(localStorage.getItem(`athletesData_${report.id}`) || '[]');
    
    const doc = new Document({
        sections: [{
            properties: {
                page: {
                    margin: {
                        top: convertInchesToTwip(0.8),
                        bottom: convertInchesToTwip(0.8),
                        left: convertInchesToTwip(0.8),
                        right: convertInchesToTwip(0.8),
                    }
                }
            },
            children: [
                new Paragraph({
                    text: `Даты проведения: ${report.startDate} — ${report.endDate}`,
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 200 }
                }),
                ...buildReglamentSection(),
            ]
        }]
    });
    
    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.name.replace(/[^a-zA-Zа-яА-Я0-9]/g, '_')}.docx`;
    a.click();
    URL.revokeObjectURL(url);
}
function buildJudgesSection(judges) {
    const { Paragraph, TextRun, Table, TableRow, TableCell, AlignmentType, WidthType, BorderStyle, ShadingType } = window.docx;
    const children = [];
    
    // Группируем по коллегиям
    const mainCollegium = judges.filter(j => j.referee === 'Главная судейская коллегия');
    const referees = judges.filter(j => j.referee === 'Рефери и боковые судьи');
    const support = judges.filter(j => j.referee === 'Судейский вспомогательный аппарат');
    
    // Главная судейская коллегия
    if (mainCollegium.length > 0) {
        children.push(new Paragraph({
            text: 'Главная судейская коллегия',
            heading: docx.HeadingLevel.HEADING_3,
            spacing: { after: 100 }
        }));
        
        const tableRows = [
            new TableRow({
                children: ['Должность', 'ФИО', 'Категория', 'Регион'].map(text =>
                    new TableCell({
                        children: [new Paragraph({ text, alignment: AlignmentType.CENTER, spacing: { before: 20, after: 20 } })],
                        width: { size: 25, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.SOLID, color: 'E0E0E0' }
                    })
                )
            })
        ];
        
        mainCollegium.forEach(judge => {
            tableRows.push(new TableRow({
                children: [
                    judge.refereePosition || '',
                    judge.fio || '',
                    judge.refereeCategory || '',
                    `${judge.subject || ''}, ${judge.city || ''}`
                ].map(text =>
                    new TableCell({
                        children: [new Paragraph({ text, spacing: { before: 20, after: 20 } })],
                        width: { size: 25, type: WidthType.PERCENTAGE }
                    })
                )
            }));
        });
        
        children.push(new Table({ rows: tableRows, width: { size: 100, type: WidthType.PERCENTAGE } }));
    }
    
    // Рефери и боковые судьи
    if (referees.length > 0) {
        children.push(new Paragraph({
            text: 'Рефери и боковые судьи',
            heading: docx.HeadingLevel.HEADING_3,
            spacing: { before: 300, after: 100 }
        }));
        
        const tableRows = [
            new TableRow({
                children: ['№', 'ФИО', 'Категория', 'Регион'].map(text =>
                    new TableCell({
                        children: [new Paragraph({ text, alignment: AlignmentType.CENTER, spacing: { before: 20, after: 20 } })],
                        width: { size: text === '№' ? 10 : 30, type: WidthType.PERCENTAGE },
                        shading: { type: ShadingType.SOLID, color: 'E0E0E0' }
                    })
                )
            })
        ];
        
        referees.forEach((judge, index) => {
            tableRows.push(new TableRow({
                children: [
                    String(index + 1),
                    judge.fio || '',
                    judge.refereeCategory || '',
                    `${judge.subject || ''}, ${judge.city || ''}`
                ].map(text =>
                    new TableCell({
                        children: [new Paragraph({ text, spacing: { before: 20, after: 20 } })],
                        width: { size: index === 0 ? 10 : 30, type: WidthType.PERCENTAGE }
                    })
                )
            }));
        });
        
        children.push(new Table({ rows: tableRows, width: { size: 100, type: WidthType.PERCENTAGE } }));
    }
    
    return children;
}

function buildAthletesSection(athletes) {
    const { Paragraph, TextRun, Table, TableRow, TableCell, AlignmentType, WidthType, ShadingType } = window.docx;
    const children = [];
    
    // Группируем по возрастным группам
    const grouped = {};
    athletes.forEach(a => {
        const key = a.ageGroup || 'Без группы';
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(a);
    });
    
    const ageGroupOrder = [
        'Девушки 13-14 лет', 'Девушки 15-16 лет', 'Юниорки 17-18 лет', 'Юниорки 19-22 года', 'Женщины 19-40 лет',
        'Юноши 13-14 лет', 'Юноши 15-16 лет', 'Юниоры 17-18 лет', 'Юниоры 19-22 года', 'Мужчины 19-40 лет'
    ];
    
    Object.keys(grouped)
        .sort((a, b) => ageGroupOrder.indexOf(a) - ageGroupOrder.indexOf(b))
        .forEach(ageGroup => {
            const groupAthletes = grouped[ageGroup];
            
            children.push(new Paragraph({
                text: ageGroup,
                heading: docx.HeadingLevel.HEADING_3,
                spacing: { after: 100 }
            }));
            
            const tableRows = [
                new TableRow({
                    children: ['№', 'ФИО', 'Дата рождения', 'Регион', 'Организация'].map(text =>
                        new TableCell({
                            children: [new Paragraph({ text, alignment: AlignmentType.CENTER, spacing: { before: 20, after: 20 } })],
                            width: { size: text === '№' ? 10 : text === 'ФИО' ? 30 : 20, type: WidthType.PERCENTAGE },
                            shading: { type: ShadingType.SOLID, color: 'E0E0E0' }
                        })
                    )
                })
            ];
            
            groupAthletes.sort((a, b) => (parseInt(a.athleteNumber) || 0) - (parseInt(b.athleteNumber) || 0))
                .forEach(athlete => {
                    tableRows.push(new TableRow({
                        children: [
                            athlete.athleteNumber || '',
                            athlete.fio || '',
                            athlete.birthdate || '',
                            `${athlete.subject || ''}, ${athlete.city || ''}`,
                            athlete.sportsOrg || ''
                        ].map(text =>
                            new TableCell({
                                children: [new Paragraph({ text, spacing: { before: 20, after: 20 } })],
                                width: { size: text === athlete.athleteNumber ? 10 : text === athlete.fio ? 30 : 20, type: WidthType.PERCENTAGE }
                            })
                        )
                    }));
                });
            
            children.push(new Table({ rows: tableRows, width: { size: 100, type: WidthType.PERCENTAGE } }));
        });
    
    return children;
}


    function viewReport(id) {
        const reports = loadReports();
        const report = reports.find(r => r.id === id);
        if (report) {
            localStorage.setItem('competitionName', report.name);
            localStorage.setItem('startDate', report.startDate);
            localStorage.setItem('endDate', report.endDate);
            localStorage.setItem('currentReportId', report.id);
            alert('Просмотр отчёта будет реализован позже');
        }
    }
    
    function showConfirmDialog(cardElement, id, event) {
        cardToDelete = { card: cardElement, id: id };
        
        const x = event.clientX - 80;
        const y = event.clientY - 51;
        
        confirmOverlay.style.display = 'flex';
        confirmOverlay.style.justifyContent = 'flex-start';
        confirmOverlay.style.alignItems = 'flex-start';
        confirmOverlay.classList.add('visible');
        
        const box = confirmOverlay.querySelector('.confirm-box');
        box.style.position = 'fixed';
        box.style.left = x + 'px';
        box.style.top = y + 'px';
    }
    
    function hideConfirmDialog() {
        confirmOverlay.classList.remove('visible');
        confirmOverlay.style.display = 'none';
        confirmOverlay.style.justifyContent = 'center';
        confirmOverlay.style.alignItems = 'center';
        
        const box = confirmOverlay.querySelector('.confirm-box');
        box.style.position = '';
        box.style.left = '';
        box.style.top = '';
        
        cardToDelete = null;
    }
    
    confirmDeleteBtn.addEventListener('click', () => {
        if (cardToDelete) {
            deleteReport(cardToDelete.id);
        }
        hideConfirmDialog();
    });
    
    confirmCancelBtn.addEventListener('click', hideConfirmDialog);
    
    confirmOverlay.addEventListener('click', (e) => {
        if (e.target === confirmOverlay) hideConfirmDialog();
    });
    
    addReportBtn.addEventListener('click', () => {
        reportsActions.style.display = 'none';
        reportsEmpty.style.display = 'none';
        reportsList.style.display = 'none';
        reportsForm.style.display = 'flex';
        backToListBtn.style.display = 'flex';
        document.querySelector('.main-content').classList.add('form-active');
    });
    
    backToListBtn.addEventListener('click', () => {
        reportsActions.style.display = 'flex';
        reportsForm.style.display = 'none';
        backToListBtn.style.display = 'none';
        document.querySelector('.main-content').classList.remove('form-active');
        renderReports();
    });
    
createReportBtn.addEventListener('click', () => {
    const name = document.getElementById('competitionName').value.trim();
    if (!name) {
        alert('Введите наименование соревнований');
        return;
    }
    
    const startDate = startDateInput.value;
    const endDate = endDateInput.value;
    
    const newReport = createReport(name, startDate, endDate);
    
    // Копируем текущие данные и привязываем к новому отчёту
    initReportData(newReport.id);
    
    localStorage.setItem('competitionName', name);
    localStorage.setItem('startDate', startDate);
    localStorage.setItem('endDate', endDate);
    localStorage.setItem('currentReportId', newReport.id);
    
    document.getElementById('competitionName').value = '';
    startDateInput.value = '';
    endDateInput.value = '';
    
    window.location.href = 'razvilka.html';
});
    
    function setupDateMask(input, picker) {
        input.addEventListener('input', function(e) {
            let value = this.value.replace(/[^0-9]/g, '');
            if (value.length >= 2) value = value.slice(0, 2) + '.' + value.slice(2);
            if (value.length >= 5) value = value.slice(0, 5) + '.' + value.slice(5);
            if (value.length > 10) value = value.slice(0, 10);
            this.value = value;
        });
        
        const icon = input.previousElementSibling;
        if (icon) {
            icon.addEventListener('click', () => picker.showPicker());
        }
        
        picker.addEventListener('change', function() {
            if (this.value) {
                const date = new Date(this.value);
                const day = String(date.getDate()).padStart(2, '0');
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const year = date.getFullYear();
                input.value = `${day}.${month}.${year}`;
            }
        });
    }
    
    setupDateMask(startDateInput, startDatePicker);
    setupDateMask(endDateInput, endDatePicker);
    
    startDatePicker.addEventListener('change', function() {
        if (this.value) {
            const startDate = new Date(this.value);
            const maxDate = new Date(startDate);
            maxDate.setDate(maxDate.getDate() + 11);
            endDatePicker.setAttribute('max', maxDate.toISOString().split('T')[0]);
            endDatePicker.setAttribute('min', this.value);
            if (endDatePicker.value && (endDatePicker.value < this.value || endDatePicker.value > maxDate.toISOString().split('T')[0])) {
                endDatePicker.value = '';
                endDateInput.value = '';
            }
        }
    });
    
    endDateInput.addEventListener('input', function() {
        const startVal = startDateInput.value;
        const endVal = this.value;
        if (startVal && endVal && startVal.length === 10 && endVal.length === 10) {
            const startParts = startVal.split('.');
            const endParts = endVal.split('.');
            const startDate = new Date(startParts[2], startParts[1] - 1, startParts[0]);
            const endDate = new Date(endParts[2], endParts[1] - 1, endParts[0]);
            const diffDays = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24));
            this.style.border = diffDays > 11 ? '1px solid red' : '';
        }
    });
    
    renderReports();
    
    const searchInput = document.querySelector('.search-input');
    searchInput.addEventListener('input', function() {
        const query = this.value.toLowerCase();
        const cards = document.querySelectorAll('.report-card');
        cards.forEach(card => {
            const title = card.querySelector('.report-card__title').textContent.toLowerCase();
            card.style.display = title.includes(query) ? 'flex' : 'none';
        });
    });

function buildReglamentSection() {
    const { Paragraph, Table, TableRow, TableCell, AlignmentType, ShadingType, HeadingLevel, WidthType } = window.docx;
    const children = [];
    
    const startDateStr = localStorage.getItem('startDate');
    const endDateStr = localStorage.getItem('endDate');
    const athletesData = JSON.parse(localStorage.getItem('athletesData') || '[]');
    const reglamentData = JSON.parse(localStorage.getItem('reglamentData') || '{}');
    
    if (!startDateStr || !endDateStr || athletesData.length === 0) {
        children.push(new Paragraph({ text: 'Нет данных для регламента', alignment: AlignmentType.CENTER }));
        return children;
    }
    
    const startParts = startDateStr.split('.');
    const endParts = endDateStr.split('.');
    const startDate = new Date(startParts[2], startParts[1] - 1, startParts[0]);
    const endDate = new Date(endParts[2], endParts[1] - 1, endParts[0]);
    const totalDays = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
    
    const weekDays = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
    const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    
    const genderOrder = [
        "Девушки 13-14 лет", "Девушки 15-16 лет", "Юниорки 17-18 лет", "Юниорки 19-22 года", "Женщины 19-40 лет",
        "Юноши 13-14 лет", "Юноши 15-16 лет", "Юниоры 17-18 лет", "Юниоры 19-22 года", "Мужчины 19-40 лет"
    ];
    
    const ageGroups = [...new Set(athletesData.map(a => a.ageGroup))]
        .sort((a, b) => genderOrder.indexOf(a) - genderOrder.indexOf(b));
    
    if (ageGroups.length === 0) return children;
    
    // Дни соревнований: исключаем первый и последний
    const dayColumns = [];
    for (let d = 1; d < totalDays - 1; d++) {
        const dayDate = new Date(startDate);
        dayDate.setDate(dayDate.getDate() + d);
        dayColumns.push({
            dateStr: dayDate.getDate() + ' ' + months[dayDate.getMonth()],
            weekDay: weekDays[dayDate.getDay()]
        });
    }
    
    const battleDays = dayColumns.length;
    const prelDays = Math.max(0, battleDays - 2);
    const hasSemi = battleDays >= 2;
    const hasFinal = battleDays >= 1;
    
    children.push(new Paragraph({
        text: 'РЕГЛАМЕНТ БОЁВ ПО ДНЯМ',
        heading: HeadingLevel.HEADING_2,
        alignment: AlignmentType.CENTER,
        spacing: { before: 400, after: 200 },
        pageBreakBefore: true
    }));
    
    ageGroups.forEach(ageGroup => {
        const weightsInGroup = {};
        athletesData.forEach(card => {
            if (card.ageGroup === ageGroup) {
                const w = card.weightCategory;
                weightsInGroup[w] = (weightsInGroup[w] || 0) + 1;
            }
        });
        
        const weights = Object.keys(weightsInGroup).sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0));
        if (weights.length === 0) return;
        
        children.push(new Paragraph({
            text: `РЕГЛАМЕНТ БОЕВ ПО ДНЯМ ${ageGroup.toUpperCase()}`,
            heading: HeadingLevel.HEADING_3,
            alignment: AlignmentType.CENTER,
            spacing: { before: 200, after: 100 }
        }));
        
        const savedData = reglamentData[ageGroup] || {};
        const rows = [];
        
        // Строка 1: Стадия
        const row1Cells = [];
        row1Cells.push(makeCell('Стадия', { colSpan: 2, shading: 'E0E0E0' }));
        if (prelDays > 0) row1Cells.push(makeCell('ПРЕДВАРИТЕЛЬНЫЕ БОИ', { colSpan: prelDays, shading: 'E0E0E0' }));
        if (hasSemi) row1Cells.push(makeCell('ПОЛУФИНАЛ', { shading: 'E0E0E0' }));
        if (hasFinal) row1Cells.push(makeCell('ФИНАЛ', { shading: 'E0E0E0' }));
        row1Cells.push(makeCell('ВСЕГО\nБОЁВ', { rowSpan: 6, shading: 'E0E0E0' }));
        rows.push(new TableRow({ children: row1Cells }));
        
        // Строка 2: Дата
        const row2Cells = [];
        row2Cells.push(makeCell('Дата', { colSpan: 2, shading: 'E0E0E0' }));
        dayColumns.forEach(dc => row2Cells.push(makeCell(dc.dateStr, { shading: 'E0E0E0' })));
        rows.push(new TableRow({ children: row2Cells }));
        
        // Строка 3: ВЗВЕШИВАНИЕ
        const row3Cells = [];
        row3Cells.push(makeCell('ВЗВЕШИВАНИЕ', { colSpan: 2, shading: 'E0E0E0' }));
        dayColumns.forEach((dc, i) => {
            const key = `2_${i}`;
            row3Cells.push(makeCell(savedData[key] || '-'));
        });
        rows.push(new TableRow({ children: row3Cells }));
        
        // Строка 4: НАЧАЛО БОЕВ
        const row4Cells = [];
        row4Cells.push(makeCell('НАЧАЛО БОЕВ', { colSpan: 2, shading: 'E0E0E0' }));
        dayColumns.forEach((dc, i) => {
            const key = `3_${i}`;
            row4Cells.push(makeCell(savedData[key] || '-'));
        });
        rows.push(new TableRow({ children: row4Cells }));
        
        // Строка 5: Сессия
        const row5Cells = [];
        row5Cells.push(makeCell('Сессия', { colSpan: 2, shading: 'E0E0E0' }));
        dayColumns.forEach((dc, i) => row5Cells.push(makeCell(String(i + 1))));
        rows.push(new TableRow({ children: row5Cells }));
        
        // Строка 6: Вес. категория / Кол-во / дни недели
        const row6Cells = [];
        row6Cells.push(makeCell('Вес. категория', { shading: 'E0E0E0' }));
        row6Cells.push(makeCell('Кол-во', { shading: 'E0E0E0' }));
        dayColumns.forEach(dc => row6Cells.push(makeCell(dc.weekDay, { shading: 'E0E0E0' })));
        rows.push(new TableRow({ children: row6Cells }));
        
        // Строки весовых категорий
        let totalAthletes = 0;
        const colSums = new Array(battleDays).fill(0);
        
        weights.forEach((weight, rowIndex) => {
            const count = weightsInGroup[weight];
            totalAthletes += count;
            const cells = [];
            cells.push(makeCell(weight.replace(' кг', '')));
            cells.push(makeCell(String(count)));
            
            let rowSum = 0;
            for (let d = 0; d < battleDays; d++) {
                const key = `${6 + rowIndex}_${d}`;
                const val = savedData[key] || '-';
                cells.push(makeCell(val));
                const numVal = parseFloat(val);
                if (!isNaN(numVal)) {
                    colSums[d] += numVal;
                    rowSum += numVal;
                }
            }
            cells.push(makeCell(rowSum > 0 ? String(rowSum) : '-', { shading: 'E0E0E0' }));
            rows.push(new TableRow({ children: cells }));
        });
        
        // Строка Итого
        const totalCells = [];
        totalCells.push(makeCell('Итого:', { shading: 'E0E0E0' }));
        totalCells.push(makeCell(String(totalAthletes), { shading: 'E0E0E0' }));
        let grandTotal = 0;
        for (let d = 0; d < battleDays; d++) {
            totalCells.push(makeCell(colSums[d] > 0 ? String(colSums[d]) : '-', { shading: 'E0E0E0' }));
            grandTotal += colSums[d];
        }
        totalCells.push(makeCell(grandTotal > 0 ? String(grandTotal) : '-', { shading: 'E0E0E0' }));
        rows.push(new TableRow({ children: totalCells }));
        
        children.push(new Table({ rows, width: { size: 100, type: WidthType.PERCENTAGE } }));
    });
    
    return children;
}

function makeCell(text, opts = {}) {
    const { Paragraph, TableCell, AlignmentType, ShadingType } = window.docx;
    const cellOpts = {
        children: [new Paragraph({ text: String(text), alignment: AlignmentType.CENTER, spacing: { before: 10, after: 10 } })],
    };
    if (opts.colSpan) cellOpts.columnSpan = opts.colSpan;
    if (opts.rowSpan) cellOpts.rowSpan = opts.rowSpan;
    if (opts.shading) cellOpts.shading = { type: ShadingType.SOLID, color: opts.shading };
    return new TableCell(cellOpts);
}
function makeCell(text, opts = {}) {
    const { Paragraph, TableCell, AlignmentType, ShadingType } = window.docx;
    const cellOpts = {
        children: [new Paragraph({ text: String(text), alignment: AlignmentType.CENTER, spacing: { before: 10, after: 10 } })],
    };
    if (opts.colSpan) cellOpts.columnSpan = opts.colSpan;
    if (opts.rowSpan) cellOpts.rowSpan = opts.rowSpan;
    if (opts.shading) cellOpts.shading = { type: ShadingType.SOLID, color: opts.shading };
    return new TableCell(cellOpts);
}


})();