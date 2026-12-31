import { useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import CursorGlow from './CursorGlow'
import PastelFloatingShapes from './PastelFloatingShapes'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

// Halaman yang mengatur sendiri background gelap + pastelnya
const CUSTOM_BG_PAGES = ['/', '/masuk', '/daftar']

const Layout = ({ children }) => {
  const { pathname } = useLocation()
  const showGlobalPastel = !CUSTOM_BG_PAGES.includes(pathname)

  return (
    <div className="flex flex-col min-h-screen">
      <CursorGlow />
      <Navbar />
      <main className="flex-1 bg-cream pt-16 relative overflow-x-clip">
        {showGlobalPastel && (
          <PastelFloatingShapes
            shapeCount={16}
            repelRadius={170}
            maxPush={75}
            showBottomBars
          />
        )}
        <div className={showGlobalPastel ? 'relative z-10 page-transparent-bg' : ''}>
          {children}
        </div>
      </main>
      <Footer />
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  )
}

export default Layout