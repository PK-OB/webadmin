// import React from 'react'
// import './stylesheet/index.css'
// import { NavLink } from 'react-router-dom';

// const links = [
//   { path: '/', label: '전체 페이지', end: true },
//   { path: '/farminfo', label: '농장 정보(지도)' },
//   { path: '/userinfo', label: '회원정보' },
//   { path: '/about', label: '문의사항' },
// ];

// const About = () => {
//   return (
//     <div className='AboutPage'>
//       <div className='leftBox'>
//         {links.map(link => (
//           <NavLink
//             key={link.path}
//             to={link.path}
//             end={link.end}
//             className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
//           >
//             {link.label}
//           </NavLink>
//         ))}
//       </div>

//       <div className="Main">
//         <div className='aboutTitle'>
//           <p>문의사항 통계요약</p>
//         </div >

//         <div className='aboutCard'>
//           <div className='aboutcard'>
//             <p>어플 문의</p>
//             <p>0건</p>
//           </div>
//           <div className='aboutcard'>
//             <p>기기 문의</p>
//             <p>0건</p>
//           </div>
//           <div className='aboutcard'>
//             <p>서비스 문의</p>
//             <p>0건</p>
//           </div>
//           <div className='aboutcard'>
//             <p>기타 문의</p>
//             <p>0건</p>
//           </div>
//         </div>

//       </div>
//     </div>
//   )
// }

// export default About;


import React from 'react'
import './stylesheet/index.css'
import { NavLink } from 'react-router-dom';

const links = [
  { path: '/', label: '전체 페이지', end: true },
  { path: '/farminfo', label: '농장 정보(지도)' },
  { path: '/userinfo', label: '회원정보' },
  { path: '/about', label: '문의사항' },
];

const About = () => {
  return (
    <div className='AboutPage'>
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
        <div className='aboutTitle'>
          <p>문의사항 통계요약</p>
        </div >

        <div className='aboutCard'>
          <div className='aboutcard'>
            <p className="about-type">어플문의</p>
            <p className="about-count">0건</p>
          </div>
          <div className='aboutcard'>
            <p className="about-type">기기문의</p>
            <p className="about-count">0건</p>
          </div>
          <div className='aboutcard'>
            <p className="about-type">서비스문의</p>
            <p className="about-count">0건</p>
          </div>
          <div className='aboutcard'>
            <p className="about-type">기타문의</p>
            <p className="about-count">0건</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default About;
