import React, { useMemo, useState, useEffect } from 'react';
import './stylesheet/userInfo.css';
import { NavLink } from 'react-router-dom';
import { CiSearch } from 'react-icons/ci';
import axiosInstance from '../../utils/axios';

import TopBox1 from './Top/box1';
import TopBox2Left from './Top/box2_left';
import TopBox2Right from './Top/box2_right';
import TopBox3     from './Top/box3';

import BottomBox1 from './Bottom/box1';
import BottomBox2 from './Bottom/box2';
import BottomBox3 from './Bottom/box3';

const links = [
  { path: '/', label: '전체 페이지', end: true },
  { path: '/farminfo', label: '농장 정보(지도)' },
  { path: '/userinfo', label: '회원정보' },
  { path: '/about', label: '문의사항' },
];

// 서버 MemberWithFarms 불러온 후 UI 반환
function adaptMember(m) {
  // 첫 농장 주소를 aadr1/addr2로 분리(없으면 기본값)
  const firstFarm = m?.farms?.[0] || null;
  const address = firstFarm?.address || '';

  let addr1 = address;
  let addr2 = '';
  if (address.includes('(')) {
    const i = address.indexOf('(');
    if (i > -1) {
      addr1 = address.slice(0, i).trim();
      addr2 = address.slice(i).trim();
    }
  }

  return {
    id: String(m.id),
    name: m.name,
    nickname: m.name,
    addr1: addr1 || "주소 미등록",
    addr2: addr2 || "상세주소 없음",
    joinedAt: '-',
    zipCode: '-',
    homeAddr1: addr1 || '-',
    homeAddr2: addr2 || '-',
    avatar: '',
    farms: m.farms || []
  };
}

function makeBottom1FromUser(user) {
  // 유저마다 숫자가 달라 보이도록 간단히 시드
  const seed = parseInt(user.id.replace(/\D/g, ''), 10) || 1;
  const base = 60 + seed * 3;

  return {
    farm: {
      name: `${user.name} 농장`,
      addr1: user.addr1,
      addr2: user.addr2.replace(/[()]/g, ''), // 괄호 제거
    },
    tabs: ['A 농장', 'B 농장', 'C 농장'],
    devices: [
      { no: 1, time: `${20 + seed}분` },
      { empty: true },
      { empty: true },
      { empty: true },
    ],
    birds: [
      {
        name: '까마귀',
        count: base,
        delta: seed % 2 ? `+${10 + seed}회 증가(전날대비)` : `-${8 + seed}회 감소(전날대비)`,
        trend: seed % 2 ? 'up' : 'down',
      },
      {
        name: '까치',
        count: base - 4,
        delta: `-${3 + seed}회 감소(전날대비)`,
        trend: 'down',
      },
      {
        name: '멧돼지',
        count: base - 15,
        delta: `+${5 + (seed % 4)}회 증가(전날대비)`,
        trend: 'up',
      },
      {
        name: '고라니',
        count: base - 28,
        delta: `-${6 + (seed % 3)}회 감소(전날대비)`,
        trend: 'down',
      },
    ],
  };
}

