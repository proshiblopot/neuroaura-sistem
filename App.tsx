import React, { useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { AnalysisView } from './components/AnalysisView';
import { Disclaimer } from './components/Disclaimer';
import { Modal } from './components/Modal';
import {
  AnalysisStatus,
  ImageFile,
  AnalysisResult,
  MethodologyBranch,
  ProtocolInputs,
  Step1ValidatedPayload,
} from './types';
import {
  runStep1Analysis,
  runStep2Analysis,
  AVAILABLE_MODELS,
} from './services/geminiService';
import { Loader2, Info, ChevronDown, Cpu, ClipboardEdit, RotateCcw } from 'lucide-react';

// Методичні довідки за оновленою 3-рівневою кодувальною матрицею NeuroAura (Таблиці А.1–А.10)
const METHODOLOGY_INFO = {
  house: {
    title: '«Будинок, дерево, людина» (HTP)',
    icon: '🏠',
    content: `Стандартизована 3-рівнева кодувальна матриця NeuroAura для окремого опрацювання малюнків дітей молодшого шкільного віку за методикою HTP (спільна композиція або окремий об'єкт).

📋 ПАСПОРТ ПРОТОКОЛУ (Таблиця А.1):
• Коди КП-1..КП-6: ідентифікатор протоколу, формат виконання завдання, вибір постаті людини (у групі кодується найбільша постать), технічна якість цифрової копії, наявність контексту/інструкції.

1️⃣ РІВЕНЬ 1 — СТРУКТУРНІ ДЕТАЛІ (Таблиця А.2, 22 коди; шкала: 1, 0, НВ, НЗ):
• Будинок (Б-1..Б-5): контур фасаду, дах, вікно, двері, додаткові деталі.
• Дерево (Д-1..Д-5): стовбур, крона, основні бокові гілки, дрібні пагони/листя/плоди, коріння або лінія опори.
• Людина (Л-1..Л-10): голова, тулуб, руки, ноги, риси обличчя, шия, дволінійність кінцівок, кисті/пальці, стопи/взуття, волосся/одяг/головний убір.
• Сцена (К-1..К-2): елементи природного тла, соціокультурні знаки/символи.

2️⃣ РІВЕНЬ 2 — ОРГАНІЗАЦІЯ ЗОБРАЖЕННЯ (Таблиця А.3, 8 кодів HTP-O1..HTP-O8; порядкова шкала 0–3, НВ, НЗ):
• Предметна впізнаваність, частини та ціле, контур і форма, відносні розміри, просторове розташування, відмінності повторюваних форм, використані графічні засоби, додаткові елементи та видима дія.
• На основі Таблиці А.3 формується окремий Когнітивний блок (візуально-просторова організація, аналіз-синтез і графічна диференціація саме поточного малюнка — без визначення IQ чи загального рівня когнітивного розвитку).

3️⃣ РІВЕНЬ 3 — ПСИХОЛОГІЧНІ КРИТЕРІЇ (Таблиці А.4–А.5, 79 критеріїв у 8 рубриках):
• Незахищеність, Тривожність, Недовіра до себе, Почуття неповноцінності, Ворожість, Конфліктність (фрустрація), Труднощі у спілкуванні, Депресивність.
• Процесуальні та вербальні критерії без окремих спостережень (КП-5 = 0) отримують статус «неможливо оцінити».`
  },
  animal: {
    title: '«Неіснуюча тварина» (NEA)',
    icon: '🐲',
    content: `Стандартизована 3-рівнева кодувальна матриця NeuroAura для окремого опрацювання малюнків дітей молодшого шкільного віку за методикою «Неіснуюча тварина» (NEA).

📋 ПАСПОРТ ПРОТОКОЛУ (Таблиця А.1):
• Коди КП-1..КП-6: ідентифікатор протоколу, формат виконання (окреме зображення), технічна якість цифрової копії, фіксація наявності назви істоти / контексту (КП-5).

1️⃣ РІВЕНЬ 1 — СТРУКТУРНІ ДЕТАЛІ (Таблиця А.7, 10 кодів НТ-1..НТ-10; шкала: 1, 0, НВ):
• Голова, очі, рот/паща/дзьоб/хобот, вуха/локатори/вуса, тулуб, опорна частина, замкненість з’єднання опор із тілом, виступаючі функціональні частини, хвіст, елементи покриву/захисту/декору.

2️⃣ РІВЕНЬ 2 — ОРГАНІЗАЦІЯ ОБРАЗУ (Таблиця А.8, 6 кодів NEA-O1..NEA-O6; порядкова шкала 0–3, НВ):
• Поєднання категорій, видимі зміни будови, з’єднання частин, кількість категорій (автоматично за сумою кодів «1» у Таблиці А.7), орієнтація та опори, графічні засоби.
• На основі Таблиць А.7–А.9 формується окремий Когнітивний блок (образне комбінування, новизна, інтеграція частин і графічна диференціація — без оцінювання IQ чи загального когнітивного розвитку).

3️⃣ РІВЕНЬ 3 — ПСИХОЛОГІЧНІ КРИТЕРІЇ (Таблиця А.9, 23 критерії NEA-P01..NEA-P23 у 7 тематичних групах):
• Самосприйняття й самооцінка; Орієнтація на дію та рефлексію; Емоційне напруження та захист; Контакт з оточенням і самопрезентація; Опора, контроль і організація образу; Енергія та творче комбінування; Механічні компоненти та тілесні маркери.
• Критерій NEA-P23 (Назва істоти) аналізується лише за окремо переданою назвою.`
  }
};

const EMPTY_INPUTS: ProtocolInputs = {
  protocolId: '',
  creatureName: '',
  extraContext: '',
};

type ProtocolCounters = {
  HTP: number;
  NEA: number;
  UNDETERMINED: number;
};

const COUNTERS_STORAGE_KEY = 'neuroaura_protocol_counters_v3';
const DEFAULT_COUNTERS: ProtocolCounters = { HTP: 0, NEA: 0, UNDETERMINED: 0 };

function loadProtocolCounters(): ProtocolCounters {
  if (typeof window === 'undefined') return { ...DEFAULT_COUNTERS };
  try {
    const raw = window.localStorage.getItem(COUNTERS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_COUNTERS };
    const parsed = JSON.parse(raw);
    const toSafeCount = (val: unknown): number => {
      const n = Number(val);
      return Number.isInteger(n) && n >= 0 ? n : 0;
    };
    return {
      HTP: toSafeCount(parsed?.HTP),
      NEA: toSafeCount(parsed?.NEA),
      UNDETERMINED: toSafeCount(parsed?.UNDETERMINED),
    };
  } catch {
    return { ...DEFAULT_COUNTERS };
  }
}

function saveProtocolCounters(counters: ProtocolCounters): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COUNTERS_STORAGE_KEY, JSON.stringify(counters));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function formatAutoProtocolCode(branch: MethodologyBranch, seq: number): string {
  const padded = String(seq).padStart(3, '0');
  if (branch === 'HTP') return `HTP-МШ-${padded}`;
  if (branch === 'NEA') return `NEA-МШ-${padded}`;
  return `МШ-${padded}`;
}

