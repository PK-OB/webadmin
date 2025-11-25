import React, { useState, useEffect } from 'react'
import axiosInstance from '../../../utils/axios'
import './stylesheet/FarmState.css'

const FarmState = () => {
  const [farmInfo, setFarmInfo] = useState({})

  useEffect(() => {
    const getData = async () => {
      try {
        const response = await axiosInstance.get('/api/v2/farm/state')

        const farmStateData = response.data.data
        // setState로 데이터 넘겨주기
        setFarmInfo(farmStateData)
      } catch (err) {
        console.error(err)
      }
    }
    getData()
  }, []) // 의존성 배열을 빈 배열로 설정해서 처음에만 실행되도록 함

  return (
    <div className="farmState">
      <p className="state-title">전국 지역 농장 현황</p>
      <div className="green-box">
        <div className="border-box">
          <p className="semi-title">총 농장개수</p>
          <p className="total-farm">{farmInfo.total_farm}개</p>
        </div>
        <div className="border-box">
          <p className="semi-title">총 탐지 수</p>
          <p className="total-farm">{farmInfo.detection_num}회</p>
        </div>
        <div className="border-box">
          <p className="semi-title">총 기기 수</p>
          <p className="total-farm">{farmInfo.total_devices}개</p>
        </div>
        <div className="border-box">
          <p className="semi-title">총 회원 수</p>
          <p className="total-farm">{farmInfo.total_user}명</p>
        </div>
      </div>
    </div>
  )
}

export default FarmState