function UserInfo() {
  // 검색
  const [q, setQ] = useState('');

  // 유저 정보 객체
  const [members, setMembers] = useState([]);

  // TOP 좌측에서 선택된 회원
  const [selectedUser, setSelectedUser] = useState(null);

  // BOTTOM box2(상세 그래프)의 선택 종
  const [selectedBird, setSelectedBird] = useState(null);

  useEffect(() => {
    let alive = true;
    const fetchUserInfo = async () => {
      try {
        const response = await axiosInstance.get(`/api/v2/userinfo/user_info`, 
          { params: { limit: 100, offset: 0 } });
        if (!alive) return;
        const data = response?.data ?? [];
        setMembers(Array.isArray(data) ? data : []);
        if (data.length) setSelectedUser(adaptMember(data[0]))
      } catch (err) {
          if (!alive) return;
      }
    }
    fetchUserInfo(); // 유저정보 호출
    return () => { alive = false; }
  }, [])

  // 서버 데이터를 UI 리스트로 변환
  const uiUsers = useMemo(() => members.map(adaptMember), [members])

  // 검색어로 좌측 리스트 필터링
  const filteredUsers = useMemo(() => {
    const keyword = q.trim();
    if (!keyword) return uiUsers;
    return uiUsers.filter(u => (u.name || '').includes(keyword));
  }, [q, uiUsers]);

  // 선택된 유저에 따라 BOTTOM box1에 내려줄 데이터
  const bottom1Data = useMemo(() => {
    return selectedUser ? makeBottom1FromUser(selectedUser) : null;
  }, [selectedUser]);

  // box1의 조류 행 클릭 → box2에 상세 세팅
  const buildSelectedBirdDetail = (row) => {
    const name = row?.name || '까마귀';
    return {
      name,
      total: 96,
      hourly: [
        { slot: '08~09시', value: 43 },
        { slot: '20~21시', value: 32 },
        { slot: '15~16시', value: 15 },
        { slot: '13~14시', value: 3 },
        { slot: '21~22시', value: 3 },
      ],
      rank: [
        { name, value: 67 },
        { name: '까치', value: 63 },
        { name: '멧돼지', value: 48 },
        { name: '고라니', value: 32 },
      ],
      sounds: [
        { name: '총소리', value: 1 },
        { name: '잡음', value: 25 },
        { name: '경보음', value: 3 },
        { name: '기타', value: 0 },
      ],
      hourlySounds: {
        '08~09시': [
          { name: '총소리', value: 1 },
          { name: '잡음', value: 21 },
          { name: '경보음', value: 0 },
          { name: '기타', value: 0 },
        ],
        '20~21시': [
          { name: '총소리', value: 0 },
          { name: '잡음', value: 11 },
          { name: '경보음', value: 1 },
          { name: '기타', value: 0 },
        ],
        '15~16시': [
          { name: '총소리', value: 0 },
          { name: '잡음', value: 4 },
          { name: '경보음', value: 0 },
          { name: '기타', value: 0 },
        ],
        '13~14시': [
          { name: '총소리', value: 0 },
          { name: '잡음', value: 1 },
          { name: '경보음', value: 0 },
          { name: '기타', value: 0 },
        ],
        '21~22시': [
          { name: '총소리', value: 0 },
          { name: '잡음', value: 1 },
          { name: '경보음', value: 0 },
          { name: '기타', value: 0 },
        ],
      },
    };
  };

  // TOP 좌측에서 유저 선택 시: 좌측/우측 반영 + BOTTOM 초기화
  // const handleSelectUser = (u) => {
  //   setSelectedUser(u);
  //   setSelectedBird(null); // box2 초기화
  // };

  // 여러 개 테스트 - box1 스크롤 가능하도록
  // const birdsMock = Array.from({ length: 20 }, (_, i) => ({
  //   name: i % 2 ? '까치' : '까마귀',
  //   count: 50 + i,
  //   delta: (i % 3 ? '+ ' : '- ') + (5 + (i % 7)) + '회 ' + (i % 3 ? '증가' : '감소') + '(전날대비)',
  //   trend: i % 3 ? 'up' : 'down',
  // }));

  return (
    <div className="UserInfoPage">
      <div className="leftBox">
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
        <div className="userSearchRow">
          <div className="userSearch">회원 정보 관리</div>
          <div className="userSearchBox">
            <CiSearch className="userSearchIcon" />
            <input
              className="userSearchInput"
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="원하는 회원 이름을 직접 검색해주세요"
            />
          </div>
        </div>

        <div className="TOP">
          <div className="box1">
            <TopBox1
              users={filteredUsers}
              selectedId={selectedUser?.id}
              onSelect={(u) => { setSelectedUser(u); setSelectedBird(null); }}
            />
          </div>

          <div className="box2">
            <div className="box2Left">
              {selectedUser && <TopBox2Left user={selectedUser} />}
            </div>
            
            <div className="box2Right">
              {selectedUser && (
                <TopBox2Right
                  ownerName={selectedUser.name}
                  addr1={selectedUser.addr1}
                  addr2={selectedUser.addr2}
                  tabs={selectedUser.farms?.length ? selectedUser.farms.map(f => f.name || '농장') : ['A 농장','B 농장','C 농장']}
                  activeTab={0}
                  onChangeTab={() => {}}
                  onEdit={() => {}}
                  onClickMap={() => {}}
                />
              )}
            </div>
          </div>

          <div className="box3">
            {selectedUser && (
              <TopBox3
                title='보유 농장 기기'
                farms={selectedUser.farms}
              />
            )}
          </div>

        </div>
        
        <div className="BOTTOM">
          <div className="box1">
            {selectedUser && bottom1Data && (
              <BottomBox1
                key={selectedUser.id}
                farm={bottom1Data.farm}
                tabs={bottom1Data.tabs}
                devices={bottom1Data.devices}
                birds={bottom1Data.birds}
                onClickRow={(row) => setSelectedBird(buildSelectedBirdDetail(row))}
              />
            )}
          </div>

          {/* 여러 개 테스트 - 스크롤 가능하도록 */}
          {/* <div className="box1">
            <BottomBox1 birds={birdsMock} />
          </div> */}

          <div className="box2">
            {/* ✅ 선택된 종이 없으면 box2가 내부 더미 데이터로 표시, 있으면 그걸로 표시 */}
            <BottomBox2 selectedBird={selectedBird ?? undefined} />
          </div>

          <div className="box3">
            <BottomBox3 farmName={`${selectedUser?.name ?? ''} 농장`} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserInfo;