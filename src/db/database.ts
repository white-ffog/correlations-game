import Dexie, { type Table } from 'dexie'
import type { Game, UserProfile } from '@/types'

export class AppDatabase extends Dexie {
  games!: Table<Game, string>
  profile!: Table<UserProfile, number>

  constructor() {
    super('CorrelationsGameDB')
    this.version(1).stores({
      // Only index what we query. Large JSON blobs (correlations, stats) are stored as-is.
      games: 'id, name',
      profile: 'id',
    })
  }
}

export const db = new AppDatabase()
