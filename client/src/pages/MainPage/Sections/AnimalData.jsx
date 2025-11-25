import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Doughnut } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import './stylesheet/AnimalData.css';
import axiosInstance from '../../../utils/axios';

ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

// animal 키 설정
const DEFAULT_KEYS = [
  'bulbul','crow','sparrow','jay','magpie','pigeon','sandpiper','gull','coot',
  'aythya_americana','cormorant','easter_great_egret','grey_heron','common_sandpiper',
  'water_deer','raccoon','roe_deer','squirrel','wild_boar','asiatic_black_bear',
  'weasel','siberian_chipmunk','hare','azure_winged_magpie',
];

// 플레이스홀더면 '데이터 없음', 아니면 '유해조수 / 탐지비율'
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

// 차트 데이터 처리 함수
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

  // 기본 키를 모두 포함하도록 채우기(없으면 0)
  const filled = Object.fromEntries(
    DEFAULT_KEYS.map((k) => [k, Number(animalData?.[k] ?? 0)])
  );

  const total = Object.values(filled).reduce((s, v) => s + v, 0);
  if (total === 0) {
    return {
      labels: ['데이터 없음'],
      datasets: [{ data: [1], backgroundColor: ['#e5e7eb'], hoverOffset: 0 }],
      _placeholder: true,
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

const AnimalData = () => {
  const [animalData, setAnimalData] = useState({});
  const [chartData, setChartData] = useState({
    labels: ['데이터 없음'],
    datasets: [{ data: [1], backgroundColor: ['#e5e7eb'] }],
    _placeholder: true,
  });
  const chartRef = useRef(null);
  const [idToCode, setIdToCode] = useState({});

  // species-map 로딩 (id -> code)
  useEffect(() => {
    (async () => {
      try {
        const res = await axiosInstance.get('/api/v2/farm/species-map');
        const byId = res.data?.by_id || {};
        const map = Object.fromEntries(
          Object.entries(byId).map(([id, obj]) => [id, obj?.code])
        );
        setIdToCode(map);
      } catch (err) {
        console.error('species-map load failed', { err });
        setIdToCode({});
      }
    })();
  }, []);

  // 동물 차트 데이터 로딩 후 id->code로 키 정규화
  useEffect(() => {
    (async () => {
      try {
        const res = await axiosInstance.get('/api/v2/farm/animal-chart');
        const { animal_percentages } = res.data || {};
        // 서버가 id 키('4')를 주면 code('jay')로 변환
        const normalized = Object.fromEntries(
          Object.entries(animal_percentages || {}).map(([id, value]) => {
            const code = idToCode[String(id)];
            return [code ?? String(id), Number.parseFloat(Number(value || 0).toFixed(2))];
          })
        );
        setAnimalData(normalized);
      } catch (e) {
        console.error('animal-chart load failed', e);
        setAnimalData({});
      }
    })();
  }, [idToCode]);

  // chartData 갱신
  useEffect(() => {
    setChartData(generateChartData(animalData));
  }, [animalData]);

  const isPlaceholder = chartData?._placeholder;

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: {
        top: 20,
        bottom: 20, // 필요시 라벨 개수 기반으로 동적 조절 가능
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
          font: { size: 12 },
        },
      },
      tooltip: {
        enabled: !isPlaceholder,
        yAlign: 'bottom',
        padding: 20,
        callbacks: {
          label: (ctx) => `${Number(ctx.raw || 0).toFixed(2)}%`,
        },
      },
    },
    cutout: '75%',
  };

  return (
    <div className="animal-chart-box">
      <div className={`animal-chart-div ${!isPlaceholder ? 'is-data' : ''}`}>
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

export default AnimalData;