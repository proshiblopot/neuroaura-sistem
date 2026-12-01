import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import type { AnalysisResult } from '../types';
import { formatKp2, formatKp3, formatKp4, formatKp5 } from './matrixCatalog';

export type ProtocolExportFormat = 'docx' | 'html' | 'md' | 'txt';

export interface ExportFormatOption {
  id: ProtocolExportFormat;
  label: string;
  extension: string;
  hint: string;
}

export const PROTOCOL_EXPORT_FORMATS: ExportFormatOption[] = [
  {
    id: 'docx',
    label: 'Word (.docx) — рекомендовано',
    extension: 'docx',
    hint: 'Готовий документ Microsoft Word / Google Docs / Pages із таблицями матриці',
  },
  {
    id: 'html',
    label: 'Звіт для перегляду / друку в PDF (.html)',
    extension: 'html',
    hint: 'Відкривається у браузері як форматований протокол А4 (зручно зберегти в PDF через Друк)',
  },
  {
    id: 'md',
    label: 'Markdown (.md)',
    extension: 'md',
    hint: 'Структурований текст із таблицями для Notion, Obsidian або архівів',
  },
  {
    id: 'txt',
    label: 'Звичайний текст (.txt)',
    extension: 'txt',
    hint: 'Базовий текстовий формат без оформлення',
  },
];

