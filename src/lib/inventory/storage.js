import { hasApprovedDateConflict } from './bookingDates.js'

const DATABASE_NAME = 'al-masar-automotive-demo'
const DATABASE_VERSION = 1
const META_STORE = 'meta'
const DEMO_SEED_KEY = 'demo-inventory-v1'
const EXPANDED_DEMO_SEED_KEY = 'demo-inventory-v5'
const INVENTORY_CONTENT_KEY = 'inventory-content-v7'
const UNPICTURED_SEEDED_RENTAL_IDS = [
  'demo-rental-range-rover-vogue-2022',
  'demo-rental-toyota-lc-v8-2021',
  'demo-rental-toyota-prado-2022',
  'demo-rental-mercedes-sclass-2021',
  'demo-rental-bmw-5series-2022',
  'demo-rental-lexus-rx350-2022',
  'demo-rental-toyota-fortuner-2022',
  'demo-rental-toyota-hilux-2023',
  'demo-rental-toyota-lc300-2023',
]
const LEGACY_DEMO_RECORD_IDS = [
  'demo-sale-range-rover-sport',
  'demo-sale-mercedes-gle',
  'demo-sale-defender-octa',
  'demo-sale-mazda-cx5-2023',
  'demo-sale-subaru-forester-2022',
  'demo-sale-nissan-xtrail-2022',
  'demo-sale-toyota-corolla-cross-2023',
  'demo-sale-mercedes-c200-2021',
  'demo-sale-audi-q5-2021',
  'demo-sale-toyota-hilux-2022',
  'demo-sale-isuzu-dmax-2023',
  'demo-sale-volkswagen-tiguan-2022',
  'demo-rental-mercedes-eclass-2022',
  'demo-rental-toyota-vellfire-2021',
  'demo-rental-jetour-t2',
  'demo-rental-lexus-lx570',
  'demo-rental-prado',
  'demo-dealer-independent',
]
const LEGACY_STORAGE_KEY = 'al-masar-fleet-manager:development-inventory:v1'

export const emptyInventory = {
  salesListings: [],
  rentalFleet: [],
  dealers: [],
  bookings: [],
  enquiries: [],
}

const collectionNames = Object.keys(emptyInventory)
let databasePromise

function isInventorySnapshot(value) {
  return (
    value &&
    typeof value === 'object' &&
    collectionNames.every((key) => Array.isArray(value[key]))
  )
}

function openDatabase() {
  if (typeof window === 'undefined' || !window.indexedDB) {
    return Promise.reject(
      new Error('This browser does not support IndexedDB, which is required to save inventory.'),
    )
  }
  if (databasePromise) return databasePromise

  databasePromise = new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
    request.onupgradeneeded = () => {
      const database = request.result
      collectionNames.forEach((name) => {
        if (!database.objectStoreNames.contains(name)) {
          database.createObjectStore(name, { keyPath: 'id' })
        }
      })
      if (!database.objectStoreNames.contains(META_STORE)) {
        database.createObjectStore(META_STORE, { keyPath: 'key' })
      }
    }
    request.onsuccess = () => {
      const database = request.result
      database.onversionchange = () => database.close()
      resolve(database)
    }
    request.onerror = () => {
      databasePromise = undefined
      reject(request.error ?? new Error('Could not open the local inventory database.'))
    }
    request.onblocked = () => {
      databasePromise = undefined
      reject(new Error('The local database is blocked by another open app tab. Close it and retry.'))
    }
  })

  return databasePromise
}

function transactionCompletion(transaction, getResult = () => undefined) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve(getResult())
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('The IndexedDB transaction was aborted.'))
    transaction.onerror = () =>
      reject(transaction.error ?? new Error('The IndexedDB transaction failed.'))
  })
}

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () =>
      reject(request.error ?? new Error('The IndexedDB request failed.'))
  })
}

function readLegacySnapshot() {
  const storedValue = window.localStorage.getItem(LEGACY_STORAGE_KEY)
  if (!storedValue) return null

  const snapshot = JSON.parse(storedValue)
  if (!isInventorySnapshot(snapshot)) {
    throw new Error(
      'Previous browser inventory data has an invalid structure; it was not overwritten.',
    )
  }
  return snapshot
}

function hasRecords(snapshot) {
  return collectionNames.some((name) => snapshot[name].length > 0)
}

