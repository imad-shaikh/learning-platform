type Wire = 'app-cache' | 'cache-app' | 'app-db' | 'db-app' | 'cache-db' | 'db-cache'

export type StrategyFrame = {
  id: string
  label: string
  caption: string
  wire: Wire
  app: string
  cache: string
  database: string
}

function step(id: string, label: string, caption: string, wire: Wire, app: string, cache: string, database = '$20'): StrategyFrame {
  return { id, label, caption, wire, app, cache, database }
}

// Fixed illustrative traces. The request-cache engine models eviction, not database writes or durability.
export const cachingStrategies = [
  {
    id: 'aside', title: 'Cache-aside', kind: 'Read strategy', frames: [
      step('check', 'Check the cache', 'The app asks the cache for the product.', 'app-cache', 'Reading', 'Empty'),
      step('miss', 'Miss', 'No copy exists. The cache reports a miss.', 'cache-app', 'Miss', 'Empty'),
      step('fetch', 'Read database', 'The application uses its own database connection to fetch the original record.', 'app-db', 'Reading DB', 'Empty'),
      step('response', 'Database response', 'The database returns the product to the app.', 'db-app', 'Receives $20', 'Empty'),
      step('populate', 'Populate the cache', 'The app saves a copy and returns the price to the shopper.', 'app-cache', 'Returns $20', '$20'),
    ],
  },
  {
    id: 'through', title: 'Read-through', kind: 'Read strategy', frames: [
      step('check', 'Request product', 'The app asks the cache layer for the product.', 'app-cache', 'Reading', 'Empty'),
      step('load', 'Loader reads database', 'The cache misses and invokes its database loader.', 'cache-db', 'Waiting', 'Empty'),
      step('fill', 'Fill the cache', 'The database returns the price to the cache layer, which stores a copy.', 'db-cache', 'Waiting', '$20'),
      step('return', 'Return product', 'The cache layer returns the saved price to the app.', 'cache-app', 'Returns $20', '$20'),
    ],
  },
  {
    id: 'write', title: 'Write-through', kind: 'Write strategy', frames: [
      step('request', 'Write request', 'The app asks the cache layer to change the price from $20 to $25.', 'app-cache', 'Writes $25', '$20'),
      step('persist', 'Write backing store', 'The cache layer sends the new price to the database.', 'cache-db', 'Waiting', '$20'),
      step('commit', 'Commit and update cache', 'The database confirms the write, then the cache layer updates its copy.', 'db-cache', 'Waiting', '$25', '$25'),
      step('acknowledge', 'Acknowledge', 'The app receives success after both stores have been updated.', 'cache-app', 'Success', '$25', '$25'),
    ],
  },
  {
    id: 'behind', title: 'Write-behind', kind: 'Write strategy', frames: [
      step('accept', 'Accept the write', 'The cache layer saves $25 and queues the database update. Both stores previously held $20.', 'app-cache', 'Writes $25', '$25'),
      step('acknowledge', 'Acknowledge early', 'The app receives success while the database still has the old price.', 'cache-app', 'Success', '$25'),
      step('flush', 'Flush queued update', 'The cache layer writes the pending update to the database.', 'cache-db', 'Prior success', '$25', '$25'),
      step('confirmed', 'Flush confirmed', 'The database confirms the new price. The pending update is complete.', 'db-cache', 'Prior success', '$25', '$25'),
    ],
  },
] as const
