import React, { useMemo, useState } from 'react';
import {
  AnalysisResult,
  AnalysisStatus,
  CriterionStatus,
  Level1CodeValue,
  Level2CodeValue,
  ThematicStatusType,
} from '../types';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Cpu,
  Download,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Layers,
  ListChecks,
  Loader2,
  MessageSquareText,
  ScanSearch,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  exportMatrixCsv,
  exportProtocolFile,
  PROTOCOL_EXPORT_FORMATS,
  type ProtocolExportFormat,
} from '../services/protocolExport';
import { formatKp2, formatKp3, formatKp4, formatKp5 } from '../services/matrixCatalog';

interface AnalysisViewProps {
  status: AnalysisStatus;
  result: AnalysisResult | null;
  loadingStage?: string;
}

type CriteriaFilter = 'detected' | 'all' | 'not_detected' | 'unavailable';

function getLevel1BadgeClass(val: Level1CodeValue): string {
  switch (val) {
    case '1':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case '0':
      return 'bg-slate-100 text-slate-700 border-slate-200';
    case 'НВ':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'НЗ':
      return 'bg-slate-50 text-slate-400 border-slate-200';
  }
}

function getLevel2BadgeClass(val: Level2CodeValue): string {
  switch (val) {
    case '3':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case '2':
      return 'bg-indigo-50 text-indigo-800 border-indigo-200';
    case '1':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case '0':
      return 'bg-slate-100 text-slate-700 border-slate-200';
    case 'НВ':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'НЗ':
      return 'bg-slate-50 text-slate-400 border-slate-200';
  }
}

function getCriterionStatusBadge(status: CriterionStatus): string {
  switch (status) {
    case 'виявлено':
      return 'bg-purple-50 text-[#4B0082] border-purple-200 font-bold';
    case 'не виявлено':
      return 'bg-slate-50 text-slate-600 border-slate-200';
    case 'неможливо оцінити':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'не застосовується':
      return 'bg-slate-50 text-slate-400 border-slate-200';
  }
}

