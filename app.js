(() => {
  const tg = window.Telegram?.WebApp;

  const statusDot = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");
  const subtitle = document.getElementById("subtitle");
  const checkBtn = document.getElementById("checkBtn");
  const infoCard = document.getElementById("infoCard");

  const envValue = document.getElementById("envValue");
  const platformValue = document.getElementById("platformValue");
  const versionValue = document.getElementById("versionValue");
  const themeValue = document.getElementById("themeValue");
  const userRow = document.getElementById("userRow");
  const userValue = document.getElementById("userValue");

  // Определяем, открыто ли приложение реально внутри Telegram
  const isInsideTelegram = Boolean(tg && tg.platform && tg.platform !== "unknown");

  function syncTheme() {
    if (!tg) return;
    document.documentElement.dataset.theme = tg.colorScheme || "dark";

    const bgColor = tg.themeParams?.bg_color;
    if (bgColor) {
      try {
        tg.setBackgroundColor?.(bgColor);
        tg.setHeaderColor?.(bgColor);
      } catch {
        // Старые версии клиента могут не поддерживать эти методы
      }
    }
  }

  function initTelegram() {
    if (!tg) {
      statusText.textContent = "Открыто в браузере (SDK не найден)";
      return;
    }

    // Сообщаем Telegram, что приложение готово к показу
    tg.ready();
    // Раскрываем Mini App на максимальную высоту
    tg.expand();

    syncTheme();
    tg.onEvent?.("themeChanged", syncTheme);

    if (isInsideTelegram) {
      statusDot.classList.add("is-connected");
      statusText.textContent = "Подключено к Telegram";

      const user = tg.initDataUnsafe?.user;
      if (user?.first_name) {
        subtitle.textContent = `Привет, ${user.first_name}! Каркас Telegram Mini App уже работает и ждёт первых идей.`;
      }
    } else {
      statusText.textContent = "Предпросмотр в браузере";
    }
  }

  function fillDiagnostics() {
    envValue.textContent = isInsideTelegram ? "Telegram Mini App" : "Браузер";
    platformValue.textContent = tg?.platform || "web";
    versionValue.textContent = tg?.version || "—";
    themeValue.textContent =
      tg?.colorScheme ||
      (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");

    const user = tg?.initDataUnsafe?.user;
    if (user) {
      const label = [user.first_name, user.last_name].filter(Boolean).join(" ");
      const username = user.username ? ` (@${user.username})` : "";
      userValue.textContent = `${label || user.id}${username}`;
      userRow.hidden = false;
    } else {
      userRow.hidden = true;
    }
  }

  checkBtn.addEventListener("click", () => {
    try {
      tg?.HapticFeedback?.impactOccurred("light");
    } catch {
      // Haptic доступен только на поддерживаемых мобильных клиентах
    }

    fillDiagnostics();
    infoCard.hidden = !infoCard.hidden;
    checkBtn.textContent = infoCard.hidden
      ? "Проверить Telegram SDK"
      : "Скрыть данные";
  });

  // Точка входа: сюда можно добавлять экраны, роутинг, API-запросы и логику
  initTelegram();
})();
