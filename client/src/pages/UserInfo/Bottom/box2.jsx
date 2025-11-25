import React, { useMemo, useState } from 'react';
import './stylesheet/box2.css';

const BottomBox2 = ({
  selectedBird = {
    name: '까마귀',
    total: 96,
    hourly: [
      { slot: '08~09시', value: 43 },
      { slot: '20~21시', value: 32 },
      { slot: '15~16시', value: 15 },
      { slot: '13~14시', value: 3 },
      { slot: '21~22시', value: 3 },
    ],
    rank: [
      { name: '까마귀', value: 67 },
      { name: '까치', value: 63 },
      { name: '멧돼지', value: 48 },
      { name: '고라니', value: 32 },
    ],
    sounds: [
      { name: '총소리', value: 1 },
      { name: '잡음', value: 3 },
      { name: '경보음', value: 2 },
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
  },
  onFilter,
}) => {
  const maxRank = useMemo(
    () => Math.max(1, ...selectedBird.rank.map(r => r.value)),
    [selectedBird]
  );
  const rankSum = useMemo(
    () => selectedBird.rank.reduce((a, b) => a + b.value, 0),
    [selectedBird]
  );
  const ratio = rankSum ? Math.round(((selectedBird.rank[0]?.value || 0) / rankSum) * 100) : 0;

  const [activeHour, setActiveHour] = useState(null);
  const maxHourly = useMemo(
    () => Math.max(1, ...selectedBird.hourly.map(h => h.value)),
    [selectedBird]
  );

  const currentSounds = useMemo(() => {
    if (activeHour && selectedBird.hourlySounds?.[activeHour]) return selectedBird.hourlySounds[activeHour];
    return selectedBird.sounds;
  }, [activeHour, selectedBird]);

  const soundTotal = useMemo(() => currentSounds.reduce((a, b) => a + b.value, 0), [currentSounds]);

  const soundStops = useMemo(() => {
    if (!soundTotal) return 'transparent 0 360deg';
    const colors = ['#6a8f81', '#b9c7c2', '#9fb3ac', '#cfdad6'];
    let acc = 0;
    return currentSounds.map((s, i) => {
      const deg = (s.value / soundTotal) * 360;
      const from = acc;
      const to = acc + deg;
      acc = to;
      return `${colors[i % colors.length]} ${from}deg ${to}deg`;
    }).join(', ');
  }, [currentSounds, soundTotal]);

  return (
    <div className="bb2">
      <div className="bb2-header">
        <div className="bb2-title">{selectedBird.name} 탐지 기록</div>
        <div className="bb2-actions">
          <button className="bb2-btn" onClick={() => onFilter?.('yesterday')}>어제</button>
          <button className="bb2-btn is-active" onClick={() => onFilter?.('today')}>오늘</button>
          <button className="bb2-btn" onClick={() => onFilter?.('pick')}>날짜 선택</button>
          <button className="bb2-btn" onClick={() => onFilter?.('view')}>기록 보기</button>
        </div>
      </div>

      {/* 상단: 도넛 + 순위 */}
      <div className="bb2-top-card">
        <div className="bb2-top-left">
          <div className="bb2-card-title">전체에서 탐지된 비율</div>
          <div className="bb2-donut-wrap">
            <div
              className="bb2-donut-graph"
              style={{ background: `conic-gradient(#6a8f81 0 ${ratio * 3.6}deg, #e9edeb ${ratio * 3.6}deg 360deg)` }}
            >
              <div className="bb2-donut-hole">
                <div className="bb2-donut-value">{ratio}%</div>
                {/* ⬇ 도넛 내부 캡션 추가 */}
                <div className="bb2-donut-caption">전체에서<br/>탐지된 비율</div>
              </div>
            </div>
          </div>
        </div>

        <div className="bb2-top-right">
          {/* ⬇ 도넛 상단에 맞추기 위해 살짝 아래로 내림 */}
          <div className="bb2-card-title bb2-rank-title">탐지 순위</div>
          <div className="bb2-bars">
            {selectedBird.rank.map((r, i) => (
              <div key={r.name} className="bb2-bar-row">
                <div className="bb2-bar-label">
                  <span className="bb2-rank-order">{i + 1}위</span>{' '}
                  <span className="bb2-rank-name">{r.name}</span>
                </div>
                <div className="bb2-bar-track">
                  <div
                    className={`bb2-bar-fill i${i}`}
                    style={{ width: `${(r.value / maxRank) * 100}%` }}
                  />
                </div>
                <div className="bb2-bar-value">{r.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 하단: 시간대 + 소리 도넛 */}
      <div className="bb2-bottom-card">
        <div className="bb2-hourly">
          <div className="bb2-card-title">
            {selectedBird.name} <span className="bb2-strong">총 {selectedBird.total}회</span> 탐지
          </div>
          <div className="bb2-hourly-list">
            {selectedBird.hourly.map(h => {
              const active = activeHour === h.slot;
              return (
                <button
                  type="button"
                  key={h.slot}
                  className={`bb2-hour-row ${active ? 'is-active' : ''}`}
                  onClick={() => setActiveHour(active ? null : h.slot)}
                >
                  <div className="bb2-hour-slot">
                    {h.slot}
                    {active && <span className="bb2-hour-chip">선택</span>}
                  </div>
                  <div className="bb2-hour-track">
                    <div className="bb2-hour-fill" style={{ width: `${(h.value / maxHourly) * 100}%` }} />
                  </div>
                  <div className="bb2-hour-value">{h.value}회</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bb2-sound">
          <div className="bb2-card-title">
            탐지에 사용된 소리
            {activeHour ? <span className="bb2-sub"> — {activeHour}</span> : <span className="bb2-sub"> — 전체</span>}
          </div>
          <div className="bb2-sound-wrap">
            <div className="bb2-sound-donut" style={{ background: `conic-gradient(${soundStops})` }}>
              <div className="bb2-sound-hole">
                <div className="bb2-sound-total">{soundTotal}</div>
                <div className="bb2-sound-caption">총 사용</div>
              </div>
            </div>

            <ul className="bb2-legend">
              {currentSounds.map((s, i) => (
                <li key={s.name} className={`bb2-legend-item i${i}`}>
                  <span className="bb2-legend-dot" />
                  <span className="bb2-legend-name">{s.name}</span>
                  <span className="bb2-legend-val">{s.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="bb2-footnote">모든 탐지 정보는 00시 기준으로 집계됩니다.</div>
    </div>
  );
};

export default BottomBox2;
