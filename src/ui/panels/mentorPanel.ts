import { type GameState } from '../../types';
import {
  MENTOR_BRANCH_BY_ID,
  MENTOR_BRANCHES,
  MENTOR_NODE_BY_ID,
  MENTOR_TREE_CONFIG,
  canInvestMentorNode,
  canRemoveMentorNode,
  computeMentorBonuses,
  getBranchSpentPoints,
  getNodeRank,
  getTotalSpentPoints,
  type MentorBranchId,
  type MentorNode,
  type MentorNodeEffectPerRank,
} from '../../data/gameData';
import type { World2D } from '../../engine/world2d';
import type { SoundEngine } from '../../engine/sound';
import { fmt, fmtCompact, uiIcon } from './uiHelpers';

export interface MentorPanelHost {
  state: GameState;
  world: World2D;
  sound: SoundEngine;
  selectedMentorNodeId: string;
  renderPanel(): void;
  refreshBars(): void;
}

type InspectorTab = 'node' | 'summary';
let activeInspectorTab: InspectorTab = 'node';

const STAT_LABELS: Array<{ key: keyof MentorNodeEffectPerRank; label: string; suffix?: string; scale?: number }> = [
  { key: 'hpPct', label: 'HP tối đa', suffix: '%' },
  { key: 'kiPct', label: 'KI tối đa', suffix: '%' },
  { key: 'dmgPct', label: 'Sức đánh', suffix: '%' },
  { key: 'kiDmgPct', label: 'Sát thương Chưởng Ki', suffix: '%' },
  { key: 'critPct', label: 'Tỉ lệ chí mạng', suffix: '%' },
  { key: 'critDmgPct', label: 'Sát thương chí mạng', suffix: '%' },
  { key: 'drPct', label: 'Giảm sát thương nhận', suffix: '%' },
  { key: 'hpRegenPct', label: 'Hồi HP / giây', suffix: '%' },
  { key: 'kiRegenPct', label: 'Hồi KI / giây', suffix: '%' },
  { key: 'speedPct', label: 'Tốc độ di chuyển', suffix: '%' },
  { key: 'piercePct', label: 'Xuyên giáp', suffix: '%' },
  { key: 'dodgePct', label: 'Né tránh', suffix: '%' },
  { key: 'cdReducePct', label: 'Giảm hồi chiêu', suffix: '%' },
  { key: 'kiStealPct', label: 'Hút KI theo đòn', suffix: '%' },
  { key: 'ultDmgMult', label: 'Sát thương Chiêu Cuối', suffix: '%', scale: 100 },
  { key: 'attackSpeedPct', label: 'Tốc độ đánh', suffix: '%' },
  { key: 'lifeStealPct', label: 'Hút máu', suffix: '%' },
  { key: 'executeDmgPct', label: 'ST kết liễu (<30% HP)', suffix: '%' },
  { key: 'ccResistPct', label: 'Kháng khống chế', suffix: '%' },
  { key: 'reflectMaxHpPct', label: 'Phản ST theo HP tối đa', suffix: '%' },
  { key: 'reflectDmgPct', label: 'Phản ST nhận vào', suffix: '%' },
  { key: 'lowHpDrPct', label: 'Giảm ST khi HP <35%', suffix: '%' },
  { key: 'lowHpRegenPct', label: 'Hồi HP/s khi HP <35%', suffix: '%' },
  { key: 'bossDrPct', label: 'Giảm ST từ Boss', suffix: '%' },
  { key: 'bossDmgPct', label: 'Sát thương lên Boss', suffix: '%' },
  { key: 'healReceivePct', label: 'Hiệu quả nhận hồi máu', suffix: '%' },
  { key: 'attackerSlowPct', label: 'Làm chậm kẻ tấn công', suffix: '%' },
  { key: 'transformKiDrainReducePct', label: 'Giảm hao KI biến hình', suffix: '%' },
  { key: 'aoeRadiusPct', label: 'Phạm vi chiêu AoE', suffix: '%' },
  { key: 'aoeDmgPct', label: 'Sát thương chiêu AoE', suffix: '%' },
  { key: 'discipleDmgPct', label: 'Sức đánh Đệ Tử', suffix: '%' },
  { key: 'discipleHpPct', label: 'HP Đệ Tử', suffix: '%' },
  { key: 'discipleAttackSpeedPct', label: 'Tốc đánh Đệ Tử', suffix: '%' },
  { key: 'discipleLifeStealPct', label: 'Hút máu Đệ Tử', suffix: '%' },
  { key: 'discipleDmgSharePct', label: 'Đệ Tử gánh ST hộ', suffix: '%' },
  { key: 'porataStatPct', label: 'Toàn chỉ số Hợp Thể Porata', suffix: '%' },
  { key: 'discipleInheritCritPiercePct', label: 'Đệ kế thừa Crit & Xuyên giáp', suffix: '%' },
  { key: 'senzuEffectPct', label: 'Hiệu lực Đậu Thần', suffix: '%' },
  { key: 'senzuCdReducePct', label: 'Giảm hồi Đậu Thần', suffix: '%' },
  { key: 'tnsmGainPct', label: 'TN & SM nhận được', suffix: '%' },
  { key: 'dropRatePct', label: 'Tỉ lệ rơi đồ', suffix: '%' },
  { key: 'tankHpToStrPct', label: 'Chuyển HP tối đa → Sức đánh', suffix: '%' },
  { key: 'critToTrueDmgPctPerCrit', label: 'Mỗi 1% Crit → ST chuẩn', suffix: '%' },
];

