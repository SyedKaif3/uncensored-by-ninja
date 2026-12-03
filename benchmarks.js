const gpuButtons = document.querySelectorAll('.gpu-vram-btn');
const compatBodyEl = document.getElementById('compat-table-body');
const gpuSummaryEl = document.getElementById('gpu-summary');

let selectedGpuGb = 16;

function renderCompatibilityTable() {
  if (!compatBodyEl) return;

  const fitsCount = window.MODELS.filter((m) => m.vramMinGb <= selectedGpuGb).length;
  gpuSummaryEl.textContent = `${fitsCount} of ${window.MODELS.length} models fit comfortably in ${selectedGpuGb}GB VRAM (Q4_K_M).`;

  compatBodyEl.innerHTML = [...window.MODELS]
    .sort((a, b) => a.vramMinGb - b.vramMinGb)
    .map((model, idx) => {
      let statusLabel = 'Needs Offload';
      let statusClass = 'border-zinc-700 bg-zinc-800/70 text-zinc-400';

      if (model.vramMinGb <= selectedGpuGb - 2) {
        statusLabel = 'Ideal Fit';
        statusClass = 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300';
      } else if (model.vramMinGb <= selectedGpuGb) {
        statusLabel = 'Tight Fit';
        statusClass = 'border-amber-500/30 bg-amber-500/10 text-amber-300';
      }

      return `
        <tr class="compat-row border-b border-white/[0.06] transition-colors hover:bg-white/[0.02]" style="--row-index: ${idx};">
          <td class="py-3 pr-4 font-medium text-zinc-100">${window.escapeHtml(model.name)}</td>
          <td class="py-3 px-3 text-zinc-300">${window.escapeHtml(model.size)}</td>
          <td class="py-3 px-3 text-zinc-400">${window.escapeHtml(model.architecture)}</td>
          <td class="py-3 px-3 font-mono text-zinc-300">${window.escapeHtml(model.vramBreakdown.q4)}</td>
          <td class="py-3 px-3 font-mono text-zinc-400">${window.escapeHtml(model.vramBreakdown.q6)}</td>
          <td class="py-3 px-3 text-zinc-300">${window.escapeHtml(model.context)}</td>
          <td class="py-3 pl-3 text-right">
            <span class="inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusClass}">
              ${statusLabel}
            </span>
          </td>
        </tr>
      `;
    })
    .join('');
}

gpuButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedGpuGb = Number(btn.getAttribute('data-gb'));
    gpuButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    renderCompatibilityTable();
  });
});

window.addEventListener('DOMContentLoaded', renderCompatibilityTable);
