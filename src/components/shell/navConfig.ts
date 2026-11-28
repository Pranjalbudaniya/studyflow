export interface NavItemConfig {
  path: string;
  label: string;
  shortLabel: string;
  icon: string;
  mobilePrimary?: boolean;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { path: '/', label: 'Dashboard', shortLabel: 'Home', icon: 'dashboard', mobilePrimary: true },
  { path: '/study', label: 'Study Tracker', shortLabel: 'Study', icon: 'timer', mobilePrimary: true },
  { path: '/tasks', label: 'To-Do', shortLabel: 'Tasks', icon: 'checklist', mobilePrimary: true },
  { path: '/timetable', label: 'Timetable', shortLabel: 'Schedule', icon: 'calendar_view_week', mobilePrimary: true },
  { path: '/progress', label: 'Progress', shortLabel: 'Progress', icon: 'insights', mobilePrimary: true },
  { path: '/subjects', label: 'Subjects', shortLabel: 'Subjects', icon: 'book_2', mobilePrimary: false },
  { path: '/settings', label: 'Settings', shortLabel: 'Settings', icon: 'settings', mobilePrimary: false },
];

export const PAGE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/study': 'Study Tracker',
  '/tasks': 'To-Do',
  '/timetable': 'Timetable',
  '/progress': 'Progress & Analytics',
  '/subjects': 'Subjects',
  '/settings': 'Settings',
};
