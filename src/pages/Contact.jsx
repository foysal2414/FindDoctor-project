import { useState } from 'react'
import { Mail, MapPin, Phone } from 'lucide-react'
import { toast } from 'react-toastify'
import PageHeading from '../components/PageHeading'
import { usePageTitle } from '../utils/pageTitle'

export default function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  usePageTitle('Contact')
  const submit = (event) => {
    event.preventDefault()
    toast.success('Thank you. This local form does not send messages to a server.')
    setName('')
    setEmail('')
    setMessage('')
  }
  return (
    <div className="content-page">
      <PageHeading eyebrow="Get in touch" title="Contact us" description="Questions or feedback about CarePoint? Send us a note." />
      <div className="contact-layout">
        <form className="contact-form auth-form" onSubmit={submit}>
          <label>Your name<input value={name} onChange={(event) => setName(event.target.value)} required /></label>
          <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Message<textarea rows="5" maxLength="1000" value={message} onChange={(event) => setMessage(event.target.value)} required /></label>
          <button className="button button-primary">Send message</button>
          <small>This form displays a local confirmation and does not transmit your message.</small>
        </form>
        <aside className="contact-info">
          <div><Mail /><strong>Email</strong><span>hello@carepoint.health</span></div>
          <div><Phone /><strong>Phone</strong><span>+880 1700-000000</span></div>
          <div><MapPin /><strong>Location</strong><span>Dhaka, Bangladesh</span></div>
        </aside>
      </div>
    </div>
  )
}
