// Канонічний довідник кодів Кодувальної матриці NeuroAura (Таблиці А.1–А.10)
// для методик «Будинок, дерево, людина» (HTP) та «Неіснуюча тварина» (NEA).

export interface Level1Def {
  code: string;
  object_or_zone: string;
  label: string;
}

export interface Level2Def {
  code: string;
  label: string;
}

export type HtpObjectScope =
  | 'house'
  | 'tree'
  | 'person'
  | 'house_or_tree'
  | 'tree_or_person'
  | 'house_or_person'
  | 'general';

export interface CriterionDef {
  code: string;
  group: string;
  criterion_name: string;
  objectScope?: HtpObjectScope;
  alwaysNotApplicable?: boolean; // 8 позицій "Інші можливі ознаки без переліку"
  requiresExternalContext?: boolean; // процесуальні / вербальні / порівняльні критерії (потребують КП-5 = 1)
  requiresCreatureName?: boolean; // NEA-P23
}

export const HTP_LEVEL1_CATALOG: Level1Def[] = [
  { code: 'Б-1', object_or_zone: 'Будинок', label: 'Контур стін / фасаду' },
  { code: 'Б-2', object_or_zone: 'Будинок', label: 'Дах' },
  { code: 'Б-3', object_or_zone: 'Будинок', label: 'Вікно (мінімум одне)' },
  { code: 'Б-4', object_or_zone: 'Будинок', label: 'Двері / вхідний проріз' },
  { code: 'Б-5', object_or_zone: 'Будинок', label: 'Додаткові деталі будівлі' },
  { code: 'Д-1', object_or_zone: 'Дерево', label: 'Стовбур' },
  { code: 'Д-2', object_or_zone: 'Дерево', label: 'Крона (оформлена верхівка)' },
  { code: 'Д-3', object_or_zone: 'Дерево', label: 'Основні бокові гілки' },
  { code: 'Д-4', object_or_zone: 'Дерево', label: 'Дрібні пагони / листя / плоди' },
  { code: 'Д-5', object_or_zone: 'Дерево', label: 'Коріння або лінія опори' },
  { code: 'Л-1', object_or_zone: 'Людина', label: 'Голова' },
  { code: 'Л-2', object_or_zone: 'Людина', label: 'Тулуб' },
  { code: 'Л-3', object_or_zone: 'Людина', label: 'Руки (верхні кінцівки)' },
  { code: 'Л-4', object_or_zone: 'Людина', label: 'Ноги (нижні кінцівки)' },
  { code: 'Л-5', object_or_zone: 'Людина', label: 'Риси обличчя (очі, ніс, рот)' },
  { code: 'Л-6', object_or_zone: 'Людина', label: 'Шия' },
  { code: 'Л-7', object_or_zone: 'Людина', label: 'Дволінійність (об’єм) кінцівок' },
  { code: 'Л-8', object_or_zone: 'Людина', label: 'Кисті рук / пальці' },
  { code: 'Л-9', object_or_zone: 'Людина', label: 'Стопи / взуття' },
  { code: 'Л-10', object_or_zone: 'Людина', label: 'Волосся / одяг / головний убір' },
  { code: 'К-1', object_or_zone: 'Сцена', label: 'Елементи природного тла' },
  { code: 'К-2', object_or_zone: 'Сцена', label: 'Соціокультурні знаки / символи' },
];

export const HTP_LEVEL2_CATALOG: Level2Def[] = [
  { code: 'HTP-O1', label: 'Предметна впізнаваність' },
  { code: 'HTP-O2', label: 'Частини та ціле' },
  { code: 'HTP-O3', label: 'Контур і форма' },
  { code: 'HTP-O4', label: 'Відносні розміри' },
  { code: 'HTP-O5', label: 'Просторове розташування' },
  { code: 'HTP-O6', label: 'Відмінності повторюваних форм' },
  { code: 'HTP-O7', label: 'Використані графічні засоби' },
  { code: 'HTP-O8', label: 'Додаткові елементи та видима дія' },
];

export const HTP_RUBRICS: string[] = [
  'Незахищеність',
  'Тривожність',
  'Недовіра до себе',
  'Почуття неповноцінності',
  'Ворожість',
  'Конфліктність (фрустрація)',
  'Труднощі у спілкуванні',
  'Депресивність',
];

