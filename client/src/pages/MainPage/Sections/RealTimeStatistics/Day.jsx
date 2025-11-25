import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import './stylesheet/RepellentStatistics.css';
import axiosInstance from '../../../../utils/axios';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ChartDataLabels);

// 2시간 슬롯 라벨 고정
const SLOT_LABELS = [
  '06 ~ 08시', '08 ~ 10시', '10 ~ 12시',
  '12 ~ 14시', '14 ~ 16시', '16 ~ 18시',
  '18 ~ 20시', '20 ~ 22시', '22 ~ 24시',
  '24 ~ 02시', '02 ~ 04시', '04 ~ 06시',
];

// 빈 그래프(방어 로직) 상수
const EMPTY_CHART_DATA = {
  labels: SLOT_LABELS,
  datasets: [
    {
      label: '탐지 횟수',
      data: Array(SLOT_LABELS.length).fill(0),
      backgroundColor: 'rgba(50, 100, 90, 1)',
      borderWidth: 1,
      maxBarThickness: 40,
      minBarLength: 2,
    },
  ],
};

const Day = () => {
  // chartData를 상태로 관리 (useEffect에서 그대로 업데이트)
  const [chartData, setChartData] = useState(EMPTY_CHART_DATA);
  const [chartDate, setChartDate] = useState('');

  useEffect(() => {
    let cancel = false;
    let timerId = null;

    const fetchData = async () => {
      try {
        const response = await axiosInstance.get('/api/v2/farm/day-detection-bar-chart');
        console.log(response.data)
        const { time_slots, date, window: meta } = response.data || {};
        if (!time_slots || typeof time_slots !== 'object') {
          setChartData(EMPTY_CHART_DATA);
          return;
        }

        // 데이터 반영
        const updated = SLOT_LABELS.map(l => Number(time_slots[l] ?? 0));
        setChartData(prev => ({ ...prev, datasets: [{ ...prev.datasets[0], data: updated }] }));
        setChartDate(date || '');

        // 자정(다음 롤오버)에 한 번만 재요청
        if (meta?.seconds_until_rollover != null) {
          if (timerId) clearTimeout(timerId);
          const ms = Math.max(0, Number(meta.seconds_until_rollover) * 1000);
          timerId = setTimeout(() => {
            if (!cancel) fetchData();
          }, ms);
        }

      } catch (error) {
        console.error('Error fetching detection data:', error);
        setChartData(EMPTY_CHART_DATA);
      }
    };

    fetchData();
    return () => { cancel = true; if (timerId) clearTimeout(timerId); };
  }, []);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: {
      legend: { position: 'top' },
      title: {
        display: true,
        text: chartDate ? `일별 탐지 시간 차트 (${chartDate})` : '일별 탐지 시간 차트',
      },
      datalabels: {
        color: '#A8B3AD',
        anchor: 'end',
        align: 'right',
        offset: 0,
        formatter: value => (Number(value) === 0 ? '' : value),
      },
    },
    scales: {
      x: { beginAtZero: true, grid: { display: false }, barPercentage: 1.0, categoryPercentage: 0.8 },
      y: { beginAtZero: true },
    },
  };

  return (
    <div className="barChartContainer">
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default Day;