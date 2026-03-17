import { Outlet } from 'react-router-dom'
import Header from './Header'
import SideNav from './SideNav'

export default function Layout() {
  return (
    <div className="app-layout">
      <Header />
      <div className="main-content">
        <SideNav />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