export const HTP_CRITERIA_CATALOG: CriterionDef[] = [
  // Рубрика 1. Незахищеність (10)
  { code: 'HTP-S1.01', group: 'Незахищеність', criterion_name: 'Малюнок у центральній зоні аркуша', objectScope: 'general' },
  { code: 'HTP-S1.02', group: 'Незахищеність', criterion_name: 'Малюнок у верхньому куті аркуша', objectScope: 'general' },
  { code: 'HTP-S1.03', group: 'Незахищеність', criterion_name: 'Будинок або дерево біля краю аркуша', objectScope: 'house_or_tree' },
  { code: 'HTP-S1.04', group: 'Незахищеність', criterion_name: 'Малюнок у нижній зоні аркуша', objectScope: 'general' },
  { code: 'HTP-S1.05', group: 'Незахищеність', criterion_name: 'Багато другорядних деталей', objectScope: 'general' },
  { code: 'HTP-S1.06', group: 'Незахищеність', criterion_name: 'Дерево зображене на пагорбі', objectScope: 'tree' },
  { code: 'HTP-S1.07', group: 'Незахищеність', criterion_name: 'Корені дерева сильно акцентовані', objectScope: 'tree' },
  { code: 'HTP-S1.08', group: 'Незахищеність', criterion_name: 'Руки непропорційно довгі', objectScope: 'person' },
  { code: 'HTP-S1.09', group: 'Незахищеність', criterion_name: 'Ноги широко розставлені', objectScope: 'person' },
  { code: 'HTP-S1.10', group: 'Незахищеність', criterion_name: 'Інші можливі ознаки без переліку', alwaysNotApplicable: true },

  // Рубрика 2. Тривожність (11)
  { code: 'HTP-S2.01', group: 'Тривожність', criterion_name: 'Хмари на зображенні', objectScope: 'general' },
  { code: 'HTP-S2.02', group: 'Тривожність', criterion_name: 'Окремі деталі різко відокремлені', objectScope: 'general' },
  { code: 'HTP-S2.03', group: 'Тривожність', criterion_name: 'Простір зображення обмежений', objectScope: 'general' },
  { code: 'HTP-S2.04', group: 'Тривожність', criterion_name: 'Видиме штрихування', objectScope: 'general' },
  { code: 'HTP-S2.05', group: 'Тривожність', criterion_name: 'Ділянки сильного натиску олівця', objectScope: 'general', requiresExternalContext: true },
  { code: 'HTP-S2.06', group: 'Тривожність', criterion_name: 'Багато стертих деталей', objectScope: 'general' },
  { code: 'HTP-S2.07', group: 'Тривожність', criterion_name: 'Зображено мертве дерево або хвору людину', objectScope: 'tree_or_person' },
  { code: 'HTP-S2.08', group: 'Тривожність', criterion_name: 'Лінія основи особливо підкреслена', objectScope: 'general' },
  { code: 'HTP-S2.09', group: 'Тривожність', criterion_name: 'Лінія фундаменту будинку товста', objectScope: 'house' },
  { code: 'HTP-S2.10', group: 'Тривожність', criterion_name: 'Волосся інтенсивно ретушоване', objectScope: 'person' },
  { code: 'HTP-S2.11', group: 'Тривожність', criterion_name: 'Інші можливі ознаки без переліку', alwaysNotApplicable: true },

  // Рубрика 3. Недовіра до себе (7)
  { code: 'HTP-S3.01', group: 'Недовіра до себе', criterion_name: 'Лінії малюнка дуже слабкі', objectScope: 'general' },
  { code: 'HTP-S3.02', group: 'Недовіра до себе', criterion_name: 'Будинок біля краю аркуша', objectScope: 'house' },
  { code: 'HTP-S3.03', group: 'Недовіра до себе', criterion_name: 'Лінія стовбура слабка', objectScope: 'tree' },
  { code: 'HTP-S3.04', group: 'Недовіра до себе', criterion_name: 'Дерево зображене одновимірно', objectScope: 'tree' },
  { code: 'HTP-S3.05', group: 'Недовіра до себе', criterion_name: 'Двері дуже маленькі', objectScope: 'house' },
  { code: 'HTP-S3.06', group: 'Недовіра до себе', criterion_name: 'Самовиправдовувальні коментарі під час роботи; прикривання малюнка рукою', objectScope: 'general', requiresExternalContext: true },
  { code: 'HTP-S3.07', group: 'Недовіра до себе', criterion_name: 'Інші можливі ознаки без переліку', alwaysNotApplicable: true },

  // Рубрика 4. Почуття неповноцінності (9)
  { code: 'HTP-S4.01', group: 'Почуття неповноцінності', criterion_name: 'Малюнок дуже малий', objectScope: 'general' },
  { code: 'HTP-S4.02', group: 'Почуття неповноцінності', criterion_name: 'У постаті людини відсутні руки або ноги', objectScope: 'person' },
  { code: 'HTP-S4.03', group: 'Почуття неповноцінності', criterion_name: 'Руки зображені за спиною', objectScope: 'person' },
  { code: 'HTP-S4.04', group: 'Почуття неповноцінності', criterion_name: 'Руки непропорційно короткі', objectScope: 'person' },
  { code: 'HTP-S4.05', group: 'Почуття неповноцінності', criterion_name: 'Плечі непропорційно вузькі', objectScope: 'person' },
  { code: 'HTP-S4.06', group: 'Почуття неповноцінності', criterion_name: 'Система гілок непропорційно велика', objectScope: 'tree' },
  { code: 'HTP-S4.07', group: 'Почуття неповноцінності', criterion_name: 'Листя непропорційно велике й двовимірне', objectScope: 'tree' },
  { code: 'HTP-S4.08', group: 'Почуття неповноцінності', criterion_name: 'Дерево з ознаками зображеного гниття', objectScope: 'tree' },
  { code: 'HTP-S4.09', group: 'Почуття неповноцінності', criterion_name: 'Інші можливі ознаки без переліку', alwaysNotApplicable: true },

  // Рубрика 5. Ворожість (11)
  { code: 'HTP-S5.01', group: 'Ворожість', criterion_name: 'Вікна в будинку відсутні', objectScope: 'house' },
  { code: 'HTP-S5.02', group: 'Ворожість', criterion_name: 'Двері зображені як замкова шпарина', objectScope: 'house' },
  { code: 'HTP-S5.03', group: 'Ворожість', criterion_name: 'Дерево дуже велике', objectScope: 'tree' },
  { code: 'HTP-S5.04', group: 'Ворожість', criterion_name: 'Дерево розміщене біля краю аркуша', objectScope: 'tree' },
  { code: 'HTP-S5.05', group: 'Ворожість', criterion_name: 'Дерево або людина зображені у зворотному профілі', objectScope: 'tree_or_person' },
  { code: 'HTP-S5.06', group: 'Ворожість', criterion_name: 'Гілки двовимірні, пальцеподібні', objectScope: 'tree' },
  { code: 'HTP-S5.07', group: 'Ворожість', criterion_name: 'Очі зображені як порожні очниці', objectScope: 'person' },
  { code: 'HTP-S5.08', group: 'Ворожість', criterion_name: 'Пальці довгі й загострені', objectScope: 'person' },
  { code: 'HTP-S5.09', group: 'Ворожість', criterion_name: 'Оскал або видимі зуби', objectScope: 'person' },
  { code: 'HTP-S5.10', group: 'Ворожість', criterion_name: 'Поза людини виглядає агресивною', objectScope: 'person' },
  { code: 'HTP-S5.11', group: 'Ворожість', criterion_name: 'Інші можливі ознаки без переліку', alwaysNotApplicable: true },

  // Рубрика 6. Конфліктність (фрустрація) (10)
  { code: 'HTP-S6.01', group: 'Конфліктність (фрустрація)', criterion_name: 'Простір зображення обмежений', objectScope: 'general' },
  { code: 'HTP-S6.02', group: 'Конфліктність (фрустрація)', criterion_name: 'Перспектива знизу; вигляд з позиції нижче об’єкта', objectScope: 'general' },
  { code: 'HTP-S6.03', group: 'Конфліктність (фрустрація)', criterion_name: 'Об’єкт перемальовувався', objectScope: 'general' },
  { code: 'HTP-S6.04', group: 'Конфліктність (фрустрація)', criterion_name: 'Відмова малювати один із заданих об’єктів', objectScope: 'general', requiresExternalContext: true },
  { code: 'HTP-S6.05', group: 'Конфліктність (фрустрація)', criterion_name: 'Дерево подано як два окремі дерева', objectScope: 'tree' },
  { code: 'HTP-S6.06', group: 'Конфліктність (фрустрація)', criterion_name: 'Якість одного малюнка помітно відрізняється від інших', objectScope: 'general', requiresExternalContext: true },
  { code: 'HTP-S6.07', group: 'Конфліктність (фрустрація)', criterion_name: 'Суперечність між зображенням і висловлюванням дитини', objectScope: 'general', requiresExternalContext: true },
  { code: 'HTP-S6.08', group: 'Конфліктність (фрустрація)', criterion_name: 'Талія особливо акцентована', objectScope: 'person' },
  { code: 'HTP-S6.09', group: 'Конфліктність (фрустрація)', criterion_name: 'Димар на будинку відсутній', objectScope: 'house' },
  { code: 'HTP-S6.10', group: 'Конфліктність (фрустрація)', criterion_name: 'Інші можливі ознаки без переліку', alwaysNotApplicable: true },

  // Рубрика 7. Труднощі у спілкуванні (14)
  { code: 'HTP-S7.01', group: 'Труднощі у спілкуванні', criterion_name: 'Двері в будинку відсутні', objectScope: 'house' },
  { code: 'HTP-S7.02', group: 'Труднощі у спілкуванні', criterion_name: 'Двері дуже маленькі', objectScope: 'house' },
  { code: 'HTP-S7.03', group: 'Труднощі у спілкуванні', criterion_name: 'Вікна в будинку відсутні', objectScope: 'house' },
  { code: 'HTP-S7.04', group: 'Труднощі у спілкуванні', criterion_name: 'Віконний отвір без рам', objectScope: 'house' },
  { code: 'HTP-S7.05', group: 'Труднощі у спілкуванні', criterion_name: 'Вікна зображені наглухо зачиненими', objectScope: 'house' },
  { code: 'HTP-S7.06', group: 'Труднощі у спілкуванні', criterion_name: 'Обличчя особливо акцентоване', objectScope: 'person' },
  { code: 'HTP-S7.07', group: 'Труднощі у спілкуванні', criterion_name: 'Обличчя намальоване останнім', objectScope: 'person', requiresExternalContext: true },
  { code: 'HTP-S7.08', group: 'Труднощі у спілкуванні', criterion_name: 'Основні частини обличчя відсутні', objectScope: 'person' },
  { code: 'HTP-S7.09', group: 'Труднощі у спілкуванні', criterion_name: 'Людина зображена схематично, «паличками»', objectScope: 'person' },
  { code: 'HTP-S7.10', group: 'Труднощі у спілкуванні', criterion_name: 'Будинок або людина зображені у профіль', objectScope: 'house_or_person' },
  { code: 'HTP-S7.11', group: 'Труднощі у спілкуванні', criterion_name: 'У дверей немає ручки', objectScope: 'house' },
  { code: 'HTP-S7.12', group: 'Труднощі у спілкуванні', criterion_name: 'Руки людини в оборонному положенні', objectScope: 'person' },
  { code: 'HTP-S7.13', group: 'Труднощі у спілкуванні', criterion_name: 'Висловлювання, що зображена людина самотня або не має друзів', objectScope: 'person', requiresExternalContext: true },
  { code: 'HTP-S7.14', group: 'Труднощі у спілкуванні', criterion_name: 'Інші можливі ознаки без переліку', alwaysNotApplicable: true },

  // Рубрика 8. Депресивність (7)
  { code: 'HTP-S8.01', group: 'Депресивність', criterion_name: 'Зображення розміщене внизу аркуша', objectScope: 'general' },
  { code: 'HTP-S8.02', group: 'Депресивність', criterion_name: 'Будинок або дерево показані з погляду зверху', objectScope: 'house_or_tree' },
  { code: 'HTP-S8.03', group: 'Депресивність', criterion_name: 'Лінія основи спрямована вниз', objectScope: 'general' },
  { code: 'HTP-S8.04', group: 'Депресивність', criterion_name: 'Лінія слабшає в процесі малювання', objectScope: 'general', requiresExternalContext: true },
  { code: 'HTP-S8.05', group: 'Депресивність', criterion_name: 'Значна втома після малювання', objectScope: 'general', requiresExternalContext: true },
  { code: 'HTP-S8.06', group: 'Депресивність', criterion_name: 'Зображення дуже мале', objectScope: 'general' },
  { code: 'HTP-S8.07', group: 'Депресивність', criterion_name: 'Інші можливі ознаки без переліку', alwaysNotApplicable: true },
];

