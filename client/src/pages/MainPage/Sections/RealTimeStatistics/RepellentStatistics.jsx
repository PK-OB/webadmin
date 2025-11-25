import React from 'react'
import Day from './Day'
import Month from './Month'
import "./stylesheet/RepellentStatistics.css"

const RepellentStatistics = () => {
  return (
    <>
      {/* <div className="detection-info-status">실시간 탐지 현황</div> */}
      <div className="ChartGraph">
        <div className="daymonth">일별</div>
        <Day />
      </div>
      <div>
        <div className="daymonth">월별</div>
        <Month />
      </div>
    </>
  )
}

export default RepellentStatistics