import { NavLink } from 'react-router-dom'

function Sidebar() {
  const navigation = [
    {
      label: 'Overview',
      path: '/app',
      icon: '⌂',
    },
    {
      label: 'AI Chat',
      path: '/app/chat',
      icon: '✦',
    },
    {
      label: 'Customers',
      path: '/app/customers',
      icon: '♙',
    },
    {
      label: 'Products',
      path: '/app/products',
      icon: '▦',
    },
    {
      label: 'Orders',
      path: '/app/orders',
      icon: '◈',
    },
    {
      label: 'Invoices',
      path: '/app/invoices',
      icon: '▤',
    },
    {
      label: 'Analytics',
      path: '/app/analytics',
      icon: '↗',
    },
  ]

  return (
    <aside className="sidebar">

      <div className="sidebar-brand">

        <div className="sidebar-logo">
          A
        </div>

        <div>
          <div className="sidebar-brand-name">
            AICA
          </div>

          <div className="sidebar-brand-subtitle">
            Technologies
          </div>
        </div>

      </div>

      <div className="sidebar-section-title">
        WORKSPACE
      </div>

      <nav className="sidebar-navigation">

        {navigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/app'}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <span className="sidebar-icon">
              {item.icon}
            </span>

            <span>
              {item.label}
            </span>
          </NavLink>
        ))}

      </nav>

      <div className="sidebar-spacer"></div>

      <div className="developer-mode-card">

        <div className="developer-mode-icon">
          ⚡
        </div>

        <div>
          <div className="developer-mode-title">
            Developer Mode
          </div>

          <div className="developer-mode-status">
            Environment active
          </div>
        </div>

      </div>

      <div className="sidebar-bottom">

        <NavLink
          to="/app/settings"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? 'active' : ''}`
          }
        >
          <span className="sidebar-icon">
            ⚙
          </span>

          <span>
            Settings
          </span>
        </NavLink>

      </div>

    </aside>
  )
}

export default Sidebar

