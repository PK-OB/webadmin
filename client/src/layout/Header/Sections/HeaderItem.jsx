import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { logoutUser } from '../../../redux/thunkFunctions'
import { FaBell } from "react-icons/fa";
import './stylesheet/HeaderItem.css'

const routes = [
  { to: '/login', name: '로그인', auth: false },
  { to: '/logout', name: '로그아웃', auth: true },
  {
    to: '',
    name: '알람',
    auth: true,
    icon: <FaBell style={{ fontSize: '1.7rem' }} />,
  },
]

const HeaderItem = ({ mobile }) => {
  const isAuth = useSelector((state) => state.Admin?.isAuth)
  const alarm = useSelector((state) => state.Admin?.userData?.alarm)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleLogout = () => {
    dispatch(logoutUser()).then(() => {
      navigate('/login')
    })
  }

  return (
    <ul className={`header-item-container ${mobile ? 'mobile' : ''}`}>
      {routes.map(({ to, name, auth, icon }, index) => {
        if (isAuth !== auth) return null

        if (name === '로그아웃') {
          return (
            <li key={name} className="menu">
              <Link onClick={handleLogout}>{name}</Link>
            </li>
          )
        } else if (icon) {
          return (
            <li key={name} className="menu">
              <Link to={to}>
                {icon}
                <span className="bell-icon">{alarm?.length}</span>
              </Link>
            </li>
          )
        } else {
          return (
            <li key={name} className="menu">
              <Link to={to}>{name}</Link>
            </li>
          )
        }
      })}
    </ul>
  )
}

export default HeaderItem
