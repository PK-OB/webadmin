import React from 'react';
import './index.css';
import { NavLink } from 'react-router-dom';

const links = [
  { path: '/', label: '전체 페이지', end: true },
  { path: '/farminfo', label: '농장 정보(지도)' },
  { path: '/userinfo', label: '회원정보' },
  { path: '/about', label: '문의사항' },
];


const FarmInfo = () => {
  return (
    <div className='FarmInfoPage'>
          <div className='leftBox'>
            {links.map(link => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.end}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {link.label}
              </NavLink>
            ))}
          </div>
    
          <div className="Main">
            <div className='FormInfoTitle'>
              <p>농장정보</p>
            </div>

            <div className='map'>
              <p className='map_info'>지도 영역</p>
            </div>
          </div>
        </div>
  );
};

export default FarmInfo;