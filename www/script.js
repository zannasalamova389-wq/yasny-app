document.addEventListener('DOMContentLoaded', () => {
    const modeButtons = document.querySelectorAll('.mode-btn');
    const drawBtn = document.getElementById('draw-btn');
    const shareBtn = document.getElementById('share-btn');
    const cardEl = document.getElementById('card');
    const cardContent = document.getElementById('card-content');
    const historyList = document.getElementById('history-list');
    const clearHistoryBtn = document.getElementById('clear-history');

    let currentMode = 'day';
    let lastDrawn = null;

    // База карт для режимов "На день" и "На неделю"
    const cards = [
        { name: "Туз червей", text: "Радостная новость или приятное событие. Откройтесь этому чувству." },
        { name: "Дама пик", text: "Доверьтесь интуиции, а не чужим советам. Не торопитесь с выводами." },
        { name: "Король треф", text: "В окружении есть влиятельный человек, готовый помочь. Не бойтесь попросить." },
        { name: "Валет бубен", text: "Неожиданные возможности. Будьте внимательны к мелочам." },
        { name: "Руна Феху", text: "Символ благополучия. Ваши усилия начнут приносить плоды." },
        { name: "Руна Альгиз", text: "Вы под защитой. Смело двигайтесь вперед." },
        { name: "Дорога", text: "Возможна поездка или встреча, которая изменит планы." },
        { name: "Письмо", text: "Ждите важного известия или документа. Вопрос решится в вашу пользу." },
        { name: "Пустые хлопоты", text: "Текущие переживания напрасны. Отпустите ситуацию и не тратьте силы." },
        { name: "Встреча", text: "Неожиданное знакомство или разговор. Будьте открыты." }
    ];

    // Ответы для режима "Да / Нет"
    const yesNoAnswers = [
        { name: "Да", text: "Карты говорят «Да». Ситуация складывается в вашу пользу. Действуйте." },
        { name: "Нет", text: "Карты говорят «Нет». Сейчас не лучшее время. Стоит пересмотреть планы." },
        { name: "Возможно", text: "Всё зависит от ваших действий. Карты показывают, что вы можете повлиять на исход." },
        { name: "Да, но не сразу", text: "Ответ положительный, но потребуется время и терпение." },
        { name: "Нет, но не всё потеряно", text: "Сейчас — нет. Но ситуация может измениться, если вы измените подход." }
    ];

    // Переключение режима
    modeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            modeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentMode = btn.dataset.mode;
        });
    });

    // Вытягивание карты
    drawBtn.addEventListener('click', () => {
        cardEl.classList.remove('flipped');
        shareBtn.style.display = 'none';

        setTimeout(() => {
            let randomCard;
            
            // Выбираем базу в зависимости от режима
            if (currentMode === 'yesno') {
                randomCard = yesNoAnswers[Math.floor(Math.random() * yesNoAnswers.length)];
            } else {
                randomCard = cards[Math.floor(Math.random() * cards.length)];
            }
            
            lastDrawn = randomCard;

            let modePrefix = '';
            if (currentMode === 'week') modePrefix = 'На неделю: ';

            cardContent.innerHTML = `
                <div class="card-title">${modePrefix}${randomCard.name}</div>
                <div class="card-text">${randomCard.text}</div>
            `;
            cardEl.classList.add('flipped');
            shareBtn.style.display = 'inline-block';

            saveToHistory(randomCard);
        }, 300);
    });

    // Сохранение в историю
    function saveToHistory(card) {
        const history = JSON.parse(localStorage.getItem('yasny_history') || '[]');
        const now = new Date();
        const dateStr = now.toLocaleDateString('ru-RU') + ' ' + now.toLocaleTimeString('ru-RU', {hour:'2-digit', minute:'2-digit'});

        history.unshift({
            name: card.name,
            text: card.text,
            date: dateStr
        });

        // Храним последние 20 записей
        if (history.length > 20) history.pop();
        localStorage.setItem('yasny_history', JSON.stringify(history));
        renderHistory();
    }

    // Отрисовка истории
    function renderHistory() {
        const history = JSON.parse(localStorage.getItem('yasny_history') || '[]');
        historyList.innerHTML = '';

        if (history.length === 0) {
            historyList.innerHTML = '<p class="empty-history">Здесь появятся ваши расклады</p>';
            clearHistoryBtn.style.display = 'none';
            return;
        }

        clearHistoryBtn.style.display = 'block';
        history.forEach(item => {
            const div = document.createElement('div');
            div.className = 'history-item';
            div.innerHTML = `
                <strong>${item.name}</strong>
                <span>${item.text}</span>
                <div class="history-date">${item.date}</div>
            `;
            historyList.appendChild(div);
        });
    }

    // Очистка истории
    clearHistoryBtn.addEventListener('click', () => {
        if (confirm('Очистить всю историю?')) {
            localStorage.removeItem('yasny_history');
            renderHistory();
        }
    });

    // Кнопка «Поделиться»
    shareBtn.addEventListener('click', async () => {
        if (!lastDrawn) return;
        const shareText = `Ясный взгляд — ${lastDrawn.name}\n${lastDrawn.text}\n\nМой расклад: ${window.location.href}`;

        if (navigator.share) {
            try {
                await navigator.share({ title: 'Ясный взгляд', text: shareText });
            } catch (err) {
                console.log('Поделиться отменено');
            }
        } else {
            navigator.clipboard.writeText(shareText);
            alert('Текст расклада скопирован!');
        }
    });

    // Начальная отрисовка истории
    renderHistory();
});