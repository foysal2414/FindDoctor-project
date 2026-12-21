import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import EmptyState from './EmptyState'
import PageHeading from './PageHeading'
import { useAuth } from '../context/useAuth'
import { useCart } from '../context/useCart'
import { getPharmacy } from '../localStorage/pharmacies'
import { saveOrder } from '../localStorage/orders'
import { logActivity } from '../localStorage/activity'
import { formatCurrency } from '../utils/currency'
import { usePageTitle } from '../utils/pageTitle'

export default function CartPage() {
  const { items, subtotal, deliveryFee, total, removeItem, setQuantity, clearCart } = useCart()
  const { user, profile } = useAuth()
  const [name, setName] = useState(profile?.name || '')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const navigate = useNavigate()
  usePageTitle('Your cart')

  const checkout = (event) => {
    event.preventDefault()
    if (!user || profile?.role !== 'user') {
      navigate('/user/login', { state: { from: { pathname: '/cart' } } })
      return
    }
    const groups = items.reduce((result, item) => {
      const pharmacyId = item.pharmacyId || 'unassigned'
      result[pharmacyId] ||= []
      result[pharmacyId].push(item)
      return result
    }, {})
    try {
      Object.entries(groups).forEach(([pharmacyId, pharmacyItems]) => {
        const pharmacy = pharmacyId === 'unassigned' ? null : getPharmacy(pharmacyId)
        const orderSubtotal = pharmacyItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
        saveOrder({
          userUid: user.uid,
          pharmacyId,
          pharmacyName: pharmacy?.name || 'Local pharmacy',
          items: pharmacyItems.map(({ id, name: itemName, generic, price, quantity, prescriptionRequired }) => ({
            medicineId: id, name: itemName, generic, price, quantity, prescriptionRequired,
          })),
          subtotal: orderSubtotal,
          deliveryFee: 60,
          total: orderSubtotal + 60,
          customer: { name: name.trim(), phone: phone.trim(), address: address.trim(), notes: notes.trim() },
          status: 'New',
          createdAt: new Date().toISOString(),
        })
      })
      logActivity(`Created ${Object.keys(groups).length} medicine order(s)`, user.uid)
      clearCart()
      toast.success('Order placed locally. Check your orders dashboard for details.')
      navigate('/user/orders')
    } catch (error) {
      toast.error(error.message || 'Unable to save the demo order.')
    }
  }

  return <div className="content-page"><PageHeading eyebrow="Medicine orders" title="Your cart" description="Review medicine listings and enter delivery details." />
    {!items.length ? <EmptyState title="Your cart is empty" message="Browse local medicine listings and add items to your cart." /> : <div className="cart-layout"><section className="cart-items">{items.map((item) => <article className="cart-item" key={item.id}><Link to={`/medicines/${item.id}`} className="cart-item-image">{item.image && <img src={item.image} alt="" />}</Link><div className="cart-item-detail"><Link to={`/medicines/${item.id}`}><strong>{item.name}</strong></Link><small>{item.generic}{item.prescriptionRequired ? ' · Prescription required' : ''}</small><span>{formatCurrency(item.price)} each</span></div><div className="quantity-control"><button type="button" aria-label="Decrease quantity" onClick={() => item.quantity > 1 ? setQuantity(item.id, item.quantity - 1) : removeItem(item.id)}><Minus size={14} /></button><span>{item.quantity}</span><button type="button" aria-label="Increase quantity" onClick={() => setQuantity(item.id, item.quantity + 1)}><Plus size={14} /></button></div><strong>{formatCurrency(item.price * item.quantity)}</strong><button className="remove-item" aria-label={`Remove ${item.name}`} type="button" onClick={() => removeItem(item.id)}><Trash2 size={16} /></button></article>)}
      <Link to="/medicines" className="continue-shopping"><ShoppingBag size={15} /> Continue browsing</Link></section>
      <aside className="checkout-panel"><h2>Order summary</h2><div><span>Subtotal</span><strong>{formatCurrency(subtotal)}</strong></div><div><span>Delivery estimate</span><strong>{formatCurrency(deliveryFee)}</strong></div><div className="checkout-total"><span>Total</span><strong>{formatCurrency(total)}</strong></div><p className="demo-disclaimer">Local preview: prescription review and fulfilment are not real services.</p><form className="auth-form" onSubmit={checkout}><label>Recipient name<input value={name} onChange={(event) => setName(event.target.value)} required /></label><label>Phone<input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required /></label><label>Delivery address<textarea rows="2" value={address} onChange={(event) => setAddress(event.target.value)} required /></label><label>Notes (optional)<textarea rows="2" value={notes} onChange={(event) => setNotes(event.target.value)} maxLength="300" /></label><button className="button button-primary auth-submit"><ShoppingBag size={16} /> Place order</button></form></aside></div>}
  </div>
}
