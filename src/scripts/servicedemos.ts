// Ejemplos interactivos de Servicios. Todo vive en la página: no se guarda ni se envía nada.

const pressOnly = (buttons: HTMLElement[], active: (btn: HTMLElement) => boolean): void => {
  for (const btn of buttons) btn.setAttribute("aria-pressed", String(active(btn)));
};

const all = <T extends HTMLElement = HTMLElement>(root: ParentNode, selector: string): T[] => [...root.querySelectorAll<T>(selector)];

/* ---------- Punto de venta ---------- */
interface Item {
  price: number;
  stock: number;
  qty: number;
}

const METER_MAX = 20;
const RESTOCK_STEP = 5;
const money = (amount: number): string => `$${amount.toLocaleString("en-US")}`;

function initSystem(root: HTMLElement): void {
  const low = Number(root.dataset.low);
  const empty = root.querySelector<HTMLElement>("[data-empty]");
  const pay = root.querySelector<HTMLButtonElement>("[data-pay]");
  const totalOut = root.querySelector<HTMLElement>("[data-total]");
  const todayOut = root.querySelector<HTMLElement>("[data-today]");
  if (!empty || !pay || !totalOut || !todayOut) return;

  const products = all<HTMLButtonElement>(root, "[data-product]");
  let items = new Map<string, Item>(products.map((el) => [
    el.dataset.product ?? "",
    { price: Number(el.dataset.price), stock: Number(el.dataset.stock), qty: 0 },
  ]));
  let today = 0;
  const total = () => [...items.values()].reduce((sum, item) => sum + item.price * item.qty, 0);

  const paint = () => {
    for (const el of products) {
      const item = items.get(el.dataset.product ?? "");
      if (!item) continue;
      const left = item.stock - item.qty;
      const id = el.dataset.product;
      el.disabled = left === 0;
      const leftOut = el.querySelector("[data-left]");
      if (leftOut) leftOut.textContent = String(left);

      const row = root.querySelector<HTMLElement>(`[data-stock-row="${id}"]`);
      row?.classList.toggle("low", left <= low);
      const rowLeft = row?.querySelector("[data-left]");
      if (rowLeft) rowLeft.textContent = String(left);
      const meter = row?.querySelector<HTMLElement>("[data-meter]");
      if (meter) meter.style.transform = `scaleX(${Math.min(1, left / METER_MAX)})`;

      const line = root.querySelector<HTMLElement>(`[data-line="${id}"]`);
      if (!line) continue;
      line.hidden = item.qty === 0;
      const qty = line.querySelector("[data-qty]");
      const sum = line.querySelector("[data-sum]");
      if (qty) qty.textContent = String(item.qty);
      if (sum) sum.textContent = money(item.price * item.qty);
    }
    const amount = total();
    totalOut.textContent = money(amount);
    todayOut.textContent = money(today);
    pay.disabled = amount === 0;
    empty.hidden = amount > 0;
  };

  const change = (id: string | undefined, update: (item: Item) => Item) => {
    const item = items.get(id ?? "");
    if (!item || !id) return;
    items = new Map(items).set(id, update(item));
    empty.textContent = empty.dataset.idle ?? "";
    paint();
  };

  for (const el of products) {
    el.addEventListener("click", () => change(el.dataset.product, (it) => (it.qty < it.stock ? { ...it, qty: it.qty + 1 } : it)));
  }
  for (const el of all(root, "[data-remove]")) {
    el.addEventListener("click", () => change(el.dataset.remove, (it) => ({ ...it, qty: Math.max(0, it.qty - 1) })));
  }
  for (const el of all(root, "[data-restock]")) {
    el.addEventListener("click", () => change(el.dataset.restock, (it) => ({ ...it, stock: it.stock + RESTOCK_STEP })));
  }
  pay.addEventListener("click", () => {
    today += total();
    items = new Map([...items].map(([id, it]) => [id, { ...it, stock: it.stock - it.qty, qty: 0 }]));
    paint();
    empty.textContent = empty.dataset.paid ?? "";
  });

  const views = all(root, "[data-view]");
  for (const btn of views) {
    btn.addEventListener("click", () => {
      pressOnly(views, (b) => b === btn);
      for (const pane of all(root, "[data-pane]")) pane.hidden = pane.dataset.pane !== btn.dataset.view;
    });
  }
}

