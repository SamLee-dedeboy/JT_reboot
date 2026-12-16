// Where votes are kept: a Firestore collection the page writes to and listens on directly,
// so the site stays static on GitHub Pages with no server of its own.
//
// Set VITE_FIREBASE_API_KEY, VITE_FIREBASE_PROJECT_ID and VITE_FIREBASE_APP_ID (the web
// app's public config; firestore.rules is what guards the data). Without them, the dev
// server uses an in-memory demo backend and a production build hides the vote.
//
// Live tally: aggregate queries sum every vote up to a cutoff (about one read per 1,000
// votes each), then a listener adds only the votes cast after it.
//
// A vote may carry a zipcode. A comment is its own document, under the vote's id, so the few
// votes with one can be read without the rest. It shows as soon as it is sent; deleting it in
// the Firebase console takes it down.
import {
  VOTE_KEYS,
  addVote,
  cleanDetails,
  emptyTally,
  isValidShares,
  isZipcode,
  tallyByZipcode,
} from './votes'
import type { VoteComment, VoteDetails, VoteKey, VoteShares, VoteTally, VoteVoices } from './votes'

export const VOTES_COLLECTION = 'scenarioVotes'
export const COMMENTS_COLLECTION = 'scenarioVoteComments'

/** The most documents one visitor's results read from each collection: every read is metered. */
const VOICES_LIMIT = { votes: 2000, comments: 200 }

export interface VoteBackend {
  /** 'demo' keeps votes in this tab only, for working on the page without a project. */
  mode: 'live' | 'demo'
  submit: (shares: VoteShares, details: VoteDetails) => Promise<void>
  /** The votes by zipcode and the comments, newest first, as they stand now. */
  loadVoices: () => Promise<VoteVoices>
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

  async submit(shares, details) {
    const { db, fs } = await loadFirestore()
    const { zipcode, comment } = cleanDetails(details)
    const vote = { ...shares, ...(zipcode && { zipcode }), timestamp: fs.serverTimestamp() }
    const voteRef = fs.doc(fs.collection(db, VOTES_COLLECTION))
    // Together or not at all: the rules accept a comment only beside the vote it came with.
    const batch = fs.writeBatch(db)
    batch.set(voteRef, vote)
    if (comment) batch.set(fs.doc(db, COMMENTS_COLLECTION, voteRef.id), { ...vote, comment })
    await batch.commit()
  },

  async loadVoices() {
    const { db, fs } = await loadFirestore()
    // The map can do without the comments, so their failing doesn't take it down.
    const [votes, comments] = await Promise.all([
      fs.getDocs(
        fs.query(
          fs.collection(db, VOTES_COLLECTION),
          fs.where('zipcode', '>', ''),
          fs.limit(VOICES_LIMIT.votes),
        ),
      ),
      fs
        .getDocs(
          fs.query(
            fs.collection(db, COMMENTS_COLLECTION),
            fs.orderBy('timestamp', 'desc'),
            fs.limit(VOICES_LIMIT.comments),
          ),
        )
        .catch(() => null),
    ])
    return {
      zipcodes: tallyByZipcode(
        votes.docs.flatMap((doc) => {
          const data = doc.data()
          const zipcode: unknown = data.zipcode
          return isValidShares(data) ? [{ zipcode, shares: data }] : []
        }),
      ),
      comments:
        comments &&
        comments.docs
          .map((doc) => ({ id: doc.id, data: doc.data() }))
          .flatMap(({ id, data }): VoteComment[] => {
            const comment = String(data.comment)
            const zipcode: unknown = data.zipcode
            if (!isValidShares(data)) return []
            return [{ id, comment, shares: data, ...(isZipcode(zipcode) && { zipcode }) }]
          }),
    }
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

/** Sample votes plus this tab's own: lets the page be built and tested with no project. */
function demoBackend(): VoteBackend {
  // Loaded here, in development only, so the made-up votes never reach a production build.
  const loading = import('./demoVotes').then(({ DEMO_COMMENTS, DEMO_VOTES }) => ({
    votes: [...DEMO_VOTES],
    comments: DEMO_COMMENTS,
  }))
  const listeners = new Set<(tally: VoteTally) => void>()
  const tallyNow = async () =>
    (await loading).votes.reduce((sum, vote) => addVote(sum, vote.shares), emptyTally())
  return {
    mode: 'demo',
    async submit(shares, details) {
      const { votes } = await loading
      votes.push({ shares, zipcode: cleanDetails(details).zipcode })
      const tally = await tallyNow()
      listeners.forEach((listener) => listener(tally))
    },
    async loadVoices() {
      const { votes, comments } = await loading
      return { zipcodes: tallyByZipcode(votes), comments }
    },
    subscribe(onTally) {
      listeners.add(onTally)
      void tallyNow().then((tally) => listeners.has(onTally) && onTally(tally))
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
