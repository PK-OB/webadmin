import React, { useEffect, useState, useRef } from 'react';
import { Doughnut } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import './stylesheet/DetailRepellentSound.css';
import axiosInstance from '../../../../utils/axios';

ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

const centerTextPlugin = {
  id: 'centerText',
  beforeDraw(chart) {
    const { width, height, ctx, legend } = chart;
    const isPlaceholder = chart.config?.data?._placeholder === true;
    ctx.save();

    const legendHeight = legend?.height || 0;
    const availableHeight = height - legendHeight;
    const fontSize = (availableHeight / 200).toFixed(2);
    ctx.font = `${fontSize}em sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#808080';

    const line1 = isPlaceholder ? '데이터 없음' : '탐지된';
    const line2 = isPlaceholder ? '' : '소리현황';

    const textX1 = Math.round((width - ctx.measureText(line1).width) / 2);
    const textY1 = availableHeight / 2.3;
    ctx.fillText(line1, textX1, textY1);

    if (line2) {
      const textX2 = Math.round((width - ctx.measureText(line2).width) / 2);
      const textY2 = textY1 + 35;
      ctx.fillText(line2, textX2, textY2);
    }
    ctx.restore();
  },
};

const generateChartData = (soundData) => {
  const colors = [
    'rgba(50, 100, 90, 1)',
    'rgba(65, 130, 110, 1)',
    'rgba(80, 150, 130, 1)',
    'rgba(90, 170, 120, 1)',
    'rgba(105, 180, 110, 1)',
  ];

  const soundNameMapping = {
    gun: '총소리',
    yell: '괴성',
    human: '사람 소리',
    animal: '동물 소리',
    bird: '새소리',
  };

  // 퍼센티지(%) 값이 0 초과인 항목만 표시
  const entries = Object.entries(soundData || {}).filter(([, v]) => Number(v) > 0);
  const total = entries.reduce((s, [, v]) => s + Number(v), 0);

  if (total === 0) {
    return {
      labels: ['데이터 없음'],
      datasets: [{ data: [1], backgroundColor: ['#e5e7eb'], hoverOffset: 0 }],
      _placeholder: true,
    };
  }

  const sortedData = entries
    .sort(([, a], [, b]) => Number(b) - Number(a))
    .slice(0, 5);

    const labels = sortedData.map(([key]) => soundNameMapping[key] ?? key);
    const dataList = sortedData.map(([, value]) => Number(value));
    const backgroundColors = dataList.map((_, i) => colors[i % colors.length]);

  return {
    labels,
    datasets: [
      {
        data: dataList,
        backgroundColor: backgroundColors,
        hoverOffset: 4,
      },
    ],
  };
};

const DetailRepellentSound = ({ regionName }) => {
  const [soundData, setSoundData] = useState({});
  const [chartData, setChartData] = useState({
    labels: ['데이터 없음'],
    datasets: [{ data: [1], backgroundColor: ['#e5e7eb'] }],
    _placeholder: true,
  });
  const chartRef = useRef(null);

  useEffect(() => {
    const getSoundChart = async () => {
      if (!regionName) {
        setSoundData({});
        return;
      }
      try {
        const response = await axiosInstance.get(
          `/api/v2/farm/detail-animal-sound`,
          { params: { region: regionName } }
        );
        const { sound_percentages, sound_counts } = response.data || {};
        
        // 퍼센티지 제공 시 그대로 사용
        if (sound_percentages && Object.keys(sound_percentages).length > 0) {
          const normalized = Object.fromEntries(
            Object.entries(sound_percentages).map(([k, v]) => [
              k,
              Number.parseFloat(Number(v || 0).toFixed(2)),
            ])
          );
          setSoundData(normalized);
          return;
        }

        // 퍼센티지 없으면 counts → % 변환
        if (sound_counts && Object.keys(sound_counts).length > 0) {
          const totalCnt = Object.values(sound_counts).reduce((s, v) => s + Number(v || 0), 0);
          const normalized = Object.fromEntries(
            Object.entries(sound_counts).map(([k, v]) => [
              k,
              totalCnt ? Number(((Number(v || 0) * 100) / totalCnt).toFixed(2)) : 0,
            ])
          );
          setSoundData(normalized);
          return;
        }

        setSoundData({});
      } catch (err) {
        console.error('Error fetching sound chart data:', err);
        setSoundData({});
      }
    };
    getSoundChart();
  }, [regionName]);

  useEffect(() => {
    setChartData(generateChartData(soundData));
  }, [soundData]);

  const isPlaceholder = chartData?._placeholder;

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: {
        top: 20,
        bottom: 20,
      },
    },
    plugins: {
      datalabels: {
        display: !isPlaceholder,
        color: '#A8B3AD',
        align: 'end',
        anchor: 'end',
        offset: 0,
        formatter: (value) => `${Number(value || 0).toFixed(2)}%`,
      },
      legend: {
        display: !isPlaceholder,
        position: 'bottom',
        align: 'start',
        labels: {
          boxWidth: 10,
          padding: 15,
          font: {
            size: 12,
          },
        },
      },
      tooltip: {
        enabled: !isPlaceholder,
        yAlign: 'bottom',
        padding: 20,
        callbacks: {
          label: (context) => {
            const value = context.raw || 0;
            return `${value.toFixed(2)}%`;
          },
        },
      },
    },
    cutout: '75%',
  };

  if (!chartData || chartData.labels.length === 0) {
    return <p>해당 지역에 대한 소리 데이터가 없습니다.</p>;
  }

  return (
    <div className="detail-sound-chart-box">
      <div className={`detail-sound-chart-div ${!chartData?._placeholder ? 'is-data' : ''}`}>
        <Doughnut
          ref={chartRef}
          data={chartData}
          options={options}
          plugins={[centerTextPlugin]}
        />
      </div>
    </div>
  );
};

export default DetailRepellentSound;