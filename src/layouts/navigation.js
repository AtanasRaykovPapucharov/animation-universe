/** Single source for the header menus, the mobile drawer and the footer. */
export const NAV = [
  { key: 'story', items: [{ to: '/book', key: 'book', icon: 'menu_book' }, { to: '/history', key: 'history', icon: 'history_edu' }, { to: '/museum', key: 'museum', icon: 'museum' }] },
  { key: 'archive', items: [{ to: '/films', key: 'films', icon: 'movie' }, { to: '/series', key: 'series', icon: 'live_tv' }, { to: '/characters', key: 'characters', icon: 'face' }, { to: '/studios', key: 'studios', icon: 'apartment' }, { to: '/animators', key: 'animators', icon: 'draw' }, { to: '/festivals', key: 'festivals', icon: 'emoji_events' }] },
  { key: 'learn', items: [{ to: '/lab', key: 'lab', icon: 'animation' }, { to: '/academy', key: 'academy', icon: 'school' }, { to: '/encyclopedia', key: 'encyclopedia', icon: 'auto_stories' }, { to: '/quiz', key: 'quiz', icon: 'quiz' }] },
  { key: 'create', items: [{ to: '/storyboard', key: 'storyboard', icon: 'view_carousel' }, { to: '/character-design', key: 'design', icon: 'palette' }] },
  { key: 'explore', items: [{ to: '/discover', key: 'discover', icon: 'explore' }, { to: '/map', key: 'map', icon: 'public' }, { to: '/collection', key: 'collection', icon: 'collections_bookmark' }] }
]