function fmtStatVal(v: number): string {
  const rounded = Math.round(v * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function formatNodeEffectLines(node: MentorNode, rank: number): string[] {
  if (rank <= 0) return [];
  const lines: string[] = [];
  for (const spec of STAT_LABELS) {
    const raw = node.effectsPerRank[spec.key];
    if (typeof raw === 'number' && raw !== 0) {
      const val = raw * rank * (spec.scale ?? 1);
      lines.push(`+${fmtStatVal(val)}${spec.suffix ?? ''} ${spec.label}`);
    }
  }
  if (node.isKeystone) {
    if (node.id === 'tank_t6_keystone') lines.push('Đánh đổi: Không thể Né tránh');
    if (node.id === 'melee_t6_keystone') lines.push('Xuyên thẳng giáp mục tiêu theo Tỉ lệ chí mạng');
    if (node.id === 'ki_t6_keystone') lines.push('Kỹ năng chủ động tiêu hao 0 KI');
    if (node.id === 'sup_t6_keystone') lines.push('Đệ Tử cộng hưởng chí mạng & xuyên giáp của Sư Phụ');
  }
  if (lines.length === 0) lines.push(node.shortEffect);
  return lines;
}

function branchEmblemSvg(id: MentorBranchId): string {
  switch (id) {
    case 'tank':
      return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v8"/><path d="M8.5 11.5h7"/></svg>`;
    case 'melee':
      return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg>`;
    case 'ki':
      return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M4.93 4.93l2.12 2.12"/><path d="M16.95 16.95l2.12 2.12"/><path d="M2 12h3"/><path d="M19 12h3"/><path d="M4.93 19.07l2.12-2.12"/><path d="M16.95 7.05l2.12-2.12"/></svg>`;
    case 'support':
      return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4z"/><circle cx="12" cy="11" r="1.5" fill="currentColor"/></svg>`;
  }
}

function nodeGlyphSvg(node: MentorNode, size = 18): string {
  const fx = node.effectsPerRank;
  if (node.isKeystone) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>`;
  }
  if (fx.hpPct || fx.hpRegenPct || fx.lowHpRegenPct || fx.healReceivePct) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 12.57 12 20l-7.5-7.43A5 5 0 1 1 12 6.01a5 5 0 1 1 7.5 6.56z"/></svg>`;
  }
  if (fx.drPct || fx.bossDrPct || fx.lowHpDrPct || fx.ccResistPct) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
  }
  if (fx.reflectMaxHpPct || fx.reflectDmgPct || fx.attackerSlowPct) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9 12 2"/></svg>`;
  }
  if (fx.critPct || fx.critDmgPct || fx.executeDmgPct) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>`;
  }
  if (fx.dmgPct || fx.piercePct || fx.bossDmgPct) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/></svg>`;
  }
  if (fx.attackSpeedPct || fx.speedPct || fx.dodgePct) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`;
  }
  if (fx.lifeStealPct) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.7C12 2.7 6 9.3 6 14a6 6 0 0 0 12 0c0-4.7-6-11.3-6-11.3z"/></svg>`;
  }
  if (fx.kiPct || fx.kiDmgPct || fx.kiRegenPct || fx.kiStealPct || fx.transformKiDrainReducePct) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>`;
  }
  if (fx.cdReducePct || fx.aoeRadiusPct || fx.aoeDmgPct || fx.ultDmgMult) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v4"/></svg>`;
  }
  if (fx.discipleDmgPct || fx.discipleHpPct || fx.discipleAttackSpeedPct || fx.discipleLifeStealPct || fx.discipleDmgSharePct || fx.porataStatPct) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 20a5 5 0 0 1 5-4.5"/></svg>`;
  }
  if (fx.senzuEffectPct || fx.senzuCdReducePct) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 20 7 20 17 12 22 4 17 4 7"/><circle cx="12" cy="12" r="3"/></svg>`;
}

