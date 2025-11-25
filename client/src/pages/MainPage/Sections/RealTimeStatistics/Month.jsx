import React, { useEffect, useState } from 'react'
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import ChartDataLabels from 'chartjs-plugin-datalabels'
import './stylesheet/RepellentStatistics.css'
import axiosInstance from '../../../../utils/axios'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ChartDataLabels)

const Month = () => {
  const [chartData, setChartData] = useState({
    labels: [
      '1월', '2월', '3월', '4월', '5월', '6월', 
      '7월', '8월', '9월', '10월', '11월', '12월'
    ],
    datasets: [
      {
        label: '탐지 횟수',
        data: Array(12).fill(0),
        backgroundColor: 'rgba(50, 100, 90, 1)',
        // borderColor: 'rgba(80, 150, 130, 1)',
        borderWidth: 1,
        maxBarThickness: 40, // 최대 바 두께 설정
        minBarLength: 2, // 최소 바 길이 설정
      },
    ],
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axiosInstance.get('/api/v2/farm/month-detection-bar-chart')
        // console.log(response.data)
        const monthlyDetections = response.data.monthly_detections
        const updatedData = chartData.labels.map(label => monthlyDetections[label] || 0)
        setChartData(prevData => ({
          ...prevData,
          datasets: [{ ...prevData.datasets[0], data: updatedData }],
        }))
      } catch (error) {
        console.error("Error fetching detection data:", error)
      }
    }

    fetchData()
  }, [])

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y', // X축과 Y축 반전
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: '월별 탐지 시간 차트',
      },
      datalabels: {
        color: '#A8B3AD',
        anchor: 'end',
        align: 'right',
        offset: 0, // 막대 오른쪽에서 떨어뜨리기
        formatter: (value) => (value === 0 ? '' : value), // 0인 값은 표시하지 않음
      },
    },
    scales: {
      x: { beginAtZero: true, grid: { display: false}, barPercentage: 1.0, categoryPercentage: 0.8 },
      y: { beginAtZero: true },
    },
  }

  return (
    <div className="barChartContainer">
      <Bar data={chartData} options={options} />
    </div>
  )
}

export default Month