async function seedOrMigrate(database, demoInventory, legacySnapshot) {
  const storeNames = [...collectionNames, META_STORE]
  const transaction = database.transaction(storeNames, 'readwrite')
  let outcome = { seeded: false, migrated: false }
  const completed = transactionCompletion(transaction, () => outcome)
  const metadata = transaction.objectStore(META_STORE)
  const markerRequest = metadata.get(DEMO_SEED_KEY)

  markerRequest.onsuccess = () => {
    if (markerRequest.result) return

    let remaining = collectionNames.length
    let recordCount = 0
    const finishCheck = () => {
      remaining -= 1
      if (remaining > 0) return

      const target = recordCount === 0
        ? hasRecords(legacySnapshot ?? emptyInventory)
          ? legacySnapshot
          : demoInventory
        : null

      if (target) {
        collectionNames.forEach((name) => {
          target[name].forEach((record) => {
            const migratedRecord = target === legacySnapshot
              ? { ...record, demoRecord: true }
              : record
            transaction.objectStore(name).put(migratedRecord)
          })
        })
        outcome = {
          seeded: target === demoInventory,
          migrated: target === legacySnapshot,
        }
      }

      metadata.put({
        key: DEMO_SEED_KEY,
        value: outcome.migrated ? 'migrated-localStorage' : 'initialized',
      })
    }

    collectionNames.forEach((name) => {
      const countRequest = transaction.objectStore(name).count()
      countRequest.onsuccess = () => {
        recordCount += countRequest.result
        finishCheck()
      }
    })
  }

  await completed
  return outcome
}

export async function readInventorySnapshot(database) {
  const activeDatabase = database ?? (await openDatabase())
  const transaction = activeDatabase.transaction(collectionNames, 'readonly')
  const completed = transactionCompletion(transaction)
  const results = await Promise.all(
    collectionNames.map((name) =>
      requestResult(transaction.objectStore(name).getAll()),
    ),
  )
  await completed
  return Object.fromEntries(collectionNames.map((name, index) => [name, results[index]]))
}

export async function initializeInventory(demoInventory) {
  const database = await openDatabase()
  const legacySnapshot = readLegacySnapshot()
  const initialization = await seedOrMigrate(
    database,
    demoInventory,
    legacySnapshot,
  )
  if (initialization.migrated) {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY)
  }

  const snapshot = await readInventorySnapshot(database)
  const transaction = database.transaction(
    [...collectionNames, META_STORE],
    'readwrite',
  )
  const completed = transactionCompletion(transaction)

  const metadata = transaction.objectStore(META_STORE)
  const markerRequest = metadata.get(EXPANDED_DEMO_SEED_KEY)
  const contentMarkerRequest = metadata.get(INVENTORY_CONTENT_KEY)
  markerRequest.onsuccess = () => {
    if (markerRequest.result) return

    LEGACY_DEMO_RECORD_IDS.forEach((id) => {
      collectionNames.forEach((name) => transaction.objectStore(name).delete(id))
    })

    const rentalIdMigrations = {
      'demo-rental-mercedes-eclass-2022': {
        id: 'demo-rental-mercedes-e350-2022',
        vehicleName: '2022 Mercedes-Benz E350',
      },
      'demo-rental-toyota-vellfire-2021': {
        id: 'demo-rental-toyota-vellfire-2016',
        vehicleName: '2016 Toyota Vellfire',
      },
    }
    snapshot.bookings.forEach((booking) => {
      const replacement = rentalIdMigrations[booking.rentalId]
      if (!replacement) return
      transaction.objectStore('bookings').put({
        ...booking,
        rentalId: replacement.id,
        vehicleName: replacement.vehicleName,
      })
    })

    collectionNames.forEach((name) => {
      const store = transaction.objectStore(name)
      const existingIds = new Set(snapshot[name].map((record) => record.id))
      demoInventory[name].forEach((record) => {
        if (!existingIds.has(record.id)) store.put(record)
      })
    })
    metadata.put({
      key: EXPANDED_DEMO_SEED_KEY,
      value: 'updated-rental-photo-records',
    })
  }

  contentMarkerRequest.onsuccess = () => {
    if (contentMarkerRequest.result) return

    const rentalStore = transaction.objectStore('rentalFleet')
    UNPICTURED_SEEDED_RENTAL_IDS.forEach((id) => rentalStore.delete(id))
    transaction.objectStore('dealers').delete('demo-dealer-nairobi')
    transaction.objectStore('bookings').delete('demo-booking-pending')

    collectionNames.forEach((name) => {
      const store = transaction.objectStore(name)
      snapshot[name].forEach((record) => {
        if (!record.demoRecord) return
        const seeded = demoInventory[name].find((item) => item.id === record.id)
        if (!seeded) return

        const { createdAt, ...editableSeed } = seeded
        store.put({
          ...record,
          ...editableSeed,
          id: record.id,
          demoRecord: true,
          createdAt: record.createdAt ?? createdAt,
        })
      })
    })

    metadata.put({
      key: INVENTORY_CONTENT_KEY,
      value: 'refreshed-seed-and-removed-placeholder-records',
    })
  }

  await completed
  return readInventorySnapshot(database)
}

