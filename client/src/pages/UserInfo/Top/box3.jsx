import React from 'react';
import './stylesheet/box3.css';

const TopBox3 = ({
  title = '농장보유 기기정보',
  devices,
  farms
}) => {
  // farms -> devices 형태 변환
  const transformDevices = Array.isArray(farms) && farms.length > 0
    ? farms.map(f => ({
        place: f.name || "이름 없음",
        model: f.farm_type ? `유형: ${f.farm_type}` : '농장',   // 🔧 오타 수정
        serial: f.gateway_id != null ? String(f.gateway_id) : (f.address || '정보 없음'),
      }))
    : [];

  const list = (Array.isArray(devices) && devices.length > 0) ? devices : transformDevices;

  return (
    <div className="tb3">
      <h3 className="tb3-title">{title}</h3>

      {(!list || list.length === 0) ? (
        <div className="tb3-empty">표시할 기기/농장 정보가 없습니다.</div>
      ) : (
        <div className="tb3-list">
          {list.map((d, i) => (
            <div key={`${d.place || 'item'}-${i}`} className="tb3-row">
              <div className="tb3-col tb3-col-place">{d.place || '-'}</div>
              <div className="tb3-col tb3-col-desc">
                <div className="tb3-desc-line">{d.model || '-'}</div>
                <div className="tb3-desc-line sub">
                  {d.serial ? `기기번호 ${d.serial}` : '정보 없음'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TopBox3;