export const NEA_LEVEL1_CATALOG: Level1Def[] = [
  { code: 'НТ-1', object_or_zone: 'Голова', label: 'Голова (або заміщувальний відділ)' },
  { code: 'НТ-2', object_or_zone: 'Органи чуття', label: 'Очі' },
  { code: 'НТ-3', object_or_zone: 'Органи чуття', label: 'Рот / паща / дзьоб / хобот' },
  { code: 'НТ-4', object_or_zone: 'Органи чуття', label: 'Вуха / локатори / вуса' },
  { code: 'НТ-5', object_or_zone: 'Корпус', label: 'Тулуб (основне тіло)' },
  { code: 'НТ-6', object_or_zone: 'Опора і рух', label: 'Опорна частина (ноги, лапи)' },
  { code: 'НТ-7', object_or_zone: 'Контроль форми', label: 'Замкненість з’єднання опор із тілом' },
  { code: 'НТ-8', object_or_zone: 'Додаткові органи', label: 'Виступаючі функціональні частини' },
  { code: 'НТ-9', object_or_zone: 'Додаткові органи', label: 'Хвіст (один або кілька)' },
  { code: 'НТ-10', object_or_zone: 'Покрив і декор', label: 'Елементи покриву, захисту чи декору' },
];

export const NEA_LEVEL2_CATALOG: Level2Def[] = [
  { code: 'NEA-O1', label: 'Поєднання категорій' },
  { code: 'NEA-O2', label: 'Видимі зміни будови' },
  { code: 'NEA-O3', label: 'З’єднання частин' },
  { code: 'NEA-O4', label: 'Кількість категорій' },
  { code: 'NEA-O5', label: 'Орієнтація та опори' },
  { code: 'NEA-O6', label: 'Графічні засоби' },
];