export async function saveInventoryRecord(collection, record) {
  if (!collectionNames.includes(collection)) {
    throw new Error(`Unknown inventory collection: ${collection}`)
  }

  const database = await openDatabase()
  const transaction = database.transaction(collection, 'readwrite')
  const completed = transactionCompletion(transaction)
  transaction.objectStore(collection).put(record)
  await completed
}

export async function deleteInventoryRecord(collection, id) {
  if (!collectionNames.includes(collection)) {
    throw new Error(`Unknown inventory collection: ${collection}`)
  }

  const database = await openDatabase()
  const transaction = database.transaction(collection, 'readwrite')
  const completed = transactionCompletion(transaction)
  const store = transaction.objectStore(collection)
  const existing = await requestResult(store.get(id))
  if (existing) store.delete(id)
  await completed
  return Boolean(existing)
}

export async function createRentalBookingRequest(record) {
  const database = await openDatabase()
  const transaction = database.transaction(
    ['rentalFleet', 'bookings'],
    'readwrite',
  )
  let result
  const completed = transactionCompletion(transaction, () => result)
  const rentals = transaction.objectStore('rentalFleet')
  const bookings = transaction.objectStore('bookings')
  const rentalRequest = rentals.get(record.rentalId)
  const bookingsRequest = bookings.getAll()
  let rental
  let existingBookings
  let requestsComplete = 0

  const validateAndCreate = () => {
    requestsComplete += 1
    if (requestsComplete < 2) return

    if (!rental || rental.publicationStatus !== 'published') {
      result = { ok: false, reason: 'This rental is no longer published.' }
      return
    }
    if (rental.availabilityStatus !== 'available') {
      result = { ok: false, reason: 'This vehicle is not currently accepting date requests.' }
      return
    }
    if (hasApprovedDateConflict(existingBookings, record)) {
      result = {
        ok: false,
        reason: 'Those dates overlap an approved date request. Choose different dates.',
      }
      return
    }

    bookings.add(record)
    result = { ok: true, booking: record }
  }

  rentalRequest.onsuccess = () => {
    rental = rentalRequest.result
    validateAndCreate()
  }
  bookingsRequest.onsuccess = () => {
    existingBookings = bookingsRequest.result
    validateAndCreate()
  }

  return completed
}

export async function updateDemoBookingStatus(id, status) {
  if (status !== 'approved' && status !== 'declined') {
    throw new Error(`Unsupported booking status: ${status}`)
  }

  const database = await openDatabase()
  const transaction = database.transaction(
    ['rentalFleet', 'bookings'],
    'readwrite',
  )
  let result
  const completed = transactionCompletion(transaction, () => result)
  const bookings = transaction.objectStore('bookings')
  const bookingRequest = bookings.get(id)

  bookingRequest.onsuccess = () => {
    const booking = bookingRequest.result
    if (!booking) {
      result = { ok: false, reason: 'This date request could not be found.' }
      return
    }
    if (booking.status !== 'pending') {
      result = { ok: false, reason: 'Only pending date requests can be reviewed.' }
      return
    }

    if (status === 'declined') {
      const updatedBooking = {
        ...booking,
        status,
        updatedAt: new Date().toISOString(),
      }
      bookings.put(updatedBooking)
      result = { ok: true, booking: updatedBooking }
      return
    }

    const rentals = transaction.objectStore('rentalFleet')
    const rentalRequest = rentals.get(booking.rentalId)
    const allBookingsRequest = bookings.getAll()
    let rental
    let allBookings
    let requestsComplete = 0

    const validateAndApprove = () => {
      requestsComplete += 1
      if (requestsComplete < 2) return

      if (!rental || rental.availabilityStatus !== 'available') {
        result = {
          ok: false,
          reason: 'The rental vehicle is not currently marked available.',
        }
        return
      }
      if (hasApprovedDateConflict(allBookings, booking)) {
        result = {
          ok: false,
          reason: 'Another request for this vehicle already has overlapping approved dates.',
        }
        return
      }

      const updatedBooking = {
        ...booking,
        status,
        updatedAt: new Date().toISOString(),
      }
      bookings.put(updatedBooking)
      result = { ok: true, booking: updatedBooking }
    }

    rentalRequest.onsuccess = () => {
      rental = rentalRequest.result
      validateAndApprove()
    }
    allBookingsRequest.onsuccess = () => {
      allBookings = allBookingsRequest.result
      validateAndApprove()
    }
  }

  return completed
}
