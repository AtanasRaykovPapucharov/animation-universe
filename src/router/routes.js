const p = (name) => () => import(`../pages/${name}.vue`)
export default [
  { path: '/', component: () => import('@/layouts/MainLayout.vue'), children: [
    { path: '', component: p('HomePage') },
    { path: 'book', component: p('BookPage') },
    { path: 'history/:id?', component: p('AnimationHistoryPage'), props: true },
    { path: 'encyclopedia/:section?/:id?', component: p('EncyclopediaPage'), props: true },
    { path: 'films', component: p('FilmsPage') },
    { path: 'films/:id', component: p('FilmDetailsPage'), props: (r) => ({ id: r.params.id, type: 'film' }) },
    { path: 'series', component: p('SeriesPage') },
    { path: 'series/:id', component: p('FilmDetailsPage'), props: (r) => ({ id: r.params.id, type: 'series' }) },
    { path: 'characters', component: p('CharactersPage') },
    { path: 'characters/:id', component: p('CharacterDetailsPage'), props: true },
    { path: 'studios', component: p('StudiosPage') },
    { path: 'studios/:id', component: p('StudioDetailsPage'), props: true },
    { path: 'animators', component: p('AnimatorsPage') },
    { path: 'animators/:id', component: p('AnimatorDetailsPage'), props: true },
    { path: 'map/:id?', component: p('WorldMapPage'), props: true },
    { path: 'lab/:id?', component: p('AnimationLabPage'), props: true },
    { path: 'academy', component: p('AcademyPage') },
    { path: 'academy/:id', component: p('LessonPage'), props: true },
    { path: 'storyboard', component: p('StoryboardStudioPage') },
    { path: 'character-design', component: p('CharacterDesignPage') },
    { path: 'museum/:id?', component: p('MuseumPage'), props: true },
    { path: 'festivals/:id?', component: p('FestivalsPage'), props: true },
    { path: 'discover/:tab?', component: p('DiscoverPage'), props: true },
    { path: 'quiz/:cat?', component: p('QuizPage'), props: true },
    { path: 'collection/:tab?', component: p('CollectionPage'), props: true },
    { path: 'profile', component: p('ProfilePage') }
  ] },
  { path: '/:rest(.*)*', component: p('NotFoundPage') }
]