export const NEA_THEMATIC_GROUPS: string[] = [
  'Самосприйняття й самооцінка',
  'Орієнтація на дію та рефлексію',
  'Емоційне напруження та захист',
  'Контакт з оточенням і самопрезентація',
  'Опора, контроль і організація образу',
  'Енергія та творче комбінування',
  'Механічні компоненти та тілесні маркери',
];

// Канонічна прив'язка критеріїв NEA до 7 тематичних груп (Розділ Б.5 — деякі коди входять до 2 груп)
export const NEA_THEMATIC_GROUP_CRITERIA: Record<string, string[]> = {
  'Самосприйняття й самооцінка': ['NEA-P01', 'NEA-P03', 'NEA-P16', 'NEA-P17', 'NEA-P23'],
  'Орієнтація на дію та рефлексію': ['NEA-P02', 'NEA-P12'],
  'Емоційне напруження та захист': ['NEA-P04', 'NEA-P07', 'NEA-P08', 'NEA-P13', 'NEA-P18'],
  'Контакт з оточенням і самопрезентація': [
    'NEA-P05',
    'NEA-P06',
    'NEA-P07',
    'NEA-P11',
    'NEA-P17',
    'NEA-P20',
    'NEA-P23',
  ],
  'Опора, контроль і організація образу': ['NEA-P09', 'NEA-P10', 'NEA-P15'],
  'Енергія та творче комбінування': ['NEA-P11', 'NEA-P14', 'NEA-P22'],
  'Механічні компоненти та тілесні маркери': ['NEA-P19', 'NEA-P21'],
};

