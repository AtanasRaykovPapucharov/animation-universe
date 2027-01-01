import { b } from '../b'
/** Fictional cast. Nobody here is a real person. */
export const CAST = {
  pavel: { name: b('Павел', 'Pavel'), role: b('бивш оператор в студио „Пеперуда“', 'former camera operator at Peperuda studio') },
  nora: { name: b('Нора', 'Nora'), role: b('архивистка и твоя приятелка', 'archivist and your friend') },
  collector: { name: b('Събирачът', 'The Collector'), role: b('някой, който е винаги ден преди теб', 'someone always a day ahead of you') },
  lucien: { name: b('Люсиен', 'Lucien'), role: b('реставратор на оптични играчки', 'restorer of optical toys') },
  bozena: { name: b('Божена', 'Božena'), role: b('майсторка на кукли', 'puppet maker') },
  vlatko: { name: b('Влатко', 'Vlatko'), role: b('аниматор пенсионер', 'retired animator') },
  hanako: { name: b('Ханако', 'Hanako'), role: b('фазовчичка вече шейсет години', 'in-betweener for sixty years') },
  ada: { name: b('Ада (писмо)', 'Ada (letter)'), role: b('фазовчичка в „Пеперуда“', 'in-betweener at Peperuda') }
}
export const CLUES = {
  key: b('Ключ с етикет „Маса 7“', 'A key labelled “Desk 7”'),
  scratch: b('Остърган силует върху целулоида', 'A scraped silhouette on the cel'),
  initials: b('Инициали А. Л. в ъгъла на всеки лист', 'Initials A. L. in the corner of every sheet'),
  card: b('Картичка с черен профил', 'A card with a black profile'),
  commission: b('Протокол: „Да се махне втората фигура“', 'Minutes: “The second figure is to be removed”'),
  chain: b('„Добави една рисунка и предай нататък“', '“Add one drawing and pass it on”'),
  sister: b('Сянка е Елена, сестрата на Ада', 'Shade is Elena, Ada’s sister'),
  signature: b('Подписът на Ветров е сложен по-късно', 'Vetrov’s signature was added later'),
  ticket: b('Билет за Варна, 1979 г.', 'A ticket to Varna, 1979'),
  confession: b('Признанието на Ветров', 'Vetrov’s confession')
}
/** pose: arguments for the sketch drawing */
export const SKETCHES = [
  { id: 's-run', name: b('Миг тича', 'Mig running'), pose: { run: 0.1 } },
  { id: 's-jump', name: b('Миг скача за светлината', 'Mig leaps for the light'), pose: { jump: 0.5 } },
  { id: 's-crouch', name: b('Миг се готви', 'Mig gathers'), pose: { jump: 0.2 } },
  { id: 's-shade', name: b('Сянка, първа скица', 'Shade, first sketch'), pose: { shade: true, armR: 1.4 } },
  { id: 's-disc', name: b('Диск с дванайсет пози', 'A disc of twelve poses'), pose: { disc: true } },
  { id: 's-puppet', name: b('Кукла без лице', 'A puppet without a face'), pose: { armL: -0.6, armR: 0.9, blink: 1, mouth: 0 } },
  { id: 's-flat', name: b('Миг от три фигури', 'Mig in three shapes'), pose: { flat: true } },
  { id: 's-still', name: b('Кадър на тишина', 'A frame of silence'), pose: { lean: 0.12, head: 0.2, blink: 1, mouth: 0.2 } },
  { id: 's-two', name: b('Двамата на моста', 'The two on the bridge'), pose: { two: true } },
  { id: 's-sea', name: b('Фенер над морето', 'A lantern over the sea'), pose: { armR: 2.4, look: 0.8 } }
]
export const ENDINGS = {
  premiere: b('Премиерата', 'The Premiere'), chain: b('Двайсет и петият кадър', 'The Twenty-Fifth Frame'),
  quiet: b('Тиха прожекция', 'A Quiet Screening'), drawer: b('Заключеното чекмедже', 'The Locked Drawer'), names: b('Две имена', 'Two Names')
}
