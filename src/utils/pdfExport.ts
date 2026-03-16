import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { CharacterData } from '../types';

/* ─────────────────────────────────────────────────────────────────────────
   Helpers
───────────────────────────────────────────────────────────────────────── */

function pip(filled: boolean, color: string) {
  return `<span style="
    display:inline-block;
    width:14px; height:14px;
    border-radius:3px;
    background:${filled ? color : '#1a1a2e'};
    border:1.5px solid ${filled ? color : '#3a3050'};
    margin:1px;
    vertical-align:middle;
  "></span>`;
}

function pipRow(current: number, max: number, color: string) {
  let html = '';
  for (let i = 0; i < Math.max(max, 1); i++) html += pip(i < current, color);
  return `<div style="margin:4px 0 2px;">${html}</div>`;
}

function xpPips(current: number, max = 10) {
  let html = '';
  for (let i = 0; i < max; i++) {
    const filled = i < current;
    html += `<span style="
      display:inline-flex;align-items:center;justify-content:center;
      width:18px;height:18px;border-radius:4px;
      background:${filled ? '#c8991e' : '#1a1a2e'};
      border:1.5px solid ${filled ? '#f0be5a' : '#3a3050'};
      color:${filled ? '#0f0f19' : 'transparent'};
      font-size:9px;font-weight:bold;margin:1px;
    ">${i + 1}</span>`;
  }
  return `<div style="margin:4px 0;">${html}</div>`;
}

function section(title: string, content: string, accentColor = '#c8991e') {
  return `
    <div style="margin-bottom:10px;">
      <div style="
        background:#0a0a12;
        border-left:3px solid ${accentColor};
        border-radius:4px;
        padding:3px 8px;
        margin-bottom:5px;
      ">
        <span style="color:${accentColor};font-size:9px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;">${title}</span>
      </div>
      ${content}
    </div>
  `;
}

function fieldGrid(...fields: { label: string; value: string; flex?: number }[]) {
  const cells = fields.map(f => `
    <div style="flex:${f.flex ?? 1};background:#191928;border:1px solid #3a3050;border-radius:4px;padding:4px 7px;margin:2px;">
      <div style="color:#6a6080;font-size:7px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;margin-bottom:2px;">${f.label}</div>
      <div style="color:#dcd2be;font-size:10px;">${f.value || '—'}</div>
    </div>
  `).join('');
  return `<div style="display:flex;flex-wrap:wrap;">${cells}</div>`;
}

function statCircle(label: string, value: string | number, color: string) {
  return `
    <div style="
      display:flex;flex-direction:column;align-items:center;justify-content:center;
      background:#191928;border:2px solid ${color};border-radius:8px;
      width:56px;height:56px;margin:3px;
    ">
      <div style="color:${color};font-size:17px;font-weight:bold;line-height:1;">${value}</div>
      <div style="color:#6a6080;font-size:7px;font-weight:bold;letter-spacing:0.5px;text-transform:uppercase;text-align:center;margin-top:2px;">${label}</div>
    </div>
  `;
}

function traitRow(name: string, mod: number) {
  const pos = mod > 0;
  const neg = mod < 0;
  const bg = pos ? '#1a3520' : neg ? '#351a1a' : '#191928';
  const color = pos ? '#64dc78' : neg ? '#dc5a5a' : '#6a6080';
  return `
    <div style="
      display:flex;justify-content:space-between;align-items:center;
      background:${bg};border:1px solid #3a3050;border-radius:4px;
      padding:5px 10px;margin:2px 0;
    ">
      <span style="color:#dcd2be;font-size:11px;">${name}</span>
      <span style="color:${color};font-size:13px;font-weight:bold;">${mod > 0 ? '+' : ''}${mod}</span>
    </div>
  `;
}

function weaponCard(w: CharacterData['weapons'][0], proficiency = 1) {
  const damageFormula = `${proficiency}${w.dieType}${w.modifier !== 0 ? (w.modifier > 0 ? '+' + w.modifier : w.modifier) : ''}`;
  return `
    <div style="
      background:#0a0a12;border:1px solid #3a3050;border-radius:5px;
      padding:6px 10px;margin:3px 0;
    ">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="color:#f0be5a;font-size:12px;font-weight:bold;">${w.name || '—'}</span>
        <span style="color:#64dc78;font-size:12px;font-weight:bold;font-family:monospace;">${damageFormula}</span>
      </div>
      <div style="display:flex;gap:10px;margin-top:2px;">
        <span style="color:#a070d0;font-size:9px;">${w.range || ''}</span>
        <span style="color:#6a6080;font-size:9px;">Черта: ${w.trait || ''}</span>
        <span style="color:#4a7a5a;font-size:8px;margin-left:auto;">${proficiency} куб. (Мастерство)</span>
      </div>
      ${w.attackHint ? `<div style="color:#c8991e;font-size:8px;margin-top:2px;font-style:italic;">${w.attackHint}</div>` : ''}
      ${w.note ? `<div style="color:#6a6080;font-size:8px;margin-top:1px;">${w.note}</div>` : ''}
    </div>
  `;
}

