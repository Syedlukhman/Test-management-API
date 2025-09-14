// Line chart component using ECharts for data visualization
import React from 'react';
import ReactECharts from 'echarts-for-react';

// Reusable line chart component with customizable styling and features
// Props: data (Chart.js format), title, height, theme, showDataZoom, showToolbox
const LineChart = ({ data, title, height = 300, theme = 'light', showDataZoom = true, showToolbox = true }) => {
    // Transform Chart.js data format to ECharts format for compatibility
    // Converts datasets and labels to ECharts series and axis configuration
    const transformData = (chartData) => {
        if (!chartData || !chartData.datasets) return {};

        // Map each dataset to an ECharts series with styling and animation
        const series = chartData.datasets.map((dataset, index) => ({
            name: dataset.label || `Series ${index + 1}`,
            type: 'line',
            data: dataset.data || [],
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            lineStyle: {
                width: 3,
                color: dataset.borderColor || `hsl(${index * 60}, 70%, 50%)`
            },
            itemStyle: {
                color: dataset.backgroundColor || dataset.borderColor || `hsl(${index * 60}, 70%, 50%)`
            },
            areaStyle: dataset.fill ? {
                opacity: 0.1,
                color: {
                    type: 'linear',
                    x: 0, y: 0, x2: 0, y2: 1,
                    colorStops: [{
                        offset: 0,
                        color: dataset.backgroundColor || dataset.borderColor || `hsl(${index * 60}, 70%, 50%)`
                    }, {
                        offset: 1,
                        color: 'rgba(255, 255, 255, 0.1)'
                    }]
                }
            } : null,
            emphasis: {
                focus: 'series',
                itemStyle: {
                    shadowBlur: 10,
                    shadowColor: 'rgba(0, 0, 0, 0.3)'
                }
            },
            animationDelay: function(idx) {
                return idx * 100;
            }
        }));

        return {
            xAxis: {
                type: 'category',
                data: chartData.labels || [],
                axisLine: {
                    lineStyle: {
                        color: theme === 'dark' ? '#4a5568' : '#e2e8f0'
                    }
                },
                axisLabel: {
                    color: theme === 'dark' ? '#a0aec0' : '#4a5568',
                    fontSize: 12
                }
            },
            yAxis: {
                type: 'value',
                axisLine: {
                    lineStyle: {
                        color: theme === 'dark' ? '#4a5568' : '#e2e8f0'
                    }
                },
                axisLabel: {
                    color: theme === 'dark' ? '#a0aec0' : '#4a5568',
                    fontSize: 12
                },
                splitLine: {
                    lineStyle: {
                        color: theme === 'dark' ? '#2d3748' : '#f7fafc',
                        type: 'dashed'
                    }
                }
            },
            series
        };
    };

    const option = {
        title: {
            text: title,
            left: 'center',
            textStyle: {
                fontSize: 16,
                fontWeight: 'bold',
                color: theme === 'dark' ? '#f7fafc' : '#2d3748'
            }
        },
        tooltip: {
            trigger: 'axis',
            backgroundColor: theme === 'dark' ? '#2d3748' : '#ffffff',
            borderColor: theme === 'dark' ? '#4a5568' : '#e2e8f0',
            textStyle: {
                color: theme === 'dark' ? '#f7fafc' : '#2d3748'
            },
            axisPointer: {
                type: 'cross',
                crossStyle: {
                    color: theme === 'dark' ? '#4a5568' : '#cbd5e0'
                }
            }
        },
        legend: {
            top: 30,
            textStyle: {
                color: theme === 'dark' ? '#a0aec0' : '#4a5568'
            }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: showDataZoom ? '15%' : '3%',
            top: '15%',
            containLabel: true
        },
        dataZoom: showDataZoom ? [
            {
                type: 'inside',
                start: 0,
                end: 100
            },
            {
                start: 0,
                end: 100,
                handleIcon: 'M10.7,11.9v-1.3H9.3v1.3c-4.9,0.3-8.8,4.4-8.8,9.4c0,5,3.9,9.1,8.8,9.4v1.3h1.3v-1.3c4.9-0.3,8.8-4.4,8.8-9.4C19.5,16.3,15.6,12.2,10.7,11.9z M13.3,24.4H6.7V23.1h6.6V24.4z M13.3,19.6H6.7v-1.4h6.6V19.6z',
                handleSize: '80%',
                handleStyle: {
                    color: theme === 'dark' ? '#4a5568' : '#cbd5e0'
                }
            }
        ] : [],
        toolbox: showToolbox ? {
            feature: {
                saveAsImage: {
                    title: 'Save as Image',
                    iconStyle: {
                        color: theme === 'dark' ? '#a0aec0' : '#4a5568'
                    }
                },
                dataZoom: {
                    title: {
                        zoom: 'Zoom',
                        back: 'Reset Zoom'
                    },
                    iconStyle: {
                        color: theme === 'dark' ? '#a0aec0' : '#4a5568'
                    }
                },
                restore: {
                    title: 'Restore',
                    iconStyle: {
                        color: theme === 'dark' ? '#a0aec0' : '#4a5568'
                    }
                }
            },
            right: '2%',
            top: '2%'
        } : {},
        ...transformData(data)
    };

    return (
        <div className="w-full">
            <ReactECharts
                option={option}
                style={{ height: `${height}px`, width: '100%' }}
                opts={{
                    renderer: 'canvas',
                    responsive: true,
                    maintainAspectRatio: false
                }}
                theme={theme}
                onChartReady={(chartInstance) => {
                    // Enable responsive resize
                    const resizeChart = () => {
                        if (chartInstance) {
                            chartInstance.resize();
                        }
                    };
                    window.addEventListener('resize', resizeChart);
                    return () => window.removeEventListener('resize', resizeChart);
                }}
            />
        </div>
    );
};

export default LineChart;