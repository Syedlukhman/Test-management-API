// Bar chart component using ECharts for data visualization
import React from 'react';
import ReactECharts from 'echarts-for-react';

// Reusable bar chart component with customizable orientation and styling
// Props: data (Chart.js format), title, height, theme, orientation, showDataZoom, showToolbox
const BarChart = ({ data, title, height = 300, theme = 'light', orientation = 'vertical', showDataZoom = false, showToolbox = true }) => {
    // Transform Chart.js data format to ECharts format for compatibility
    // Handles both vertical and horizontal bar chart orientations
    const transformData = (chartData) => {
        if (!chartData || !chartData.datasets) return {};

        // Map each dataset to an ECharts bar series with styling and animation
        const series = chartData.datasets.map((dataset, index) => ({
            name: dataset.label || `Series ${index + 1}`,
            type: 'bar',
            data: dataset.data || [],
            itemStyle: {
                color: dataset.backgroundColor || dataset.borderColor || `hsl(${index * 60}, 70%, 50%)`,
                borderRadius: orientation === 'vertical' ? [4, 4, 0, 0] : [0, 4, 4, 0]
            },
            emphasis: {
                focus: 'series',
                itemStyle: {
                    shadowBlur: 15,
                    shadowOffsetX: 0,
                    shadowColor: 'rgba(0, 0, 0, 0.3)',
                    borderWidth: 2,
                    borderColor: '#fff'
                }
            },
            animationDelay: function(idx) {
                return idx * 50;
            },
            animationEasing: 'elasticOut'
        }));

        // Common axis configuration for consistent styling across themes
        const axisConfig = {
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
        };

        return {
            xAxis: orientation === 'vertical' ? {
                type: 'category',
                data: chartData.labels || [],
                ...axisConfig
            } : {
                type: 'value',
                ...axisConfig
            },
            yAxis: orientation === 'vertical' ? {
                type: 'value',
                ...axisConfig
            } : {
                type: 'category',
                data: chartData.labels || [],
                ...axisConfig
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
                type: 'shadow',
                shadowStyle: {
                    color: theme === 'dark' ? 'rgba(74, 85, 104, 0.3)' : 'rgba(203, 213, 224, 0.3)'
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
                end: 100,
                orient: orientation === 'vertical' ? 'horizontal' : 'vertical'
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

export default BarChart;