function textBox(text: string, minH = 60) {
  return `
    <div style="
      background:#191928;border:1px solid #3a3050;border-radius:4px;
      padding:8px;min-height:${minH}px;color:#dcd2be;font-size:10px;
      line-height:1.5;white-space:pre-wrap;word-break:break-word;
    ">${text || ''}</div>
  `;
}

function thresholdBar(major: number, severe: number) {
  const total = severe + 5;
  const minorW = Math.round((major / total) * 100);
  const majorW = Math.round(((severe - major) / total) * 100);
  const severeW = 100 - minorW - majorW;
  return `
    <div style="margin-top:6px;">
      <div style="display:flex;border-radius:4px;overflow:hidden;height:18px;">
        <div style="flex:${minorW};background:#1a4a2a;display:flex;align-items:center;justify-content:center;">
          <span style="color:#64dc78;font-size:8px;font-weight:bold;">Незначит. &lt;${major}</span>
        </div>
        <div style="flex:${majorW};background:#4a2a0a;display:flex;align-items:center;justify-content:center;">
          <span style="color:#f0a050;font-size:8px;font-weight:bold;">Значит. ${major}–${severe - 1}</span>
        </div>
        <div style="flex:${severeW};background:#4a0a0a;display:flex;align-items:center;justify-content:center;">
          <span style="color:#f05050;font-size:8px;font-weight:bold;">Серьёзн. ≥${severe}</span>
        </div>
      </div>
    </div>
  `;
}

/* ─────────────────────────────────────────────────────────────────────────
   Main HTML builder
───────────────────────────────────────────────────────────────────────── */

