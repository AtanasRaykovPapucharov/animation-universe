import { b } from '../b'
export const TRIVIA = [
  [b('Първият пълнометражен анимационен филм не е „Снежанка“, а аржентинският „El Apóstol“ от 1917 г., днес изгубен.', 'The first animated feature is not Snow White but Argentina’s El Apóstol of 1917, now lost.'), 'film:apostol'],
  [b('Анимационните герои носят ръкавици, за да се виждат ръцете им върху черното тяло.', 'Cartoon characters wear gloves so that their hands show against a black body.'), 'character:mickey'],
  [b('Фред Флинтстоун има вратовръзка и яка, за да се скрие шевът между главата и тялото.', 'Fred Flintstone’s collar and tie hide the seam between head and body.'), 'character:fred'],
  [b('„Безумието на Дисни“ е прякорът на „Снежанка“ преди премиерата.', '“Disney’s Folly” was the nickname of Snow White before its premiere.'), 'film:snow-white'],
  [b('„Съседи“ на Макларън печели „Оскар“ за документален филм, макар да е пикселация.', 'McLaren’s Neighbours won a documentary Oscar although it is pixilation.'), 'film:neighbours'],
  [b('В „Таралежът в мъглата“ мъглата е просто лист тънка хартия.', 'In Norstein’s Hedgehog the fog is simply a sheet of thin paper.'), 'film:hedgehog'],
  [b('Кокошките в „Бягството на пилето“ носят шалчета, за да се скрие сглобката на главата.', 'The hens in Chicken Run wear scarves and beads to hide the head joint.'), 'film:chicken-run'],
  [b('Българската „Планетата на съкровищата“ изпреварва едноименния филм на „Дисни“ с двайсет години.', 'Bulgaria’s Treasure Planet came twenty years before the Disney film of the same name.'), 'film:treasure-planet-bg'],
  [b('Във „Flow“ няма нито една изречена дума.', 'Not one word is spoken in Flow.'), 'film:flow'],
  [b('„Физика на тъгата“ е рисуван с горещ восък, техника от древния Египет.', 'The Physics of Sorrow is painted in hot wax, a technique known from ancient Egypt.'), 'film:physics'],
  [b('Громит няма уста.', 'Gromit has no mouth.'), 'character:gromit'],
  [b('В „Акира“ устните следват репликите, защото гласовете са записани преди рисуването.', 'In Akira lips follow the lines because voices were recorded before drawing.'), 'film:akira'],
  [b('28 октомври е Световен ден на анимацията заради прожекцията на Емил Рейно през 1892 г.', '28 October is International Animation Day because of Émile Reynaud’s 1892 projection.'), 'animator:reynaud'],
  [b('Скуби-Ду е рисуван нарочно срещу стандарта за немски дог.', 'Scooby-Doo was deliberately drawn against the Great Dane standard.'), 'character:scooby'],
  [b('Макс Флайшер е заснел собствения си брат Дейв в костюм на клоун, за да изпробва ротоскопа.', 'Max Fleischer filmed his brother Dave in a clown suit to test the rotoscope.'), 'animator:fleischer'],
  [b('Първият „Оскар“ за анимация извън САЩ отива в Загреб.', 'The first animation Oscar outside the US went to Zagreb.'), 'film:surogat'],
  [b('„Консервфилм“ е студентска дипломна работа с над двайсет награди.', 'Canfilm is a student graduation film with more than twenty awards.'), 'film:canfilm']
].map(([text, ref]) => ({ text, ref }))
export const LOST = [
  { title: 'El Apóstol', year: 1917, state: b('Изгубен', 'Lost'), text: b('Първият пълнометражен анимационен филм. Копието изгаря през 1926 г.', 'The first animated feature. The print burned in 1926.'), ref: 'film:apostol' },
  { title: 'Peludópolis', year: 1931, state: b('Изгубен', 'Lost'), text: b('Пак Кристиани: смятан за първия анимационен филм със звук. Изгаря при пожари през 1957 и 1961 г.', 'Cristiani again: regarded as the first animated feature with sound. Lost in fires in 1957 and 1961.') },
  { title: 'なまくら刀 (Namakura Gatana)', year: 1917, state: b('Намерен', 'Found'), text: b('Открит на антикварен пазар в Осака през 2008 г., днес най-старият запазен японски анимационен филм за кино.', 'Found in an Osaka antique market in 2008, now the oldest surviving Japanese theatrical cartoon.') },
  { title: 'The Thief and the Cobbler', year: 1993, state: b('Незавършен', 'Unfinished'), text: b('Ричард Уилямс работи близо три десетилетия. Филмът му е отнет и завършен от други; фен реконструкции търсят първоначалната версия.', 'Richard Williams worked on it for nearly three decades. It was taken from him and finished by others; fan reconstructions seek the original.'), ref: 'animator:williams' },
  { title: 'Шинель (The Overcoat)', year: 1981, state: b('В производство', 'In production'), text: b('Юрий Норщейн започва филма по Гогол през 1981 г. и все още не го е завършил.', 'Yuri Norstein began his Gogol film in 1981 and has still not finished it.'), ref: 'animator:norstein' },
  { title: 'Gertie on Tour', year: 1921, state: b('Оцелял откъс', 'Fragment survives'), text: b('От второто приключение на Гърти са останали само минути.', 'Only minutes remain of Gertie’s second adventure.'), ref: 'character:gertie' }
]
export const BACKSTAGE = [
  { ref: 'film:toy-story', title: b('Черният петък', 'Black Friday'), text: b('През ноември 1993 г. ранна версия на „Играта на играчките“, в която Уди е груб и злобен, е показана на „Дисни“. Производството спира. Екипът пренаписва героя за няколко седмици.', 'In November 1993 an early Toy Story with a mean, sarcastic Woody was screened for Disney. Production stopped. The team rewrote the character in a matter of weeks.') },
  { ref: 'film:hedgehog', title: b('Мъгла от хартия', 'Fog made of paper'), text: b('Тънка хартия лежи върху рисуваната сцена и бавно се повдига към обектива, кадър по кадър. Колкото по-близо е, толкова по-мътна става картината.', 'Thin paper lies on the painted scene and is slowly raised toward the lens, frame by frame. The closer it gets, the hazier the image.') },
  { ref: 'film:loving-vincent', title: b('Сто художници', 'A hundred painters'), text: b('Художници преминават обучение в стила на Ван Гог и изписват кадрите с маслени бои. След всеки кадър платното се остъргва и променя.', 'Painters trained in Van Gogh’s style and painted the frames in oils. After each frame the canvas was scraped and changed.') },
  { ref: 'film:lion-king', title: b('Отбор Б', 'The B team'), text: b('В „Дисни“ много аниматори избират „Покахонтас“, защото я смятат за по-престижния филм. „Цар Лъв“ се прави от по-млади хора и става най-големият хит.', 'At Disney many animators chose Pocahontas as the more prestigious film. The Lion King was made by younger staff and became the bigger hit.') },
  { ref: 'film:treasure-planet-bg', title: b('Синтезатори в Космоса', 'Synthesizers in space'), text: b('За „Планетата на съкровищата“ Борис Карадимчев и група „Тангра“ записват електронна музика, необичайна за българско детско кино по това време.', 'For The Treasure Planet, Boris Karadimchev and the band Tangra recorded electronic music, unusual for Bulgarian children’s film of the time.') },
  { ref: 'film:physics', title: b('Горещ восък', 'Hot wax'), text: b('Ушев работи с разтопен восък, който трябва да се нанесе, преди да изстине. Всяка рисунка носи следа от бързането.', 'Ushev worked in molten wax that had to be applied before it cooled. Every drawing carries the trace of haste.') }
]
export const DIRECTORS_DESK = [
  { ref: 'film:spirited-away', ask: b('Сцената във влака: да добавиш ли диалог?', 'The train scene: would you add dialogue?'), a: b('Да, зрителят ще се отегчи', 'Yes, the audience will get bored'), c: b('Не, нека гледа през прозореца', 'No, let her look out of the window'), real: 1, text: b('Миядзаки оставя тишината. Момичето за първи път пътува само и филмът ѝ дава време да го разбере.', 'Miyazaki kept the silence. The girl is travelling alone for the first time, and the film gives her time to realise it.') },
  { ref: 'film:up', ask: b('Как да разкажеш цял брак за четири минути?', 'How do you tell a whole marriage in four minutes?'), a: b('С разказвач', 'With a narrator'), c: b('Без думи, с повтарящи се предмети', 'Without words, with recurring objects'), real: 1, text: b('Вратовръзките, бурканът с монети и хълмът се връщат и всеки път значат нещо ново.', 'The ties, the jar of coins and the hill return, each time meaning something new.') },
  { ref: 'film:mcboing', ask: b('Имаш бюджет за един фон. Какво правиш?', 'You have budget for one background. What do you do?'), a: b('Рисуваш реалистична стая', 'Paint a realistic room'), c: b('Сменяш само цвета според настроението', 'Change only the colour with the mood'), real: 1, text: b('UPA превръща стените в емоция. Когато Джералд е отхвърлен, цветът става студен.', 'UPA turned walls into emotion. When Gerald is rejected, the colour goes cold.') },
  { ref: 'film:spider-verse', ask: b('Новакът Майлс се движи насечено. Грешка ли е?', 'Rookie Miles moves choppily. Is it a mistake?'), a: b('Да, изглади го на 24 кадъра', 'Yes, smooth him to 24 frames'), c: b('Не, нека кадрите покажат, че учи', 'No, let the frame rate show he is learning'), real: 1, text: b('Майлс е „на двойки“, докато не повярва в себе си. После преминава „на единици“.', 'Miles stays on twos until he believes in himself. Then he moves to ones.') },
  { ref: 'film:daisy', ask: b('Как да покажеш насилието без нито една реплика?', 'How do you show violence without one line?'), a: b('С тъмна музика и сенки', 'With dark music and shadows'), c: b('С квадрат срещу кръг', 'With a square against a circle'), real: 1, text: b('Динов прави човечето от прави ъгли, а цветето от меки линии. Конфликтът се вижда още преди да започне.', 'Dinov built the man from right angles and the flower from soft lines. The conflict is visible before it begins.') }
]
export const ARCHIVE_LINKS = [
  { name: 'Library of Congress – Origins of American Animation', url: 'https://www.loc.gov/collections/origins-of-american-animation/', text: b('Ранни американски филми за свободно гледане.', 'Early American films, free to watch.') },
  { name: 'National Film Board of Canada', url: 'https://www.nfb.ca/animation/', text: b('Стотици филми, предоставени от самия продуцент.', 'Hundreds of films, offered by the producer itself.') },
  { name: 'Japanese Animated Film Classics', url: 'https://animation.filmarchives.jp/en/', text: b('Японски филми от 1917 до 40-те години.', 'Japanese films from 1917 to the 1940s.') },
  { name: 'Academy Museum & Margaret Herrick Library', url: 'https://www.oscars.org/library', text: b('Сценарии, скици и производствени документи.', 'Scripts, sketches and production papers.') },
  { name: 'BFI – British animation', url: 'https://www.bfi.org.uk', text: b('Архив и статии за британската анимация.', 'Archive and writing on British animation.') },
  { name: 'Българска национална филмотека', url: 'https://bnf.bg', text: b('Фондът на българското кино.', 'The Bulgarian national film collection.') },
  { name: 'Animafest Zagreb Archive', url: 'https://animafest.hr', text: b('Програмите на фестивала от 1972 г. насам.', 'The festival’s programmes since 1972.') }
]
export const CHARACTER_BRIEFS = [
  b('Пощальон, който се страхува от писма', 'A postman who is afraid of letters'), b('Чадър, който мрази дъжда', 'An umbrella that hates rain'), b('Баба, която тренира облаци', 'A grandmother who trains clouds'),
  b('Робот, който колекционира тишина', 'A robot that collects silence'), b('Крадец на грешни посоки', 'A thief of wrong directions'), b('Кукувица, изхвърлена от часовника си', 'A cuckoo evicted from its clock'), b('Последният фенерджия в града', 'The last lamplighter in town')
]
export const STORY_BRIEFS = [
  b('Някой чака автобус. Автобусът също чака някого.', 'Someone waits for a bus. The bus is waiting for someone too.'), b('Три панела, в които нищо не се счупва, но всички мислят, че ще се счупи.', 'Three panels in which nothing breaks but everyone thinks it will.'),
  b('Покажи, че е минала година, без дата и без текст.', 'Show that a year has passed without a date or text.'), b('Котка и прахосмукачка сключват мир.', 'A cat and a vacuum cleaner make peace.'), b('Сбогуване, в което виждаме само ръце.', 'A farewell in which we see only hands.'), b('Най-малкият герой влиза в най-голямата стая.', 'The smallest hero enters the biggest room.')
]
