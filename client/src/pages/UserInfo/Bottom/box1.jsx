import React, { useMemo, useRef, useState } from 'react';
import './stylesheet/box1.css';
import { CiCircleChevLeft, CiCircleChevRight } from 'react-icons/ci';

// 날짜 유틸
const KDAY = ['일', '월', '화', '수', '목', '금', '토'];
const toYMD = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`; // <input type="date"> value
};
const fromYMD = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(y, m - 1, d);
  t.setHours(0, 0, 0, 0);
  return t;
};
const fmtKDate = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const day = KDAY[d.getDay()];
  return `${y}.${m}.${dd} (${day})`;
};
const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  x.setHours(0, 0, 0, 0);
  return x;
};
const isAfter = (a, b) => a.getTime() > b.getTime();



const BottomBox1 = ({
  correntDate,
  onChangeDate,

  // dateText = '2024.07.24 (수)',
  farm = {
    name: '건국농장',
    addr1: '충청북도 충주시 충원대로 123',
    addr2: '단월동, 고구마보호농장',
  },
  tabs = ['A 농장', 'B 농장', 'C 농장'],
  activeTab = 0,
  devices = [
    { no: 1, time: '30분' },
    { empty: true },
    { empty: true },
    { empty: true },
  ],
  birds = [
    { name: '까마귀', count: 67, delta: '+20회 증가(전날대비)', trend: 'up' },
  ],
  onPrevDate,
  onNextDate,
  onClickRow,
  onClickTab,
}) => {
   // 오늘(자정 기준)
    const today = useMemo(() => {
      const t = new Date();
      t.setHours(0, 0, 0, 0);
      return t;
    }, []);

    // 내부/외부 컨트롤 모두 지원
    const [innerDate, setInnerDate] = useState(today);

    const date = correntDate ?? innerDate;

    const setDate = (next) => {
      const nextClamped = isAfter(next, today) ? today : next;
      // 부모가 제어 중이면 콜백만 호출
      onChangeDate?.(nextClamped);
      if (!correntDate) setInnerDate(nextClamped);
    };

    const onPrev = () => {
      setDate(addDays(date, -1));
      onPrevDate?.(date);
    };
    const onNext = () => {
      const next = addDays(date, +1);
      if (!isAfter(next, today)) {
        setDate(next);
        onNextDate?.(date);
      }
    };

    const dateText = fmtKDate(date);
    const rightDisabled = isAfter(date, today) || date.getTime() === today.getTime();

    // 캘린더 (네이티브 date input)
    const inputRef = useRef(null);
    const openPicker = () => {
      const el = inputRef.current;
      if (!el) return;
      // 최신 브라우저는 showPicker 지원
      if (typeof el.showPicker === 'function') el.showPicker();
      else el.click();
    };
    const onPick = (e) => {
      if (!e.target.value) return;
      setDate(fromYMD(e.target.value));
    };


  return (
    
    <div className="bb1">
      {/* 타이틀/날짜 네비 */}
      <div className="bb1-title-row">
        <div className="bb1-title">농장조수정보</div>
        <div className="bb1-date-nav">
          <button className="bb1-icon-btn" onClick={onPrev} aria-label="이전 날짜">
            <CiCircleChevLeft />
          </button>
          {/* 날짜 텍스트 클릭 → 캘린더 오픈 */}
          <button type="button" className="bb1-date-text" onClick={openPicker} aria-label="날짜 선택">
            {dateText}
          </button>

          <button
            className={`bb1-icon-btn ${rightDisabled ? 'is-disabled' : ''}`}
            onClick={onNext}
            disabled={rightDisabled}
            aria-label="다음 날짜"
          >
            <CiCircleChevRight />
          </button>

          {/* 숨겨진 date input (캘린더) */}
          <input
            ref={inputRef}
            type="date"
            className="bb1-date-input"
            max={toYMD(today)}
            value={toYMD(date)}
            onChange={onPick}
          />
        </div>
      </div>

      {/* 농장 카드 */}
      <div className="bb1-farm-card">
        <div className="bb1-avatar" />
        <div className="bb1-farm-info">
          <div className="bb1-farm-name">{farm.name}</div>
          <div className="bb1-farm-addr">{farm.addr1}</div>
          <div className="bb1-farm-addr">{farm.addr2}</div>
        </div>
      </div>

      {/* 탭 */}
      <div className="bb1-tabs">
        {tabs.map((t, i) => (
          <button
            key={t}
            className={`bb1-tab ${i === activeTab ? 'is-active' : ''}`}
            onClick={() => onClickTab?.(i)}
          >
            {t}
          </button>
        ))}
      </div>

      {/* 기기 칩 */}
      <div className="bb1-device-chips">
        {devices.map((d, idx) =>
          d?.empty ? (
            <div key={idx} className="bb1-chip bb1-chip-empty" />
          ) : (
            <div key={idx} className="bb1-chip">
              <p className="bb1-chip-no">{d.no}번</p>
              <p className="bb1-chip-meta">최근 탐지</p>
              <p className="bb1-chip-meta bb1-strong">{d.time}</p>
            </div>
          )
        )}
      </div>

      {/* 리스트 헤더 */}
      <div className="bb1-list-header">
        <div className="bb1-today">오늘 탐지된 조류</div>
        <button className="bb1-link-btn">+ 통계분석 자세히 보기</button>
      </div>

      {/* 탐지 리스트 */}
      <div className="bb1-list">
        {birds.map((b, i) => (
          <div className="bb1-row" key={i}> 
          {/* onClick={() => onClickRow?.(b)} */}
            <div className="bb1-bird">{b.name}</div>
            <div className="bb1-count">{b.count}회</div>
            <div className={`bb1-delta ${b.trend === 'down' ? 'down' : 'up'}`}>
              {b.delta}
            </div>
            <div className="bb1-sparkline" />
            <div className="bb1-row-chevron">
              <CiCircleChevRight />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BottomBox1;
