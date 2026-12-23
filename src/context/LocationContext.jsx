import { useMemo, useState } from 'react'
import { LocationContext } from './contexts'

const AREAS = {
  'Dhanmondi, Dhaka': { lat: 23.7465, lng: 90.3760 },
  'Gulshan, Dhaka': { lat: 23.7925, lng: 90.4078 },
  'Uttara, Dhaka': { lat: 23.8759, lng: 90.3795 },
  'Mirpur, Dhaka': { lat: 23.8223, lng: 90.3654 },
  'Kallyanpur, Dhaka': { lat: 23.7835, lng: 90.3615 },
  'Shyamoli, Dhaka': { lat: 23.7737, lng: 90.3654 },
  'Jamuna Future Park, Dhaka': { lat: 23.8131, lng: 90.4245 },
  'Badda, Dhaka': { lat: 23.7806, lng: 90.4254 },
  'Savar, Dhaka': { lat: 23.8583, lng: 90.2667 },
  'Mohammadpur, Dhaka': { lat: 23.7650, lng: 90.3580 },
  'Banani, Dhaka': { lat: 23.7937, lng: 90.4066 },
  'Farmgate, Dhaka': { lat: 23.7577, lng: 90.3890 },
  'Motijheel, Dhaka': { lat: 23.7330, lng: 90.4172 },
  'Bashundhara, Dhaka': { lat: 23.8103, lng: 90.4301 },
}

export function LocationProvider({ children }) {
  const [location, setLocation] = useState({ area: 'Dhanmondi, Dhaka', ...AREAS['Dhanmondi, Dhaka'], source: 'manual' })
  const [error, setError] = useState('')

  const value = useMemo(() => ({
    location,
    error,
    areas: Object.keys(AREAS),
    setArea: (area) => {
      const coordinates = AREAS[area]
      if (!coordinates) {
        setError('Choose an area from the available list.')
        return
      }
      setLocation({ area, ...coordinates, source: 'manual' })
      setError('')
    },
    requestCurrentLocation: () => {
      if (!navigator.geolocation) {
        setError('Location access is unavailable in this browser. Choose your area manually.')
        return
      }
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          setLocation({ area: 'Current location', lat: coords.latitude, lng: coords.longitude, source: 'geolocation' })
          setError('')
        },
        () => setError('Location permission was denied. Choose your area manually.'),
        { timeout: 8000, maximumAge: 300000 },
      )
    },
  }), [location, error])

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>
}

