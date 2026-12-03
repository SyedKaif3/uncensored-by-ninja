const state = {
  search: '',
  vram: 'all',
  category: 'all',
  sort: 'recommended',
  compareIds: []
};

const gridEl = document.getElementById('models-grid');
const emptyStateEl = document.getElementById('empty-state');
const resultsCountEl = document.getElementById('results-count');
const searchInputEl = document.getElementById('search-input');
const sortSelectEl = document.getElementById('sort-select');
const resetFiltersBtn = document.getElementById('reset-filters-btn');
const emptyResetBtn = document.getElementById('empty-reset-btn');
const vramButtons = document.querySelectorAll('.vram-filter-btn');
const categoryButtons = document.querySelectorAll('.category-filter-btn');

const compareBarEl = document.getElementById('compare-bar');
const compareCountEl = document.getElementById('compare-count');
const compareNamesEl = document.getElementById('compare-names');
const compareClearBtn = document.getElementById('compare-clear-btn');
const compareOpenBtn = document.getElementById('compare-open-btn');
const compareDialog = document.getElementById('compare-dialog');
const compareTableWrap = document.getElementById('compare-table-wrap');
const compareCloseBtn = document.getElementById('compare-close-btn');

const detailsDialog = document.getElementById('model-details-dialog');
const detailsContentEl = document.getElementById('model-details-content');

function getFilteredAndSortedModels() {
  const query = state.search.trim().toLowerCase();

  const filtered = window.MODELS.filter((model) => {
    const matchesVram = state.vram === 'all' || model.vramTier === state.vram;
    const matchesCategory = state.category === 'all' || model.categories.includes(state.category);
    if (!matchesVram || !matchesCategory) return false;
    if (!query) return true;

    const searchable = [
      model.name,
      model.size,
      model.type,
      model.bestFor,
      model.vram,
      model.context,
      model.architecture,
      model.description,
      ...model.categories
    ]
      .join(' ')
      .toLowerCase();

    return searchable.includes(query);
  });

  if (state.sort === 'vram-asc') {
    return [...filtered].sort((a, b) => a.vramMinGb - b.vramMinGb);
  }
  if (state.sort === 'size-desc') {
    return [...filtered].sort((a, b) => b.sizeRank - a.sizeRank);
  }
  if (state.sort === 'context-desc') {
    return [...filtered].sort((a, b) => b.contextNum - a.contextNum);
  }
  return filtered;
}

