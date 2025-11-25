import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import HeaderItem from './Sections/HeaderItem'
import './stylesheet/Header.css'
import Mark from '../../assets/icons/Mark'

const Header = () => {
  const [menu, setMenu] = useState(false)

  const handleMenuToggle = () => {
    setMenu(!menu)
  }

  return (
    <div className="header-container">
      {/* Logo */}
      <div className="header-logo-container">
        <Link to="/" className="header-logo" aria-label="AI Keeper Home">
          <Mark />
          AI Keeper
        </Link>
      </div>

      {/* Menu Button for Small Screens */}
      {/* <div className="menu-toggle">
          <button onClick={handleMenuToggle} aria-expanded={menu}>
            {menu ? '-' : '+'}
          </button>
        </div> */}

      {/* Large Header for larger screens */}
      <div className="large-header">
        <HeaderItem />
      </div>

      <div className="small-header">{menu && <HeaderItem mobile />}</div>
    </div>
  )
}

export default Header