const App: React.FC = () => {
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [selectedImage, setSelectedImage] = useState<ImageFile | null>(null);
  const [selectedModelId, setSelectedModelId] = useState<string>('gemini-3.6-flash');
  const [protocolInputs, setProtocolInputs] = useState<ProtocolInputs>(EMPTY_INPUTS);
  const [protocolCounters, setProtocolCounters] = useState<ProtocolCounters>(() =>
    loadProtocolCounters()
  );
  const [loadingStage, setLoadingStage] = useState<string>('');
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [completedStep1, setCompletedStep1] = useState<Step1ValidatedPayload | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  // Modal State
  const [activeMethodology, setActiveMethodology] = useState<keyof typeof METHODOLOGY_INFO | null>(null);
  const resultsRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (status !== AnalysisStatus.LOADING) {
      setElapsedSec(0);
      return;
    }
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  const formatElapsed = (sec: number): string => {
    if (sec < 60) return `${sec} с`;
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m} хв ${s < 10 ? '0' : ''}${s} с`;
  };

  const handleImageSelected = (image: ImageFile | null) => {
    setSelectedImage(image);
    setCompletedStep1(null);
    if (status === AnalysisStatus.SUCCESS || status === AnalysisStatus.ERROR) {
      setStatus(AnalysisStatus.IDLE);
      setResult(null);
      setErrorMsg(null);
    }
  };

  const handleProtocolInputChange = (field: keyof ProtocolInputs, value: string) => {
    setProtocolInputs((prev) => ({ ...prev, [field]: value }));
    setCompletedStep1(null);
  };

  const claimAutoProtocolCode = (branch: MethodologyBranch): string => {
    const current = loadProtocolCounters();
    const nextSeq = current[branch] + 1;
    const updated: ProtocolCounters = { ...current, [branch]: nextSeq };
    saveProtocolCounters(updated);
    setProtocolCounters(updated);
    return formatAutoProtocolCode(branch, nextSeq);
  };

  const handleResetCounters = () => {
    const reset = { ...DEFAULT_COUNTERS };
    saveProtocolCounters(reset);
    setProtocolCounters(reset);
  };

  const executeStep2 = async (step1Data: Step1ValidatedPayload) => {
    setLoadingStage(
      'Етап 1 завершено ✓. Етап 2/2: Формування психологічної та когнітивної інтерпретації...'
    );
    const effectiveInputs: ProtocolInputs = {
      ...protocolInputs,
      protocolId: protocolInputs.protocolId.trim() || step1Data.passport.kp1,
    };
    const analysisData = await runStep2Analysis(step1Data, effectiveInputs, selectedModelId);
    if (!analysisData || !analysisData.branch) {
      throw new Error('Отримано порожню відповідь від сервера на Етапі 2. Спробуйте повторити Етап 2.');
    }
    setResult(analysisData);
    setCompletedStep1(null);
    setStatus(AnalysisStatus.SUCCESS);
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;

    setStatus(AnalysisStatus.LOADING);
    setErrorMsg(null);
    setCompletedStep1(null);
    setLoadingStage(
      'Етап 1/2: Ідентифікація методики, паспорт протоколу та формальне кодування рівнів 1–3...'
    );
    setIsInfoOpen(false);

    try {
      const hasManualProtocolId = protocolInputs.protocolId.trim().length > 0;
      const step1Response = await runStep1Analysis(
        selectedImage.base64,
        protocolInputs,
        selectedModelId
      );

      if (step1Response.status === 'UNDETERMINED') {
        const finalResult = hasManualProtocolId
          ? step1Response.result
          : {
              ...step1Response.result,
              passport: {
                ...step1Response.result.passport,
                kp1: claimAutoProtocolCode('UNDETERMINED'),
              },
            };
        setResult(finalResult);
        setStatus(AnalysisStatus.SUCCESS);
        setTimeout(() => {
          resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
        return;
      }

      const finalStep1Data: Step1ValidatedPayload = hasManualProtocolId
        ? step1Response.step1Data
        : {
            ...step1Response.step1Data,
            passport: {
              ...step1Response.step1Data.passport,
              kp1: claimAutoProtocolCode(step1Response.step1Data.branch),
            },
          };

      setCompletedStep1(finalStep1Data);
      await executeStep2(finalStep1Data);
    } catch (error: any) {
      console.error(error);
      setStatus(AnalysisStatus.ERROR);
      setErrorMsg(error?.message || 'Не вдалося проаналізувати малюнок. Спробуйте ще раз.');
    }
  };

  const handleRetryStep2 = async () => {
    if (!completedStep1) return;

    setStatus(AnalysisStatus.LOADING);
    setErrorMsg(null);
    setIsInfoOpen(false);

    try {
      await executeStep2(completedStep1);
    } catch (error: any) {
      console.error(error);
      setStatus(AnalysisStatus.ERROR);
      setErrorMsg(
        error?.message ||
          'Не вдалося завершити Етап 2 (інтерпретацію). Дані Етапу 1 збережено — ви можете повторити Етап 2 або обрати іншу модель.'
      );
    }
  };

  const handleReset = () => {
    setSelectedImage(null);
    setProtocolInputs(EMPTY_INPUTS);
    setCompletedStep1(null);
    setResult(null);
    setStatus(AnalysisStatus.IDLE);
    setErrorMsg(null);
    setLoadingStage('');
  };

  return (
    <div className="min-h-screen">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="space-y-8">
          {/* Section 1: Controls & Upload */}
          <section>
            {/* Info Block (Collapsible) */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm mb-6 transition-all duration-300 overflow-hidden">
              <button
                type="button"
                onClick={() => setIsInfoOpen(!isInfoOpen)}
                className="w-full flex items-center justify-between p-5 text-left focus:outline-none bg-white hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Info className="w-7 h-7 flex-shrink-0" style={{ color: '#4B0082' }} />
                  <div>
                    <h2 className="text-xl font-bold" style={{ color: '#4B0082' }}>
                      Як це працює? Науково-методологічні засади
                    </h2>
                    <p className="text-xs text-slate-500 font-medium hidden sm:block">
                      3-рівнева кодувальна матриця (Таблиці А.1–А.10), 10-роздільний протокол та експорт для статистики
                    </p>
                  </div>
                </div>
                <ChevronDown
                  className={`w-6 h-6 text-slate-400 transition-transform duration-300 ${
                    isInfoOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isInfoOpen && (
                <div className="px-5 pb-6 pl-5 sm:pl-14 animate-in fade-in slide-in-from-top-1 duration-200 font-sans">
                  <div className="text-slate-700 mb-6 leading-relaxed text-sm sm:text-base space-y-3">
                    <p>
                      <strong>NeuroAura</strong> — система формалізованого кодування та допоміжного
                      психологічного аналізу малюнків дітей молодшого шкільного віку за методиками{' '}
                      <strong>HTP («Будинок, дерево, людина»)</strong> та{' '}
                      <strong>NEA («Неіснуюча тварина»)</strong>.
                    </p>
                    <p className="text-slate-600">
                      Кожне завантажене зображення аналізується незалежно у два послідовні етапи:
                      спершу фіксуються формальні коди матриці (придатні для обчислення міжекспертної
                      узгодженості — каппи Коена, альфи Кріппендорфа, ICC), після чого суворо на основі
                      зафіксованих кодів формується 10-роздільний протокол.
                    </p>

                    <div className="bg-[#F8F6FF] border border-[#E0D4FC] rounded-xl p-4 text-slate-800 text-sm space-y-2 my-4">
                      <div className="font-bold text-[#4B0082] uppercase tracking-wide text-xs">
                        Трирівнева структура кодувальної матриці:
                      </div>
                      <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
                        <li>
                          <strong>Рівень 1 (Структурні деталі — шкала 1 / 0 / НВ / НЗ):</strong>{' '}
                          номінальна фіксація видимих елементів (22 коди HTP або 10 кодів NEA). Значення
                          «НВ» та «НЗ» не замінюються на «0».
                        </li>
                        <li>
                          <strong>Рівень 2 (Організація зображення — шкала 0–3 / НВ / НЗ):</strong>{' '}
                          порядкові критерії візуально-просторової організації, аналізу-синтезу та
                          графічної диференціації (8 кодів HTP або 6 кодів NEA), на основі яких
                          формується окремий <em>Когнітивний блок</em>.
                        </li>
                        <li>
                          <strong>Рівень 3 (Психологічні критерії ключа та 10-роздільний протокол):</strong>{' '}
                          перевірка 79 критеріїв HTP (8 рубрик) або 23 критеріїв NEA (7 тематичних груп)
                          з розмежуванням провідних, супровідних і одиничних тенденцій.
                        </li>
                      </ul>
                    </div>

                    <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                      Оберіть методику для перегляду переліку кодів та правил матриці:
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setActiveMethodology('house')}
                      className="flex items-center gap-3 p-4 rounded-xl bg-[#F3F0FF] border border-[#E0D4FC] hover:bg-[#E0D4FC] hover:shadow-md transition-all cursor-pointer text-left group"
                    >
                      <span className="text-3xl group-hover:scale-110 transition-transform flex-shrink-0">
                        🏠
                      </span>
                      <div>
                        <span className="font-bold text-[#4B0082] text-base block">
                          «Будинок, дерево, людина» (HTP)
                        </span>
                        <span className="text-xs text-slate-600 block">
                          22 коди Рівня 1 • 8 кодів Рівня 2 • 79 критеріїв (8 рубрик)
                        </span>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveMethodology('animal')}
                      className="flex items-center gap-3 p-4 rounded-xl bg-[#F3F0FF] border border-[#E0D4FC] hover:bg-[#E0D4FC] hover:shadow-md transition-all cursor-pointer text-left group"
                    >
                      <span className="text-3xl group-hover:scale-110 transition-transform flex-shrink-0">
                        🐲
                      </span>
                      <div>
                        <span className="font-bold text-[#4B0082] text-base block">
                          «Неіснуюча тварина» (NEA)
                        </span>
                        <span className="text-xs text-slate-600 block">
                          10 кодів Рівня 1 • 6 кодів Рівня 2 • 23 критерії (7 груп)
                        </span>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Section: Optional Protocol Metadata Fields (КП-1, NEA-P23, КП-5) */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs mb-6 font-sans">
              <div className="flex items-center gap-2.5 mb-4">
                <ClipboardEdit className="w-6 h-6 text-[#4B0082] flex-shrink-0" />
                <div>
                  <h3 className="text-base font-bold text-slate-800">
                    Дані протоколу (необов’язкові поля)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Якщо поля порожні, у протоколі автоматично фіксується КП-5 = 0 («не надано»), а
                    процесуальні й вербальні критерії отримують статус «неможливо оцінити».
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label
                    htmlFor="protocol-id-input"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Код протоколу (КП-1, без персональних даних)
                  </label>
                  <input
                    id="protocol-id-input"
                    type="text"
                    disabled={status === AnalysisStatus.LOADING}
                    value={protocolInputs.protocolId}
                    onChange={(e) => handleProtocolInputChange('protocolId', e.target.value)}
                    placeholder={`Авто: ${formatAutoProtocolCode('HTP', protocolCounters.HTP + 1)} або ${formatAutoProtocolCode('NEA', protocolCounters.NEA + 1)}`}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#4B0082] focus:ring-2 focus:ring-[#4B0082]/20 rounded-xl px-3.5 py-2 text-sm text-slate-800 outline-none transition-all disabled:opacity-60"
                  />
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span>
                      Порожнє поле → автономер:{' '}
                      <strong className="font-mono text-slate-700">
                        {formatAutoProtocolCode('HTP', protocolCounters.HTP + 1)}
                      </strong>{' '}
                      /{' '}
                      <strong className="font-mono text-slate-700">
                        {formatAutoProtocolCode('NEA', protocolCounters.NEA + 1)}
                      </strong>
                    </span>
                    {(protocolCounters.HTP > 0 ||
                      protocolCounters.NEA > 0 ||
                      protocolCounters.UNDETERMINED > 0) && (
                      <button
                        type="button"
                        disabled={status === AnalysisStatus.LOADING}
                        onClick={handleResetCounters}
                        className="text-[#4B0082] hover:underline font-semibold cursor-pointer disabled:opacity-50"
                      >
                        Скинути лічильник
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="creature-name-input"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Назва вигаданої істоти (NEA-P23, для «Неіснуючої тварини»)
                  </label>
                  <input
                    id="creature-name-input"
                    type="text"
                    disabled={status === AnalysisStatus.LOADING}
                    value={protocolInputs.creatureName}
                    onChange={(e) => handleProtocolInputChange('creatureName', e.target.value)}
                    placeholder="Залиште порожнім, якщо назву не надано"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#4B0082] focus:ring-2 focus:ring-[#4B0082]/20 rounded-xl px-3.5 py-2 text-sm text-slate-800 outline-none transition-all disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="extra-context-input"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  Контекст інструкції, спостереження за процесом або слова дитини (КП-5)
                </label>
                <textarea
                  id="extra-context-input"
                  rows={2}
                  disabled={status === AnalysisStatus.LOADING}
                  value={protocolInputs.extraContext}
                  onChange={(e) => handleProtocolInputChange('extraContext', e.target.value)}
                  placeholder="Текст інструкції, порядок малювання, коментарі дитини, розповідь про істоту або спостереження за натиском/втомою (за наявності)"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#4B0082] focus:ring-2 focus:ring-[#4B0082]/20 rounded-xl px-3.5 py-2 text-sm text-slate-800 outline-none transition-all resize-y disabled:opacity-60"
                />
              </div>
            </div>

            {/* Section: AI Model Selector */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs mb-6 font-sans">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">🤖</span>
                  <div>
                    <label htmlFor="model-select" className="text-base font-bold text-slate-800 block">
                      Нейромережева модель аналізу:
                    </label>
                    <span className="text-xs text-slate-500 font-medium">
                      Оберіть модель для обробки графічного протоколу
                    </span>
                  </div>
                </div>

                <div className="relative self-start sm:self-center min-w-[240px]">
                  <div className="relative">
                    <select
                      id="model-select"
                      value={selectedModelId}
                      disabled={status === AnalysisStatus.LOADING}
                      onChange={(e) => setSelectedModelId(e.target.value)}
                      className="w-full appearance-none bg-slate-50 border border-slate-200 hover:border-[#4B0082] focus:border-[#4B0082] focus:ring-2 focus:ring-[#4B0082]/20 rounded-xl px-4 py-2.5 pr-10 text-sm font-bold text-slate-800 transition-all cursor-pointer outline-none shadow-xs disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {AVAILABLE_MODELS.map((model) => (
                        <option key={model.id} value={model.id}>
                          {model.label}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Selected Model Description note */}
              <div className="mt-2.5 text-xs text-slate-500 pl-1 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#4B0082]" />
                <span>{AVAILABLE_MODELS.find((m) => m.id === selectedModelId)?.description || ''}</span>
              </div>
            </div>

            <div className="mb-6">
              <ImageUploader
                image={selectedImage}
                onImageSelected={handleImageSelected}
                disabled={status === AnalysisStatus.LOADING}
              />
            </div>

            {/* Action Button */}
            <div className="flex justify-center mb-6">
              {status === AnalysisStatus.SUCCESS ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center justify-center gap-2 text-slate-600 hover:text-[#00CED1] py-3 px-8 rounded-xl font-bold text-lg transition-all duration-200 border border-slate-200 hover:border-[#00CED1] bg-white cursor-pointer"
                >
                  ⟳ Новий аналіз
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={!selectedImage || status === AnalysisStatus.LOADING}
                  className="flex items-center justify-center gap-2 text-white font-bold py-4 px-10 text-xl transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none cursor-pointer"
                  style={{
                    background: 'linear-gradient(90deg, #4B0082 0%, #00CED1 100%)',
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                  }}
                >
                  {status === AnalysisStatus.LOADING ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      Аналізуємо...
                    </>
                  ) : (
                    <>🔍 Розпочати Аналіз</>
                  )}
                </button>
              )}
            </div>

            {/* Error Message */}
            {status === AnalysisStatus.ERROR && (
              <div className="bg-red-50 text-red-700 p-5 rounded-xl text-base border border-red-100 flex flex-col gap-3 mb-4 font-sans">
                <div className="flex items-center gap-2 font-bold">
                  <span>⚠️</span> Помилка
                </div>
                <div>{errorMsg}</div>

                {completedStep1 && (
                  <div className="mt-1 pt-3 border-t border-red-200/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="text-xs sm:text-sm text-slate-700">
                      <span className="font-bold text-emerald-700">
                        ✓ Кодування Етапу 1 збережено
                      </span>{' '}
                      ({completedStep1.methodology}, виявлено критеріїв:{' '}
                      {completedStep1.criteria_check.filter((c) => c.status === 'виявлено').length}).
                      Ви можете змінити модель вище й повторити лише інтерпретацію.
                    </div>
                    <button
                      type="button"
                      onClick={handleRetryStep2}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#4B0082] hover:bg-[#3a0066] text-white text-sm font-bold shadow-xs transition-colors cursor-pointer shrink-0"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Повторити лише Етап 2 (інтерпретацію)
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Section 2: Results */}
          {(status === AnalysisStatus.SUCCESS || status === AnalysisStatus.LOADING) && (
            <section ref={resultsRef}>
              <AnalysisView
                status={status}
                result={result}
                loadingStage={
                  status === AnalysisStatus.LOADING && elapsedSec > 0
                    ? `${loadingStage} (${formatElapsed(elapsedSec)})`
                    : loadingStage
                }
              />
            </section>
          )}

          <Disclaimer />
        </div>
      </main>

      {/* Modal for Methodology Details */}
      <Modal
        isOpen={!!activeMethodology}
        onClose={() => setActiveMethodology(null)}
        title={activeMethodology ? METHODOLOGY_INFO[activeMethodology].title : ''}
        content={activeMethodology ? METHODOLOGY_INFO[activeMethodology].content : ''}
        icon={activeMethodology ? METHODOLOGY_INFO[activeMethodology].icon : ''}
      />
    </div>
  );
};

export default App;
