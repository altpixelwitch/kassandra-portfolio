import * as migration_20261113_173755_initial from './20261113_173755_initial';
import * as migration_20261202_040000_watch_film_link from './20261202_040000_watch_film_link';

export const migrations = [
  {
    up: migration_20261113_173755_initial.up,
    down: migration_20261113_173755_initial.down,
    name: '20261113_173755_initial'
  },
  {
    up: migration_20261202_040000_watch_film_link.up,
    down: migration_20261202_040000_watch_film_link.down,
    name: '20261202_040000_watch_film_link'
  },
];
