import { useContext } from 'react'
import InventoryContext from './InventoryContext.js'

export function useInventory() {
  const inventory = useContext(InventoryContext)
  if (!inventory) {
    throw new Error('useInventory must be used within an InventoryProvider.')
  }
  return inventory
}