function renderModels() {
  const filtered = getFilteredAndSortedModels();
  const hasActiveFilter =
    state.search.trim() !== '' || state.vram !== 'all' || state.category !== 'all' || state.sort !== 'recommended';

  resultsCountEl.textContent = `Showing ${filtered.length} of ${window.MODELS.length} models`;
  resetFiltersBtn.classList.toggle('hidden', !hasActiveFilter);

  if (filtered.length === 0) {
    gridEl.innerHTML = '';
    gridEl.classList.add('hidden');
    emptyStateEl.classList.remove('hidden');
    return;
  }

  emptyStateEl.classList.add('hidden');
  gridEl.classList.remove('hidden');

  gridEl.innerHTML = filtered
    .map((model, index) => {
      const typeBadgeClass =
        model.type === 'Heretic'
          ? 'border-amber-500/25 bg-amber-500/10 text-amber-300'
          : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300';

      const isCompared = state.compareIds.includes(model.id);

      return `
        <article class="model-card ${isCompared ? 'is-compared' : ''}" style="--card-index: ${index};">
          <div class="flex items-start justify-between gap-3">
            <h2 class="text-base font-semibold leading-snug tracking-tight text-white">
              ${window.escapeHtml(model.name)}
            </h2>
            <span class="shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${typeBadgeClass}">
              ${window.escapeHtml(model.type)}
            </span>
          </div>

          <p class="mt-2.5 text-xs leading-relaxed text-zinc-400">
            ${window.escapeHtml(model.description)}
          </p>

          <dl class="mt-4 grid grid-cols-2 gap-x-3 gap-y-2.5 rounded-xl border border-white/[0.06] bg-black/30 p-3 text-xs">
            <div>
              <dt class="text-[10px] font-medium uppercase tracking-wider text-zinc-500">Size</dt>
              <dd class="mt-0.5 font-medium text-zinc-200">${window.escapeHtml(model.size)}</dd>
            </div>
            <div>
              <dt class="text-[10px] font-medium uppercase tracking-wider text-zinc-500">VRAM</dt>
              <dd class="mt-0.5 font-medium text-zinc-200">${window.escapeHtml(model.vram)}</dd>
            </div>
            <div>
              <dt class="text-[10px] font-medium uppercase tracking-wider text-zinc-500">Best for</dt>
              <dd class="mt-0.5 font-medium text-zinc-200">${window.escapeHtml(model.bestFor)}</dd>
            </div>
            <div>
              <dt class="text-[10px] font-medium uppercase tracking-wider text-zinc-500">Context / Quant</dt>
              <dd class="mt-0.5 font-medium text-zinc-200">${window.escapeHtml(model.context)} &bull; ${window.escapeHtml(model.quant)}</dd>
            </div>
          </dl>

          <div class="mt-4">
            <div class="mb-1.5 flex items-center justify-between text-[11px] text-zinc-500">
              <span>Ollama Command</span>
              <span class="font-mono text-[10px] text-zinc-500">${window.escapeHtml(model.license)}</span>
            </div>
            <div class="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#09090b] p-2">
              <code class="flex-1 truncate font-mono text-[11px] text-zinc-300" title="${window.escapeHtml(model.ollamaCmd)}">
                ${window.escapeHtml(model.ollamaCmd)}
              </code>
              <button
                type="button"
                class="copy-cmd-btn shrink-0 inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition-colors hover:bg-white/[0.12]"
                data-cmd="${window.escapeHtml(model.ollamaCmd)}"
                aria-label="Copy Ollama command for ${window.escapeHtml(model.name)}"
              >
                <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/>
                  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
                </svg>
                <span>Copy</span>
              </button>
            </div>
          </div>

          <div class="mt-auto pt-4">
            <div class="flex flex-wrap items-center gap-2">
              <a
                href="${window.escapeHtml(window.sanitizeUrl(model.huggingfaceUrl))}"
                class="external-link-trigger min-w-[130px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs font-medium text-zinc-100 transition-all hover:border-white/25 hover:bg-white/[0.09]"
                data-label="Hugging Face"
                data-url="${window.escapeHtml(window.sanitizeUrl(model.huggingfaceUrl))}"
              >
                <span>Hugging Face</span>
                <svg class="h-3.5 w-3.5 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M7 17 17 7M7 7h10v10"/>
                </svg>
              </a>

              <button
                type="button"
                class="details-btn rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
                data-model-id="${window.escapeHtml(model.id)}"
              >
                Specs
              </button>

              <button
                type="button"
                class="compare-toggle-btn rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors ${
                  isCompared
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'border-white/10 bg-white/[0.02] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                }"
                data-model-id="${window.escapeHtml(model.id)}"
                aria-pressed="${isCompared}"
                title="Compare model"
              >
                ${isCompared ? 'Added' : 'Compare'}
              </button>
            </div>
            <div class="link-confirm-slot"></div>
          </div>
        </article>
      `;
    })
    .join('');
}

function updateCompareBar() {
  const count = state.compareIds.length;
  compareBarEl.classList.toggle('hidden', count === 0);
  compareCountEl.textContent = String(count);

  if (count === 0) return;

  const selectedModels = state.compareIds
    .map((id) => window.MODELS.find((m) => m.id === id))
    .filter(Boolean);

  compareNamesEl.textContent = selectedModels.map((m) => m.name).join(' vs ');
  compareOpenBtn.disabled = count < 2;
}

function openModelDetails(modelId) {
  const model = window.MODELS.find((m) => m.id === modelId);
  if (!model) return;

  detailsContentEl.innerHTML = `
    <div class="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
      <div>
        <span class="inline-block rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">${window.escapeHtml(model.type)}</span>
        <h1 id="details-dialog-title" class="mt-2 text-lg font-semibold tracking-tight text-white">${window.escapeHtml(model.name)}</h1>
      </div>
      <button type="button" id="details-close-btn" aria-label="Close specifications" class="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100">
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M18 6 6 18M6 6l12 12"/>
        </svg>
      </button>
    </div>

    <p class="mt-4 text-xs leading-relaxed text-zinc-300">${window.escapeHtml(model.description)}</p>

    <dl class="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-white/[0.07] bg-black/30 p-4 text-xs sm:grid-cols-3">
      <div>
        <dt class="text-[10px] uppercase tracking-wider text-zinc-500">Parameters</dt>
        <dd class="mt-0.5 font-medium text-zinc-100">${window.escapeHtml(model.size)}</dd>
      </div>
      <div>
        <dt class="text-[10px] uppercase tracking-wider text-zinc-500">Architecture</dt>
        <dd class="mt-0.5 font-medium text-zinc-100">${window.escapeHtml(model.architecture)}</dd>
      </div>
      <div>
        <dt class="text-[10px] uppercase tracking-wider text-zinc-500">Context</dt>
        <dd class="mt-0.5 font-medium text-zinc-100">${window.escapeHtml(model.context)}</dd>
      </div>
      <div>
        <dt class="text-[10px] uppercase tracking-wider text-zinc-500">Quant</dt>
        <dd class="mt-0.5 font-medium text-zinc-100">${window.escapeHtml(model.quant)}</dd>
      </div>
      <div>
        <dt class="text-[10px] uppercase tracking-wider text-zinc-500">License</dt>
        <dd class="mt-0.5 font-medium text-zinc-100">${window.escapeHtml(model.license)}</dd>
      </div>
      <div>
        <dt class="text-[10px] uppercase tracking-wider text-zinc-500">Best For</dt>
        <dd class="mt-0.5 font-medium text-zinc-100">${window.escapeHtml(model.bestFor)}</dd>
      </div>
    </dl>

    <div class="mt-5">
      <h2 class="text-xs font-semibold uppercase tracking-wider text-zinc-400">VRAM by Quantization</h2>
      <div class="mt-2 grid grid-cols-3 gap-2 text-xs">
        <div class="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2.5">
          <span class="font-mono text-[11px] text-zinc-400">Q4_K_M</span>
          <p class="mt-0.5 font-semibold text-zinc-100">${window.escapeHtml(model.vramBreakdown.q4)}</p>
        </div>
        <div class="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2.5">
          <span class="font-mono text-[11px] text-zinc-400">Q6_K</span>
          <p class="mt-0.5 font-semibold text-zinc-100">${window.escapeHtml(model.vramBreakdown.q6)}</p>
        </div>
        <div class="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2.5">
          <span class="font-mono text-[11px] text-zinc-400">Q8_0</span>
          <p class="mt-0.5 font-semibold text-zinc-100">${window.escapeHtml(model.vramBreakdown.q8)}</p>
        </div>
      </div>
    </div>

    <div class="mt-5">
      <h2 class="text-xs font-semibold uppercase tracking-wider text-zinc-400">Highlights</h2>
      <ul class="mt-2 space-y-1.5 text-xs text-zinc-300">
        ${model.strengths.map((s) => `<li class="flex items-start gap-2"><span class="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400"></span><span>${window.escapeHtml(s)}</span></li>`).join('')}
      </ul>
    </div>

    <div class="mt-6 pt-4 border-t border-white/[0.08]">
      <a
        href="${window.escapeHtml(window.sanitizeUrl(model.huggingfaceUrl))}"
        class="external-link-trigger flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
        data-label="Hugging Face"
        data-url="${window.escapeHtml(window.sanitizeUrl(model.huggingfaceUrl))}"
      >
        <span>Open on Hugging Face</span>
        <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M7 17 17 7M7 7h10v10"/>
        </svg>
      </a>
      <div class="link-confirm-slot"></div>
    </div>
  `;

  detailsDialog.showModal();
  document.getElementById('details-close-btn')?.addEventListener('click', () => detailsDialog.close());
}

