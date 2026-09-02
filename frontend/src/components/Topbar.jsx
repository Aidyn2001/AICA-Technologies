import { useNavigate } from 'react-router-dom'

import { logout } from '../auth'


function Topbar() {
  const navigate = useNavigate()


  const handleLogout = () => {

    logout()

    navigate('/login')
  }


  return (
    <header className="topbar">

      <div className="topbar-left">

        <div className="breadcrumb">

          <span>
            AICA
          </span>

          <span className="breadcrumb-divider">
            /
          </span>

          <strong>
            Overview
          </strong>

        </div>

      </div>


      <div className="topbar-right">

        <button
          type="button"
          className="topbar-search"
          onClick={() =>
            alert(
              'Global search coming soon.'
            )
          }
        >

          <span>
            ⌕
          </span>

          <span>
            Search
          </span>

          <kbd>
            /
          </kbd>

        </button>


        <button
          type="button"
          className="notification-button"
          onClick={() =>
            alert(
              'No new notifications.'
            )
          }
        >

          ◌

          <span className="notification-dot"></span>

        </button>


        <div className="profile">

          <div className="profile-avatar">
            A
          </div>


          <div className="profile-info">

            <div className="profile-name">
              Aidyn
            </div>

            <div className="profile-role">
              Administrator
            </div>

          </div>


          <button
            type="button"
            className="profile-menu"
            onClick={handleLogout}
            title="Sign out"
          >
            ↪
          </button>

        </div>

      </div>

    </header>
  )
}


export default Topbar
