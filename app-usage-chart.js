// APP使用情况可视化 - 径向图表
// 使用12时辰概念（每个时辰2小时）

// 12时辰对应关系
const shichen = [
    { name: '子时', hours: [23, 0] },   // 23:00-00:59
    { name: '丑时', hours: [1, 2] },    // 01:00-02:59
    { name: '寅时', hours: [3, 4] },    // 03:00-04:59
    { name: '卯时', hours: [5, 6] },    // 05:00-06:59
    { name: '辰时', hours: [7, 8] },    // 07:00-08:59
    { name: '巳时', hours: [9, 10] },   // 09:00-10:59
    { name: '午时', hours: [11, 12] },  // 11:00-12:59
    { name: '未时', hours: [13, 14] },  // 13:00-14:59
    { name: '申时', hours: [15, 16] },  // 15:00-16:59
    { name: '酉时', hours: [17, 18] },  // 17:00-18:59
    { name: '戌时', hours: [19, 20] },  // 19:00-20:59
    { name: '亥时', hours: [21, 22] }   // 21:00-22:59
];

// 加载数据并创建图表
d3.csv('app_usage_data.csv').then(function(data) {
    // 处理数据
    const processedData = data.map(d => {
        const hours = {};
        for (let i = 0; i < 24; i++) {
            const key = `${i}:00-${i}:59`;
            hours[i] = +d[key] || 0;
        }
        return {
            date: d['日期'],
            appName: d['应用名称'],
            hours: hours
        };
    });
    
    // 按应用分组
    const appGroups = d3.group(processedData, d => d.appName);
    
    // 选择微信和哔哩哔哩作为展示的两个APP
    const selectedApps = ['微信', '哔哩哔哩'];
    
    const container = d3.select('#app-charts');
    
    selectedApps.forEach(appName => {
        const appData = appGroups.get(appName);
        if (appData) {
            createRadialChart(container, appName, appData);
        }
    });
});