function openCompareModal() {
  const selected = state.compareIds
    .map((id) => window.MODELS.find((m) => m.id === id))
    .filter(Boolean);

  if (selected.length < 2) return;

  const rows = [
    ['Size', (m) => m.size],
    ['Type', (m) => m.type],
    ['VRAM (Q4)', (m) => m.vram],
    ['Context', (m) => m.context],
    ['Architecture', (m) => m.architecture],
    ['Best For', (m) => m.bestFor],
    ['License', (m) => m.license]
  ];

  compareTableWrap.innerHTML = `
    <table class="w-full text-left text-xs border-collapse">
      <thead>
        <tr class="border-b border-white/10">
          <th class="py-2.5 pr-4 font-medium text-zinc-500">Metric</th>
          ${selected.map((m) => `<th class="py-2.5 px-3 font-semibold text-white">${window.escapeHtml(m.name)}</th>`).join('')}
        </tr>
      </thead>
      <tbody class="divide-y divide-white/[0.06]">
        ${rows
          .map(
            ([label, getter]) => `
            <tr>
              <td class="py-2.5 pr-4 font-medium text-zinc-400">${window.escapeHtml(label)}</td>
              ${selected.map((m) => `<td class="py-2.5 px-3 text-zinc-200">${window.escapeHtml(getter(m))}</td>`).join('')}
            </tr>
          `
          )
          .join('')}
      </tbody>
    </table>
  `;

  compareDialog.showModal();
}

document.addEventListener('click', (event) => {
  const detailsBtn = event.target.closest('.details-btn');
  if (detailsBtn) {
    openModelDetails(detailsBtn.getAttribute('data-model-id'));
    return;
  }

  const compareBtn = event.target.closest('.compare-toggle-btn');
  if (compareBtn) {
    const id = compareBtn.getAttribute('data-model-id');
    if (state.compareIds.includes(id)) {
      state.compareIds = state.compareIds.filter((item) => item !== id);
    } else if (state.compareIds.length < 3) {
      state.compareIds = [...state.compareIds, id];
    }
    renderModels();
    updateCompareBar();
  }
});

searchInputEl.addEventListener('input', (event) => {
  state.search = event.target.value;
  renderModels();
});

sortSelectEl.addEventListener('change', (event) => {
  state.sort = event.target.value;
  renderModels();
});

vramButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.vram = btn.getAttribute('data-vram');
    vramButtons.forEach((b) => {
      const isSelected = b === btn;
      b.classList.toggle('active', isSelected);
      b.setAttribute('aria-pressed', String(isSelected));
    });
    renderModels();
  });
});

categoryButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.category = btn.getAttribute('data-category');
    categoryButtons.forEach((b) => {
      const isSelected = b === btn;
      b.classList.toggle('active', isSelected);
      b.setAttribute('aria-pressed', String(isSelected));
    });
    renderModels();
  });
});

function resetAllFilters() {
  state.search = '';
  state.vram = 'all';
  state.category = 'all';
  state.sort = 'recommended';
  searchInputEl.value = '';
  sortSelectEl.value = 'recommended';

  vramButtons.forEach((b) => {
    const isAll = b.getAttribute('data-vram') === 'all';
    b.classList.toggle('active', isAll);
    b.setAttribute('aria-pressed', String(isAll));
  });

  categoryButtons.forEach((b) => {
    const isAll = b.getAttribute('data-category') === 'all';
    b.classList.toggle('active', isAll);
    b.setAttribute('aria-pressed', String(isAll));
  });

  renderModels();
}

resetFiltersBtn.addEventListener('click', resetAllFilters);
emptyResetBtn.addEventListener('click', resetAllFilters);

compareClearBtn.addEventListener('click', () => {
  state.compareIds = [];
  renderModels();
  updateCompareBar();
});
compareOpenBtn.addEventListener('click', openCompareModal);
compareCloseBtn.addEventListener('click', () => compareDialog.close());

document.addEventListener('keydown', (event) => {
  if (
    event.key === '/' &&
    document.activeElement.tagName !== 'INPUT' &&
    document.activeElement.tagName !== 'TEXTAREA' &&
    !document.querySelector('dialog[open]')
  ) {
    event.preventDefault();
    searchInputEl.focus();
  }
});

if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  [detailsDialog, compareDialog].forEach((dialog) => {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e, dialog);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e, dialog)) dialog.close();
    });
  });
}

window.addEventListener('DOMContentLoaded', () => {
  renderModels();
  updateCompareBar();
});
