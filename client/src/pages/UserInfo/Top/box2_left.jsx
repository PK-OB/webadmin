import React from 'react';
import './stylesheet/box2_left.css';

/**
 * TOP > 우측 사용자 상세 (좌측 리스트 선택 반영)
 * props
 *  - user: { id, nickname, joinDate, idText, pwText, rrn, addr1, addr2, zip, photoUrl }
 *  - onClickEdit()
 */
const TopBox2Left = ({ user, onClickEdit }) => {
  console.log(user)
  if (!user) {
    return (
      <div className="topb2l topb2l-empty">
        좌측에서 회원을 선택하세요.
      </div>
    );
  }

  return (
    <div className="topb2l">
      <div className="topb2l-header">
        <div
          className="topb2l-avatar"
          style={user.photoUrl ? { backgroundImage: `url(${user.photoUrl})` } : {}}
        />
        <div className="topb2l-title">
          <span className="label">닉네임 :</span>
          <span className="name">{user.nickname}</span>
          <button className="pill" onClick={onClickEdit}>회원정보 수정</button>
        </div>
      </div>

      <div className="topb2l-grid">
        <div className="row">
          <div className="key">가입날짜</div>
          <div className="val">{user.joinDate}</div>
        </div>
        <div className="row">
          <div className="key">회원 ID</div>
          <div className="val">{user.id}</div>
        </div>
        {/* <div className="row">
          <div className="key">비밀번호</div>
          <div className="val">{user.pwText}</div>
        </div> */}
        {/* <div className="row">
          <div className="key">주민번호</div>
          <div className="val">{user.rrn}</div>
        </div> */}
        <div className="row">
          <div className="key">집 주소</div>
          <div className="val">
            {user.addr1}<br/>{user.addr2}
          </div>
        </div>
        <div className="row">
          <div className="key">우편번호</div>
          <div className="val">{user.zipCode}</div>
        </div>
      </div>
    </div>
  );
};

export default TopBox2Left;
