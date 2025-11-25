import React from 'react';
import './stylesheet/box3.css';

/**
 * props
 * - farmName?: string                   // 제목에 표시할 농장 이름
 * - inquiries?: string[]                // 문의사항 목록 (최대 3개 정도 가정)
 * - logs?: { time: string, text: string }[]   // 실시간 통계 로그
 */
const BottomBox3 = ({
  farmName = '건국농장',
  inquiries = ['- 문의사항 없음 -', '- 문의사항 없음 -', '- 문의사항 없음 -'],
  logs = [
    { time: '04:32', text: '잡음을 사용했습니다' },
    { time: '05:26', text: '총소리를 사용했습니다' },
    { time: '06:12', text: '잡음을 사용했습니다' },
    { time: '06:31', text: '총소리를 사용했습니다' },
  ],
}) => {
  return (
    <div className="bb3">
      {/* 문의사항 */}
      <section className="bb3-section">
        <h3 className="bb3-title">{farmName}님의 문의사항</h3>
        <div className="bb3-cards">
          {inquiries.map((q, idx) => (
            <div key={idx} className="bb3-card">
              {q}
            </div>
          ))}
        </div>
      </section>

      {/* 실시간 통계 */}
      <section className="bb3-section">
        <h3 className="bb3-title">실시간 통계</h3>
        <ul className="bb3-feed">
          {logs.map((log, idx) => (
            <li key={idx} className="bb3-feed-item">
              <span className="bb3-feed-time">{log.time}</span>
              <span className="bb3-feed-sep">|</span>
              <span className="bb3-feed-text">{log.text}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default BottomBox3;