function buildSheetHTML(character: CharacterData): string {
  const armorLabel =
    character.armorSlot === 'heavy' ? 'Тяжёлая' :
    character.armorSlot === 'medium' ? 'Средняя' :
    character.armorSlot === 'light' ? 'Лёгкая' : 'Нет';

  const classLine = [character.class, character.subclass].filter(Boolean).join(' · ');

  // Avatar HTML
  const avatarHtml = character.avatarUrl
    ? `<img src="${character.avatarUrl}" style="width:80px;height:80px;object-fit:cover;border-radius:8px;border:2px solid #c8991e;" />`
    : `<div style="width:80px;height:80px;border-radius:8px;border:2px solid #3a3050;background:#191928;display:flex;align-items:center;justify-content:center;font-size:32px;">🧑</div>`;

  /* ── Column 1: Identity + Traits + Experiences ── */
  const col1 = `
    ${section('Персонаж', `
      <div style="display:flex;gap:10px;align-items:flex-start;margin-bottom:6px;">
        ${avatarHtml}
        <div style="flex:1;">
          <div style="color:#f0be5a;font-size:16px;font-weight:bold;margin-bottom:4px;">${character.name || 'Без имени'}</div>
          <div style="color:#a070d0;font-size:10px;margin-bottom:2px;">${classLine || '—'}</div>
          <div style="color:#6a6080;font-size:9px;">Ур. ${character.level} · ${character.ancestry || '—'}</div>
          ${character.pronouns ? `<div style="color:#6a6080;font-size:9px;margin-top:2px;">${character.pronouns}</div>` : ''}
        </div>
      </div>
      ${fieldGrid(
        { label: 'Сообщество', value: character.community, flex: 1 },
        { label: 'Подкласс', value: character.subclass, flex: 1 },
      )}
    `)}\

    ${section('Черты', character.traits.map(t => traitRow(t.name, t.modifier)).join(''))}\

    ${section('Опыт (XP)', `
      ${xpPips(character.xp)}
      <div style="color:#6a6080;font-size:8px;text-align:right;">${character.xp} / 10</div>
    `)}\

    ${section('Навыки и опыт', character.experiences.filter(Boolean).map(e => `
      <div style="
        background:#191928;border:1px solid #3a3050;border-radius:4px;
        padding:5px 8px;margin:2px 0;min-height:22px;color:#dcd2be;font-size:10px;
      ">${e}</div>
    `).join('') || '<div style="color:#3a3050;font-size:10px;padding:4px;">—</div>')}\
  `;

  /* ── Column 2: Combat ── */
  const col2 = `
    ${section('Здоровье', `
      <div style="background:#191928;border:1px solid #3a3050;border-radius:4px;padding:8px;margin-bottom:6px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
          <span style="color:#c83c50;font-size:10px;font-weight:bold;letter-spacing:1px;">❤ HP</span>
          <span style="color:#c83c50;font-size:14px;font-weight:bold;">${character.hpCurrent} / ${character.hpMax}</span>
        </div>
        ${pipRow(character.hpCurrent, character.hpMax, '#c83c50')}
      </div>
      <div style="background:#191928;border:1px solid #3a3050;border-radius:4px;padding:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
          <span style="color:#a050c8;font-size:10px;font-weight:bold;letter-spacing:1px;">🌀 СТРЕСС</span>
          <span style="color:#a050c8;font-size:14px;font-weight:bold;">${character.stressCurrent} / ${character.stressMax}</span>
        </div>
        ${pipRow(character.stressCurrent, character.stressMax, '#a050c8')}
      </div>
    `, '#c83c50')}\

    ${section('Надежда', `
      <div style="background:#191928;border:1px solid #3a3050;border-radius:4px;padding:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
          <span style="color:#f0be5a;font-size:10px;font-weight:bold;letter-spacing:1px;">☀ НАДЕЖДА</span>
          <span style="color:#f0be5a;font-size:14px;font-weight:bold;">${character.hopeCurrent} / ${character.hopeMax}</span>
        </div>
        ${pipRow(character.hopeCurrent, character.hopeMax, '#f0be5a')}
      </div>
    `, '#f0be5a')}\

    ${section('Броня', `
      <div style="background:#191928;border:1px solid #3a3050;border-radius:4px;padding:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
          <span style="color:#b4c8dc;font-size:10px;font-weight:bold;">🛡 ${character.armorName || armorLabel}</span>
          <span style="color:#b4c8dc;font-size:14px;font-weight:bold;">${character.armorCurrent} / ${character.armorScore}</span>
        </div>
        ${pipRow(character.armorCurrent, Math.max(character.armorScore, 1), '#b4c8dc')}
      </div>
      <div style="margin-top:6px;">
        <div style="display:flex;gap:6px;">
          <div style="flex:1;background:#2a1a08;border:1px solid #8a5010;border-radius:4px;padding:5px;text-align:center;">
            <div style="color:#f0a050;font-size:8px;font-weight:bold;letter-spacing:1px;">⚠ ЗНАЧИТ.</div>
            <div style="color:#f0a050;font-size:18px;font-weight:bold;">${character.majorThreshold}</div>
          </div>
          <div style="flex:1;background:#2a0808;border:1px solid #8a1010;border-radius:4px;padding:5px;text-align:center;">
            <div style="color:#f05050;font-size:8px;font-weight:bold;letter-spacing:1px;">💀 СЕРЬЁЗН.</div>
            <div style="color:#f05050;font-size:18px;font-weight:bold;">${character.severeThreshold}</div>
          </div>
        </div>
        ${thresholdBar(character.majorThreshold, character.severeThreshold)}
      </div>
    `, '#b4c8dc')}\

    ${section('Характеристики', `
      <div style="display:flex;flex-wrap:wrap;justify-content:center;">
        ${statCircle('Мастерство', character.proficiency, '#f0be5a')}
        ${statCircle('Уклонение', character.evasion, '#64b4e6')}
        ${statCircle('Золото', character.gold, '#c8991e')}
      </div>
      <div style="margin-top:6px;background:#0f1a0f;border:1.5px solid #2a5a2a;border-radius:5px;padding:6px 10px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:3px;">
          <span style="color:#64dc78;font-size:9px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">⚔ Мастерство</span>
          <span style="color:#64dc78;font-size:20px;font-weight:bold;">${character.proficiency}</span>
        </div>
        <div style="color:#4a8a5a;font-size:8px;line-height:1.4;">
          Определяет <strong style="color:#64dc78;">количество кубиков урона</strong> при успешной атаке оружием.
          При попадании бросай <strong style="color:#64dc78;">${character.proficiency} куб.</strong> урона.
        </div>
      </div>
    `)}\

    ${section('Оружие', character.weapons.length > 0
      ? character.weapons.slice(0, 4).map(w => weaponCard(w, character.proficiency)).join('')
      : '<div style="color:#3a3050;font-size:10px;padding:4px;">Нет оружия</div>'
    )}\
  `;

  /* ── Column 3: Abilities + Bio ── */
  const col3 = `
    ${section('Способности класса', textBox(character.classFeatures, 80))}\
    ${section('Карты домена', textBox(character.domainCards, 50))}\
    ${section('Внешность', textBox(character.appearance, 35))}\
    ${section('Предыстория', textBox(character.background, 50))}\
    ${section('Инвентарь', textBox(character.inventory, 40))}\
    ${section('Связи & Заметки', textBox((character.bonds ? 'Связи:\n' + character.bonds : '') + (character.notes ? '\n\nЗаметки:\n' + character.notes : ''), 50))}\
  `;

  return `
    <div id="daggerheart-sheet" style="
      width:1122px;
      background:#0f0f19;
      font-family:'Segoe UI', 'Arial', sans-serif;
      color:#dcd2be;
      padding:0;
      box-sizing:border-box;
    ">
      <!-- HEADER -->
      <div style="
        background:linear-gradient(135deg, #0a0a12 0%, #150e25 100%);
        border-bottom:2px solid #c8991e;
        padding:14px 20px;
        display:flex;
        justify-content:space-between;
        align-items:center;
      ">
        <div>
          <div style="color:#c8991e;font-size:24px;font-weight:bold;letter-spacing:4px;">✦ DAGGERHEART</div>
          <div style="color:#6a6080;font-size:10px;letter-spacing:3px;margin-top:2px;">ЛИСТ ПЕРСОНАЖА</div>
        </div>
        <div style="text-align:right;">
          <div style="color:#f0be5a;font-size:22px;font-weight:bold;">${character.name || 'Без имени'}</div>
          <div style="color:#a070d0;font-size:11px;margin-top:3px;">
            ${classLine ? classLine + '  ·  ' : ''}Уровень ${character.level}
            ${character.ancestry ? '  ·  ' + character.ancestry : ''}
          </div>
        </div>
      </div>

      <!-- 3-COLUMN BODY -->
      <div style="display:flex;gap:0;padding:12px;">

        <!-- Col 1 -->
        <div style="flex:0 0 300px;padding:0 8px 0 0;">${col1}</div>

        <!-- Divider -->
        <div style="width:1px;background:#2a2838;margin:0 4px;"></div>

        <!-- Col 2 -->
        <div style="flex:0 0 380px;padding:0 8px;">${col2}</div>

        <!-- Divider -->
        <div style="width:1px;background:#2a2838;margin:0 4px;"></div>

        <!-- Col 3 -->
        <div style="flex:1;padding:0 0 0 8px;">${col3}</div>

      </div>

      <!-- FOOTER -->
      <div style="
        border-top:1px solid #2a2838;
        padding:6px 20px;
        display:flex;
        justify-content:center;
        color:#3a3050;
        font-size:8px;
        letter-spacing:1px;
      ">DAGGERHEART — Darrington Press · Симулятор кубиков daggerheart.su</div>
    </div>
  `;
}