/* ---------- Landing / portafolio ---------- */
function initWeb(root: HTMLElement): void {
  const input = root.querySelector<HTMLInputElement>("[data-site-input]");
  const url = root.querySelector<HTMLElement>("[data-site-url]");
  if (!input || !url) return;

  const idleUrl = url.textContent ?? "";
  input.addEventListener("input", () => {
    const name = input.value.trim();
    for (const el of all(root, "[data-site-name]")) el.textContent = name || input.placeholder;
    // "Café Luna" → "cafeluna"
    url.textContent = name.normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, "") || idleUrl;
  });

  const colors = all(root, "[data-site-color]");
  for (const btn of colors) {
    btn.addEventListener("click", () => {
      root.style.setProperty("--site", btn.dataset.siteColor ?? "");
      pressOnly(colors, (b) => b === btn);
    });
  }

  const modes = all(root, ".modes [data-site-mode]");
  for (const btn of all(root, "[data-site-mode]:is(button)")) {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.siteMode ?? "landing";
      root.dataset.mode = mode;
      pressOnly(modes, (b) => b.dataset.siteMode === mode);
      // El botón de abajo puede quedar lejos de la página de ejemplo en el teléfono
      if (!modes.includes(btn)) root.querySelector(".site")?.scrollIntoView({ block: "nearest" });
    });
  }
}

/* ---------- App en dos equipos ---------- */
const MAX_TASKS = 6;

function initApp(root: HTMLElement): void {
  const lists = all(root, "[data-tasks]");
  let nextId = lists[0]?.children.length ?? 0;

  const paint = () => {
    const tasks = lists[0] ? all(lists[0], "[data-task]") : [];
    const done = tasks.filter((el) => el.querySelector('[aria-pressed="true"]')).length;
    for (const el of all(root, "[data-done]")) el.textContent = String(done);
    for (const el of all(root, "[data-all]")) el.textContent = String(tasks.length);
    for (const el of all(root, "[data-progress]")) el.style.transform = `scaleX(${tasks.length ? done / tasks.length : 0})`;
  };

  for (const list of lists) {
    list.addEventListener("click", (event) => {
      const btn = (event.target as Element).closest("button");
      const id = btn?.closest<HTMLElement>("[data-task]")?.dataset.task;
      if (!btn || id === undefined) return;
      const on = btn.getAttribute("aria-pressed") !== "true";
      for (const twin of all(root, `[data-task="${id}"] button`)) twin.setAttribute("aria-pressed", String(on));
      paint();
    });
  }

  for (const form of all<HTMLFormElement>(root, "[data-add]")) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = form.querySelector("input");
      const text = input?.value.trim();
      if (!input || !text) return;
      const id = String(nextId++);
      for (const list of lists) {
        const row = list.firstElementChild?.cloneNode(true) as HTMLElement | undefined;
        if (!row) continue;
        row.dataset.task = id;
        row.classList.add("new");
        row.querySelector("button")?.setAttribute("aria-pressed", "false");
        const label = row.querySelector("[data-text]");
        if (label) label.textContent = text;
        list.append(row);
        if (list.children.length > MAX_TASKS) list.firstElementChild?.remove();
        list.scrollTop = list.scrollHeight;
      }
      input.value = "";
      paint();
    });
  }

  const views = all(root, "[data-show-view]");
  for (const btn of views) {
    btn.addEventListener("click", () => {
      root.dataset.show = btn.dataset.showView;
      pressOnly(views, (b) => b === btn);
    });
  }
}

export function initServiceDemos(): void {
  all(document, "[data-demo-system]").forEach(initSystem);
  all(document, "[data-demo-web]").forEach(initWeb);
  all(document, "[data-demo-app]").forEach(initApp);
}
