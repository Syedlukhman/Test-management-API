// Doughnut chart component using ECharts for data visualization
import React from 'react';
import ReactECharts from 'echarts-for-react';

// Reusable doughnut/pie chart component with percentage display and theming
// Props: data (Chart.js format), title, height, theme, showPercentage, showToolbox
const DoughnutChart = ({ data, title, height = 300, theme = 'light', showPercentage = true, showToolbox = true }) => {
    // Transform Chart.js data format to ECharts pie chart format
    // Converts labels, values, and colors to ECharts pie series data
    const transformData = (chartData) => {
        if (!chartData || !chartData.datasets || !chartData.datasets[0]) return [];

        const dataset = chartData.datasets[0];
        const labels = chartData.labels || [];
        const values = dataset.data || [];
        const colors = dataset.backgroundColor || [];

        // Map each data point to ECharts pie chart item with styling
        return labels.map((label, index) => ({
            name: label,
            value: values[index] || 0,
            itemStyle: {
                color: colors[index] || `hsl(${index * 60}, 70%, 50%)`
            }
        }));
    };

    // Transform data and calculate total for percentage calculations
    const seriesData = transformData(data);
    const total = seriesData.reduce((sum, item) => sum + item.value, 0);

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
            trigger: 'item',
            backgroundColor: theme === 'dark' ? '#2d3748' : '#ffffff',
            borderColor: theme === 'dark' ? '#4a5568' : '#e2e8f0',
            textStyle: {
                color: theme === 'dark' ? '#f7fafc' : '#2d3748'
            },
            formatter: function(params) {
                const percentage = ((params.value / total) * 100).toFixed(1);
                return `${params.name}<br/>${params.value} (${percentage}%)`;
            }
        },
        legend: {
            orient: 'vertical',
            right: '10%',
            top: 'center',
            textStyle: {
                color: theme === 'dark' ? '#a0aec0' : '#4a5568',
                fontSize: 12
            },
            formatter: function(name) {
                const item = seriesData.find(d => d.name === name);
                if (item && showPercentage) {
                    const percentage = ((item.value / total) * 100).toFixed(1);
                    return `${name} (${percentage}%)`;
                }
                return name;
            }
        },
        series: [
            {
                name: title,
                type: 'pie',
                radius: ['40%', '70%'],
                center: ['35%', '50%'],
                avoidLabelOverlap: false,
                itemStyle: {
                    borderRadius: 8,
                    borderColor: theme === 'dark' ? '#1a202c' : '#ffffff',
                    borderWidth: 2
                },
                label: {
                    show: false,
                    position: 'center'
                },
                emphasis: {
                    label: {
                        show: true,
                        fontSize: 20,
                        fontWeight: 'bold',
                        color: theme === 'dark' ? '#f7fafc' : '#2d3748',
                        formatter: function(params) {
                            const percentage = ((params.value / total) * 100).toFixed(1);
                            return `${params.name}\n${percentage}%`;
                        }
                    },
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                },
                labelLine: {
                    show: false
                },
                data: seriesData,
                animationType: 'scale',
                animationEasing: 'elasticOut',
                animationDelay: function(idx) {
                    return idx * 100;
                },
                animationDuration: 1000
            }
        ],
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
        } : {}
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

export default DoughnutChart;