export const NEA_CRITERIA_CATALOG: CriterionDef[] = [
  { code: 'NEA-P01', group: 'Самосприйняття й самооцінка', criterion_name: 'Розташування' },
  { code: 'NEA-P02', group: 'Орієнтація на дію та рефлексію', criterion_name: 'Напрям голови' },
  { code: 'NEA-P03', group: 'Самосприйняття й самооцінка', criterion_name: 'Розмір голови' },
  { code: 'NEA-P04', group: 'Емоційне напруження та захист', criterion_name: 'Очі та райдужка' },
  { code: 'NEA-P05', group: 'Контакт з оточенням і самопрезентація', criterion_name: 'Вії' },
  { code: 'NEA-P06', group: 'Контакт з оточенням і самопрезентація', criterion_name: 'Вуха' },
  { code: 'NEA-P07', group: 'Емоційне напруження та захист', criterion_name: 'Рот, язик, губи, зуби' },
  { code: 'NEA-P08', group: 'Емоційне напруження та захист', criterion_name: 'Деталі голови' },
  { code: 'NEA-P09', group: 'Опора, контроль і організація образу', criterion_name: 'Опорна частина' },
  { code: 'NEA-P10', group: 'Опора, контроль і організація образу', criterion_name: 'З’єднання опор' },
  { code: 'NEA-P11', group: 'Контакт з оточенням і самопрезентація', criterion_name: 'Частини над корпусом' },
  { code: 'NEA-P12', group: 'Орієнтація на дію та рефлексію', criterion_name: 'Хвіст' },
  { code: 'NEA-P13', group: 'Емоційне напруження та захист', criterion_name: 'Контур і захист' },
  { code: 'NEA-P14', group: 'Енергія та творче комбінування', criterion_name: 'Загальна енергія образу' },
  { code: 'NEA-P15', group: 'Опора, контроль і організація образу', criterion_name: 'Лінія та завершеність' },
  { code: 'NEA-P16', group: 'Самосприйняття й самооцінка', criterion_name: 'Тип тваринного образу' },
  { code: 'NEA-P17', group: 'Самосприйняття й самооцінка', criterion_name: 'Людиноподібні риси' },
  { code: 'NEA-P18', group: 'Емоційне напруження та захист', criterion_name: 'Агресивні символи' },
  { code: 'NEA-P19', group: 'Механічні компоненти та тілесні маркери', criterion_name: 'Тілесні та статеві маркери' },
  { code: 'NEA-P20', group: 'Контакт з оточенням і самопрезентація', criterion_name: 'Кругова форма' },
  { code: 'NEA-P21', group: 'Механічні компоненти та тілесні маркери', criterion_name: 'Механічні компоненти' },
  { code: 'NEA-P22', group: 'Енергія та творче комбінування', criterion_name: 'Творче комбінування' },
  { code: 'NEA-P23', group: 'Самосприйняття й самооцінка', criterion_name: 'Назва істоти', requiresCreatureName: true },
];