export function buildMentorTreePanel(this: MentorPanelHost): string {
  this.world.syncMentorUnlockedPoints();
  const mt = this.world.mentorTree;
  const totalUnlocked = Math.min(MENTOR_TREE_CONFIG.maxTotalPoints, mt.totalUnlockedPoints);
  const totalSpent = getTotalSpentPoints(mt);
  const unspent = Math.max(0, totalUnlocked - totalSpent);
  const nextTnCost = MENTOR_TREE_CONFIG.getNextMentorPointTnCost(this.world.mentorBoughtPoints);
  const canBuyPt =
    this.world.mentorBoughtPoints < MENTOR_TREE_CONFIG.maxBuyablePoints &&
    totalUnlocked < MENTOR_TREE_CONFIG.maxTotalPoints &&
    Math.floor(this.state.potential ?? 0) >= nextTnCost;
  const resetZeni = MENTOR_TREE_CONFIG.getMentorResetZeniCost(totalSpent);
  const canReset = (totalSpent > 0 || mt.primaryBranchId !== null || mt.secondaryBranchId !== null) && this.state.zeni >= resetZeni;

  const selNode = MENTOR_NODE_BY_ID[this.selectedMentorNodeId] ?? MENTOR_BRANCHES[0].nodes[0];
  const selBranch = MENTOR_BRANCH_BY_ID[selNode.branchId];
  const selRank = getNodeRank(mt, selNode.id);
  const selIsPrimary = mt.primaryBranchId === selNode.branchId;
  const selIsSecondary = mt.secondaryBranchId === selNode.branchId;
  const selCanInvest = canInvestMentorNode(mt, selNode.id);
  const selCanRemove = canRemoveMentorNode(mt, selNode.id);

  let lockReason = '';
  if (!selIsPrimary && !selIsSecondary) {
    lockReason = `Chọn ${selBranch.mentorName} làm Sư Phụ Chính hoặc Phụ trước`;
  } else if (selIsSecondary && selNode.tierReq > MENTOR_TREE_CONFIG.secondaryMaxTierReq) {
    lockReason = `Phái Phụ chỉ mở tối đa tới Tầng ${MENTOR_TREE_CONFIG.secondaryMaxTierReq} điểm`;
  } else if (selRank >= selNode.maxRank) {
    lockReason = '';
  } else if (unspent <= 0) {
    lockReason = 'Hết điểm chưa dùng — hãy mua thêm điểm bằng TN hoặc đột phá Bậc SM';
  } else if (!selCanInvest) {
    lockReason = `Cần cộng đủ ${selNode.tierReq} điểm ở các tầng trên trong nhánh ${selBranch.name}`;
  }

  const columnsHtml = MENTOR_BRANCHES.map((br) => {
    const isPrimary = mt.primaryBranchId === br.id;
    const isSecondary = mt.secondaryBranchId === br.id;
    const roleIcon = isPrimary
      ? `<svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>`
      : isSecondary
        ? `<svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor" aria-hidden="true"><polygon points="12 2 22 12 12 22 2 12"/></svg>`
        : '';
    const roleTag = isPrimary ? 'PHÁI CHÍNH' : isSecondary ? 'PHÁI PHỤ' : 'CHƯA CHỌN';
    const spent = getBranchSpentPoints(mt, br.id);
    const cap = isPrimary ? MENTOR_TREE_CONFIG.maxPrimaryPoints : MENTOR_TREE_CONFIG.maxSecondaryPoints;
    const capPct = Math.min(100, Math.round((spent / Math.max(1, cap)) * 100));

    const tiersHtml = MENTOR_TREE_CONFIG.tiers
      .map((tierReq, idx) => {
        const tierNodes = br.nodes.filter((n) => n.tierReq === tierReq);
        const isKeystoneTier = tierReq === 45;
        const tierBlockedBySecondary = isSecondary && tierReq > MENTOR_TREE_CONFIG.secondaryMaxTierReq;
        const tierUnlocked = (isPrimary || (isSecondary && !tierBlockedBySecondary)) && spent >= tierReq;
        const nextTierReq = MENTOR_TREE_CONFIG.tiers[idx + 1];
        const spineLit = nextTierReq !== undefined && (isPrimary || (isSecondary && nextTierReq <= MENTOR_TREE_CONFIG.secondaryMaxTierReq)) && spent >= nextTierReq;

        const renderNode = (n: MentorNode) => {
          const rank = getNodeRank(mt, n.id);
          const maxed = rank >= n.maxRank;
          const selected = n.id === selNode.id;
          const investable = canInvestMentorNode(mt, n.id);
          const dimmed = (!isPrimary && !isSecondary) || (isSecondary && n.tierReq > MENTOR_TREE_CONFIG.secondaryMaxTierReq);
          const pips = Array.from({ length: n.maxRank }, (_, i) => `<span class="mt-pip ${i < rank ? 'on' : ''}"></span>`).join('');
          return `
            <div class="mt-node-wrap ${n.isKeystone ? 'keystone' : ''} ${dimmed ? 'dimmed' : ''} ${maxed ? 'maxed' : ''}">
              <div class="mt-hex-shell">
                <button type="button" class="mt-hex-btn ${rank > 0 ? 'invested' : ''} ${maxed ? 'maxed' : ''} ${investable ? 'ready' : ''} ${selected ? 'selected' : ''}" data-mt-node="${n.id}" aria-pressed="${selected ? 'true' : 'false'}" aria-label="${n.name} bậc ${rank} trên ${n.maxRank}" title="${n.name} (${rank}/${n.maxRank}) — ${n.shortEffect}">
                  <span class="mt-hex-inner">${nodeGlyphSvg(n, n.isKeystone ? 22 : 17)}</span>
                </button>
                <span class="mt-rank-pill ${rank > 0 ? 'lit' : ''} ${maxed ? 'max' : ''}">${rank}/${n.maxRank}</span>
              </div>
              <div class="mt-pips" aria-hidden="true">${pips}</div>
              <div class="mt-node-name">${n.name}</div>
            </div>`;
        };

        const reqLabel = tierReq > 0
          ? `<div class="mt-tier-req ${tierUnlocked ? 'lit' : ''}" title="Yêu cầu ${tierReq} điểm trong nhánh"><b>${tierReq}</b><span>ĐIỂM</span></div>`
          : `<div class="mt-tier-req lit start" title="Tầng khởi đầu"><b>T1</b><span>MỞ</span></div>`;

        const secondaryCapDivider = isSecondary && tierReq === 25
          ? `<div class="mt-sec-divider"><span>Giới hạn Phái Phụ</span></div>`
          : '';

        if (isKeystoneTier) {
          return `${secondaryCapDivider}<div class="mt-tier-row keystone-row ${tierUnlocked ? 'tier-lit' : ''} ${tierBlockedBySecondary ? 'tier-locked-sec' : ''}">${reqLabel}<div class="mt-tier-center">${tierNodes.map(renderNode).join('')}</div></div>`;
        }
        const leftNode = tierNodes.find((n) => n.col === 'left');
        const rightNode = tierNodes.find((n) => n.col === 'right');
        return `
          ${secondaryCapDivider}
          <div class="mt-tier-row ${tierUnlocked ? 'tier-lit' : ''} ${tierBlockedBySecondary ? 'tier-locked-sec' : ''}">
            ${reqLabel}
            <div class="mt-tier-pair">
              ${leftNode ? renderNode(leftNode) : '<div></div>'}
              <div class="mt-spine ${tierUnlocked ? 'lit' : ''} ${spineLit ? 'flow' : ''}" aria-hidden="true"></div>
              ${rightNode ? renderNode(rightNode) : '<div></div>'}
            </div>
          </div>`;
      })
      .join('');

    return `
      <section class="mt-col ${isPrimary ? 'is-primary' : isSecondary ? 'is-secondary' : 'is-unpicked'}" style="--mt-col:${br.color};--mt-acc:${br.accentColor}" aria-label="Nhánh ${br.name}">
        <div class="mt-col-top">
          <div class="mt-col-role">${roleIcon}<span>${roleTag}</span></div>
          <div class="mt-col-brand">
            <div class="mt-col-emblem">${branchEmblemSvg(br.id)}</div>
            <div class="mt-col-titles">
              <div class="mt-col-title">${br.name.toUpperCase()}</div>
              <div class="mt-col-mentor">${br.mentorName} · ${br.title}</div>
            </div>
          </div>
          <div class="mt-col-ctrl">
            ${
              isPrimary || isSecondary
                ? `<div class="mt-col-pts-wrap">
                    <div class="mt-col-pts-row">
                      <span class="mt-col-pts"><b>${spent}</b> / ${cap} điểm</span>
                      <span class="mt-col-pct">${capPct}%</span>
                    </div>
                    <div class="mt-col-bar"><div class="mt-col-bar-fill" style="width:${capPct}%"></div></div>
                  </div>`
                : `<div class="mt-pick-btns">
                    <button type="button" class="mt-pick-btn primary" data-mt-pick="${br.id}" data-mt-slot="primary">Chọn chính</button>
                    <button type="button" class="mt-pick-btn" data-mt-pick="${br.id}" data-mt-slot="secondary">Chọn phụ</button>
                  </div>`
            }
          </div>
        </div>
        <div class="mt-tiers">${tiersHtml}</div>
      </section>`;
  }).join('');

  // Active bonuses summary
  const bonuses = computeMentorBonuses(mt);
  const activeBonusRows: Array<{ label: string; value: string }> = [];
  for (const spec of STAT_LABELS) {
    if (spec.key === 'tankHpToStrPct' || spec.key === 'critToTrueDmgPctPerCrit') continue;
    const raw = (bonuses as unknown as Record<string, number>)[spec.key];
    if (typeof raw === 'number' && raw > 0) {
      const val = raw * (spec.scale ?? 1);
      activeBonusRows.push({ label: spec.label, value: `+${fmtStatVal(val)}${spec.suffix ?? ''}` });
    }
  }
  const activeKeystoneNode = bonuses.keystones.activeKeystoneId
    ? MENTOR_NODE_BY_ID[bonuses.keystones.activeKeystoneId]
    : null;

  const detailPips = Array.from({ length: selNode.maxRank }, (_, i) => `<span class="mt-det-pip ${i < selRank ? 'on' : ''}"></span>`).join('');
  const currEffectLines = formatNodeEffectLines(selNode, selRank);
  const nextRank = Math.min(selNode.maxRank, selRank + 1);
  const nextEffectLines = formatNodeEffectLines(selNode, nextRank);

  const primaryBr = mt.primaryBranchId ? MENTOR_BRANCH_BY_ID[mt.primaryBranchId] : null;
  const secondaryBr = mt.secondaryBranchId ? MENTOR_BRANCH_BY_ID[mt.secondaryBranchId] : null;

  const inspectorNodeHtml = `
    <div class="mt-det-stage">
      <div class="mt-det-top">
        <span class="mt-det-kicker">${selBranch.mentorName.toUpperCase()} · ${selBranch.title.toUpperCase()}</span>
        <span class="mt-det-badge ${selNode.isKeystone ? 'keystone' : ''}">${selNode.isKeystone ? 'TUYỆT KỸ ĐỈNH' : `TẦNG ${selNode.tierReq}Đ`}</span>
      </div>
      <div class="mt-det-head">
        <div class="mt-det-hex ${selNode.isKeystone ? 'keystone' : ''}">
          <span class="mt-det-hex-in">${nodeGlyphSvg(selNode, 24)}</span>
        </div>
        <div class="mt-det-head-copy">
          <div class="mt-det-name">${selNode.name}</div>
          <div class="mt-det-sub">${selBranch.description}</div>
        </div>
      </div>
      <div class="mt-det-rank-row">
        <span>Cấp độ hiện tại <b>${selRank} / ${selNode.maxRank}</b></span>
        <div class="mt-det-pips" aria-hidden="true">${detailPips}</div>
      </div>
      <div class="mt-det-box ${selRank > 0 ? 'lit' : ''}">
        <div class="mt-det-lbl">HIỆU ỨNG HIỆN TẠI ${selRank > 0 ? `(BẬC ${selRank})` : ''}</div>
        ${
          selRank > 0
            ? `<ul class="mt-det-list">${currEffectLines.map((l) => `<li>${l}</li>`).join('')}</ul>`
            : `<div class="mt-det-empty">Chưa học kỹ năng này</div>`
        }
      </div>
      <div class="mt-det-box next">
        <div class="mt-det-lbl">${selRank === 0 ? 'KHI HỌC BẬC 1' : selRank < selNode.maxRank ? `BẬC KẾ TIẾP (${selRank + 1}/${selNode.maxRank})` : 'ĐÃ ĐẠT CẤP TỐI ĐA'}</div>
        <ul class="mt-det-list acc">${nextEffectLines.map((l) => `<li>${l}</li>`).join('')}</ul>
      </div>
      ${
        lockReason
          ? `<div class="mt-det-lock" role="alert">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              <span>${lockReason}</span>
            </div>`
          : ''
      }
      <div class="mt-det-actions">
        <button type="button" class="mt-act-btn" id="mt-btn-remove" ${selCanRemove ? '' : 'disabled'}>
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M5 12h14"/></svg>
          <span>Hạ bậc</span>
        </button>
        <button type="button" class="mt-act-btn primary" id="mt-btn-learn" ${selCanInvest ? '' : 'disabled'}>
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
          <span>${selRank >= selNode.maxRank ? 'ĐÃ TỐI ĐA' : 'HỌC +1 BẬC'}</span>
        </button>
      </div>
    </div>`;

  const inspectorSummaryHtml = `
    <div class="mt-sum-stage">
      <div class="mt-sum-mentors">
        <div class="mt-sum-mentor-card ${primaryBr ? 'active' : ''}" style="--mt-col:${primaryBr?.color ?? '#64748b'}">
          <span>PHÁI CHÍNH</span>
          <b>${primaryBr ? `${primaryBr.name} (${primaryBr.mentorName})` : 'Chưa chọn'}</b>
        </div>
        <div class="mt-sum-mentor-card ${secondaryBr ? 'active' : ''}" style="--mt-col:${secondaryBr?.color ?? '#64748b'}">
          <span>PHÁI PHỤ</span>
          <b>${secondaryBr ? `${secondaryBr.name} (${secondaryBr.mentorName})` : 'Chưa chọn'}</b>
        </div>
      </div>
      ${
        activeKeystoneNode
          ? `<div class="mt-sum-keystone">
              <div class="mt-det-lbl">TUYỆT KỸ ĐỈNH ĐANG KÍCH HOẠT</div>
              <div class="mt-sum-ks-name">${activeKeystoneNode.name} (${bonuses.keystones.rank}/${activeKeystoneNode.maxRank})</div>
              <div class="mt-sum-ks-desc">${activeKeystoneNode.shortEffect}</div>
            </div>`
          : ''
      }
      <div class="mt-sum-list-wrap">
        <div class="mt-det-lbl">CHỈ SỐ CỘNG DỒN (${activeBonusRows.length})</div>
        ${
          activeBonusRows.length > 0
            ? `<div class="mt-sum-list">${activeBonusRows
                .map((r) => `<div class="mt-sum-row"><span>${r.label}</span><b>${r.value}</b></div>`)
                .join('')}</div>`
            : `<div class="mt-sum-empty">Chưa cộng điểm nào. Chọn Sư Phụ và nhấn vào các ô lục giác để tăng sức mạnh.</div>`
        }
      </div>
    </div>`;

  return `<div class="panel-box mt-modal-box" role="dialog" aria-label="Bảng Truyền Thụ Võ Đạo">
    <div class="mt-header">
      <div class="mt-title-wrap">
        <div class="mt-title-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 20 7 20 17 12 22 4 17 4 7"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>
        </div>
        <div>
          <div class="mt-title">TRUYỀN THỤ VÕ ĐẠO</div>
          <div class="mt-title-sub">1 Sư Phụ Chính (${MENTOR_TREE_CONFIG.maxPrimaryPoints}đ · mở Tuyệt Kỹ) &amp; 1 Sư Phụ Phụ (${MENTOR_TREE_CONFIG.maxSecondaryPoints}đ · tới Tầng 3)</div>
        </div>
      </div>
      <div class="mt-header-right">
        <div class="mt-point-bank">
          <div class="mt-stat-chip gold">
            <span>CHƯA DÙNG</span>
            <b class="gold">${unspent}</b>
          </div>
          <div class="mt-stat-chip">
            <span>ĐÃ DÙNG</span>
            <b>${totalSpent} / ${totalUnlocked}</b>
          </div>
        </div>
        <button type="button" class="mt-head-btn ${canBuyPt ? 'ready' : ''}" id="mt-buy-pt" ${canBuyPt ? '' : 'disabled'} title="Tiềm năng hiện có: ${fmt(Math.floor(this.state.potential ?? 0))}">
          ${uiIcon('power', 14)}
          <span>+1 ĐIỂM</span>
          <small>${fmtCompact(nextTnCost)} TN</small>
        </button>
        <button type="button" class="mt-head-btn reset" id="mt-reset-all" ${canReset ? '' : 'disabled'} title="Hoàn lại toàn bộ điểm đã cộng">
          ${uiIcon('zeni', 14)}
          <span>ĐẶT LẠI</span>
          <small>${fmtCompact(resetZeni)} Z</small>
        </button>
        <button type="button" class="mt-close-btn" data-close="1" aria-label="Đóng bảng Truyền Thụ Võ Đạo">
          <kbd>Esc</kbd>
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>
    </div>

    <div class="mt-body">
      <div class="mt-cols-grid">${columnsHtml}</div>
      <aside class="mt-detail" style="--mt-col:${selBranch.color};--mt-acc:${selBranch.accentColor}">
        <div class="mt-det-tabs" role="tablist" aria-label="Chế độ xem Truyền Thụ">
          <button type="button" role="tab" class="mt-det-tab ${activeInspectorTab === 'node' ? 'active' : ''}" data-mt-tab="node" aria-selected="${activeInspectorTab === 'node'}">Chi tiết ô</button>
          <button type="button" role="tab" class="mt-det-tab ${activeInspectorTab === 'summary' ? 'active' : ''}" data-mt-tab="summary" aria-selected="${activeInspectorTab === 'summary'}">Tổng chỉ số <span class="mt-tab-cnt">${activeBonusRows.length}</span></button>
        </div>
        ${activeInspectorTab === 'node' ? inspectorNodeHtml : inspectorSummaryHtml}
        <div class="mt-det-foot">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>
          <span>Click lại ô đang chọn để học nhanh · Chuột phải để hạ 1 bậc · Tự động lưu</span>
        </div>
      </aside>
    </div>
  </div>`;
}

