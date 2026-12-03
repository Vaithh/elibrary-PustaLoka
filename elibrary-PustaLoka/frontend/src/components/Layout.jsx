import Navbar from './Navbar'
import Footer from './Footer'
import CursorGlow from './CursorGlow'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

const Layout = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen">
      <CursorGlow />
      <Navbar />
      <main className="flex-1 bg-cream pt-16">
        {children}
      </main>
      <Footer />
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  )
}

export default Layout
