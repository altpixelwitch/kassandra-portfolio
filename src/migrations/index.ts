import * as migration_20261113_173755_initial from './20261113_173755_initial';
import * as migration_20261202_040000_watch_film_link from './20261202_040000_watch_film_link';
import * as migration_20261202_080000_homepage_about from './20261202_080000_homepage_about';
import * as migration_20261202_090000_site_music from './20261202_090000_site_music';
import * as migration_20261202_100000_music_based_in from './20261202_100000_music_based_in';
import * as migration_20261208_170000_publish_site_music from './20261208_170000_publish_site_music';
import * as migration_20261208_174500_create_live_music_record from './20261208_174500_create_live_music_record';
import * as migration_20261208_190000_social_links from './20261208_190000_social_links';
import * as migration_20261208_213000_homepage_poetry from './20261208_213000_homepage_poetry';
import * as migration_20261208_233000_spoken_word from './20261208_233000_spoken_word';
import * as migration_20261208_235000_poetry_synopsis from './20261208_235000_poetry_synopsis';
import * as migration_20261209_220000_machine_translations from './20261209_220000_machine_translations';
import * as migration_20261209_230000_spoken_word_subtitles from './20261209_230000_spoken_word_subtitles';
import * as migration_20261210_010000_performances from './20261210_010000_performances';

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
  {
    up: migration_20261202_080000_homepage_about.up,
    down: migration_20261202_080000_homepage_about.down,
    name: '20261202_080000_homepage_about'
  },
  {
    up: migration_20261202_090000_site_music.up,
    down: migration_20261202_090000_site_music.down,
    name: '20261202_090000_site_music'
  },
  {
    up: migration_20261202_100000_music_based_in.up,
    down: migration_20261202_100000_music_based_in.down,
    name: '20261202_100000_music_based_in'
  },
  {
    up: migration_20261208_170000_publish_site_music.up,
    down: migration_20261208_170000_publish_site_music.down,
    name: '20261208_170000_publish_site_music'
  },
  {
    up: migration_20261208_174500_create_live_music_record.up,
    down: migration_20261208_174500_create_live_music_record.down,
    name: '20261208_174500_create_live_music_record'
  },
  {
    up: migration_20261208_190000_social_links.up,
    down: migration_20261208_190000_social_links.down,
    name: '20261208_190000_social_links'
  },
  {
    up: migration_20261208_213000_homepage_poetry.up,
    down: migration_20261208_213000_homepage_poetry.down,
    name: '20261208_213000_homepage_poetry'
  },
  {
    up: migration_20261208_233000_spoken_word.up,
    down: migration_20261208_233000_spoken_word.down,
    name: '20261208_233000_spoken_word'
  },
  {
    up: migration_20261208_235000_poetry_synopsis.up,
    down: migration_20261208_235000_poetry_synopsis.down,
    name: '20261208_235000_poetry_synopsis'
  },
  {
    up: migration_20261209_220000_machine_translations.up,
    down: migration_20261209_220000_machine_translations.down,
    name: '20261209_220000_machine_translations'
  },
  {
    up: migration_20261209_230000_spoken_word_subtitles.up,
    down: migration_20261209_230000_spoken_word_subtitles.down,
    name: '20261209_230000_spoken_word_subtitles'
  },
  {
    up: migration_20261210_010000_performances.up,
    down: migration_20261210_010000_performances.down,
    name: '20261210_010000_performances'
  },
];
