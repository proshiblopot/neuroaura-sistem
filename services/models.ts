// ПЕРЕЛІК ДОСТУПНИХ МОДЕЛЕЙ (основна модель за замовчуванням: Gemini 3.6 Flash)
export interface ModelOption {
  id: string;
  label: string;
  description: string;
  isGemini4?: boolean;
}

export const AVAILABLE_MODELS: ModelOption[] = [
  {
    id: 'gemini-3.6-flash',
    label: 'Gemini 3.6 Flash ★',
    description: 'Основна стабільна модель дослідження (temperature: 0, висока доступність та надійність)',
  },
  {
    id: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash',
    description: 'Розширена модель 3.8 Flash (temperature: 0; інколи перевантажена 503 у години пік)',
  },
  // { id: 'gemini-flash-latest', label: 'Gemini Flash Latest', description: 'Остання стабільна версія лінійки Flash' },
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen',
    description: 'Швидка модель 4-ї лінійки (безкоштовний доступ, seed: 42 + детермінований режим інструкції)',
    isGemini4: true,
  },
];
