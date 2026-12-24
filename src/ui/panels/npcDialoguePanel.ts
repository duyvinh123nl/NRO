import { type GameState, type PanelId } from '../../types';
import type { World2D } from '../../engine/world2d';
import { fmt, uiIcon } from './uiHelpers';

export interface NpcDialogueHost {
  state: GameState;
  world: World2D;
  lastNpcDlgSig: string;
  npcTypewriterTimer: number | null;
  renderNpcDialogue(): void;
  togglePanel(panel: PanelId | null): void;
}

export function renderNpcDialogue(this: NpcDialogueHost): void {
    const box = document.getElementById('hud-npc-dialogue');
    if (!box) return;
    const dlg = this.world.getActiveNpcDialogue();
    if (!dlg) {
      if (this.npcTypewriterTimer !== null) {
        window.clearInterval(this.npcTypewriterTimer);
        this.npcTypewriterTimer = null;
      }
      if (this.lastNpcDlgSig !== '') {
        this.lastNpcDlgSig = '';
        box.style.display = 'none';
        box.innerHTML = '';
      }
      return;
    }
    const q = dlg.quest;
    const sig = `${dlg.npcId}|${dlg.questState}|${dlg.line}|${q?.id ?? ''}|${q?.progress ?? 0}|${q?.done ? 1 : 0}`;
    if (sig === this.lastNpcDlgSig) return;
    this.lastNpcDlgSig = sig;

    const portraitNpcIds = new Set([
      'aru_elder',
      'aru_merchant',
      'aru_child',
      'kame_fisher',
      'arrival_elder',
      'arrival_innkeep',
      'arrival_smith',
      'paozu_chichi',
    ]);
    const npcAvatarHtml =
      dlg.npcId === 'kame_roshi'
        ? `<div class="npc-dlg-avatar has-sprite"><span class="npc-dlg-spr roshi"></span></div>`
        : portraitNpcIds.has(dlg.npcId)
          ? `<div class="npc-dlg-avatar has-sprite"><img class="npc-dlg-img" src="/assets/sprites/npcs/${dlg.npcId}.png" alt="${dlg.speakerName}"/></div>`
          : `<div class="npc-dlg-avatar"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>`;

    const badgeHtml =
      dlg.questState === 'complete'
        ? `<span class="npc-q-pill done" title="Sẵn sàng trả nhiệm vụ"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>HOÀN THÀNH</span>`
        : dlg.questState === 'offer'
          ? `<span class="npc-q-pill offer" title="Có nhiệm vụ mới">! NHIỆM VỤ MỚI</span>`
          : dlg.questState === 'in_progress'
            ? `<span class="npc-q-pill prog" title="Đang thực hiện">ĐANG LÀM</span>`
            : '';

    const pct = q ? Math.min(100, Math.round((q.progress / Math.max(1, q.target)) * 100)) : 0;
    const questCardHtml = q
      ? `<div class="npc-q-card ${dlg.questState}">
          <div class="npc-q-top">
            <span class="npc-q-title">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
              <b>${q.title}</b>
            </span>
            <span class="npc-q-count ${q.done ? 'done' : ''}">${q.progress}/${q.target}</span>
          </div>
          <div class="npc-q-obj">${q.objective}</div>
          <div class="npc-q-bar"><div class="npc-q-fill ${q.done ? 'done' : ''}" style="width:${pct}%"></div></div>
          <div class="npc-q-rew">
            <span class="npc-q-rew-lbl">THƯỞNG</span>
            <span class="npc-rew-chip gold">${uiIcon('zeni', 13)} +${fmt(q.rewardZeni)}</span>
            <span class="npc-rew-chip power">+${fmt(q.rewardPower)} SM/TN</span>
            ${q.rewardDiamonds ? `<span class="npc-rew-chip gem">${uiIcon('diamond', 13)} +${q.rewardDiamonds}</span>` : ''}
          </div>
        </div>`
      : '';

    const primaryQuestBtn =
      q && dlg.questState === 'complete'
        ? `<button type="button" class="npc-btn primary done" id="npc-btn-claim" data-qid="${q.id}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg> Trả nhiệm vụ</button>`
        : q && dlg.questState === 'offer'
          ? `<button type="button" class="npc-btn primary" id="npc-btn-accept" data-qid="${q.id}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> Nhận nhiệm vụ</button>`
          : '';

    const actionBtns = dlg.actions
      .map(
        (act) =>
          `<button type="button" class="npc-btn service" data-npc-act="${act.id}" title="${act.description || act.label}"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> ${act.label}</button>`
      )
      .join('');

    const nextBtn =
      dlg.questState === 'none' || dlg.questState === 'in_progress'
        ? `<button type="button" class="npc-btn" id="npc-btn-next"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> Nói chuyện tiếp</button>`
        : '';

    box.style.display = 'block';
    box.innerHTML = `
      <div class="npc-dlg-card" role="dialog" aria-label="Hội thoại với ${dlg.speakerName}">
        <div class="npc-dlg-accent"></div>
        <div class="npc-dlg-main">
          ${npcAvatarHtml}
          <div class="npc-dlg-content">
            <div class="npc-dlg-head">
              <div class="npc-dlg-ident">
                <span class="npc-dlg-name">${dlg.speakerName}</span>
                <span class="npc-dlg-role">${dlg.title}</span>
                ${badgeHtml}
              </div>
              <button type="button" class="npc-dlg-x" id="npc-btn-close" aria-label="Đóng hội thoại" title="Đóng (Esc)">✕</button>
            </div>
            <div class="npc-dlg-line" id="npc-dlg-line-text">${this.state.settings.typewriterDialogue ? '' : dlg.line}</div>
            ${questCardHtml}
            <div class="npc-dlg-actions">
              ${primaryQuestBtn}
              ${actionBtns}
              ${nextBtn}
              <button type="button" class="npc-btn bye" id="npc-btn-bye">Tạm biệt <kbd>Esc</kbd></button>
            </div>
          </div>
        </div>
      </div>`;

    if (this.npcTypewriterTimer !== null) {
      window.clearInterval(this.npcTypewriterTimer);
      this.npcTypewriterTimer = null;
    }
    if (this.state.settings.typewriterDialogue) {
      const lineEl = box.querySelector('#npc-dlg-line-text') as HTMLElement | null;
      if (lineEl) {
        const full = dlg.line;
        let idx = 0;
        const finishNow = () => {
          if (this.npcTypewriterTimer !== null) {
            window.clearInterval(this.npcTypewriterTimer);
            this.npcTypewriterTimer = null;
          }
          lineEl.textContent = full;
        };
        lineEl.addEventListener('click', finishNow, { once: true });
        this.npcTypewriterTimer = window.setInterval(() => {
          idx += 2;
          if (idx >= full.length) {
            finishNow();
          } else {
            lineEl.textContent = full.slice(0, idx);
          }
        }, 18);
      }
    }
  }

