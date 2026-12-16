const LABELS = [
  "Trade settings",
  "App settings",
  "Watchlist",
  "Activity",
  "Account & security",
  "Notification settings",
  "Resources",
  "Get help",
  "Log out",
];

const slugOf = (label: string) => label.toLowerCase().replace(/&/g, "and").replace(/[^a-z]+/g, "-");

export const MENU = LABELS.map((label) => ({ label, slug: slugOf(label), href: `/menu/${slugOf(label)}` }));

export const menuItem = (slug: string) => MENU.find((item) => item.slug === slug);

/** The menu and its pages cover the whole screen: no search bar or tab bar. */
export const isMenuPage = (path: string) => path === "/menu" || path.startsWith("/menu/");
