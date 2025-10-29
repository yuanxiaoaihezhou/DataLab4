// 欧盟占地面积演变图表（改进版）
// 简化背景，增强可读性，使用清晰的时间线

// EU面积数据（单位：千平方公里）
const euAreaData = [
    { year: 1957, area: 1165, event: 'EEC成立 (6国)', type: 'expansion', countries: '比利时、法国、德国、意大利、卢森堡、荷兰' },
    { year: 1962, area: 943, event: '阿尔及利亚独立', type: 'contraction', countries: '失去阿尔及利亚（当时为法国领土）' },
    { year: 1973, area: 1543, event: '第1次扩张 (3国)', type: 'expansion', countries: '丹麦、爱尔兰、英国' },
    { year: 1981, area: 1674, event: '第2次扩张 (1国)', type: 'expansion', countries: '希腊' },
    { year: 1986, area: 2261, event: '第3次扩张 (2国)', type: 'expansion', countries: '葡萄牙、西班牙' },
    { year: 1995, area: 3236, event: '第4次扩张 (3国)', type: 'expansion', countries: '奥地利、芬兰、瑞典' },
    { year: 2004, area: 3977, event: '第5次扩张 (10国)', type: 'expansion', countries: '塞浦路斯、捷克、爱沙尼亚、匈牙利、拉脱维亚、立陶宛、马耳他、波兰、斯洛伐克、斯洛文尼亚' },
    { year: 2007, area: 4324, event: '第6次扩张 (2国)', type: 'expansion', countries: '保加利亚、罗马尼亚' },
    { year: 2013, area: 4381, event: '第7次扩张 (1国)', type: 'expansion', countries: '克罗地亚' },
    { year: 2020, area: 4137, event: '英国脱欧', type: 'contraction', countries: '失去英国' }
];

