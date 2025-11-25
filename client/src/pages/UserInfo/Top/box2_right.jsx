import React from 'react';
import './stylesheet/box2_right.css';

/**
 * TOP > 가운데 왼쪽 카드: 농장정보
 */
const TopBox2Right = ({
  ownerName = '건국이',
  onEdit,
  tabs = ['A 농장', 'B 농장', 'C 농장'],
  activeTab = 0,
  onChangeTab,
  addr1 = '충청북도 충주시 충원대로 123',
  addr2 = '(단월동, 고구마보호농장)',
  mapImg,
  onClickMap,
}) => {
  return (
    <div className="tbr">
      <div className="tbr-head">
        <h3 className="tbr-title">{ownerName}님의 농장정보</h3>
        <button type="button" className="tbr-pill" onClick={onEdit}>농장정보 수정</button>
      </div>

      <div className="tbr-tabs">
        {tabs.map((t, i) => (
          <button
            key={t}
            type="button"
            className={`tbr-tab ${i === activeTab ? 'is-active' : ''}`}
            onClick={() => onChangeTab?.(i)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="tbr-addr">
        <div className="tbr-addr1">{addr1}</div>
        <div className="tbr-addr2">{addr2}</div>
      </div>

      <div className="tbr-map-wrap">
        <div
          className="tbr-map"
          style={{
            backgroundImage: mapImg
              ? `url(${mapImg})`
              : 'linear-gradient(135deg,#eaf1ee,#dfe9e4)',
          }}
        />
      </div>

      <button type="button" className="tbr-link" onClick={onClickMap}>
        확대해서보기
      </button>
    </div>
  );
};

export default TopBox2Right;