function getThematicStatusBadge(status: ThematicStatusType): { label: string; className: string } {
  switch (status) {
    case 'провідна':
      return {
        label: 'Провідна тема',
        className: 'bg-[#F3F0FF] text-[#4B0082] border-[#4B0082]/30',
      };
    case 'супровідна':
      return {
        label: 'Супровідна тема',
        className: 'bg-teal-50 text-teal-800 border-teal-200',
      };
    case 'одинична':
      return {
        label: 'Одинична тенденція',
        className: 'bg-amber-50 text-amber-800 border-amber-200',
      };
    case 'не проявлена':
      return {
        label: 'Не проявлена',
        className: 'bg-slate-100 text-slate-500 border-slate-200',
      };
  }
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({
  status,
  result,
  loadingStage,
}) => {
  const [criteriaFilter, setCriteriaFilter] = useState<CriteriaFilter>('detected');
  const [exportFormat, setExportFormat] = useState<ProtocolExportFormat>('docx');
  const [isExporting, setIsExporting] = useState(false);

  const criteriaCounts = useMemo(() => {
    if (!result) return { all: 0, detected: 0, not_detected: 0, unavailable: 0 };
    const all = result.criteria_check.length;
    const detected = result.criteria_check.filter((c) => c.status === 'виявлено').length;
    const not_detected = result.criteria_check.filter((c) => c.status === 'не виявлено').length;
    const unavailable = result.criteria_check.filter(
      (c) => c.status === 'неможливо оцінити' || c.status === 'не застосовується'
    ).length;
    return { all, detected, not_detected, unavailable };
  }, [result]);

  const filteredCriteria = useMemo(() => {
    if (!result) return [];
    switch (criteriaFilter) {
      case 'detected':
        return result.criteria_check.filter((c) => c.status === 'виявлено');
      case 'not_detected':
        return result.criteria_check.filter((c) => c.status === 'не виявлено');
      case 'unavailable':
        return result.criteria_check.filter(
          (c) => c.status === 'неможливо оцінити' || c.status === 'не застосовується'
        );
      case 'all':
      default:
        return result.criteria_check;
    }
  }, [result, criteriaFilter]);

  const activeExportFormat =
    PROTOCOL_EXPORT_FORMATS.find((f) => f.id === exportFormat) || PROTOCOL_EXPORT_FORMATS[0];

  const handleDownloadProtocol = async () => {
    if (!result || isExporting) return;
    setIsExporting(true);
    try {
      await exportProtocolFile(result, exportFormat);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadCsv = () => {
    if (!result) return;
    exportMatrixCsv(result);
  };

  if (status === AnalysisStatus.LOADING) {
    return (
      <div className="bg-white rounded-2xl p-10 border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center mt-6 min-h-[350px]">
        <div className="mb-8 relative w-32 h-32 flex items-center justify-center">
          <svg
            width="140"
            height="140"
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="deepGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4B0082" />
                <stop offset="100%" stopColor="#00CED1" />
              </linearGradient>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <circle
              cx="50"
              cy="50"
              r="46"
              stroke="url(#deepGradient)"
              strokeWidth="1.5"
              strokeDasharray="10 5"
              strokeOpacity="0.3"
              className="animate-[spin_8s_linear_infinite]"
            />
            <circle
              cx="50"
              cy="50"
              r="46"
              stroke="url(#deepGradient)"
              strokeWidth="1"
              strokeDasharray="50 150"
              strokeLinecap="round"
              className="animate-[spin_3s_linear_infinite]"
            />
            <circle
              cx="50"
              cy="50"
              r="38"
              stroke="#00CED1"
              strokeWidth="1"
              strokeDasharray="4 8"
              strokeOpacity="0.4"
              className="animate-[spin_6s_linear_infinite_reverse]"
            />

            <g className="animate-[pulse_3s_ease-in-out_infinite]" filter="url(#glow)">
              <path
                d="M50 25C40 25 32 30 28 38C26 42 26 48 28 55C25 58 24 64 26 68C28 73 34 75 38 74C41 78 48 78 52 76C56 78 62 76 64 72C68 70 68 64 66 60C70 56 72 48 70 42C68 34 60 25 50 25Z"
                fill="url(#deepGradient)"
                fillOpacity="0.15"
                stroke="url(#deepGradient)"
                strokeWidth="1.5"
              />
              <circle
                cx="50"
                cy="35"
                r="2"
                fill="#4B0082"
                className="animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]"
              />
              <circle
                cx="35"
                cy="45"
                r="1.5"
                fill="#00CED1"
                className="animate-[ping_2.5s_cubic-bezier(0,0,0.2,1)_infinite_0.5s]"
              />
              <circle
                cx="65"
                cy="45"
                r="1.5"
                fill="#00CED1"
                className="animate-[ping_2.2s_cubic-bezier(0,0,0.2,1)_infinite_0.2s]"
              />
              <circle
                cx="42"
                cy="60"
                r="2"
                fill="#4B0082"
                className="animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite_1s]"
              />
              <circle
                cx="58"
                cy="60"
                r="2"
                fill="#4B0082"
                className="animate-[ping_2.7s_cubic-bezier(0,0,0.2,1)_infinite_0.7s]"
              />
              <path d="M50 35 L35 45" stroke="#4B0082" strokeWidth="1" strokeOpacity="0.6" />
              <path d="M50 35 L65 45" stroke="#4B0082" strokeWidth="1" strokeOpacity="0.6" />
              <path d="M35 45 L42 60" stroke="#00CED1" strokeWidth="1" strokeOpacity="0.6" />
              <path d="M65 45 L58 60" stroke="#00CED1" strokeWidth="1" strokeOpacity="0.6" />
              <path d="M42 60 L58 60" stroke="#4B0082" strokeWidth="1" strokeOpacity="0.6" />
            </g>
          </svg>
        </div>

        <h3 className="text-2xl sm:text-3xl font-bold mb-3" style={{ color: '#4B0082' }}>
          Виконується формалізоване кодування...
        </h3>
        <p className="text-slate-600 text-base sm:text-lg max-w-xl animate-pulse font-sans">
          {loadingStage ||
            'Опрацювання малюнка за 3-рівневою кодувальною матрицею NeuroAura (Таблиці А.1–А.10).'}
        </p>
      </div>
    );
  }

  if (status === AnalysisStatus.SUCCESS && result) {
    const isHTP = result.branch === 'HTP';
    const isUndetermined = result.branch === 'UNDETERMINED';

    return (
      <div className="space-y-6 mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500 font-sans">
        {/* РОЗДІЛ 1: ІДЕНТИФІКАЦІЯ ТА ПАСПОРТ (Таблиця А.1) */}
        <section className="bg-white rounded-2xl p-6 border-l-4 border-[#4B0082] shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <BookOpen className="w-6 h-6 text-[#4B0082] flex-shrink-0" />
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#4B0082]">
                  Розділ 1 • Таблиця А.1
                </span>
                <h3 className="font-bold text-xl text-slate-900">
                  1. Ідентифікація та паспорт протоколу
                </h3>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-lg bg-[#F3F0FF] text-[#4B0082] border border-[#4B0082]/20 text-xs font-bold">
                {result.branch === 'HTP'
                  ? 'Гілка А • HTP'
                  : result.branch === 'NEA'
                  ? 'Гілка Б • NEA'
                  : 'Не визначено'}
              </span>
              <span className="inline-flex items-center gap-1.5 bg-slate-50 text-slate-700 px-3 py-1 rounded-lg border border-slate-200 text-xs font-semibold">
                <Cpu className="w-3.5 h-3.5 text-[#4B0082]" />
                {result.used_model}
              </span>
            </div>
          </div>

          <p className="text-base font-bold text-slate-800 mb-4">{result.methodology}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              <div className="text-xs font-bold text-slate-500">КП-1 • Код протоколу</div>
              <div className="font-mono font-bold text-slate-900 mt-0.5">{result.passport.kp1}</div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              <div className="text-xs font-bold text-slate-500">КП-2 • Варіант виконання</div>
              <div className="font-semibold text-slate-900 mt-0.5 text-xs sm:text-sm leading-snug">
                Код {formatKp2(result.passport.kp2)}
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              <div className="text-xs font-bold text-slate-500">КП-3 • Вибір постаті людини</div>
              <div className="font-semibold text-slate-900 mt-0.5 text-xs sm:text-sm leading-snug">
                Код {formatKp3(result.passport.kp3)}
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              <div className="text-xs font-bold text-slate-500">КП-4 • Якість цифрової копії</div>
              <div className="font-semibold text-slate-900 mt-0.5 text-xs sm:text-sm leading-snug">
                Код {formatKp4(result.passport.kp4)}
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              <div className="text-xs font-bold text-slate-500">КП-5 • Контекст і умови</div>
              <div className="font-semibold text-slate-900 mt-0.5 text-xs sm:text-sm leading-snug">
                Код {formatKp5(result.passport.kp5)}
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              <div className="text-xs font-bold text-slate-500">КП-6 • Одиниця аналізу</div>
              <div className="text-slate-800 text-xs leading-snug mt-0.5">
                {result.passport.kp6}
              </div>
            </div>
          </div>
        </section>

        {/* РОЗДІЛ 2: ТЕХНІЧНА ПРИДАТНІСТЬ */}
        <section className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <ScanSearch className="w-6 h-6 text-[#00CED1] flex-shrink-0" />
            <h3 className="font-bold text-xl text-slate-900">2. Технічна придатність</h3>
          </div>
          <p className="text-slate-700 text-base leading-relaxed">{result.technical_suitability}</p>
        </section>

        {!isUndetermined && (
          <>
            {/* РОЗДІЛ 3: ЛОКАЛЬНЕ КОДУВАННЯ (РІВНІ 1 І 2) */}
            <section className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <Layers className="w-6 h-6 text-[#4B0082] flex-shrink-0" />
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#4B0082]">
                      Розділ 3 • {isHTP ? 'Таблиці А.2–А.3' : 'Таблиці А.7–А.8'}
                    </span>
                    <h3 className="font-bold text-xl text-slate-900">3. Локальне кодування</h3>
                  </div>
                </div>
                {result.level1_stats.ratio !== null && (
                  <div className="text-xs bg-[#F8F6FF] border border-[#E0D4FC] text-[#4B0082] px-3 py-1.5 rounded-lg font-semibold">
                    Частка деталей Рівня 1:{' '}
                    <span className="font-mono font-bold">
                      {result.level1_stats.detectedCount}/{result.level1_stats.applicableEvaluatedCount}{' '}
                      ({(result.level1_stats.ratio * 100).toFixed(1)}%)
                    </span>
                    <span className="text-slate-500 ml-1">
                      [НВ: {result.level1_stats.nvCount}, НЗ: {result.level1_stats.nzCount}]
                    </span>
                  </div>
                )}
              </div>

              {/* Таблиця Рівня 1 */}
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wide text-slate-600 mb-2.5">
                  Рівень 1 — Структурні деталі ({isHTP ? '22 коди: Б-1..К-2' : '10 кодів: НТ-1..НТ-10'})
                </h4>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs uppercase">
                        <th className="py-2.5 px-3 font-bold w-20">Код</th>
                        <th className="py-2.5 px-3 font-bold w-32">
                          {isHTP ? 'Об’єкт' : 'Зона образу'}
                        </th>
                        <th className="py-2.5 px-3 font-bold w-48">Структурна деталь</th>
                        <th className="py-2.5 px-3 font-bold w-20 text-center">Знач.</th>
                        <th className="py-2.5 px-3 font-bold">Коротка графічна підстава</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {result.level1_details.map((item) => (
                        <tr key={item.code} className="hover:bg-slate-50/70">
                          <td className="py-2 px-3 font-mono font-bold text-[#4B0082] whitespace-nowrap">
                            {item.code}
                          </td>
                          <td className="py-2 px-3 text-slate-600 whitespace-nowrap">
                            {item.object_or_zone}
                          </td>
                          <td className="py-2 px-3 font-medium text-slate-800">{item.label}</td>
                          <td className="py-2 px-3 text-center">
                            <span
                              className={`inline-block min-w-[2.25rem] px-2 py-0.5 rounded-md border font-mono text-xs font-bold ${getLevel1BadgeClass(
                                item.value
                              )}`}
                            >
                              {item.value}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-slate-600 leading-snug">{item.basis}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Таблиця Рівня 2 */}
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wide text-slate-600 mb-2.5">
                  Рівень 2 — Локальні критерії організації зображення (
                  {isHTP ? '8 кодів: HTP-O1..HTP-O8' : '6 кодів: NEA-O1..NEA-O6'}, шкала 0–3)
                </h4>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs uppercase">
                        <th className="py-2.5 px-3 font-bold w-24">Код</th>
                        <th className="py-2.5 px-3 font-bold w-56">Показник організації</th>
                        <th className="py-2.5 px-3 font-bold w-20 text-center">Рівень</th>
                        <th className="py-2.5 px-3 font-bold">Коротка графічна підстава</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {result.level2_organization.map((item) => (
                        <tr key={item.code} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-3 font-mono font-bold text-[#4B0082] whitespace-nowrap">
                            {item.code}
                          </td>
                          <td className="py-2.5 px-3 font-medium text-slate-800">{item.label}</td>
                          <td className="py-2.5 px-3 text-center">
                            <span
                              className={`inline-block min-w-[2.25rem] px-2 py-0.5 rounded-md border font-mono text-xs font-bold ${getLevel2BadgeClass(
                                item.value
                              )}`}
                            >
                              {item.value}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 leading-snug">{item.basis}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* РОЗДІЛ 4: РЕЗУЛЬТАТИ ПЕРЕВІРКИ КРИТЕРІЇВ (Таблиця А.4 або А.9) */}
            <section className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <ListChecks className="w-6 h-6 text-[#4B0082] flex-shrink-0" />
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#4B0082]">
                      Розділ 4 • {isHTP ? 'Таблиця А.4 (79 критеріїв)' : 'Таблиця А.9 (23 критерії)'}
                    </span>
                    <h3 className="font-bold text-xl text-slate-900">
                      4. Результати перевірки критеріїв
                    </h3>
                  </div>
                </div>

                {/* Фільтри перегляду */}
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setCriteriaFilter('detected')}
                    className={`px-3 py-1.5 rounded-lg font-bold border transition-colors cursor-pointer ${
                      criteriaFilter === 'detected'
                        ? 'bg-[#4B0082] text-white border-[#4B0082]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Виявлено ({criteriaCounts.detected})
                  </button>
                  <button
                    type="button"
                    onClick={() => setCriteriaFilter('all')}
                    className={`px-3 py-1.5 rounded-lg font-bold border transition-colors cursor-pointer ${
                      criteriaFilter === 'all'
                        ? 'bg-[#4B0082] text-white border-[#4B0082]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Усі ({criteriaCounts.all})
                  </button>
                  <button
                    type="button"
                    onClick={() => setCriteriaFilter('not_detected')}
                    className={`px-3 py-1.5 rounded-lg font-bold border transition-colors cursor-pointer ${
                      criteriaFilter === 'not_detected'
                        ? 'bg-[#4B0082] text-white border-[#4B0082]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Не виявлено ({criteriaCounts.not_detected})
                  </button>
                  <button
                    type="button"
                    onClick={() => setCriteriaFilter('unavailable')}
                    className={`px-3 py-1.5 rounded-lg font-bold border transition-colors cursor-pointer ${
                      criteriaFilter === 'unavailable'
                        ? 'bg-[#4B0082] text-white border-[#4B0082]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    НВ / НЗ ({criteriaCounts.unavailable})
                  </button>
                </div>
              </div>

              {filteredCriteria.length === 0 ? (
                <div className="text-sm text-slate-500 bg-slate-50 rounded-xl p-4 border border-slate-200">
                  У цій категорії критеріїв немає. Перемкніть фільтр на «Усі ({criteriaCounts.all})»,
                  щоб переглянути повну таблицю.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 max-h-[540px] overflow-y-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="sticky top-0 bg-slate-50 z-10 shadow-2xs">
                      <tr className="text-slate-600 border-b border-slate-200 text-xs uppercase">
                        <th className="py-2.5 px-3 font-bold w-28">Код</th>
                        <th className="py-2.5 px-3 font-bold w-40">
                          {isHTP ? 'Рубрика' : 'Тематична група'}
                        </th>
                        <th className="py-2.5 px-3 font-bold w-48">Критерій</th>
                        <th className="py-2.5 px-3 font-bold w-36">Статус</th>
                        <th className="py-2.5 px-3 font-bold">Графічна підстава / причина</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredCriteria.map((c) => (
                        <tr key={c.code} className="hover:bg-slate-50/70">
                          <td className="py-2 px-3 font-mono font-bold text-[#4B0082] whitespace-nowrap">
                            {c.code}
                          </td>
                          <td className="py-2 px-3 text-slate-600 text-xs font-semibold">
                            {c.group}
                          </td>
                          <td className="py-2 px-3 font-medium text-slate-800">
                            {c.criterion_name}
                          </td>
                          <td className="py-2 px-3 whitespace-nowrap">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-md border text-xs ${getCriterionStatusBadge(
                                c.status
                              )}`}
                            >
                              {c.status}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-slate-600 leading-snug">{c.basis}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p className="text-xs text-slate-400 mt-2.5">
                При експорті протоколу (.docx / .html / .md / .txt) та таблиці кодів (.csv) завжди
                вивантажуються всі {criteriaCounts.all} критеріїв таблиці повністю, незалежно від
                активного фільтра.
              </p>
            </section>

            {/* РОЗДІЛ 5: ДЕТАЛЬНИЙ АНАЛІЗ ВИЯВЛЕНИХ КРИТЕРІЇВ */}
            <section className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 pb-3 mb-4 border-b border-slate-100">
                <ClipboardList className="w-6 h-6 text-[#4B0082] flex-shrink-0" />
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#4B0082]">
                    Розділ 5 • Лише виявлені ознаки
                  </span>
                  <h3 className="font-bold text-xl text-slate-900">5. Детальний аналіз критеріїв</h3>
                </div>
              </div>

              {result.detailed_criteria_analysis.length === 0 ? (
                <p className="text-slate-600 text-sm">
                  Критеріїв зі статусом «виявлено» не зафіксовано.
                </p>
              ) : (
                <div className="space-y-3">
                  {result.detailed_criteria_analysis.map((item) => (
                    <div
                      key={item.code}
                      className="bg-slate-50/80 rounded-xl p-4 border border-slate-200/70"
                    >
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F3F0FF] text-[#4B0082] border border-[#E0D4FC]">
                          {item.code}
                        </span>
                        <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                          {item.group}
                        </span>
                      </div>
                      <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                        {item.analysis}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* РОЗДІЛ 6: РОЗГОРНУТА ПСИХОЛОГІЧНА ІНТЕРПРЕТАЦІЯ */}
            <section className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 pb-3 mb-5 border-b border-slate-100">
                <Sparkles className="w-6 h-6 text-[#00CED1] flex-shrink-0" />
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-600">
                    Розділ 6 • {isHTP ? '8 рубрик HTP (Таблиця А.5)' : '7 тематичних груп NEA'}
                  </span>
                  <h3 className="font-bold text-xl text-slate-900">
                    6. Розгорнута психологічна інтерпретація
                  </h3>
                </div>
              </div>

              <div className="space-y-4">
                {result.psychological_interpretation.map((theme, idx) => {
                  const badge = getThematicStatusBadge(theme.status_type);
                  return (
                    <div
                      key={theme.title}
                      className={`rounded-xl p-4 sm:p-5 border ${
                        theme.status_type === 'провідна'
                          ? 'bg-[#F8F6FF] border-[#E0D4FC]'
                          : theme.status_type === 'не проявлена'
                          ? 'bg-slate-50/50 border-slate-200/70'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <h4 className="font-bold text-base sm:text-lg text-slate-900">
                          {idx + 1}. {theme.title}
                        </h4>
                        <div className="flex flex-wrap items-center gap-2">
                          {theme.criteria_codes.length > 0 && (
                            <span className="font-mono text-xs text-slate-500">
                              {theme.criteria_codes.join(', ')}
                            </span>
                          )}
                          <span
                            className={`text-xs font-bold px-2.5 py-0.5 rounded-md border ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                      </div>
                      <p className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                        {theme.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* РОЗДІЛ 7: КОГНІТИВНА ІНТЕРПРЕТАЦІЯ */}
            <section className="bg-white rounded-2xl p-6 border-2 border-[#4B0082]/20 shadow-sm">
              <div className="flex items-center gap-3 pb-3 mb-4 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-[#F3F0FF] flex items-center justify-center flex-shrink-0">
                  <GraduationCap className="w-6 h-6 text-[#4B0082]" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#4B0082]">
                    Розділ 7 • {isHTP ? 'За Таблицею А.3 (HTP-O1..O8)' : 'За Таблицями А.7–А.9'}
                  </span>
                  <h3 className="font-bold text-xl text-slate-900">7. Когнітивна інтерпретація</h3>
                  <p className="text-xs text-slate-500">
                    Організація видимого графічного продукту (без визначення IQ чи загального рівня
                    когнітивного розвитку за одним малюнком)
                  </p>
                </div>
              </div>
              <p className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {result.cognitive_interpretation}
              </p>
            </section>
          </>
        )}

        {/* РОЗДІЛ 8: УЗАГАЛЬНЕННЯ ПСИХОЛОГІЧНИХ ТЕНДЕНЦІЙ */}
        <section className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 pb-3 mb-3 border-b border-slate-100">
            <FileText className="w-6 h-6 text-[#4B0082] flex-shrink-0" />
            <h3 className="font-bold text-xl text-slate-900">
              8. Узагальнення психологічних тенденцій
            </h3>
          </div>
          <p className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
            {result.generalization}
          </p>
        </section>

        {/* РОЗДІЛ 9: ПСИХОЛОГІЧНИЙ ВИСНОВОК */}
        <section className="bg-gradient-to-r from-[#F8F6FF] to-teal-50/60 rounded-2xl p-6 border border-[#E0D4FC] shadow-sm">
          <div className="flex items-center gap-3 pb-3 mb-3 border-b border-[#E0D4FC]/70">
            <CheckCircle2 className="w-6 h-6 text-[#4B0082] flex-shrink-0" />
            <h3 className="font-bold text-xl text-[#4B0082]">9. Психологічний висновок</h3>
          </div>
          <p className="text-slate-800 text-base leading-relaxed whitespace-pre-line font-medium">
            {result.psychological_conclusion}
          </p>
        </section>

        {/* РОЗДІЛ 10: ДОДАТКОВІ ВІДОМОСТІ */}
        <section className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <MessageSquareText className="w-5 h-5 text-slate-500 flex-shrink-0" />
            <h3 className="font-bold text-lg text-slate-900">10. Додаткові відомості</h3>
          </div>
          <p className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
            {result.additional_info}
          </p>
        </section>

        {/* ПРИМІТКА СИСТЕМИ ПІДТРИМКИ РІШЕНЬ (DSS) */}
        <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-5 text-amber-900 shadow-sm flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-xs uppercase tracking-wide text-amber-800 mb-1">
              ПРИМІТКА СИСТЕМИ ПІДТРИМКИ РІШЕННЯ (DSS)
            </div>
            <p className="text-sm text-amber-900 leading-relaxed">{result.dss_note}</p>
          </div>
        </div>

        {/* ПАНЕЛЬ ЕКСПОРТУ ПРОТОКОЛУ */}
        <section className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm mt-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="flex-1 min-w-0">
              <label
                htmlFor="export-format-select"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Формат файлу протоколу
              </label>
              <div className="relative">
                <select
                  id="export-format-select"
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value as ProtocolExportFormat)}
                  className="w-full appearance-none bg-slate-50 border border-slate-200 hover:border-[#4B0082] focus:border-[#4B0082] focus:ring-2 focus:ring-[#4B0082]/20 rounded-xl px-4 py-2.5 pr-10 text-sm font-bold text-slate-800 transition-all cursor-pointer outline-none"
                >
                  {PROTOCOL_EXPORT_FORMATS.map((fmt) => (
                    <option key={fmt.id} value={fmt.id}>
                      {fmt.label}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-1.5">{activeExportFormat.hint}</p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleDownloadProtocol}
                disabled={isExporting}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-white border-2 border-[#4B0082] text-[#4B0082] rounded-xl font-bold text-sm sm:text-base hover:bg-[#F3F0FF] transition-all cursor-pointer shadow-xs disabled:opacity-60"
              >
                {isExporting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Download className="w-5 h-5" />
                )}
                Завантажити Протокол (.{activeExportFormat.extension})
              </button>

              {!isUndetermined && (
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-[#4B0082] text-white rounded-xl font-bold text-sm sm:text-base hover:bg-[#3a0066] transition-all cursor-pointer shadow-xs"
                >
                  <FileSpreadsheet className="w-5 h-5" />
                  Коди (.csv для Excel/SPSS)
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return null;
};
