import { useEffect, useMemo, useState } from 'react'
import { CartContext } from './contexts'

const CART_KEY = 'finddoctor:cart'

function readCart() {
  try {
    const value = JSON.parse(window.localStorage.getItem(CART_KEY) || '[]')
    return Array.isArray(value) ? value : []
  } catch (error) {
    console.error('Unable to restore the shopping cart.', error)
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart)
  useEffect(() => {
    window.localStorage.setItem(CART_KEY, JSON.stringify(items))
  }, [items])

  const value = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const deliveryFee = new Set(items.map((item) => item.pharmacyId || 'unassigned')).size * 60
    return {
      items,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      addItem: (medicine) => setItems((current) => {
        const existing = current.find((item) => item.id === medicine.id)
        if (existing) return current.map((item) => item.id === medicine.id
          ? { ...item, quantity: Math.min(item.quantity + 1, Number(medicine.stock) || 99) }
          : item)
        return [...current, { ...medicine, quantity: 1 }]
      }),
      removeItem: (id) => setItems((current) => current.filter((item) => item.id !== id)),
      setQuantity: (id, quantity) => setItems((current) => current.map((item) => item.id === id
        ? { ...item, quantity: Math.max(1, Math.min(Number(quantity) || 1, Number(item.stock) || 99)) }
        : item)),
      clearCart: () => setItems([]),
    }
  }, [items])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