/* ─────────────────────────────────────────────────────────────────────────
   Export entry point
───────────────────────────────────────────────────────────────────────── */

export async function exportCharacterToPdf(character: CharacterData): Promise<void> {
  // 1. Create hidden container
  const container = document.createElement('div');
  container.style.cssText = `
    position:fixed;
    left:-9999px;
    top:0;
    z-index:-1;
    background:#0f0f19;
  `;
  container.innerHTML = buildSheetHTML(character);
  document.body.appendChild(container);

  // Small delay to allow layout + image load
  await new Promise(r => setTimeout(r, 400));

  try {
    const sheetEl = container.querySelector('#daggerheart-sheet') as HTMLElement;

    const canvas = await html2canvas(sheetEl, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#0f0f19',
      logging: false,
      width: 1122,
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.95);

    // A4 landscape
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const PW = 297;
    const PH = 210;

    // Scale image to fit page
    const ratio = canvas.width / canvas.height;
    let imgW = PW;
    let imgH = PW / ratio;
    if (imgH > PH) {
      imgH = PH;
      imgW = PH * ratio;
    }
    const offsetX = (PW - imgW) / 2;
    const offsetY = (PH - imgH) / 2;

    pdf.addImage(imgData, 'JPEG', offsetX, offsetY, imgW, imgH);

    const safeName = (character.name || 'персонаж')
      .replace(/[^\wа-яёА-ЯЁ0-9_\- ]/g, '')
      .trim()
      .replace(/\s+/g, '_') || 'персонаж';

    pdf.save(`daggerheart_${safeName}.pdf`);
  } finally {
    document.body.removeChild(container);
  }
}