function createEUChart() {
    const container = d3.select('#eu-chart');
    
    const margin = { top: 80, right: 100, bottom: 100, left: 100 };
    const width = 1200 - margin.left - margin.right;
    const height = 650 - margin.top - margin.bottom;
    
    const svg = container.append('svg')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom);
    
    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);
    
    // 标题
    svg.append('text')
        .attr('x', (width + margin.left + margin.right) / 2)
        .attr('y', 30)
        .attr('text-anchor', 'middle')
        .attr('font-size', '24px')
        .attr('font-weight', 'bold')
        .attr('fill', '#2c3e50')
        .text('欧盟占地面积的演变 (1957-2020)');
    
    // 比例尺
    const xScale = d3.scaleLinear()
        .domain([1955, 2022])
        .range([0, width]);
    
    const yScale = d3.scaleLinear()
        .domain([0, d3.max(euAreaData, d => d.area) * 1.1])
        .range([height, 0]);
    
    // 坐标轴
    const xAxis = d3.axisBottom(xScale)
        .tickFormat(d3.format('d'))
        .ticks(10);
    
    const yAxis = d3.axisLeft(yScale)
        .tickFormat(d => d + ' k㎢');
    
    g.append('g')
        .attr('class', 'axis')
        .attr('transform', `translate(0,${height})`)
        .call(xAxis)
        .append('text')
        .attr('x', width / 2)
        .attr('y', 45)
        .attr('fill', '#333')
        .attr('font-size', '14px')
        .attr('font-weight', 'bold')
        .text('年份');
    
    g.append('g')
        .attr('class', 'axis')
        .call(yAxis)
        .append('text')
        .attr('transform', 'rotate(-90)')
        .attr('y', -55)
        .attr('x', -height / 2)
        .attr('fill', '#333')
        .attr('font-size', '14px')
        .attr('font-weight', 'bold')
        .attr('text-anchor', 'middle')
        .text('面积 (千平方公里)');
    
    // 添加网格线
    g.selectAll('.grid-line-y')
        .data(yScale.ticks(8))
        .enter()
        .append('line')
        .attr('class', 'grid-line-y')
        .attr('x1', 0)
        .attr('x2', width)
        .attr('y1', d => yScale(d))
        .attr('y2', d => yScale(d))
        .attr('stroke', '#e0e0e0')
        .attr('stroke-dasharray', '2,2');
    
    // 颜色映射 - 使用更鲜明的颜色对比
    const colorScale = d => {
        if (d.type === 'expansion') return '#2ecc71'; // 更亮的绿色表示扩张
        return '#e74c3c'; // 鲜艳的红色表示收缩
    };
    
    // 绘制连接线
    const line = d3.line()
        .x(d => xScale(d.year))
        .y(d => yScale(d.area))
        .curve(d3.curveMonotoneX);
    
    g.append('path')
        .datum(euAreaData)
        .attr('fill', 'none')
        .attr('stroke', '#3498db')
        .attr('stroke-width', 3)
        .attr('d', line);
    
    // 创建tooltip
    const tooltip = d3.select('#tooltip');
    
    // 绘制条形图
    const barWidth = 18;
    g.selectAll('.bar')
        .data(euAreaData)
        .enter()
        .append('rect')
        .attr('class', 'bar')
        .attr('x', d => xScale(d.year) - barWidth / 2)
        .attr('y', d => yScale(d.area))
        .attr('width', barWidth)
        .attr('height', d => Math.max(0, height - yScale(d.area) - 2))
        .attr('fill', d => colorScale(d))
        .attr('opacity', 0.85)
        .attr('rx', 2)
        .on('mouseover', function(event, d) {
            d3.select(this).attr('opacity', 1).attr('stroke', '#333').attr('stroke-width', 2);
            tooltip.style('display', 'block')
                .html(`
                    <div class="tooltip-row"><strong>${d.event}</strong></div>
                    <div class="tooltip-row">年份: ${d.year}</div>
                    <div class="tooltip-row">面积: ${d.area.toLocaleString()} k㎢</div>
                    <div class="tooltip-row">变化: ${d.countries}</div>
                `)
                .style('left', (event.pageX + 10) + 'px')
                .style('top', (event.pageY - 10) + 'px');
        })
        .on('mousemove', function(event) {
            tooltip.style('left', (event.pageX + 10) + 'px')
                .style('top', (event.pageY - 10) + 'px');
        })
        .on('mouseout', function() {
            d3.select(this).attr('opacity', 0.85).attr('stroke', 'none');
            tooltip.style('display', 'none');
        });
    
    // 添加数据点
    g.selectAll('.data-point')
        .data(euAreaData)
        .enter()
        .append('circle')
        .attr('class', 'data-point')
        .attr('cx', d => xScale(d.year))
        .attr('cy', d => yScale(d.area))
        .attr('r', 5)
        .attr('fill', '#3498db')
        .attr('stroke', 'white')
        .attr('stroke-width', 2);
    
    // 添加关键事件标签
    const keyEvents = [
        euAreaData[1],  // 1962 阿尔及利亚独立
        euAreaData[5],  // 1995 大扩张
        euAreaData[6],  // 2004 东欧十国
        euAreaData[9]   // 2020 英国脱欧
    ];
    
    keyEvents.forEach(d => {
        const x = xScale(d.year);
        const y = yScale(d.area);
        
        // 标注线
        g.append('line')
            .attr('x1', x)
            .attr('y1', y - 15)
            .attr('x2', x)
            .attr('y2', y - 60)
            .attr('stroke', '#555')
            .attr('stroke-width', 1.5)
            .attr('stroke-dasharray', '4,4');
        
        // 标注文字背景
        const textBg = g.append('rect')
            .attr('x', x)
            .attr('y', y - 78)
            .attr('fill', 'rgba(255, 255, 255, 0.9)')
            .attr('stroke', '#ccc')
            .attr('stroke-width', 1)
            .attr('rx', 3);
        
        // 标注文字
        const label = g.append('text')
            .attr('class', 'event-label')
            .attr('x', x)
            .attr('y', y - 65)
            .attr('text-anchor', 'middle')
            .attr('font-weight', 'bold')
            .text(d.event);
        
        // 调整背景大小以适应文字
        const bbox = label.node().getBBox();
        textBg.attr('x', bbox.x - 4)
              .attr('y', bbox.y - 2)
              .attr('width', bbox.width + 8)
              .attr('height', bbox.height + 4);
    });
    
    // 添加图例
    const legendData = [
        { label: '扩张', color: '#2ecc71' },
        { label: '收缩', color: '#e74c3c' }
    ];
    
    const legend = svg.append('g')
        .attr('transform', `translate(${width - 80}, 70)`);
    
    legendData.forEach((item, i) => {
        const legendRow = legend.append('g')
            .attr('transform', `translate(0, ${i * 30})`);
        
        legendRow.append('rect')
            .attr('width', 22)
            .attr('height', 22)
            .attr('fill', item.color)
            .attr('rx', 3)
            .attr('stroke', '#999')
            .attr('stroke-width', 1);
        
        legendRow.append('text')
            .attr('x', 30)
            .attr('y', 16)
            .attr('font-size', '14px')
            .attr('fill', '#333')
            .attr('font-weight', '500')
            .text(item.label);
    });
    
    // 添加说明文本
    const note = svg.append('g')
        .attr('transform', `translate(${margin.left}, ${height + margin.top + 50})`);
    
    note.append('text')
        .attr('font-size', '11px')
        .attr('fill', '#666')
        .text('改进点：1) 移除背景地图干扰 2) 使用清晰的条形图+折线图组合 3) 突出关键事件标注 4) 颜色编码更加明确');
}

// 页面加载后创建图表
createEUChart();
