// Each language's own name is shown in its own script regardless of the
// currently selected app language, as is standard for a language picker.
export const LANGUAGES = [
  {id: 'ml', name: 'മലയാളം', label: 'Malayalam'},
  {id: 'ta', name: 'தமிழ்', label: 'Tamil'},
  {id: 'en', name: 'English', label: 'Default'},
  {id: 'hi', name: 'हिन्दी', label: 'Hindi'},
];

// Labels for these come from translations.menu.<id>.
export const MENU_ITEMS = [
  {id: 'notifications', icon: 'bell'},
  {id: 'about', icon: 'info'},
  {id: 'privacy', icon: 'shield'},
  {id: 'share', icon: 'share-2'},
  // { id: "contact", icon: "mail" },
];

// Labels come from translations.checkScopes.<id>.
export const CHECK_SCOPE_IDS = ['latest', 'last5', 'all'];