export function wireNpcDialogueEvents(this: NpcDialogueHost): void {
    document.getElementById('hud-npc-dialogue')?.addEventListener('click', (e) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('button');
      if (!target) return;
      e.stopPropagation();
      if (target.id === 'npc-btn-close' || target.id === 'npc-btn-bye') {
        this.world.closeNpcDialogue();
        this.lastNpcDlgSig = '';
        this.renderNpcDialogue();
        return;
      }
      if (target.id === 'npc-btn-next') {
        this.world.nextNpcTalkLine();
        this.lastNpcDlgSig = '';
        this.renderNpcDialogue();
        return;
      }
      if (target.id === 'npc-btn-accept') {
        this.world.acceptNpcQuest(target.dataset.qid || '');
        this.lastNpcDlgSig = '';
        this.renderNpcDialogue();
        return;
      }
      if (target.id === 'npc-btn-claim') {
        this.world.claimNpcQuest(target.dataset.qid || '');
        this.lastNpcDlgSig = '';
        this.renderNpcDialogue();
        return;
      }
      if (target.dataset.npcAct) {
        const panelToOpen = this.world.runNpcAction(target.dataset.npcAct);
        this.lastNpcDlgSig = '';
        this.renderNpcDialogue();
        if (panelToOpen) this.togglePanel(panelToOpen);
      }
    });
}
