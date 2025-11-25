import React, { useState, useEffect, useRef } from 'react';
import { Doughnut } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import "./stylesheet/RegionData.css"
import axiosInstance from '../../../utils/axios';

ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

// 가운데 텍스트 표시 플러그인
const centerTextPlugin = {
  id: 'centerText',
  beforeDraw: function (chart) {
    const { width, height, ctx, legend } = chart;
    ctx.restore();

    // 범례 높이에 따라 텍스트 위치 조정
    const legendHeight = legend.height || 0;
    const availableHeight = height - legendHeight;
    const fontSize = (availableHeight / 200).toFixed(2); // 텍스트 크기 계산

    ctx.font = `${fontSize}em sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#808080';

    const text1 = '지역별';
    const textX1 = Math.round((width - ctx.measureText(text1).width) / 2);
    const textY1 = availableHeight / 2.3;

    ctx.fillText(text1, textX1, textY1);

    const text2 = '탐지비율';
    const textX2 = Math.round((width - ctx.measureText(text2).width) / 2);
    const textY2 = textY1 + 35;

    ctx.fillText(text2, textX2, textY2);

    ctx.save();
  },
};

// 차트 데이터 처리 함수
const generateChartData = (regionData) => {
  const colors = [
    'rgba(50, 100, 90, 1)',
    'rgba(65, 130, 110, 1)',
    'rgba(80, 150, 130, 1)',
    'rgba(90, 170, 120, 1)',
    'rgba(105, 190, 110, 1)',
    'rgba(120, 210, 100, 1)',
    'rgba(135, 230, 140, 1)',
  ];

  // 데이터 정렬 후 상위 5개 선택
  const sortedData = Object.entries(regionData)
    .filter(([, value]) => value > 0)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5); // 상위 5개만 선택

  const labels = sortedData.map(([region]) => region);
  const dataList = sortedData.map(([, value]) => value);
  const backgroundColors = labels.map((_, index) => colors[index % colors.length]);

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

const RegionData = () => {
  const [regionData, setRegionData] = useState({});
  const chartRef = useRef(null);
  const [paddingBottom, setPaddingBottom] = useState(20); // 기본 패딩 설정

  useEffect(() => {
    const getRegionChart = async () => {
      try {
        const response = await axiosInstance.get(`/api/v2/farm/region-chart`);
        const { region_percentages } = response.data;

        const formattedPercentages = Object.fromEntries(
          Object.entries(region_percentages).map(([key, value]) => [
            key,
            parseFloat(value.toFixed(2)),
          ])
        );
        setRegionData(formattedPercentages);
      } catch (err) {
        console.error(err);
      }
    };
    getRegionChart();
  }, []);

  useEffect(() => {
    if (chartRef.current) {
      const legendItems = chartRef.current.legend.legendItems.length; // 범례 개수 가져오기
      const newPadding = Math.min(legendItems * 10, 50); // 범례 개수에 따라 패딩 계산
      chartRef.current.options.layout.padding.bottom = newPadding;
      setPaddingBottom(newPadding);
      chartRef.current.update(); // 차트 업데이트
    }
  }, [chartRef, regionData]);

  const chartData = generateChartData(regionData);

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
        color: '#A8B3AD',
        align: 'end',
        anchor: 'end',
        offset: 0,
        formatter: (value) => `${value.toFixed(2)}%`,
      },
      legend: {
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
        enabled: true,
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
    <div className="region-chart-box">
      <div className="region-chart-div">
        <Doughnut
          ref={(ref) => (chartRef.current = ref?.chartInstance || null)}
          data={chartData}
          options={options}
          plugins={[centerTextPlugin]}
        />
      </div>
    </div>
  );
};

export default RegionData;