function safeFileSlug(raw: string): string {
  const cleaned = raw
    .replace(/[\[\]]/g, '')
    .replace(/[^a-zA-Z0-9а-яА-ЯіїєґІЇЄҐ_-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || String(Date.now());
}

function escapeHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeMdCell(val: unknown): string {
  return String(val ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ');
}

function csvEscape(val: unknown): string {
  const str = String(val ?? '');
  if (/[",\r\n;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getFormattedMeta(result: AnalysisResult) {
  const now = new Date(result.created_at || Date.now());
  const date = now.toLocaleDateString('uk-UA');
  const time = now.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
  const isHTP = result.branch === 'HTP';
  const ratioText =
    result.level1_stats.ratio !== null
      ? `${result.level1_stats.detectedCount} / ${result.level1_stats.applicableEvaluatedCount} (${(
          result.level1_stats.ratio * 100
        ).toFixed(1)}%; НВ: ${result.level1_stats.nvCount}, НЗ: ${result.level1_stats.nzCount})`
      : 'не обчислюється';

  const passportDisplay = {
    kp1: result.passport.kp1,
    kp2: formatKp2(result.passport.kp2),
    kp3: formatKp3(result.passport.kp3),
    kp4: formatKp4(result.passport.kp4),
    kp5: formatKp5(result.passport.kp5),
    kp6: result.passport.kp6,
  };

  return { date, time, isHTP, ratioText, passportDisplay };
}

function buildPlainTextReport(result: AnalysisResult): string {
  const { date, time, isHTP, ratioText, passportDisplay } = getFormattedMeta(result);

  const level1Lines = result.level1_details
    .map((i) => `${i.code} | ${i.object_or_zone} — ${i.label} | ${i.value} | ${i.basis}`)
    .join('\n');

  const level2Lines = result.level2_organization
    .map((i) => `${i.code} | ${i.label} | ${i.value} | ${i.basis}`)
    .join('\n');

  const criteriaLines = result.criteria_check
    .map((c) => `${c.code} | ${c.group} | ${c.criterion_name} | ${c.status} | ${c.basis}`)
    .join('\n');

  const detailedLines =
    result.detailed_criteria_analysis.length > 0
      ? result.detailed_criteria_analysis
          .map((d) => `• ${d.code} [${d.group}]: ${d.analysis}`)
          .join('\n\n')
      : 'Виявлених критеріїв ключа немає.';

  const themesLines = result.psychological_interpretation
    .map(
      (t, idx) =>
        `${idx + 1}. ${t.title} [${t.status_type.toUpperCase()}]${
          t.criteria_codes.length > 0 ? ` (${t.criteria_codes.join(', ')})` : ''
        }\n${t.text}`
    )
    .join('\n\n');

  return `
NEUROAURA 3.0 — ОФІЦІЙНИЙ ПРОТОКОЛ ФОРМАЛІЗОВАНОГО КОДУВАННЯ ТА ПСИХОЛОГІЧНОГО АНАЛІЗУ
Дата формування: ${date} о ${time}
Модель аналізу: ${result.used_model}
========================================================================

### 1. ІДЕНТИФІКАЦІЯ (Таблиця А.1)
Методика: ${result.methodology}
КП-1 (Ідентифікатор протоколу): ${passportDisplay.kp1}
КП-2 (Варіант виконання завдання): ${passportDisplay.kp2}
КП-3 (Вибір постаті людини): ${passportDisplay.kp3}
КП-4 (Технічна якість цифрової копії): ${passportDisplay.kp4}
КП-5 (Контекст інструкції та умов виконання): ${passportDisplay.kp5}
КП-6 (Одиниця аналізу): ${passportDisplay.kp6}

### 2. ТЕХНІЧНА ПРИДАТНІСТЬ
${result.technical_suitability}

### 3. ЛОКАЛЬНЕ КОДУВАННЯ (${isHTP ? 'Таблиці А.2–А.3' : 'Таблиці А.7–А.8'})
Частка виявлених деталей Рівня 1 (коди «1» / придатні до оцінювання, без НВ і НЗ): ${ratioText}

[Рівень 1 — Структурні деталі: Код | Об'єкт/Зона — Деталь | Значення | Графічна підстава]
${level1Lines || 'не застосовується'}

[Рівень 2 — Локальні критерії організації: Код | Показник | Значення | Графічна підстава]
${level2Lines || 'не застосовується'}

### 4. РЕЗУЛЬТАТИ ПЕРЕВІРКИ КРИТЕРІЇВ (${isHTP ? 'Таблиця А.4 — 79 критеріїв' : 'Таблиця А.9 — 23 критерії'})
[Код | Рубрика/Група | Критерій | Статус | Конкретна графічна підстава або причина]
${criteriaLines || 'не застосовується'}

### 5. ДЕТАЛЬНИЙ АНАЛІЗ ВИЯВЛЕНИХ КРИТЕРІЇВ
${detailedLines}

### 6. РОЗГОРНУТА ПСИХОЛОГІЧНА ІНТЕРПРЕТАЦІЯ (${isHTP ? '8 рубрик HTP за Таблицею А.5' : '7 тематичних груп NEA'})
${themesLines || 'не формується'}

### 7. КОГНІТИВНА ІНТЕРПРЕТАЦІЯ
${result.cognitive_interpretation}

### 8. УЗАГАЛЬНЕННЯ ПСИХОЛОГІЧНИХ ТЕНДЕНЦІЙ
${result.generalization}

### 9. ПСИХОЛОГІЧНИЙ ВИСНОВОК
${result.psychological_conclusion}

### 10. ДОДАТКОВІ ВІДОМОСТІ
${result.additional_info}

========================================================================
ПРИМІТКА СИСТЕМИ ПІДТРИМКИ РІШЕННЯ (DSS):
${result.dss_note}
`.trim();
}

function buildMarkdownReport(result: AnalysisResult): string {
  const { date, time, isHTP, ratioText, passportDisplay } = getFormattedMeta(result);

  const l1Table =
    result.level1_details.length > 0
      ? [
          `| Код | ${isHTP ? 'Об’єкт' : 'Зона образу'} | Структурна деталь | Знач. | Графічна підстава |`,
          `| :--- | :--- | :--- | :---: | :--- |`,
          ...result.level1_details.map(
            (i) =>
              `| **${escapeMdCell(i.code)}** | ${escapeMdCell(i.object_or_zone)} | ${escapeMdCell(
                i.label
              )} | **${escapeMdCell(i.value)}** | ${escapeMdCell(i.basis)} |`
          ),
        ].join('\n')
      : '_Не застосовується_';

  const l2Table =
    result.level2_organization.length > 0
      ? [
          `| Код | Показник організації | Рівень | Графічна підстава |`,
          `| :--- | :--- | :---: | :--- |`,
          ...result.level2_organization.map(
            (i) =>
              `| **${escapeMdCell(i.code)}** | ${escapeMdCell(i.label)} | **${escapeMdCell(
                i.value
              )}** | ${escapeMdCell(i.basis)} |`
          ),
        ].join('\n')
      : '_Не застосовується_';

  const criteriaTable =
    result.criteria_check.length > 0
      ? [
          `| Код | ${isHTP ? 'Рубрика' : 'Тематична група'} | Критерій | Статус | Графічна підстава / причина |`,
          `| :--- | :--- | :--- | :--- | :--- |`,
          ...result.criteria_check.map(
            (c) =>
              `| **${escapeMdCell(c.code)}** | ${escapeMdCell(c.group)} | ${escapeMdCell(
                c.criterion_name
              )} | ${c.status === 'виявлено' ? `**${escapeMdCell(c.status)}**` : escapeMdCell(c.status)} | ${escapeMdCell(
                c.basis
              )} |`
          ),
        ].join('\n')
      : '_Не застосовується_';

  const detailedBlock =
    result.detailed_criteria_analysis.length > 0
      ? result.detailed_criteria_analysis
          .map((d) => `- **${d.code}** _[${d.group}]_: ${d.analysis}`)
          .join('\n\n')
      : '_Виявлених критеріїв ключа немає._';

  const themesBlock =
    result.psychological_interpretation.length > 0
      ? result.psychological_interpretation
          .map(
            (t, idx) =>
              `### ${idx + 1}. ${t.title} — \`${t.status_type.toUpperCase()}\`${
                t.criteria_codes.length > 0 ? ` (${t.criteria_codes.join(', ')})` : ''
              }\n\n${t.text}`
          )
          .join('\n\n')
      : '_Не формується_';

  return `# NEUROAURA 3.0 — Офіційний протокол формалізованого кодування та психологічного аналізу

- **Дата формування:** ${date} о ${time}
- **Модель аналізу:** ${result.used_model}
- **Методика:** ${result.methodology}

---

## 1. Ідентифікація (Таблиця А.1)

| Код | Показник | Значення |
| :--- | :--- | :--- |
| **КП-1** | Ідентифікатор протоколу | ${escapeMdCell(passportDisplay.kp1)} |
| **КП-2** | Варіант виконання завдання | ${escapeMdCell(passportDisplay.kp2)} |
| **КП-3** | Вибір постаті людини | ${escapeMdCell(passportDisplay.kp3)} |
| **КП-4** | Технічна якість цифрової копії | ${escapeMdCell(passportDisplay.kp4)} |
| **КП-5** | Контекст інструкції та умов виконання | ${escapeMdCell(passportDisplay.kp5)} |
| **КП-6** | Одиниця аналізу | ${escapeMdCell(passportDisplay.kp6)} |

## 2. Технічна придатність

${result.technical_suitability}

## 3. Локальне кодування (${isHTP ? 'Таблиці А.2–А.3' : 'Таблиці А.7–А.8'})

**Частка виявлених деталей Рівня 1 (коди «1» / придатні до оцінювання, без НВ і НЗ):** ${ratioText}

### Рівень 1 — Структурні деталі

${l1Table}

### Рівень 2 — Локальні критерії організації

${l2Table}

## 4. Результати перевірки критеріїв (${isHTP ? 'Таблиця А.4 — 79 критеріїв' : 'Таблиця А.9 — 23 критерії'})

${criteriaTable}

## 5. Детальний аналіз виявлених критеріїв

${detailedBlock}

## 6. Розгорнута психологічна інтерпретація (${isHTP ? '8 рубрик HTP за Таблицею А.5' : '7 тематичних груп NEA'})

${themesBlock}

## 7. Когнітивна інтерпретація

${result.cognitive_interpretation}

## 8. Узагальнення психологічних тенденцій

${result.generalization}

## 9. Психологічний висновок

${result.psychological_conclusion}

## 10. Додаткові відомості

${result.additional_info}

---

> **ПРИМІТКА СИСТЕМИ ПІДТРИМКИ РІШЕННЯ (DSS):**  
> ${result.dss_note}
`;
}

function buildHtmlReport(result: AnalysisResult): string {
  const { date, time, isHTP, ratioText, passportDisplay } = getFormattedMeta(result);

  const l1Rows = result.level1_details
    .map(
      (i) => `<tr>
        <td class="mono bold">${escapeHtml(i.code)}</td>
        <td>${escapeHtml(i.object_or_zone)}</td>
        <td>${escapeHtml(i.label)}</td>
        <td class="center mono bold">${escapeHtml(i.value)}</td>
        <td>${escapeHtml(i.basis)}</td>
      </tr>`
    )
    .join('');

  const l2Rows = result.level2_organization
    .map(
      (i) => `<tr>
        <td class="mono bold">${escapeHtml(i.code)}</td>
        <td>${escapeHtml(i.label)}</td>
        <td class="center mono bold">${escapeHtml(i.value)}</td>
        <td>${escapeHtml(i.basis)}</td>
      </tr>`
    )
    .join('');

  const criteriaRows = result.criteria_check
    .map((c) => {
      const statusClass =
        c.status === 'виявлено'
          ? 'status-detected'
          : c.status === 'неможливо оцінити'
          ? 'status-nv'
          : 'status-muted';
      return `<tr class="${c.status === 'виявлено' ? 'row-highlight' : ''}">
        <td class="mono bold">${escapeHtml(c.code)}</td>
        <td>${escapeHtml(c.group)}</td>
        <td>${escapeHtml(c.criterion_name)}</td>
        <td class="nowrap"><span class="badge ${statusClass}">${escapeHtml(c.status)}</span></td>
        <td>${escapeHtml(c.basis)}</td>
      </tr>`;
    })
    .join('');

  const detailedHtml =
    result.detailed_criteria_analysis.length > 0
      ? result.detailed_criteria_analysis
          .map(
            (d) => `<div class="card">
              <div class="card-head"><span class="mono bold accent">${escapeHtml(d.code)}</span> <span class="muted">• ${escapeHtml(d.group)}</span></div>
              <p>${escapeHtml(d.analysis)}</p>
            </div>`
          )
          .join('')
      : '<p class="muted">Виявлених критеріїв ключа немає.</p>';

  const themesHtml = result.psychological_interpretation
    .map(
      (t, idx) => `<div class="card ${t.status_type === 'провідна' ? 'card-lead' : ''}">
        <div class="theme-header">
          <strong>${idx + 1}. ${escapeHtml(t.title)}</strong>
          <div>
            ${
              t.criteria_codes.length > 0
                ? `<span class="mono muted small">${escapeHtml(t.criteria_codes.join(', '))}</span> `
                : ''
            }
            <span class="badge ${
              t.status_type === 'провідна'
                ? 'status-detected'
                : t.status_type === 'супровідна'
                ? 'status-support'
                : t.status_type === 'одинична'
                ? 'status-nv'
                : 'status-muted'
            }">${escapeHtml(t.status_type.toUpperCase())}</span>
          </div>
        </div>
        <p>${escapeHtml(t.text).replace(/\n/g, '<br />')}</p>
      </div>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>NeuroAura 3.0 — Протокол ${escapeHtml(passportDisplay.kp1)}</title>
  <style>
    @page { size: A4; margin: 16mm 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #1e293b;
      background: #f8fafc;
      margin: 0;
      padding: 24px 16px;
      line-height: 1.55;
      font-size: 13.5px;
    }
    .page {
      max-width: 920px;
      margin: 0 auto;
      background: #ffffff;
      padding: 32px 36px;
      border-radius: 12px;
      box-shadow: 0 2px 14px rgba(15, 23, 42, 0.08);
    }
    .topbar {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      border-bottom: 3px solid #4B0082;
      padding-bottom: 14px;
      margin-bottom: 20px;
    }
    .title { font-size: 20px; font-weight: 800; color: #4B0082; margin: 0 0 4px 0; }
    .subtitle { font-size: 12.5px; color: #475569; margin: 0; }
    .print-btn {
      background: #4B0082;
      color: #ffffff;
      border: none;
      border-radius: 8px;
      padding: 9px 16px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
    }
    .print-btn:hover { background: #3a0066; }
    h2 {
      font-size: 15.5px;
      color: #4B0082;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 6px;
      margin: 24px 0 12px 0;
      page-break-after: avoid;
    }
    h3 { font-size: 13.5px; color: #334155; margin: 14px 0 8px 0; page-break-after: avoid; }
    p { margin: 0 0 10px 0; }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px 16px;
      background: #f8f6ff;
      border: 1px solid #e0d4fc;
      border-radius: 8px;
      padding: 12px 14px;
      margin-bottom: 14px;
    }
    .meta-item { font-size: 13px; }
    .meta-label { color: #64748b; font-weight: 700; font-size: 11.5px; display: block; }
    table { width: 100%; border-collapse: collapse; margin: 8px 0 16px 0; font-size: 12.5px; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; }
    th { background: #f3f0ff; color: #3b0764; font-weight: 700; font-size: 11.5px; text-transform: uppercase; }
    tr.row-highlight { background: #faf7ff; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
    .bold { font-weight: 700; }
    .center { text-align: center; }
    .nowrap { white-space: nowrap; }
    .accent { color: #4B0082; }
    .muted { color: #64748b; }
    .small { font-size: 11.5px; }
    .badge {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 5px;
      font-size: 11px;
      font-weight: 700;
      border: 1px solid transparent;
    }
    .status-detected { background: #f3f0ff; color: #4B0082; border-color: #d8b4fe; }
    .status-support { background: #f0fdfa; color: #0f766e; border-color: #99f6e4; }
    .status-nv { background: #fffbeb; color: #92400e; border-color: #fde68a; }
    .status-muted { background: #f1f5f9; color: #475569; border-color: #cbd5e1; }
    .card {
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 10px 13px;
      margin-bottom: 10px;
      background: #ffffff;
      page-break-inside: avoid;
    }
    .card-lead { background: #f8f6ff; border-color: #d8b4fe; }
    .card-head { margin-bottom: 4px; }
    .theme-header { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 6px; flex-wrap: wrap; }
    .conclusion-box {
      background: #f8f6ff;
      border-left: 4px solid #4B0082;
      padding: 14px 16px;
      border-radius: 0 8px 8px 0;
      font-weight: 500;
    }
    .dss-box {
      margin-top: 24px;
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 8px;
      padding: 12px 14px;
      font-size: 12px;
      color: #78350f;
      page-break-inside: avoid;
    }
    @media print {
      body { background: #ffffff; padding: 0; font-size: 11.5px; }
      .page { box-shadow: none; padding: 0; max-width: 100%; border-radius: 0; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="page">
    <div class="topbar">
      <div>
        <h1 class="title">NEUROAURA 3.0 — Офіційний протокол аналізу</h1>
        <p class="subtitle">
          Методика: <strong>${escapeHtml(result.methodology)}</strong> • Дата: ${escapeHtml(date)} о ${escapeHtml(time)} • Модель: ${escapeHtml(result.used_model)}
        </p>
      </div>
      <button class="print-btn no-print" onclick="window.print()">Друк / Зберегти в PDF</button>
    </div>

    <h2>1. Ідентифікація та паспорт протоколу (Таблиця А.1)</h2>
    <div class="meta-grid">
      <div class="meta-item"><span class="meta-label">КП-1 • Ідентифікатор протоколу</span><span class="mono bold">${escapeHtml(passportDisplay.kp1)}</span></div>
      <div class="meta-item"><span class="meta-label">КП-2 • Варіант виконання завдання</span>${escapeHtml(passportDisplay.kp2)}</div>
      <div class="meta-item"><span class="meta-label">КП-3 • Вибір постаті людини</span>${escapeHtml(passportDisplay.kp3)}</div>
      <div class="meta-item"><span class="meta-label">КП-4 • Технічна якість цифрової копії</span>${escapeHtml(passportDisplay.kp4)}</div>
      <div class="meta-item"><span class="meta-label">КП-5 • Контекст інструкції та умов</span>${escapeHtml(passportDisplay.kp5)}</div>
      <div class="meta-item"><span class="meta-label">КП-6 • Одиниця аналізу</span>${escapeHtml(passportDisplay.kp6)}</div>
    </div>

    <h2>2. Технічна придатність</h2>
    <p>${escapeHtml(result.technical_suitability)}</p>

    ${
      result.branch !== 'UNDETERMINED'
        ? `
    <h2>3. Локальне кодування (${isHTP ? 'Таблиці А.2–А.3' : 'Таблиці А.7–А.8'})</h2>
    <p><strong>Частка виявлених деталей Рівня 1 (коди «1» / придатні до оцінювання, без НВ і НЗ):</strong> <span class="mono bold accent">${escapeHtml(ratioText)}</span></p>

    <h3>Рівень 1 — Структурні деталі</h3>
    <table>
      <thead><tr><th>Код</th><th>${isHTP ? 'Об’єкт' : 'Зона образу'}</th><th>Структурна деталь</th><th class="center">Знач.</th><th>Графічна підстава</th></tr></thead>
      <tbody>${l1Rows}</tbody>
    </table>

    <h3>Рівень 2 — Локальні критерії організації</h3>
    <table>
      <thead><tr><th>Код</th><th>Показник організації</th><th class="center">Рівень</th><th>Графічна підстава</th></tr></thead>
      <tbody>${l2Rows}</tbody>
    </table>

    <h2>4. Результати перевірки критеріїв (${isHTP ? 'Таблиця А.4 — 79 критеріїв' : 'Таблиця А.9 — 23 критерії'})</h2>
    <table>
      <thead><tr><th>Код</th><th>${isHTP ? 'Рубрика' : 'Тематична група'}</th><th>Критерій</th><th>Статус</th><th>Графічна підстава / причина</th></tr></thead>
      <tbody>${criteriaRows}</tbody>
    </table>

    <h2>5. Детальний аналіз виявлених критеріїв</h2>
    ${detailedHtml}

    <h2>6. Розгорнута психологічна інтерпретація (${isHTP ? '8 рубрик HTP за Таблицею А.5' : '7 тематичних груп NEA'})</h2>
    ${themesHtml}

    <h2>7. Когнітивна інтерпретація</h2>
    <p>${escapeHtml(result.cognitive_interpretation).replace(/\n/g, '<br />')}</p>
    `
        : ''
    }

    <h2>8. Узагальнення психологічних тенденцій</h2>
    <p>${escapeHtml(result.generalization).replace(/\n/g, '<br />')}</p>

    <h2>9. Психологічний висновок</h2>
    <div class="conclusion-box">
      <p style="margin:0;">${escapeHtml(result.psychological_conclusion).replace(/\n/g, '<br />')}</p>
    </div>

    <h2>10. Додаткові відомості</h2>
    <p>${escapeHtml(result.additional_info).replace(/\n/g, '<br />')}</p>

    <div class="dss-box">
      <strong>ПРИМІТКА СИСТЕМИ ПІДТРИМКИ РІШЕННЯ (DSS):</strong><br />
      ${escapeHtml(result.dss_note)}
    </div>
  </div>
</body>
</html>`;
}

// A4 portrait: 11906 x 16838 DXA, margins 900 DXA left & right -> usable width = 10106 DXA
const A4_PAGE_WIDTH_DXA = 11906;
const A4_PAGE_HEIGHT_DXA = 16838;
const A4_MARGIN_DXA = 900;
const USABLE_WIDTH_DXA = A4_PAGE_WIDTH_DXA - A4_MARGIN_DXA * 2; // 10106

const TABLE_BORDERS = {
  top: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
  left: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
  right: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: 'E2E8F0' },
  insideVertical: { style: BorderStyle.SINGLE, size: 4, color: 'E2E8F0' },
};

function makeCell(
  text: string,
  widthDxa: number,
  options?: {
    bold?: boolean;
    shaded?: boolean;
    highlight?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    color?: string;
    fontSize?: number;
  }
): TableCell {
  return new TableCell({
    width: { size: widthDxa, type: WidthType.DXA },
    shading: options?.shaded
      ? { type: ShadingType.CLEAR, color: 'auto', fill: 'F3F0FF' }
      : options?.highlight
      ? { type: ShadingType.CLEAR, color: 'auto', fill: 'FAF7FF' }
      : undefined,
    margins: { top: 70, bottom: 70, left: 100, right: 100 },
    children: [
      new Paragraph({
        alignment: options?.align ?? AlignmentType.LEFT,
        spacing: { before: 0, after: 0, line: 240 },
        children: [
          new TextRun({
            text,
            bold: Boolean(options?.bold),
            color: options?.color ?? '1E293B',
            font: 'Calibri',
            size: options?.fontSize ?? 19, // 9.5pt
          }),
        ],
      }),
    ],
  });
}

function makeFixedTable(columnWidths: number[], rows: TableRow[]): Table {
  const totalWidth = columnWidths.reduce((sum, w) => sum + w, 0);
  return new Table({
    layout: TableLayoutType.FIXED,
    width: { size: totalWidth, type: WidthType.DXA },
    columnWidths,
    borders: TABLE_BORDERS,
    rows,
  });
}

function makeSectionHeading(text: string): Paragraph {
  return new Paragraph({
    spacing: { before: 260, after: 100 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: 'E0D4FC', space: 4 },
    },
    children: [
      new TextRun({
        text,
        bold: true,
        color: '4B0082',
        font: 'Calibri',
        size: 25, // 12.5pt
      }),
    ],
  });
}

function makeSubHeading(text: string): Paragraph {
  return new Paragraph({
    spacing: { before: 160, after: 70 },
    children: [
      new TextRun({
        text,
        bold: true,
        color: '334155',
        font: 'Calibri',
        size: 21, // 10.5pt
      }),
    ],
  });
}

function makeBodyParagraphs(
  text: string,
  options?: { bold?: boolean; italics?: boolean; color?: string }
): Paragraph[] {
  const parts = String(text || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return [];
  return parts.map(
    (line) =>
      new Paragraph({
        spacing: { before: 40, after: 90, line: 276 },
        children: [
          new TextRun({
            text: line,
            bold: Boolean(options?.bold),
            italics: Boolean(options?.italics),
            color: options?.color ?? '1E293B',
            font: 'Calibri',
            size: 21, // 10.5pt
          }),
        ],
      })
  );
}

async function buildDocxBlob(result: AnalysisResult): Promise<Blob> {
  const { date, time, isHTP, ratioText, passportDisplay } = getFormattedMeta(result);
  const children: Array<Paragraph | Table> = [];

  // Title header
  children.push(
    new Paragraph({
      spacing: { before: 0, after: 60 },
      children: [
        new TextRun({
          text: 'NEUROAURA 3.0 — ОФІЦІЙНИЙ ПРОТОКОЛ АНАЛІЗУ',
          bold: true,
          color: '4B0082',
          font: 'Calibri',
          size: 28, // 14pt
        }),
      ],
    }),
    new Paragraph({
      spacing: { before: 0, after: 180 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 12, color: '4B0082', space: 6 },
      },
      children: [
        new TextRun({
          text: `${result.methodology}  |  Дата: ${date} о ${time}  |  Модель: ${result.used_model}`,
          color: '475569',
          font: 'Calibri',
          size: 19,
        }),
      ],
    })
  );

  // Section 1: Passport (3 cols summing to USABLE_WIDTH_DXA = 10106)
  const passportCols = [1106, 3500, 5500];
  children.push(makeSectionHeading('1. Ідентифікація та паспорт протоколу (Таблиця А.1)'));
  const passportRows: Array<[string, string, string]> = [
    ['КП-1', 'Ідентифікатор протоколу', passportDisplay.kp1],
    ['КП-2', 'Варіант виконання завдання', passportDisplay.kp2],
    ['КП-3', 'Вибір постаті людини', passportDisplay.kp3],
    ['КП-4', 'Технічна якість цифрової копії', passportDisplay.kp4],
    ['КП-5', 'Контекст інструкції та умов виконання', passportDisplay.kp5],
    ['КП-6', 'Одиниця аналізу', passportDisplay.kp6],
  ];
  children.push(
    makeFixedTable(passportCols, [
      new TableRow({
        cantSplit: true,
        children: [
          makeCell('Код', passportCols[0], { bold: true, shaded: true, color: '4B0082' }),
          makeCell('Показник паспорта', passportCols[1], { bold: true, shaded: true, color: '4B0082' }),
          makeCell('Значення', passportCols[2], { bold: true, shaded: true, color: '4B0082' }),
        ],
      }),
      ...passportRows.map(
        ([code, label, value]) =>
          new TableRow({
            cantSplit: true,
            children: [
              makeCell(code, passportCols[0], { bold: true, color: '4B0082' }),
              makeCell(label, passportCols[1]),
              makeCell(value, passportCols[2], { bold: code === 'КП-1' }),
            ],
          })
      ),
    ])
  );

  // Section 2: Technical suitability
  children.push(makeSectionHeading('2. Технічна придатність'));
  children.push(...makeBodyParagraphs(result.technical_suitability));

  if (result.branch !== 'UNDETERMINED') {
    // Section 3: Local coding
    children.push(
      makeSectionHeading(`3. Локальне кодування (${isHTP ? 'Таблиці А.2–А.3' : 'Таблиці А.7–А.8'})`)
    );
    children.push(
      new Paragraph({
        spacing: { before: 40, after: 100 },
        children: [
          new TextRun({
            text: 'Частка виявлених деталей Рівня 1 (коди «1» / придатні до оцінювання, без НВ і НЗ): ',
            bold: true,
            font: 'Calibri',
            size: 20,
          }),
          new TextRun({
            text: ratioText,
            bold: true,
            color: '4B0082',
            font: 'Calibri',
            size: 20,
          }),
        ],
      })
    );

    const l1Cols = [950, 1450, 2600, 850, 4256]; // sum = 10106
    children.push(makeSubHeading('Рівень 1 — Структурні деталі'));
    children.push(
      makeFixedTable(l1Cols, [
        new TableRow({
          cantSplit: true,
          children: [
            makeCell('Код', l1Cols[0], { bold: true, shaded: true, color: '4B0082' }),
            makeCell(isHTP ? 'Об’єкт' : 'Зона', l1Cols[1], { bold: true, shaded: true, color: '4B0082' }),
            makeCell('Структурна деталь', l1Cols[2], { bold: true, shaded: true, color: '4B0082' }),
            makeCell('Знач.', l1Cols[3], {
              bold: true,
              shaded: true,
              color: '4B0082',
              align: AlignmentType.CENTER,
            }),
            makeCell('Графічна підстава', l1Cols[4], { bold: true, shaded: true, color: '4B0082' }),
          ],
        }),
        ...result.level1_details.map(
          (i) =>
            new TableRow({
              cantSplit: true,
              children: [
                makeCell(i.code, l1Cols[0], { bold: true, color: '4B0082' }),
                makeCell(i.object_or_zone, l1Cols[1]),
                makeCell(i.label, l1Cols[2]),
                makeCell(i.value, l1Cols[3], { bold: true, align: AlignmentType.CENTER }),
                makeCell(i.basis, l1Cols[4]),
              ],
            })
        ),
      ])
    );

    const l2Cols = [1300, 2800, 950, 5056]; // sum = 10106
    children.push(makeSubHeading('Рівень 2 — Локальні критерії організації'));
    children.push(
      makeFixedTable(l2Cols, [
        new TableRow({
          cantSplit: true,
          children: [
            makeCell('Код', l2Cols[0], { bold: true, shaded: true, color: '4B0082' }),
            makeCell('Показник організації', l2Cols[1], { bold: true, shaded: true, color: '4B0082' }),
            makeCell('Рівень', l2Cols[2], {
              bold: true,
              shaded: true,
              color: '4B0082',
              align: AlignmentType.CENTER,
            }),
            makeCell('Графічна підстава', l2Cols[3], { bold: true, shaded: true, color: '4B0082' }),
          ],
        }),
        ...result.level2_organization.map(
          (i) =>
            new TableRow({
              cantSplit: true,
              children: [
                makeCell(i.code, l2Cols[0], { bold: true, color: '4B0082' }),
                makeCell(i.label, l2Cols[1]),
                makeCell(i.value, l2Cols[2], { bold: true, align: AlignmentType.CENTER }),
                makeCell(i.basis, l2Cols[3]),
              ],
            })
        ),
      ])
    );

    // Section 4: Criteria Check (5 cols summing to 10106)
    const critCols = [1250, 1750, 2400, 1550, 3156]; // sum = 10106
    children.push(
      makeSectionHeading(
        `4. Результати перевірки критеріїв (${
          isHTP ? 'Таблиця А.4 — 79 критеріїв' : 'Таблиця А.9 — 23 критерії'
        })`
      )
    );
    children.push(
      makeFixedTable(critCols, [
        new TableRow({
          cantSplit: true,
          children: [
            makeCell('Код', critCols[0], { bold: true, shaded: true, color: '4B0082', fontSize: 18 }),
            makeCell(isHTP ? 'Рубрика' : 'Група', critCols[1], {
              bold: true,
              shaded: true,
              color: '4B0082',
              fontSize: 18,
            }),
            makeCell('Критерій', critCols[2], { bold: true, shaded: true, color: '4B0082', fontSize: 18 }),
            makeCell('Статус', critCols[3], { bold: true, shaded: true, color: '4B0082', fontSize: 18 }),
            makeCell('Графічна підстава / причина', critCols[4], {
              bold: true,
              shaded: true,
              color: '4B0082',
              fontSize: 18,
            }),
          ],
        }),
        ...result.criteria_check.map((c) => {
          const isDetected = c.status === 'виявлено';
          return new TableRow({
            cantSplit: true,
            children: [
              makeCell(c.code, critCols[0], { bold: true, color: '4B0082', highlight: isDetected, fontSize: 18 }),
              makeCell(c.group, critCols[1], { highlight: isDetected, fontSize: 18 }),
              makeCell(c.criterion_name, critCols[2], { highlight: isDetected, fontSize: 18 }),
              makeCell(c.status, critCols[3], {
                bold: isDetected,
                color: isDetected ? '4B0082' : '475569',
                highlight: isDetected,
                fontSize: 18,
              }),
              makeCell(c.basis, critCols[4], { highlight: isDetected, fontSize: 18 }),
            ],
          });
        }),
      ])
    );

    // Section 5: Detailed criteria analysis
    children.push(makeSectionHeading('5. Детальний аналіз виявлених критеріїв'));
    if (result.detailed_criteria_analysis.length === 0) {
      children.push(
        ...makeBodyParagraphs('Виявлених критеріїв ключа немає.', { italics: true, color: '64748B' })
      );
    } else {
      for (const d of result.detailed_criteria_analysis) {
        children.push(
          new Paragraph({
            spacing: { before: 70, after: 70, line: 276 },
            children: [
              new TextRun({ text: `• ${d.code} `, bold: true, color: '4B0082', font: 'Calibri', size: 21 }),
              new TextRun({ text: `[${d.group}]: `, bold: true, color: '475569', font: 'Calibri', size: 21 }),
              new TextRun({ text: d.analysis, color: '1E293B', font: 'Calibri', size: 21 }),
            ],
          })
        );
      }
    }

    // Section 6: Psychological interpretation
    children.push(
      makeSectionHeading(
        `6. Розгорнута психологічна інтерпретація (${
          isHTP ? '8 рубрик HTP за Таблицею А.5' : '7 тематичних груп NEA'
        })`
      )
    );
    result.psychological_interpretation.forEach((t, idx) => {
      const codesSuffix = t.criteria_codes.length > 0 ? ` (${t.criteria_codes.join(', ')})` : '';
      children.push(
        new Paragraph({
          spacing: { before: 130, after: 40 },
          children: [
            new TextRun({
              text: `${idx + 1}. ${t.title} `,
              bold: true,
              color: '0F172A',
              font: 'Calibri',
              size: 22,
            }),
            new TextRun({
              text: `[${t.status_type.toUpperCase()}]`,
              bold: true,
              color: t.status_type === 'провідна' ? '4B0082' : '0F766E',
              font: 'Calibri',
              size: 19,
            }),
            new TextRun({
              text: codesSuffix,
              color: '64748B',
              font: 'Calibri',
              size: 19,
            }),
          ],
        })
      );
      children.push(...makeBodyParagraphs(t.text));
    });

    // Section 7: Cognitive interpretation
    children.push(makeSectionHeading('7. Когнітивна інтерпретація'));
    children.push(...makeBodyParagraphs(result.cognitive_interpretation));
  }

  // Section 8
  children.push(makeSectionHeading('8. Узагальнення психологічних тенденцій'));
  children.push(...makeBodyParagraphs(result.generalization));

  // Section 9
  children.push(makeSectionHeading('9. Психологічний висновок'));
  children.push(...makeBodyParagraphs(result.psychological_conclusion));

  // Section 10
  children.push(makeSectionHeading('10. Додаткові відомості'));
  children.push(...makeBodyParagraphs(result.additional_info));

  // DSS Note
  children.push(
    new Paragraph({
      spacing: { before: 220, after: 0, line: 260 },
      border: {
        top: { style: BorderStyle.SINGLE, size: 6, color: 'F59E0B', space: 6 },
      },
      children: [
        new TextRun({
          text: 'ПРИМІТКА СИСТЕМИ ПІДТРИМКИ РІШЕННЯ (DSS): ',
          bold: true,
          color: '92400E',
          font: 'Calibri',
          size: 19,
        }),
        new TextRun({
          text: result.dss_note,
          italics: true,
          color: '78350F',
          font: 'Calibri',
          size: 19,
        }),
      ],
    })
  );

  const doc = new Document({
    creator: 'NeuroAura 3.0',
    title: `Протокол NeuroAura ${passportDisplay.kp1}`,
    description: result.methodology,
    sections: [
      {
        properties: {
          page: {
            size: {
              width: A4_PAGE_WIDTH_DXA,
              height: A4_PAGE_HEIGHT_DXA,
            },
            margin: {
              top: A4_MARGIN_DXA,
              right: A4_MARGIN_DXA,
              bottom: A4_MARGIN_DXA,
              left: A4_MARGIN_DXA,
            },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}

export async function exportProtocolFile(
  result: AnalysisResult,
  format: ProtocolExportFormat
): Promise<void> {
  const baseName = `NeuroAura_Protokol_${safeFileSlug(result.passport.kp1)}`;

  if (format === 'docx') {
    const blob = await buildDocxBlob(result);
    triggerBlobDownload(blob, `${baseName}.docx`);
    return;
  }

  if (format === 'html') {
    const html = buildHtmlReport(result);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    triggerBlobDownload(blob, `${baseName}.html`);
    return;
  }

  if (format === 'md') {
    const md = buildMarkdownReport(result);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    triggerBlobDownload(blob, `${baseName}.md`);
    return;
  }

  const txt = buildPlainTextReport(result);
  const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
  triggerBlobDownload(blob, `${baseName}.txt`);
}

export function exportMatrixCsv(result: AnalysisResult): void {
  const headers: string[] = [
    'КП-1',
    'Методика',
    'Модель',
    'Дата',
    'КП-2',
    'КП-3',
    'КП-4',
    'КП-5',
    'Р1_Виявлено_1',
    'Р1_Придатних_1_та_0',
    'Р1_Частка',
    'Р1_НВ',
    'Р1_НЗ',
    ...result.level1_details.map((i) => i.code),
    ...result.level2_organization.map((i) => i.code),
    ...result.criteria_check.map((c) => c.code),
  ];

  const row: Array<string | number> = [
    result.passport.kp1,
    result.branch,
    result.used_model,
    new Date(result.created_at || Date.now()).toISOString(),
    result.passport.kp2,
    result.passport.kp3,
    result.passport.kp4,
    result.passport.kp5,
    result.level1_stats.detectedCount,
    result.level1_stats.applicableEvaluatedCount,
    result.level1_stats.ratio !== null ? result.level1_stats.ratio : '',
    result.level1_stats.nvCount,
    result.level1_stats.nzCount,
    ...result.level1_details.map((i) => i.value),
    ...result.level2_organization.map((i) => i.value),
    ...result.criteria_check.map((c) => c.status),
  ];

  const csvContent =
    '\uFEFF' + [headers.map(csvEscape).join(','), row.map(csvEscape).join(',')].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  triggerBlobDownload(
    blob,
    `NeuroAura_Matrix_${result.branch}_${safeFileSlug(result.passport.kp1)}.csv`
  );
}
