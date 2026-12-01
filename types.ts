export enum AnalysisStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export type MethodologyBranch = 'HTP' | 'NEA' | 'UNDETERMINED';

export type Level1CodeValue = '1' | '0' | 'НВ' | 'НЗ';
export type Level2CodeValue = '0' | '1' | '2' | '3' | 'НВ' | 'НЗ';
export type CriterionStatus =
  | 'виявлено'
  | 'не виявлено'
  | 'неможливо оцінити'
  | 'не застосовується';

export type ThematicStatusType =
  | 'провідна'
  | 'супровідна'
  | 'одинична'
  | 'не проявлена';

export interface ProtocolInputs {
  protocolId: string; // КП-1 (необов'язково)
  creatureName: string; // NEA-P23 (необов'язково, для «Неіснуючої тварини»)
  extraContext: string; // КП-5 (інструкція, висловлювання дитини, спостереження — необов'язково)
}

export interface PassportData {
  kp1: string; // Ідентифікатор протоколу
  kp2: string; // Варіант виконання завдання (1, 2, 3)
  kp3: string; // Вибір постаті людини (1, 2, 0, НВ, НЗ)
  kp4: string; // Технічна якість цифрової копії (2, 1, 0)
  kp5: string; // Контекст інструкції та умов виконання (1, 0)
  kp6: string; // Одиниця аналізу HTP або NEA
}

export interface Level1CodeItem {
  code: string;
  object_or_zone: string;
  label: string;
  value: Level1CodeValue;
  basis: string;
}

export interface Level2CodeItem {
  code: string;
  label: string;
  value: Level2CodeValue;
  basis: string;
}

export interface CriterionCheckItem {
  code: string;
  group: string;
  criterion_name: string;
  status: CriterionStatus;
  basis: string;
}

export interface DetailedCriterionItem {
  code: string;
  group: string;
  analysis: string;
}

export interface ThematicInterpretationItem {
  title: string;
  status_type: ThematicStatusType;
  criteria_codes: string[];
  text: string;
}

export interface Level1SummaryStats {
  detectedCount: number;
  applicableEvaluatedCount: number; // кількість кодів '1' + '0' (без 'НВ' і 'НЗ')
  ratio: number | null; // detectedCount / applicableEvaluatedCount
  nvCount: number;
  nzCount: number;
}

export interface AnalysisResult {
  branch: MethodologyBranch;
  methodology: string;
  used_model: string;
  created_at: string;

  // Розділ 1: Ідентифікація
  passport: PassportData;

  // Розділ 2: Технічна придатність
  technical_suitability: string;

  // Розділ 3: Локальне кодування (Таблиці А.2–А.3 або А.7–А.8)
  level1_details: Level1CodeItem[];
  level2_organization: Level2CodeItem[];
  level1_stats: Level1SummaryStats;

  // Розділ 4: Результати перевірки критеріїв (Таблиця А.4 або А.9)
  criteria_check: CriterionCheckItem[];

  // Розділ 5: Детальний аналіз виявлених критеріїв
  detailed_criteria_analysis: DetailedCriterionItem[];

  // Розділ 6: Розгорнута психологічна інтерпретація (8 рубрик HTP або 7 груп NEA)
  psychological_interpretation: ThematicInterpretationItem[];

  // Розділ 7: Когнітивна інтерпретація
  cognitive_interpretation: string;

  // Розділ 8: Узагальнення психологічних тенденцій
  generalization: string;

  // Розділ 9: Психологічний висновок
  psychological_conclusion: string;

  // Розділ 10: Додаткові відомості
  additional_info: string;

  // Обов'язкова примітка DSS
  dss_note: string;
}

export interface Step1ValidatedPayload {
  branch: 'HTP' | 'NEA';
  methodology: string;
  used_model: string;
  passport: PassportData;
  technical_suitability: string;
  level1_details: Level1CodeItem[];
  level2_organization: Level2CodeItem[];
  level1_stats: Level1SummaryStats;
  criteria_check: CriterionCheckItem[];
}

export type Step1ResponsePayload =
  | { status: 'UNDETERMINED'; result: AnalysisResult }
  | { status: 'CODED'; step1Data: Step1ValidatedPayload };

export interface ImageFile {
  file: File;
  previewUrl: string;
  base64: string;
}