export function wireMentorPanelEvents(this: MentorPanelHost, mount: HTMLElement): void {
  mount.querySelectorAll<HTMLElement>('[data-mt-tab]').forEach((el) =>
    el.addEventListener('click', () => {
      const nextTab = el.dataset.mtTab === 'summary' ? 'summary' : 'node';
      if (activeInspectorTab !== nextTab) {
        activeInspectorTab = nextTab;
        this.sound.click();
        this.renderPanel();
      }
    })
  );
  mount.querySelectorAll<HTMLElement>('[data-mt-pick]').forEach((el) =>
    el.addEventListener('click', () => {
      const bid = el.dataset.mtPick as MentorBranchId;
      const slot = (el.dataset.mtSlot === 'secondary' ? 'secondary' : 'primary') as 'primary' | 'secondary';
      this.world.setMentorBranch(bid, slot);
      this.renderPanel();
      this.refreshBars();
    })
  );
  mount.querySelectorAll<HTMLElement>('[data-mt-node]').forEach((el) => {
    const nid = el.dataset.mtNode || '';
    el.addEventListener('click', () => {
      activeInspectorTab = 'node';
      if (this.selectedMentorNodeId === nid && canInvestMentorNode(this.world.mentorTree, nid)) {
        this.world.investMentorNode(nid);
      } else {
        this.selectedMentorNodeId = nid;
        this.sound.click();
      }
      this.renderPanel();
      this.refreshBars();
    });
    el.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      activeInspectorTab = 'node';
      this.selectedMentorNodeId = nid;
      this.world.removeMentorNode(nid);
      this.renderPanel();
      this.refreshBars();
    });
  });
  mount.querySelector('#mt-btn-learn')?.addEventListener('click', () => {
    if (this.world.investMentorNode(this.selectedMentorNodeId)) {
      this.renderPanel();
      this.refreshBars();
    }
  });
  mount.querySelector('#mt-btn-remove')?.addEventListener('click', () => {
    if (this.world.removeMentorNode(this.selectedMentorNodeId)) {
      this.renderPanel();
      this.refreshBars();
    }
  });
  mount.querySelector('#mt-buy-pt')?.addEventListener('click', () => {
    if (this.world.buyMentorPoint()) {
      this.renderPanel();
      this.refreshBars();
    }
  });
  mount.querySelector('#mt-reset-all')?.addEventListener('click', () => {
    if (this.world.resetMentorTree()) {
      this.renderPanel();
      this.refreshBars();
    }
  });
}
