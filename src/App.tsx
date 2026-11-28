import { Navigate, Route, Routes } from 'react-router-dom'
import { ToastProvider } from '@/components/ui/toast'
import TouristLayout from '@/layouts/TouristLayout'
import OperatorLayout from '@/layouts/OperatorLayout'
import DriverLayout from '@/layouts/DriverLayout'
import Home from '@/pages/tourist/Home'
import BookRoute from '@/pages/tourist/BookRoute'
import BookStay from '@/pages/tourist/BookStay'
import BookDateTime from '@/pages/tourist/BookDateTime'
import BookConfirm from '@/pages/tourist/BookConfirm'
import BookComplete from '@/pages/tourist/BookComplete'
import Reservations from '@/pages/tourist/Reservations'
import ReservationDetail from '@/pages/tourist/ReservationDetail'
import { SpotDetail, SpotList } from '@/pages/tourist/Spots'
import Credits from '@/pages/tourist/Credits'
import MyPage from '@/pages/tourist/MyPage'
import Dashboard from '@/pages/operator/Dashboard'
import Bookings from '@/pages/operator/Bookings'
import BookingDetail from '@/pages/operator/BookingDetail'
import Dispatch from '@/pages/operator/Dispatch'
import Drivers from '@/pages/operator/Drivers'
import Jobs from '@/pages/operator/Jobs'
import Applications from '@/pages/operator/Applications'
import Places from '@/pages/operator/Places'
import Revenue from '@/pages/operator/Revenue'
import Analytics from '@/pages/operator/Analytics'
import Settings from '@/pages/operator/Settings'
import DriverHome from '@/pages/driver/Home'
import { JobDetail, JobList } from '@/pages/driver/Jobs'
import Trips from '@/pages/driver/Trips'
import TripDetail from '@/pages/driver/TripDetail'
import Earnings from '@/pages/driver/Earnings'
import DriverMyPage from '@/pages/driver/MyPage'

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route element={<TouristLayout />}>
          <Route index element={<Home />} />
          <Route path="spots" element={<SpotList />} />
          <Route path="spots/:id" element={<SpotDetail />} />
          <Route path="book" element={<Navigate to="/book/route" replace />} />
          <Route path="book/route" element={<BookRoute />} />
          <Route path="book/stay" element={<BookStay />} />
          <Route path="book/datetime" element={<BookDateTime />} />
          <Route path="book/confirm" element={<BookConfirm />} />
          <Route path="book/complete/:id" element={<BookComplete />} />
          <Route path="reservations" element={<Reservations />} />
          <Route path="reservations/:id" element={<ReservationDetail />} />
          <Route path="mypage" element={<MyPage />} />
          <Route path="credits" element={<Credits />} />
        </Route>

        <Route path="operator" element={<OperatorLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="bookings/:id" element={<BookingDetail />} />
          <Route path="dispatch" element={<Dispatch />} />
          <Route path="drivers" element={<Drivers />} />
          <Route path="jobs" element={<Jobs />} />
          <Route path="applications" element={<Applications />} />
          <Route path="places" element={<Places />} />
          <Route path="revenue" element={<Revenue />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route path="driver" element={<DriverLayout />}>
          <Route index element={<DriverHome />} />
          <Route path="jobs" element={<JobList />} />
          <Route path="jobs/:id" element={<JobDetail />} />
          <Route path="trips" element={<Trips />} />
          <Route path="trips/:id" element={<TripDetail />} />
          <Route path="earnings" element={<Earnings />} />
          <Route path="mypage" element={<DriverMyPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ToastProvider>
  )
}
