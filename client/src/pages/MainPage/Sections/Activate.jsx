import React, { useEffect, useState, useRef } from 'react';
import { Doughnut } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import './stylesheet/Activate.css';
import axiosInstance from '../../../utils/axios';

ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

// 플레이스홀더면 '데이터 없음', 아니면 '정상작동 / 중인 기기'
const DEFAULT_ACT_KEYS = ['activated', 'error'];

// 가운데 텍스트 항상 표시하는 플러그인
const centerTextPlugin = {
  id: 'centerText',
  beforeDraw(chart) {
    const { width, height, ctx, legend } = chart;
    const isPlaceholder = chart.config?.data?._placeholder === true;
    ctx.save();

    const legendHeight = legend.height || 0;
    const availableHeight = height - legendHeight;
    const fontSize = (availableHeight / 200).toFixed(2);
    ctx.font = `${fontSize}em sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#808080';

    const line1 = isPlaceholder ? '데이터 없음' : '정상작동';
    const line2 = isPlaceholder ? '' : '중인 기기';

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

// 차트 데이터 처리 함수
const generateChartData = (activateData) => {
  const colors = [
    'rgba(50, 100, 90, 1)',
    'rgba(65, 130, 110, 1)'
  ];

  const labelMapping = {
    activated: '정상',
    error: '오류',
  };

  // 빠진 키 0으로 채우기
  const filled = Object.fromEntries(
    DEFAULT_ACT_KEYS.map((k) => [k, Number(activateData?.[k] ?? 0)])
  );

  const total = Object.values(filled).reduce((s, v) => s + v, 0);

  // 합계 0 → 회색 1조각 + _placeholder 플래그
  if (total === 0) {
    return {
      labels: ['데이터 없음'],
      datasets: [{ data: [1], backgroundColor: ['#e5e7eb'], hoverOffset: 0 }],
      _placeholder: true,
    };
  }

  // 데이터 정렬 후 상위 5개 선택
  const ordered = DEFAULT_ACT_KEYS
    .map((k) => [k, filled[k]])
    .filter(([, v]) => v > 0);

  const labels = ordered.map(([key]) => labelMapping[key] || key);
  const dataList = ordered.map(([, value]) => value);
  const backgroundColors = labels.map((_, i) => colors[i % colors.length]);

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

const ActivateData = () => {
  const [activateData, setActivateData] = useState({});
  const [chartData, setChartData] = useState({
    labels: ['데이터 없음'],
    datasets: [{ data: [1], backgroundColor: ['#e5e7eb'] }],
    _placeholder: true,
  });
  const chartRef = useRef(null);
  const [paddingBottom, setPaddingBottom] = useState(50); // 기본 패딩 설정

  useEffect(() => {
    const fetchActivateData = async () => {
      try {
        const response = await axiosInstance.get(`/api/v2/farm/activate-chart`);
        const { activate_percentages } = response.data;

        const formattedData = Object.fromEntries(
          Object.entries(activate_percentages).map(([key, value]) => [
            key,
            parseFloat(value.toFixed(2)),
          ])
        );

        setActivateData(formattedData);
      } catch (err) {
        console.error(err);
        setActivateData({});
      }
    };

    fetchActivateData();
  }, []);

  useEffect(() => {
    setChartData(generateChartData(activateData));
  }, [activateData]);

  // 범례 개수에 따라 하단 패딩 동적 조정
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    const legendItems = chart.legend?.legendItems?.length ?? 0;
    const newPadding = Math.min(legendItems * 10, 50);
    chart.options.layout.padding.bottom = newPadding;
    setPaddingBottom(newPadding);
    chart.update();
  }, [chartData]);

  const isPlaceholder = chartData?._placeholder;

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: {
        top: 20,
        bottom: paddingBottom,
      },
    },
    plugins: {
      datalabels: {
        display: !isPlaceholder,
        color: '#A8B3AD',
        align: 'end',
        anchor: 'end',
        offset: 0,
        formatter: (value) => `${value.toFixed(2)}%`,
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
          generateLabels: (chart) => {
            const originalLabels = chart.data.labels;
            return originalLabels.map((label, index) => ({
              text: label.replace(/ /g, '\n'), // 공백을 줄바꿈으로 변경
              fillStyle: chart.data.datasets[0].backgroundColor[index],
            }));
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

  return (
    <div className="activate-chart-box">
      <div className={`activate-chart-div ${!isPlaceholder ? 'is-data' : ''}`}>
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

export default ActivateData;