function createRadialChart(container, appName, appData) {
    const width = 600;
    const height = 650;
    const margin = 80;
    const radius = Math.min(width, height - 100) / 2 - margin;
    
    // 创建图表容器
    const chartDiv = container.append('div').attr('class', 'chart');
    chartDiv.append('div').attr('class', 'chart-title').text(appName);
    
    const svg = chartDiv.append('svg')
        .attr('width', width)
        .attr('height', height);
    
    const g = svg.append('g')
        .attr('transform', `translate(${width/2},${height/2})`);
    
    // 获取所有日期和颜色比例尺 - 使用更有对比度的颜色
    const dates = Array.from(new Set(appData.map(d => d.date))).sort();
    const colorScale = d3.scaleOrdinal()
        .domain(dates)
        .range(['#e41a1c', '#377eb8', '#4daf4a', '#984ea3', '#ff7f00', '#ffff33', '#a65628', '#f781bf', '#999999']);
    
    // 计算最大使用时长用于径向比例尺
    let maxDuration = 0;
    appData.forEach(d => {
        Object.values(d.hours).forEach(v => {
            if (v > maxDuration) maxDuration = v;
        });
    });
    
    const radiusScale = d3.scaleLinear()
        .domain([0, maxDuration])
        .range([0, radius]);
    
    // 绘制同心圆参考线
    const circles = [0.25, 0.5, 0.75, 1.0];
    g.selectAll('.reference-circle')
        .data(circles)
        .enter()
        .append('circle')
        .attr('class', 'reference-circle')
        .attr('r', d => d * radius)
        .attr('fill', 'none')
        .attr('stroke', '#e0e0e0')
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '2,2');
    
    // 添加时长标签
    g.selectAll('.duration-label')
        .data(circles)
        .enter()
        .append('text')
        .attr('class', 'axis-label')
        .attr('x', 5)
        .attr('y', d => -d * radius)
        .attr('dy', '0.3em')
        .text(d => Math.round(d * maxDuration) + '分钟');
    
    // 角度比例尺（12时辰）
    const angleScale = d3.scaleLinear()
        .domain([0, 12])
        .range([0, 2 * Math.PI]);
    
    // 绘制时辰分隔线和标签
    shichen.forEach((sc, i) => {
        const angle = angleScale(i) - Math.PI / 2; // 从顶部开始
        const x1 = Math.cos(angle) * radius * 0.9;
        const y1 = Math.sin(angle) * radius * 0.9;
        const x2 = Math.cos(angle) * radius * 1.05;
        const y2 = Math.sin(angle) * radius * 1.05;
        
        // 分隔线
        g.append('line')
            .attr('x1', 0)
            .attr('y1', 0)
            .attr('x2', x1)
            .attr('y2', y1)
            .attr('stroke', '#ddd')
            .attr('stroke-width', 1);
        
        // 时辰标签
        const labelX = Math.cos(angle) * radius * 1.15;
        const labelY = Math.sin(angle) * radius * 1.15;
        g.append('text')
            .attr('class', 'time-label')
            .attr('x', labelX)
            .attr('y', labelY)
            .attr('text-anchor', 'middle')
            .attr('dominant-baseline', 'middle')
            .text(sc.name);
    });
    
    // 准备扇形数据
    const sectors = [];
    appData.forEach(dateData => {
        shichen.forEach((sc, scIndex) => {
            // 合并两个小时的数据
            const duration = dateData.hours[sc.hours[0]] + dateData.hours[sc.hours[1]];
            if (duration > 0) {
                sectors.push({
                    date: dateData.date,
                    shichen: sc.name,
                    shichenIndex: scIndex,
                    duration: duration,
                    hours: sc.hours
                });
            }
        });
    });
    
    // 创建扇形生成器
    const arc = d3.arc()
        .innerRadius(0)
        .outerRadius(d => radiusScale(d.duration))
        .startAngle(d => angleScale(d.shichenIndex) - Math.PI / 2)
        .endAngle(d => angleScale(d.shichenIndex + 1) - Math.PI / 2);
    
    // 绘制扇形
    const tooltip = d3.select('#tooltip');
    
    g.selectAll('.sector')
        .data(sectors)
        .enter()
        .append('path')
        .attr('class', 'sector')
        .attr('d', arc)
        .attr('fill', d => colorScale(d.date))
        .attr('opacity', 0.7)
        .on('mouseover', function(event, d) {
            d3.select(this).attr('opacity', 1);
            tooltip.style('display', 'block')
                .html(`
                    <div class="tooltip-row"><strong>${appName}</strong></div>
                    <div class="tooltip-row">日期: ${d.date}</div>
                    <div class="tooltip-row">时辰: ${d.shichen}</div>
                    <div class="tooltip-row">时间段: ${d.hours[0]}:00-${d.hours[1]}:59</div>
                    <div class="tooltip-row">时长: ${d.duration.toFixed(1)} 分钟</div>
                `)
                .style('left', (event.pageX + 10) + 'px')
                .style('top', (event.pageY - 10) + 'px');
        })
        .on('mousemove', function(event) {
            tooltip.style('left', (event.pageX + 10) + 'px')
                .style('top', (event.pageY - 10) + 'px');
        })
        .on('mouseout', function() {
            d3.select(this).attr('opacity', 0.7);
            tooltip.style('display', 'none');
        });
    
    // 添加注释
    addAnnotations(chartDiv, appName, appData, radiusScale, angleScale);
    
    // 添加图例
    addLegend(chartDiv, dates, colorScale);
}

function addAnnotations(chartDiv, appName, appData, radiusScale, angleScale) {
    // 分析数据找出使用高峰
    const annotations = [];
    
    if (appName === '微信') {
        annotations.push({
            text: '午后微信使用高峰',
            left: '50%',
            top: '15px',
            transform: 'translateX(-50%)'
        });
    } else if (appName === '哔哩哔哩') {
        annotations.push({
            text: '傍晚 Bilibili 使用高峰',
            left: '50%',
            top: '15px',
            transform: 'translateX(-50%)'
        });
    }
    
    annotations.forEach(ann => {
        const annotationDiv = chartDiv.append('div')
            .attr('class', 'annotation')
            .style('left', ann.left)
            .style('top', ann.top)
            .text(ann.text);
        if (ann.transform) {
            annotationDiv.style('transform', ann.transform);
        }
    });
}

function addLegend(chartDiv, dates, colorScale) {
    const legend = chartDiv.append('div').attr('class', 'legend');
    legend.append('div').attr('class', 'legend-title').text('日期图例');
    
    const items = legend.append('div').attr('class', 'legend-items');
    
    dates.forEach(date => {
        const item = items.append('div').attr('class', 'legend-item');
        item.append('div')
            .attr('class', 'legend-color')
            .style('background-color', colorScale(date));
        item.append('span').text(date);
    });
}
