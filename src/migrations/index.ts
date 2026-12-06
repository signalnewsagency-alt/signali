import * as migration_20261206_170733_initial from './20261206_170733_initial'
import * as migration_20261206_173947_media_object_key from './20261206_173947_media_object_key'
import * as migration_20261206_174453_views_visitors_login_lock from './20261206_174453_views_visitors_login_lock'
import * as migration_20261206_180000_seed_categories from './20261206_180000_seed_categories'
import * as migration_20261206_180100_article_autosave from './20261206_180100_article_autosave'
import * as migration_20261206_190000_site_contacts from './20261206_190000_site_contacts'
import * as migration_20261206_190100_article_publish_mode from './20261206_190100_article_publish_mode'

export const migrations = [
  {
    up: migration_20261206_170733_initial.up,
    down: migration_20261206_170733_initial.down,
    name: '20261206_170733_initial',
  },
  {
    up: migration_20261206_173947_media_object_key.up,
    down: migration_20261206_173947_media_object_key.down,
    name: '20261206_173947_media_object_key',
  },
  {
    up: migration_20261206_174453_views_visitors_login_lock.up,
    down: migration_20261206_174453_views_visitors_login_lock.down,
    name: '20261206_174453_views_visitors_login_lock',
  },
  {
    up: migration_20261206_180000_seed_categories.up,
    down: migration_20261206_180000_seed_categories.down,
    name: '20261206_180000_seed_categories',
  },
  {
    up: migration_20261206_180100_article_autosave.up,
    down: migration_20261206_180100_article_autosave.down,
    name: '20261206_180100_article_autosave',
  },
  {
    up: migration_20261206_190000_site_contacts.up,
    down: migration_20261206_190000_site_contacts.down,
    name: '20261206_190000_site_contacts',
  },
  {
    up: migration_20261206_190100_article_publish_mode.up,
    down: migration_20261206_190100_article_publish_mode.down,
    name: '20261206_190100_article_publish_mode',
  },
]
