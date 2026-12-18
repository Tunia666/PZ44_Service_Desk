const form = document.querySelector("#ticket-form");
const list = document.querySelector("#ticket-list");
const status = document.querySelector("#status");
const summary = document.querySelector("#summary");
const refreshButton = document.querySelector("#refresh-button");
const sendButton = document.querySelector("#send-button");

function setStatus(text, kind = "info") {
  status.textContent = text;
  status.dataset.kind = kind;
}

function renderTickets(items) {
  // TODO 1: очистите list и создайте карточку каждого обращения через createElement/textContent.
  // В карточке нужны номер #id, имя, текст проблемы и статус.
  list.innerHTML = "";

  if (!items || items.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "Обращений пока нет.";
    list.append(empty);
    return;
  }

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "ticket-card";

    const header = document.createElement("div");
    header.className = "ticket-header";

    const title = document.createElement("strong");
    title.textContent = `#${item.id} — ${item.customer}`;

    const badge = document.createElement("span");
    badge.className = "ticket-status";
    badge.textContent = item.status || "Новое";

    const problem = document.createElement("p");
    problem.textContent = item.problem;

    header.append(title, badge);
    card.append(header, problem);
    list.append(card);
  });
}

async function loadTickets() {
  // TODO 2: GET /api/tickets → проверка response.ok → response.json() → renderTickets(data.items).
  // Отобразите data.total в #summary; ошибки покажите через setStatus().
  setStatus("Загрузка обращений...", "info");

  try {
    const response = await fetch("/api/tickets");
    if (!response.ok) {
      throw new Error(`Ошибка загрузки: ${response.status}`);
    }

    const data = await response.json();
    renderTickets(data.items);
    summary.textContent = `Всего обращений: ${data.total}`;
    setStatus("Список обращений обновлён.", "ok");
  } catch (error) {
    setStatus(error.message || "Не удалось загрузить список обращений.", "error");
  }
}

async function createTicket(payload) {
  // TODO 3: POST /api/tickets с заголовком Content-Type: application/json.
  // Передайте JSON.stringify(payload); проверьте код ответа и прочитайте JSON.
  const response = await fetch("/api/tickets", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || data.error || `Ошибка сервера: ${response.status}`);
  }

  return data;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  // TODO 4: проверьте данные, отключите sendButton на период запроса,
  // вызовите createTicket(), очистите поля после успеха и обновите список через GET.
  const customerInput = form.elements.customer || form.querySelector("#customer");
  const problemInput = form.elements.problem || form.querySelector("#problem");

  const customer = customerInput.value.trim();
  const problem = problemInput.value.trim();

  if (customer.length < 2) {
    setStatus("Введите имя клиента (минимум 2 символа).", "error");
    return;
  }

  if (problem.length < 5) {
    setStatus("Опишите проблему подробнее (минимум 5 символов).", "error");
    return;
  }

  sendButton.disabled = true;
  setStatus("Отправка обращения...", "info");

  try {
    await createTicket({ customer, problem });
    form.reset();
    await loadTickets();
    setStatus("Обращение успешно создано!", "ok");
  } catch (error) {
    setStatus(error.message || "Ошибка при отправке обращения.", "error");
  } finally {
    sendButton.disabled = false;
  }
});

refreshButton.addEventListener("click", loadTickets);

// TODO 5: вызовите loadTickets() при загрузке страницы.
loadTickets();
