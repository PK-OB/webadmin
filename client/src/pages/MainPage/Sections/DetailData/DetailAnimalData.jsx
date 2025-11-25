import React, { useEffect, useState, useRef } from 'react';
import { Doughnut } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import './stylesheet/DetailAnimalData.css';
import axiosInstance from '../../../../utils/axios';

ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

// animal 키 설정
const DEFAULT_KEYS = [
  'bulbul','crow','sparrow','jay','magpie','pigeon','sandpiper','gull','coot',
  'aythya_americana','cormorant','easter_great_egret','grey_heron','common_sandpiper',
  'water_deer','raccoon','roe_deer','squirrel','wild_boar','asiatic_black_bear',
  'weasel','siberian_chipmunk','hare','azure_winged_magpie',
];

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

    const line1 = isPlaceholder ? '데이터 없음' : '유해조수';
    const line2 = isPlaceholder ? ''           : '탐지비율';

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

const generateChartData = (animalData) => {
  const colors = [
    'rgba(50, 100, 90, 1)',
    'rgba(65, 130, 110, 1)',
    'rgba(80, 150, 130, 1)',
    'rgba(90, 170, 120, 1)',
    'rgba(105, 190, 110, 1)',
    'rgba(120, 210, 100, 1)',
    'rgba(135, 230, 140, 1)',
    'rgba(150, 240, 160, 1)',
  ];

  const animalNameMapping = {
    bulbul: '직박구리',
    crow: '까마귀',
    sparrow: '참새',
    jay: '어치',
    magpie: '까치',
    pigeon: '비둘기',
    sandpiper: '도요새',
    gull: '갈매기',
    coot: '물닭',
    aythya_americana: '홍머리흰죽지', // 영어명 그대로가 학명이라 그대로 둠
    cormorant: '가마우지',
    easter_great_egret: '중대백로',
    grey_heron: '왜가리',
    common_sandpiper: '깝작도요',
    water_deer: '고라니',
    raccoon: '너구리',
    roe_deer: '노루',
    squirrel: '청설모',
    wild_boar: '멧돼지',
    asiatic_black_bear: '반달가슴곰',
    weasel: '족제비',
    siberian_chipmunk: '다람쥐',
    hare: '산토끼',
    azure_winged_magpie: '물까치',
  };

  // 기본 키를 포함하도록 누락 키를 0으로 채우기
  const filled = Object.fromEntries(
    DEFAULT_KEYS.map(k => [k, Number(animalData?.[k] ?? 0)])
  );

  // 합계가 0이면 placeholder 1조각으로 반환
  const total = Object.values(filled).reduce((s, v) => s + v, 0);
  if (total === 0) {
    return {
      labels: ['데이터 없음'],
      datasets: [
        { data: [1], backgroundColor: ['#e5e7eb'], hoverOffset: 0 }
      ],
      _placeholder: true, // 옵션에서 처리할 수 있게 플래그를 남김
    };
  }

  // 상위 5개 선택
  const sortedData = Object.entries(filled)
    .filter(([, v]) => v > 0)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const labels = sortedData.map(([key]) => animalNameMapping[key] || key);
  const dataList = sortedData.map(([, value]) => value);
  const backgroundColors = labels.map((_, idx) => colors[idx % colors.length]);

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

const DetailAnimalData = ({ regionName }) => {
  const [animalData, setAnimalData] = useState({});
  const [chartData, setChartData] = useState({
    labels: ['데이터 없음'],
    datasets: [{ data: [1], backgroundColor: ['#e5e7eb'] }],
    _placeholder: true,
  });
  const chartRef = useRef(null);
  const [idToCode, setIdToCode] = useState({});

  // species-map 로딩
  useEffect(() => {
    (async () => {
      try {
        const response = await axiosInstance.get(`/api/v2/farm/species-map`)
        const byId = response.data?.by_id || {}
        const map = Object.fromEntries(
          Object.entries(byId).map(([id, obj]) => [id, obj?.code])
        );
        setIdToCode(map)
      } catch (err) {
        console.error('species-map load failed', {err})
        setIdToCode({})
      }
    })();
  }, [])

  useEffect(() => {
    const getAnimalChart = async () => {
      try {
        const response = await axiosInstance.get(
          `/api/v2/farm/detail-animal-chart`,
          { params: { region: regionName } }
        );
        const { animal_percentages } = response.data || {};
        // console.log(response.data)

        const normalized = Object.fromEntries(
          Object.entries(animal_percentages || {}).map(([id, value]) => {
            const code = idToCode[String(id)]
            return [code ?? String(id), Number.parseFloat(Number(value || 0).toFixed(2))]
          })
        );
        setAnimalData(normalized);
      } catch (err) {
        console.error('Error fetching animal chart data:', err);
        setAnimalData({});
      }
    };
    getAnimalChart();
  }, [regionName, idToCode]);

  useEffect(() => {
    setChartData(generateChartData(animalData));
  }, [animalData]);

  // useEffect로 chartData 만든 뒤 그대로 사용 중이므로, options에서 chartData._placeholder를 참조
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
    <div className="detail-animal-chart-box">
      <div className={`detail-animal-chart-div ${!chartData?._placeholder ? "is-data" : ""}`}>
        <Doughnut
          ref={(ref) => (chartRef.current = ref)}
          data={chartData}
          options={options}
          plugins={[centerTextPlugin]}
        />
      </div>
    </div>
  );
};

export default DetailAnimalData;