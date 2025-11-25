import React from 'react';
import './stylesheet/box1.css';

const TopBox1 = ({ users = [], selectedId, onSelect }) => {
  if (!users.length) {
    return <div className="tb1 tb1-empty">표시할 회원이 없습니다.</div>;
  }

  return (
    <div className="tb1">
      {users.map((u) => {
        const idStr = String(u.id);
        return (
          <button
            key={idStr}
            type="button"
            className={`tb1-item ${String(selectedId) === idStr ? 'is-active' : ''}`}
            onClick={() => onSelect?.(u)}
          >
            <div className="tb1-avatar" />
            <div className="tb1-texts">
              <div className="tb1-name">{u.name}</div>
              <div className="tb1-addr">{u.addr1}</div>
              <div className="tb1-addr">{u.addr2}</div>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default TopBox1;