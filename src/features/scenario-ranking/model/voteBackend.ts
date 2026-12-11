// Where votes are kept: a Firestore collection the page writes to and listens on directly,
// so the site stays static on GitHub Pages with no server of its own.
//
// Set VITE_FIREBASE_API_KEY, VITE_FIREBASE_PROJECT_ID and VITE_FIREBASE_APP_ID (the web
// app's public config; firestore.rules is what guards the data). Without them, the dev
// server uses an in-memory demo backend and a production build hides the vote.
//
// Live tally: aggregate queries sum every vote up to a cutoff (about one read per 1,000
// votes each), then a listener adds only the votes cast after it.
import { VOTE_KEYS, addVote, emptyTally, isValidShares } from './votes'
import type { VoteKey, VoteShares, VoteTally } from './votes'

export const VOTES_COLLECTION = 'scenarioVotes'

export interface VoteBackend {
  /** 'demo' keeps votes in this tab only, for working on the page without a project. */
  mode: 'live' | 'demo'
  submit: (shares: VoteShares) => Promise<void>
  /** Calls onTally with the running tally, now and on every new vote. Returns unsubscribe. */
  subscribe: (onTally: (tally: VoteTally) => void, onError: (error: unknown) => void) => () => void
}

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
}

let firestore: Promise<{
  db: import('firebase/firestore').Firestore
  fs: typeof import('firebase/firestore')
}> | null = null

/** Loads Firebase on first use, so it never weighs on pages that don't vote. */
function loadFirestore() {
  firestore ??= Promise.all([import('firebase/app'), import('firebase/firestore')]).then(
    ([app, fs]) => ({
      db: fs.getFirestore(app.initializeApp(config, 'scenario-votes')),
      fs,
    }),
  )
  return firestore
}

const liveBackend: VoteBackend = {
  mode: 'live',

  async submit(shares) {
    const { db, fs } = await loadFirestore()
    await fs.addDoc(fs.collection(db, VOTES_COLLECTION), {
      ...shares,
      timestamp: fs.serverTimestamp(),
    })
  },

  subscribe(onTally, onError) {
    let stopped = false
    let unsubscribe = () => {}

    void (async () => {
      const { db, fs } = await loadFirestore()
      const votes = fs.collection(db, VOTES_COLLECTION)
      const cutoff = fs.Timestamp.now()

      // One scenario's sum per query, the count riding with the first: a sum over the
      // cutoff range needs a (timestamp, scenario) index (firestore.indexes.json), and
      // summing several scenarios in one query would need an index for that combination.
      const upToCutoff = fs.query(votes, fs.where('timestamp', '<=', cutoff))
      const results = await Promise.all(
        VOTE_KEYS.map((key, i) =>
          fs.getAggregateFromServer(
            upToCutoff,
            i === 0 ? { count: fs.count(), [key]: fs.sum(key) } : { [key]: fs.sum(key) },
          ),
        ),
      )
      // People per scenario: votes that gave it any water. Needs a (scenario, timestamp)
      // index each; if those are missing or still building, the water tally still shows.
      const voterCounts = await Promise.allSettled(
        VOTE_KEYS.map((key) => fs.getCountFromServer(fs.query(upToCutoff, fs.where(key, '>', 0)))),
      )
      if (stopped) return
      const totals = Object.assign({}, ...results.map((result) => result.data())) as Record<
        string,
        number
      >
      const voters = voterCounts.every((result) => result.status === 'fulfilled')
        ? (Object.fromEntries(
            VOTE_KEYS.map((key, i) => {
              const result = voterCounts[i]
              return [key, result.status === 'fulfilled' ? result.value.data().count : 0]
            }),
          ) as Record<VoteKey, number>)
        : null
      let tally: VoteTally = {
        count: totals.count,
        totals: Object.fromEntries(VOTE_KEYS.map((key) => [key, totals[key] ?? 0])) as VoteShares,
        voters,
      }
      onTally(tally)

      // Only votes the server has stamped after the cutoff; each counted once.
      const seen = new Set<string>()
      unsubscribe = fs.onSnapshot(
        fs.query(votes, fs.where('timestamp', '>', cutoff)),
        (snapshot) => {
          for (const change of snapshot.docChanges()) {
            const data = change.doc.data()
            if (change.type !== 'added' || seen.has(change.doc.id) || !isValidShares(data)) continue
            seen.add(change.doc.id)
            tally = addVote(tally, data)
          }
          onTally(tally)
        },
        onError,
      )
    })().catch(onError)

    return () => {
      stopped = true
      unsubscribe()
    }
  },
}

/** Votes held in memory for this tab: lets the page be built and tested with no project. */
function demoBackend(): VoteBackend {
  let tally = emptyTally()
  const listeners = new Set<(tally: VoteTally) => void>()
  return {
    mode: 'demo',
    async submit(shares) {
      tally = addVote(tally, shares)
      listeners.forEach((listener) => listener(tally))
    },
    subscribe(onTally) {
      listeners.add(onTally)
      onTally(tally)
      return () => listeners.delete(onTally)
    },
  }
}

const configured = Boolean(config.apiKey && config.projectId && config.appId)

/** The live backend when configured, the demo one in development, otherwise none. */
export const voteBackend: VoteBackend | null = configured
  ? liveBackend
  : import.meta.env.DEV
    ? demoBackend()
    : null
