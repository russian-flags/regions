import { loadFlag, preloadFlag, regions } from "@russian-flags/regions";

function requiredNode(selector) {
  const node = document.querySelector(selector);
  if (!node) {
    throw new Error(`Example DOM is missing required node: ${selector}`);
  }
  return node;
}

const list = requiredNode("#flagsList");
const summary = requiredNode("#summary");
const flagModal = requiredNode("#flagModal");
const flagModalTitle = requiredNode("#flagModalTitle");
const flagModalImage = requiredNode("#flagModalImage");
const flagModalClose = requiredNode(".flag-modal__close");

const loaded = new Set();
const nameCollator = new Intl.Collator("ru");
const regionByCode = new Map(regions.map((region) => [region.code, region]));
let rowObserver;

function sortedRegions() {
  return [...regions].sort((left, right) => nameCollator.compare(left.nameRu, right.nameRu));
}

function makeCell(className, children) {
  const cell = document.createElement("td");
  if (className) {
    cell.className = className;
  }
  cell.append(...children);
  return cell;
}

function makePlaceCell(region) {
  const name = document.createElement("strong");
  name.textContent = region.nameRu;

  const englishName = document.createElement("span");
  englishName.textContent = region.nameEn;

  return makeCell("place", [name, englishName]);
}

function makeIdentifierCell(region) {
  const code = document.createElement("strong");
  code.textContent = region.code;

  const iso = document.createElement("span");
  iso.textContent = region.isoCode;

  return makeCell("identifier", [code, iso]);
}

function makeFlagCell() {
  const frame = document.createElement("button");
  frame.className = "flag-frame pending";
  frame.type = "button";
  frame.dataset.kind = "flag";
  frame.textContent = "lazy";
  return makeCell("flag-cell", [frame]);
}

function makeFormatCell(region) {
  const extension = document.createElement("strong");
  extension.textContent = "SVG";

  const details = document.createElement("span");
  details.textContent = `flags/${region.code.toLowerCase()}.svg`;
  details.title = details.textContent;

  const numericCodes = document.createElement("span");
  numericCodes.textContent = region.numericCodes.length
    ? `автокоды: ${region.numericCodes.map((code) => String(code).padStart(2, "0")).join(", ")}`
    : "без автомобильного кода";

  return makeCell("format", [extension, details, numericCodes]);
}

function makeRow(region) {
  const row = document.createElement("tr");
  row.dataset.code = region.code;
  row.append(
    makePlaceCell(region),
    makeIdentifierCell(region),
    makeFlagCell(),
    makeFormatCell(region),
  );
  row.addEventListener("pointerenter", () => preloadFlag(region.code), { once: true });
  row.addEventListener("focusin", () => preloadFlag(region.code), { once: true });
  return row;
}

function updateSummary() {
  summary.textContent = `${regions.length} регионов, ${regions.length} SVG-флагов, загружено чанков: ${loaded.size}`;
}

function renderImageError(frame) {
  frame.classList.add("load-error");
  frame.replaceChildren("не отображается");
}

function openFlagModal(image, region) {
  flagModalTitle.textContent = region.nameRu;
  flagModalImage.src = image.currentSrc || image.src;
  flagModalImage.alt = `Флаг ${region.nameRu}`;

  if (typeof flagModal.showModal === "function") {
    flagModal.showModal();
  } else {
    flagModal.setAttribute("open", "");
  }
}

async function hydrateRow(row) {
  if (row.dataset.loaded === "true") {
    return;
  }

  const code = row.dataset.code;
  const region = code ? regionByCode.get(code) : undefined;
  if (!code || !region) {
    return;
  }

  const image = await loadFlag(code, {
    alt: `Флаг ${region.nameRu}`,
    title: `flags/${code.toLowerCase()}.svg`,
  });

  image.addEventListener(
    "error",
    () => {
      const frame = row.querySelector('[data-kind="flag"]');
      if (frame) {
        renderImageError(frame);
      }
    },
    { once: true },
  );

  const frame = row.querySelector('[data-kind="flag"]');
  if (frame) {
    frame.classList.remove("pending");
    frame.replaceChildren(image);
    frame.addEventListener("click", () => openFlagModal(image, region));
  }

  loaded.add(code);
  row.dataset.loaded = "true";
  updateSummary();
}

function observeRows() {
  rowObserver?.disconnect();

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          observer.unobserve(entry.target);
          void hydrateRow(entry.target);
        }
      }
    },
    { rootMargin: "360px 0px" },
  );

  rowObserver = observer;
  for (const row of list.querySelectorAll("tr[data-code]")) {
    observer.observe(row);
  }
}

function render() {
  list.replaceChildren(...sortedRegions().map(makeRow));
  updateSummary();
  observeRows();
}

flagModalClose.addEventListener("click", () => {
  flagModal.close();
});

flagModal.addEventListener("click", (event) => {
  if (event.target === flagModal) {
    flagModal.close();
  }
});

render();
