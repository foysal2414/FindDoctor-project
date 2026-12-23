import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import AdminLayout from './layouts/AdminLayout'
import UserLayout from './layouts/UserLayout'
import DoctorLayout from './layouts/DoctorLayout'
import PharmacyLayout from './layouts/PharmacyLayout'
import PrivateRoute from './routes/PrivateRoute'
import RoleBasedRoute from './routes/RoleBasedRoute'
import RoutePlaceholder from './components/RoutePlaceholder'
import CartPage from './components/CartPage'
import LoadingSpinner from './components/LoadingSpinner'

const LoginSelection = lazy(() => import('./pages/auth/LoginSelection'))
const SuperAdminLogin = lazy(() => import('./pages/auth/SuperAdminLogin'))
const SuperAdminLinkAccount = lazy(() => import('./pages/auth/SuperAdminLinkAccount'))
const UserLogin = lazy(() => import('./pages/auth/UserLogin'))
const UserRegister = lazy(() => import('./pages/auth/UserRegister'))
const DoctorLogin = lazy(() => import('./pages/auth/DoctorLogin'))
const DoctorRegister = lazy(() => import('./pages/auth/DoctorRegister'))
const PharmacyLogin = lazy(() => import('./pages/auth/PharmacyLogin'))
const PharmacyRegister = lazy(() => import('./pages/auth/PharmacyRegister'))
const Home = lazy(() => import('./pages/home/Home'))
const FindDoctors = lazy(() => import('./pages/doctors/FindDoctors'))
const DoctorDetails = lazy(() => import('./pages/doctors/DoctorDetails'))
const Specializations = lazy(() => import('./pages/doctors/Specializations'))
const Hospitals = lazy(() => import('./pages/hospitals/Hospitals'))
const HospitalDetails = lazy(() => import('./pages/hospitals/HospitalDetails'))
const Pharmacies = lazy(() => import('./pages/pharmacies/Pharmacies'))
const PharmacyDetails = lazy(() => import('./pages/pharmacies/PharmacyDetails'))
const Medicines = lazy(() => import('./pages/medicines/Medicines'))
const MedicineDetails = lazy(() => import('./pages/medicines/MedicineDetails'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const NotFound = lazy(() => import('./pages/NotFound'))
const UserDashboard = lazy(() => import('./pages/user/UserDashboard'))
const UserProfile = lazy(() => import('./pages/user/UserProfile'))
const MyAppointments = lazy(() => import('./pages/user/MyAppointments'))
const MyOrders = lazy(() => import('./pages/user/MyOrders'))
const SavedDoctors = lazy(() => import('./pages/user/SavedDoctors'))
const SavedPharmacies = lazy(() => import('./pages/user/SavedPharmacies'))
const MyReviews = lazy(() => import('./pages/user/MyReviews'))
const UserSettings = lazy(() => import('./pages/user/UserSettings'))
const DoctorDashboard = lazy(() => import('./pages/doctor/DoctorDashboard'))
const ProviderProfile = lazy(() => import('./pages/doctor/ProviderProfile'))
const ProviderSpecialization = lazy(() => import('./pages/doctor/ProviderSpecialization'))
const ProviderLocations = lazy(() => import('./pages/doctor/ProviderLocations'))
const ProviderSchedule = lazy(() => import('./pages/doctor/ProviderSchedule'))
const ProviderAppointments = lazy(() => import('./pages/doctor/ProviderAppointments'))
const ProviderReviews = lazy(() => import('./pages/doctor/ProviderReviews'))
const ProviderSettings = lazy(() => import('./pages/doctor/ProviderSettings'))
const PharmacyDashboard = lazy(() => import('./pages/pharmacy/PharmacyDashboard'))
const PharmacyProfile = lazy(() => import('./pages/pharmacy/PharmacyProfile'))
const PharmacyLocations = lazy(() => import('./pages/pharmacy/PharmacyLocations'))
const PharmacyMedicines = lazy(() => import('./pages/pharmacy/PharmacyMedicines'))
const AddMedicine = lazy(() => import('./pages/pharmacy/AddMedicine'))
const EditMedicine = lazy(() => import('./pages/pharmacy/EditMedicine'))
const PharmacyOrders = lazy(() => import('./pages/pharmacy/PharmacyOrders'))
const PrescriptionReview = lazy(() => import('./pages/pharmacy/PrescriptionReview'))
const PharmacyReviews = lazy(() => import('./pages/pharmacy/PharmacyReviews'))
const PharmacySettings = lazy(() => import('./pages/pharmacy/PharmacySettings'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'))
const DoctorsManagement = lazy(() => import('./pages/admin/DoctorsManagement'))
const HospitalsManagement = lazy(() => import('./pages/admin/HospitalsManagement'))
const PharmaciesManagement = lazy(() => import('./pages/admin/PharmaciesManagement'))
const AdminRoles = lazy(() => import('./pages/admin/AdminRoles'))
const AdminManagement = lazy(() => import('./pages/admin/AdminManagement'))
const AdminSpecializations = lazy(() => import('./pages/admin/AdminSpecializations'))
const AdminSymptoms = lazy(() => import('./pages/admin/AdminSymptoms'))
const AdminAppointments = lazy(() => import('./pages/admin/AdminAppointments'))
const AdminMedicines = lazy(() => import('./pages/admin/AdminMedicines'))
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'))
const AdminReviews = lazy(() => import('./pages/admin/AdminReviews'))
const HomepageContent = lazy(() => import('./pages/admin/HomepageContent'))
const AdminAnalytics = lazy(() => import('./pages/admin/AdminAnalytics'))
const AdminActivity = lazy(() => import('./pages/admin/AdminActivity'))
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'))
const ProviderEntityForm = lazy(() => import('./pages/admin/ProviderEntityForm'))

function Page({ title }) {
  return <RoutePlaceholder title={title} />
}

function DashboardRoutes({ path, layout: Layout, role, title, children }) {
  return (
    <Route element={<PrivateRoute />}>
      <Route element={<RoleBasedRoute roles={[role]} />}>
        <Route path={path} element={<Layout />}>
          {children || <>
            <Route index element={<Page title={`${title} overview`} />} />
            <Route path="*" element={<Page title={title} />} />
          </>}
        </Route>
      </Route>
    </Route>
  )
}

export default function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="/doctors" element={<FindDoctors />} />
        <Route path="/doctors/:id" element={<DoctorDetails />} />
        <Route path="/specializations" element={<Specializations />} />
        <Route path="/hospitals" element={<Hospitals />} />
        <Route path="/hospitals/:id" element={<HospitalDetails />} />
        <Route path="/pharmacies" element={<Pharmacies />} />
        <Route path="/pharmacies/:id" element={<PharmacyDetails />} />
        <Route path="/medicines" element={<Medicines />} />
        <Route path="/medicines/:id" element={<MedicineDetails />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/login" element={<LoginSelection />} />
      </Route>
      <Route path="/admin/login" element={<SuperAdminLogin />} />
      {import.meta.env.DEV && <Route path="/admin/link-account" element={<SuperAdminLinkAccount />} />}
      <Route path="/user/login" element={<UserLogin />} />
      <Route path="/user/register" element={<UserRegister />} />
      <Route path="/doctor/login" element={<DoctorLogin />} />
      <Route path="/doctor/register" element={<DoctorRegister />} />
      <Route path="/pharmacy/login" element={<PharmacyLogin />} />
      <Route path="/pharmacy/register" element={<PharmacyRegister />} />
      <Route path="/register" element={<Navigate to="/login" replace />} />
      {DashboardRoutes({
        path: '/admin', layout: AdminLayout, role: 'super_admin', title: 'Admin',
        children: <>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="doctors" element={<DoctorsManagement />} />
          <Route path="doctors/add" element={<ProviderEntityForm entityType="doctor" />} />
          <Route path="doctors/edit/:id" element={<ProviderEntityForm entityType="doctor" />} />
          <Route path="hospitals" element={<HospitalsManagement />} />
          <Route path="hospitals/add" element={<ProviderEntityForm entityType="hospital" />} />
          <Route path="hospitals/edit/:id" element={<ProviderEntityForm entityType="hospital" />} />
          <Route path="pharmacies" element={<PharmaciesManagement />} />
          <Route path="pharmacies/add" element={<ProviderEntityForm entityType="pharmacy" />} />
          <Route path="pharmacies/edit/:id" element={<ProviderEntityForm entityType="pharmacy" />} />
          <Route path="roles" element={<AdminRoles />} />
          <Route path="admins" element={<AdminManagement />} />
          <Route path="specializations" element={<AdminSpecializations />} />
          <Route path="symptoms" element={<AdminSymptoms />} />
          <Route path="appointments" element={<AdminAppointments />} />
          <Route path="medicines" element={<AdminMedicines />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="homepage" element={<HomepageContent />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="activity" element={<AdminActivity />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="*" element={<Page title="Admin workspace" />} />
        </>,
      })}
      {DashboardRoutes({
        path: '/user', layout: UserLayout, role: 'user', title: 'My care',
        children: <>
          <Route index element={<UserDashboard />} />
          <Route path="profile" element={<UserProfile />} />
          <Route path="appointments" element={<MyAppointments />} />
          <Route path="orders" element={<MyOrders />} />
          <Route path="saved-doctors" element={<SavedDoctors />} />
          <Route path="saved-pharmacies" element={<SavedPharmacies />} />
          <Route path="reviews" element={<MyReviews />} />
          <Route path="settings" element={<UserSettings />} />
          <Route path="*" element={<Page title="My care" />} />
        </>,
      })}
      {DashboardRoutes({
        path: '/doctor', layout: DoctorLayout, role: 'doctor', title: 'Provider',
        children: <>
          <Route index element={<DoctorDashboard />} />
          <Route path="profile" element={<ProviderProfile />} />
          <Route path="specialization" element={<ProviderSpecialization />} />
          <Route path="locations" element={<ProviderLocations />} />
          <Route path="schedule" element={<ProviderSchedule />} />
          <Route path="appointments" element={<ProviderAppointments />} />
          <Route path="reviews" element={<ProviderReviews />} />
          <Route path="settings" element={<ProviderSettings />} />
          <Route path="*" element={<Page title="Provider workspace" />} />
        </>,
      })}
      {DashboardRoutes({
        path: '/pharmacy', layout: PharmacyLayout, role: 'pharmacy', title: 'Pharmacy',
        children: <>
          <Route index element={<PharmacyDashboard />} />
          <Route path="profile" element={<PharmacyProfile />} />
          <Route path="locations" element={<PharmacyLocations />} />
          <Route path="medicines" element={<PharmacyMedicines />} />
          <Route path="medicines/add" element={<AddMedicine />} />
          <Route path="medicines/edit/:id" element={<EditMedicine />} />
          <Route path="orders" element={<PharmacyOrders />} />
          <Route path="prescriptions" element={<PrescriptionReview />} />
          <Route path="reviews" element={<PharmacyReviews />} />
          <Route path="settings" element={<PharmacySettings />} />
          <Route path="*" element={<Page title="Pharmacy workspace" />} />
        </>,
      })}
      <Route path="*" element={<NotFound />} />
      <Route path="/dashboard" element={<Navigate to="/login" replace />} />
    </Routes>
    </Suspense>
  )
}
