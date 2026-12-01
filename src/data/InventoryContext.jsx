import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import InventoryContext from './InventoryContext.js'
import { demoInventory } from './demoInventory.js'
import {
  createRentalBookingRequest,
  deleteInventoryRecord,
  emptyInventory,
  initializeInventory,
  readInventorySnapshot,
  saveInventoryRecord,
  updateDemoBookingStatus,
} from '../lib/inventory/storage.js'
import { validateRentalDateRange } from '../lib/inventory/bookingDates.js'
import { useAuth } from './useAuth.js'

function getErrorMessage(error) {
  return error instanceof Error ? error.message : 'An unexpected inventory error occurred.'
}

export function InventoryProvider({ children }) {
  const { session } = useAuth()
  const [stored, setStored] = useState({
    snapshot: emptyInventory,
    loading: true,
    ready: false,
    error: null,
  })
  const snapshotRef = useRef(emptyInventory)
  const mutationQueue = useRef(Promise.resolve())
  const canManage =
    session?.mode === 'demo' && session.user?.role === 'demo-admin'

  useEffect(() => {
    let active = true
    initializeInventory(demoInventory)
      .then((snapshot) => {
        if (!active) return
        snapshotRef.current = snapshot
        setStored({ snapshot, loading: false, ready: true, error: null })
      })
      .catch((error) => {
        console.error('The IndexedDB inventory could not be initialized.', error)
        if (active) {
          setStored({
            snapshot: emptyInventory,
            loading: false,
            ready: false,
            error: `Inventory could not be loaded: ${getErrorMessage(error)}`,
          })
        }
      })

    return () => {
      active = false
    }
  }, [])

  const performMutation = useCallback(
    (mutate) => {
      const operation = mutationQueue.current.then(async () => {
        if (stored.loading) {
          throw new Error('Inventory is still loading. Wait a moment and retry.')
        }
        const current = snapshotRef.current

        try {
          const { result, snapshot } = await mutate(current)
          if (snapshot !== current) {
            snapshotRef.current = snapshot
            setStored({ snapshot, loading: false, ready: true, error: null })
          }
          return result
        } catch (error) {
          setStored((state) => ({
            ...state,
            error: getErrorMessage(error),
          }))
          throw error
        }
      })

      mutationQueue.current = operation.then(
        () => undefined,
        () => undefined,
      )
      return operation
    },
    [stored.loading],
  )

  const saveRecord = useCallback(
    (collection, input) =>
      performMutation(async (current) => {
        if (!canManage) throw new Error('Sign in with an owner account before editing records.')
        if (!['salesListings', 'rentalFleet', 'dealers'].includes(collection)) {
          throw new Error(`Unsupported editable collection: ${collection}`)
        }

        const records = current[collection]
        const existing = input.id
          ? records.find((record) => record.id === input.id)
          : undefined
        if (input.id && !existing) {
          throw new Error('This record no longer exists. Reload the page and try again.')
        }

        const now = new Date().toISOString()
        const record = {
          ...existing,
          ...input,
          id: existing?.id ?? crypto.randomUUID(),
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
          demoRecord: existing?.demoRecord ?? true,
        }
        await saveInventoryRecord(collection, record)

        const nextRecords = existing
          ? records.map((item) => (item.id === record.id ? record : item))
          : [record, ...records]
        return {
          snapshot: { ...current, [collection]: nextRecords },
          result: record,
        }
      }),
    [canManage, performMutation],
  )

  const updateRecord = useCallback(
    (collection, id, updates) =>
      performMutation(async (current) => {
        if (!canManage) throw new Error('Sign in with an owner account before editing records.')
        if (!['salesListings', 'rentalFleet'].includes(collection)) {
          throw new Error(`Unsupported editable collection: ${collection}`)
        }

        const existing = current[collection].find((record) => record.id === id)
        if (!existing) return { snapshot: current, result: false }
        const record = {
          ...existing,
          ...updates,
          updatedAt: new Date().toISOString(),
        }
        await saveInventoryRecord(collection, record)
        return {
          snapshot: {
            ...current,
            [collection]: current[collection].map((item) =>
              item.id === id ? record : item,
            ),
          },
          result: true,
        }
      }),
    [canManage, performMutation],
  )

  const deleteRecord = useCallback(
    (collection, id) =>
      performMutation(async (current) => {
        if (!canManage) throw new Error('Sign in with an owner account before deleting records.')
        if (!Object.hasOwn(current, collection)) {
          throw new Error(`Unknown inventory collection: ${collection}`)
        }

        const records = current[collection]
        if (!records.some((record) => record.id === id)) {
          return { snapshot: current, result: false }
        }
        await deleteInventoryRecord(collection, id)
        return {
          snapshot: {
            ...current,
            [collection]: records.filter((record) => record.id !== id),
          },
          result: true,
        }
      }),
    [canManage, performMutation],
  )

  const createRentalRequest = useCallback(
    (input) =>
      performMutation(async (current) => {
        const dateError = validateRentalDateRange(
          input.startDate,
          input.endDate,
        )
        if (dateError) return { snapshot: current, result: { ok: false, reason: dateError } }

        const now = new Date().toISOString()
        const booking = {
          ...input,
          id: crypto.randomUUID(),
          status: 'pending',
          demoRecord: true,
          createdAt: now,
          updatedAt: now,
        }
        const result = await createRentalBookingRequest(booking)
        if (!result.ok) return { snapshot: current, result }

        return {
          snapshot: { ...current, bookings: [booking, ...current.bookings] },
          result,
        }
      }),
    [performMutation],
  )

  const reviewBooking = useCallback(
    (id, status) =>
      performMutation(async (current) => {
        if (!canManage) throw new Error('Sign in with an owner account to review date requests.')
        const result = await updateDemoBookingStatus(id, status)
        if (!result.ok) return { snapshot: current, result }
        return {
          snapshot: {
            ...current,
            bookings: current.bookings.map((booking) =>
              booking.id === id ? result.booking : booking,
            ),
          },
          result,
        }
      }),
    [canManage, performMutation],
  )

  const reload = useCallback(async () => {
    try {
      const snapshot = await readInventorySnapshot()
      snapshotRef.current = snapshot
      setStored({ snapshot, loading: false, ready: true, error: null })
      return true
    } catch (error) {
      setStored((state) => ({
        ...state,
        loading: false,
        ready: false,
        error: getErrorMessage(error),
      }))
      return false
    }
  }, [])

  const value = useMemo(
    () => ({
      ...stored.snapshot,
      canManage,
      isLoading: stored.loading,
      isReady: stored.ready,
      storageError: stored.error,
      saveRecord,
      updateRecord,
      deleteRecord,
      createRentalRequest,
      reviewBooking,
      reload,
    }),
    [
      canManage,
      createRentalRequest,
      deleteRecord,
      reload,
      reviewBooking,
      saveRecord,
      stored,
      updateRecord,
    ],
  )

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  )
}
