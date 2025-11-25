import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Doughnut } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import './stylesheet/Sensor.css';
import axiosInstance from '../../../utils/axios';

ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

// 플레이스홀더면 '데이터 없음', 아니면 '센서 / 탐지비율'
const centerTextPlugin = {
  id: 'centerText',
  beforeDraw(chart) {
    const { width, height, ctx, legend, data } = chart;
    const isPlaceholder = data?._placeholder === true;

    ctx.save();

    const legendHeight = legend?.height || 0;
    const availableHeight = height - legendHeight;
    const fontSize = (availableHeight / 200).toFixed(2);

    ctx.font = `${fontSize}em sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#808080';

    const line1 = isPlaceholder ? '데이터 없음' : '센서';
    const line2 = isPlaceholder ? '' : '탐지비율';

    const textX1 = Math.round((width - ctx.measureText(line1).width) / 2);
    const textY1 = availableHeight / 2.5;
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
const generateChartData = (sensorData) => {
  const colors = [
    'rgba(50, 100, 90, 1)',
    'rgba(65, 130, 110, 1)',
    'rgba(80, 150, 130, 1)',
  ];

  const sensorNameMapping = {
    PIR: '탐지센서',
    Camera: '카메라',
    Sensor: '센서',
  };

  // 값이 있는 항목만
  const entries = Object.entries(sensorData || {}).filter(([, v]) => Number(v) > 0);
  const total = entries.reduce((s, [, v]) => s + Number(v), 0);

  // 합계 0 → 회색 1조각 + _placeholder
  if (!entries.length || total === 0) {
    return {
      labels: ['데이터 없음'],
      datasets: [{ data: [1], backgroundColor: ['#e5e7eb'], hoverOffset: 0 }],
      _placeholder: true,
    };
  }

  const sorted = entries.sort(([, a], [, b]) => b - a).slice(0, 5);

  const labels = sorted.map(([k]) => sensorNameMapping[k] || k);
  const dataList = sorted.map(([, v]) => Number(v));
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

const Sensor = () => {
  const [sensorData, setSensorData] = useState({});
  const [chartData, setChartData] = useState({
    labels: ['데이터 없음'],
    datasets: [{ data: [1], backgroundColor: ['#e5e7eb'] }],
    _placeholder: true,
  });
  const chartRef = useRef(null);
  const [paddingBottom, setPaddingBottom] = useState(50);

  useEffect(() => {
    const getSensorChart = async () => {
      try {
        const response = await axiosInstance.get(`/api/v2/farm/sensor-chart`);
        const { sensor_percentages } = response.data;

        const formatted = Object.fromEntries(
          Object.entries(sensor_percentages || {}).map(([k, v]) => [
            k,
            Number.parseFloat(Number(v || 0).toFixed(2)),
          ])
        );
        setSensorData(formatted);
      } catch (err) {
        console.error(err);
        setSensorData({});
      }
    };

    getSensorChart();
  }, []);

  useEffect(() => {
    setChartData(generateChartData(sensorData));
  }, [sensorData]);

  const isPlaceholder = chartData?._placeholder;

  // 범례 개수로 하단 패딩 조절 (플레이스홀더면 0)
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    if (isPlaceholder) {
      chart.options.layout.padding.bottom = 0;
      setPaddingBottom(0);
      chart.update?.();
      return;
    }

    const legendItems = chart.legend?.legendItems?.length ?? 0;
    const newPadding = Math.min(legendItems * 10, 50);
    chart.options.layout.padding.bottom = newPadding;
    setPaddingBottom(newPadding);
    chart.update?.();
  }, [chartData, isPlaceholder]);

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      layout: {
        padding: { top: 20, bottom: isPlaceholder ? 0 : paddingBottom },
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
            font: { size: 12 },
          },
        },
        tooltip: {
          enabled: !isPlaceholder,
          yAlign: 'bottom',
          padding: 20,
          callbacks: {
            label: (context) => `${Number(context.raw || 0).toFixed(2)}%`,
          },
        },
      },
      cutout: '75%',
    }),
    [paddingBottom, isPlaceholder]
  );

  return (
    <div className="sensor-chart-box">
      {/* <div className={`sensor-chart-div ${!isPlaceholder ? 'is-data' : ''}`}> */}
      <div className="sensor-chart-div">
        <Doughnut
          ref={chartRef}               // react-chartjs-2 v5: ref가 Chart 인스턴스 자체를 반환
          data={chartData}
          options={options}
          plugins={[centerTextPlugin]}
          style={{ width: '100%', height: '100%' }} // 캔버스가 컨테이너(예: 300x300)를 꽉 채움
        />
      </div>
    </div>
  );
};

export default Sensor;