export const DSS_STANDARD_NOTE =
  "NeuroAura функціонує як алгоритмізована система підтримки психодіагностичного рішення (DSS). Коди Рівнів 1–2 описують видимий малюнок, а інтерпретація Рівня 3 має виключно індикативний характер за ключем методики, не є самодостатнім клінічним діагнозом і не визначає інтелект (IQ), пам'ять, увагу чи загальний рівень когнітивного розвитку за одним зображенням.";

export function formatKp2(code: string): string {
  const c = String(code ?? '').trim();
  const labels: Record<string, string> = {
    '1': 'окреме зображення одного об’єкта',
    '2': 'спільна композиція HTP на одному аркуші',
    '3': 'модифікована групова композиція',
  };
  return labels[c] ? `${c} — ${labels[c]}` : c;
}

export function formatKp3(code: string): string {
  const c = String(code ?? '').trim();
  const labels: Record<string, string> = {
    '1': 'одна постать людини',
    '2': 'обрано найбільшу постать у групі',
    '0': 'задану людину не зображено',
    'НВ': 'постать неможливо визначити',
    'НЗ': 'людина не входить до поточного завдання',
  };
  return labels[c] ? `${c} — ${labels[c]}` : c;
}

export function formatKp4(code: string): string {
  const c = String(code ?? '').trim();
  const labels: Record<string, string> = {
    '2': 'повна видимість контурів і полів',
    '1': 'наближення до краю або слабкий контраст окремих ліній',
    '0': 'непридатна цифрова копія',
  };
  return labels[c] ? `${c} — ${labels[c]}` : c;
}

export function formatKp5(code: string): string {
  const c = String(code ?? '').trim();
  const labels: Record<string, string> = {
    '1': 'надано контекст інструкції / спостереження / слова дитини',
    '0': 'контекст і спостереження не надано',
  };
  return labels[c] ? `${c} — ${labels[c]}` : c;
}


