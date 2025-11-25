import React, { useState } from 'react'
import { NavLink } from 'react-router-dom'
import AnimalData from './Sections/AnimalData'
import RegionData from './Sections/RegionData'
import Activate from './Sections/Activate'
import Sensor from './Sections/Sensor'
import DetailAnimalData from './Sections/DetailData/DetailAnimalData'
import DetailRepellentSound from './Sections/DetailData/DetailRepellentSound'
import RepellentStatistics from './Sections/RealTimeStatistics/RepellentStatistics'
import FarmState from './Sections/FarmState'
import Position from './Sections/Position'
import './stylesheet/index.css'

const links = [
  { path: '/', label: '전체 페이지' },
  { path: '/farminfo', label: '농장 정보(지도)' },
  { path: '/userinfo', label: '회원정보' },
  { path: '/about', label: '문의사항' },
]

const Home = () => {
  const [selectRegion, setSelectRegion] = useState('충청북도')

  return (
    <div className="HomePage">
      <div className="leftBox">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.end} // 루트만 정확히 일치하도록
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {link.label}
          </NavLink>
        ))}
      </div>

      {/* 가운데 박스 */}
      <div className="middleBox">
        {/* 상단 고정 제목 */}
        <FarmState />

        {/* 스크롤 가능한 부분 */}
        <div className="middle-scroll">
          <div className="region-title">
            <p>{selectRegion}</p>
          </div>

          <div className="map">
            <div className="map-data">
              <Position setSelectRegion={setSelectRegion} />
            </div>
            <div className="detail-map-data">
              <DetailAnimalData regionName={selectRegion} />
              <DetailRepellentSound regionName={selectRegion} />
            </div>
          </div>

          <div className="chartSection">
            <Sensor />
            <AnimalData />
            {/* <RegionData /> */}
            <RegionData regionName={selectRegion} />
            {/* <Activate /> */}
            <Activate regionName={selectRegion} />
          </div>
        </div>
      </div>

      {/* 오른쪽 박스 */}
      <div className="rightBox">
        {/* 상단 고정 제목 */}
        <div className="detection-info-status">실시간 탐지 현황</div>

        {/* 스크롤 가능한 부분 */}
        <div className="right-scroll">
          <RepellentStatistics />
        </div>
      </div>
    </div>

  )
}

export default Home