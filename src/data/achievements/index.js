import { b } from '../b'
export const RANKS = [
  { xp: 0, name: b('Изследовател на анимацията', 'Animation Explorer') }, { xp: 120, name: b('Младши аниматор', 'Junior Animator') },
  { xp: 320, name: b('Дизайнер на герои', 'Character Designer') }, { xp: 650, name: b('Сторибордист', 'Storyboard Artist') },
  { xp: 1100, name: b('Артист аниматор', 'Animation Artist') }, { xp: 1700, name: b('Режисьор анимация', 'Animation Director') },
  { xp: 2500, name: b('Майстор аниматор', 'Master Animator') }, { xp: 3600, name: b('Легенда на анимацията', 'Animation Legend') }
]
/** Unlocks when the number of unique entries recorded for `metric` reaches `goal`. */
const a = (id, icon, metric, goal, xp, name, how) => ({ id, icon, metric, goal, xp, name, how })
export const ACHIEVEMENTS = [
  a('first-frame', 'filter_1', 'scene', 1, 10, b('Първи кадър', 'First Frame'), b('Отвори „Последният кадър“', 'Open The Last Frame')),
  a('movement', 'animation', 'principle', 12, 60, b('Изкуството на движението', 'The Art of Movement'), b('Изпробвай и 12-те принципа в лабораторията', 'Try all 12 principles in the lab')),
  a('creator', 'face', 'design', 1, 30, b('Създател на герои', 'Character Creator'), b('Запази свой герой', 'Save a character of your own')),
  a('board-master', 'view_carousel', 'panel', 12, 50, b('Майстор на сториборда', 'Storyboard Master'), b('Добави 12 панела', 'Add 12 panels')),
  a('disney', 'auto_awesome', 'disney', 6, 30, b('Изследовател на „Дисни“', 'Disney Explorer'), b('Разгледай 6 филма на „Дисни“', 'Explore 6 Disney films')),
  a('anime', 'bolt', 'anime', 6, 30, b('Любител на анимето', 'Anime Enthusiast'), b('Разгледай 6 японски произведения', 'Explore 6 Japanese works')),
  a('stopmo', 'pan_tool', 'stopmotion', 6, 30, b('Специалист по стоп-моушън', 'Stop-Motion Specialist'), b('Разгледай 6 стоп-моушън филма', 'Explore 6 stop-motion films')),
  a('bulgaria', 'local_florist', 'bulgarian', 6, 40, b('Пазител на Маргаритката', 'Keeper of the Daisy'), b('Разгледай 6 български филма', 'Explore 6 Bulgarian films')),
  a('historian', 'history_edu', 'history', 14, 60, b('Историк на анимацията', 'Animation Historian'), b('Прочети 14 исторически глави', 'Read 14 history chapters')),
  a('world', 'public', 'country', 10, 50, b('Околосветски аниматор', 'World Animation Explorer'), b('Отвори 10 държави на картата', 'Open 10 countries on the map')),
  a('storyteller', 'menu_book', 'ending', 3, 80, b('Майстор разказвач', 'Master Storyteller'), b('Открий 3 финала на книгата', 'Find 3 endings of the book')),
  a('detective', 'search', 'clue', 10, 50, b('Детектив на кадри', 'Frame Detective'), b('Събери и 10-те улики', 'Collect all 10 clues')),
  a('sketchbook', 'draw', 'sketch', 10, 50, b('Пълен скицник', 'Full Sketchbook'), b('Събери и 10-те скици', 'Collect all 10 sketches')),
  a('student', 'school', 'lesson', 8, 40, b('Прилежен ученик', 'Diligent Student'), b('Завърши 8 урока', 'Complete 8 lessons')),
  a('graduate', 'workspace_premium', 'level', 4, 150, b('Дипломиране', 'Graduation'), b('Завърши четирите нива', 'Finish all four levels')),
  a('quizzer', 'quiz', 'quiz', 5, 30, b('Остро око', 'Sharp Eye'), b('Изиграй 5 викторини', 'Play 5 quizzes')),
  a('perfect', 'star', 'perfect', 1, 40, b('Нито един изпуснат кадър', 'Not a Frame Dropped'), b('Отговори вярно на всички въпроси във викторина', 'Answer every question in a quiz correctly')),
  a('curator', 'collections_bookmark', 'saved', 10, 30, b('Куратор', 'Curator'), b('Запази 10 неща в библиотеката си', 'Save 10 things to your library')),
  a('museum', 'museum', 'gallery', 10, 60, b('Цял ден в музея', 'A Day at the Museum'), b('Посети и 10-те зали', 'Visit all 10 galleries')),
  a('week', 'event_available', 'day', 7, 50, b('Седем дни, седем кадъра', 'Seven Days, Seven Frames'), b('Влез в 7 различни дни', 'Visit on 7 different days')),
  a('challenge', 'emoji_events', 'challenge', 5, 40, b('Дневен ритъм', 'Daily Rhythm'), b('Изпълни 5 дневни предизвикателства', 'Complete 5 daily challenges'))
]
