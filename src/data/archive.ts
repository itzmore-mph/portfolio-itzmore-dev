/**
 * Earlier projects, kept discoverable on /projects/#archive. Names follow the canonical repository names.
 * Descriptions restate each README; none of these is a flagship case.
 */
export interface ArchiveItem {
  title: string;
  repo: string;
  href: string;
  summary: string;
  data: string;
}

export const archive: readonly ArchiveItem[] = [
  {
    title: 'Bundesliga performance and valuation analysis',
    repo: 'bundesliga-performance-analysis',
    href: 'https://github.com/itzmore-mph/bundesliga-performance-analysis',
    summary: 'Leverkusen’s unbeaten 2023/24 season from season aggregates, and how far those aggregates explain market value.',
    data: 'transfermarkt-datasets (CC0)',
  },
  {
    title: 'Football analytics dashboard',
    repo: 'football-analytics-dashboard',
    href: 'https://github.com/itzmore-mph/football-analytics-dashboard',
    summary: 'An expected goals model (logistic regression baseline, then XGBoost) and passing networks in a Streamlit dashboard.',
    data: 'StatsBomb Open Data',
  },
  {
    title: 'Bundesliga match outcome prediction',
    repo: 'crisp-dm-football-analytics',
    href: 'https://github.com/itzmore-mph/crisp-dm-football-analytics',
    summary: 'Home win, draw or away win from six seasons of results, with time-aware validation to prevent leakage.',
    data: 'Football-Data.co.uk, 2019/20 to 2024/25',
  },
  {
    title: 'Passing network analysis',
    repo: 'statsbomb-passing-network-analysis',
    href: 'https://github.com/itzmore-mph/statsbomb-passing-network-analysis',
    summary: 'Passing network and pass maps for one match, the 2017/18 Champions League final.',
    data: 'StatsBomb Open Data',
  },
];
