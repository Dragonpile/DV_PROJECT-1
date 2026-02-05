// D3 Visualization JS for Travel Prompts Dashboard
// Loads all JSON data and renders charts

// Helper: fetch JSON
async function fetchJSON(path) {
  return fetch(path).then(r => r.json());
}

// Tooltip
const tooltip = d3.select('#tooltip');
function showTooltip(html, x, y) {
  tooltip.html(html)
    .style('left', (x + 10) + 'px')
    .style('top', (y + 10) + 'px')
    .style('opacity', 1);
}
function hideTooltip() {
  tooltip.style('opacity', 0);
}

// 1. Category Bar Chart
async function drawCategoryBar() {
  const data = await fetchJSON('d3_visualization/category_distribution.json');
  const margin = { top: 30, right: 20, bottom: 60, left: 80 }, width = 700, height = 350;
  const svg = d3.select('#categoryBarChart').append('svg')
    .attr('width', width + margin.left + margin.right)
    .attr('height', height + margin.top + margin.bottom)
    .append('g').attr('transform', `translate(${margin.left},${margin.top})`);
  const x = d3.scaleBand().domain(data.map(d => d.category)).range([0, width]).padding(0.2);
  const y = d3.scaleLinear().domain([0, d3.max(data, d => d.count)]).nice().range([height, 0]);
  svg.append('g').call(d3.axisLeft(y));
  svg.append('g').attr('transform', `translate(0,${height})`).call(d3.axisBottom(x)).selectAll('text').attr('transform', 'rotate(-30)').style('text-anchor', 'end');
  // Add Y-axis label
  svg.append('text')
    .attr('transform', 'rotate(-90)')
    .attr('y', 0 - margin.left)
    .attr('x', 0 - (height / 2))
    .attr('dy', '1em')
    .style('text-anchor', 'middle')
    .text('Count');
  // Add X-axis label
  svg.append('text')
    .attr('transform', `translate(${width / 2}, ${height + 50})`)
    .style('text-anchor', 'middle')
    .text('Category');
  svg.selectAll('.bar').data(data).enter().append('rect')
    .attr('class', 'bar')
    .attr('x', d => x(d.category))
    .attr('y', d => y(d.count))
    .attr('width', x.bandwidth())
    .attr('height', d => height - y(d.count))
    .attr('fill', '#4ECDC4')
    .on('mousemove', (event, d) => showTooltip(`<b>${d.category}</b>: ${d.count}`, event.pageX, event.pageY))
    .on('mouseleave', hideTooltip);
}

// 2. Top Destinations Bar Chart
async function drawDestBar() {
  const data = await fetchJSON('d3_visualization/top_destinations.json');
  const margin = { top: 30, right: 20, bottom: 60, left: 80 }, width = 700, height = 350;
  const svg = d3.select('#destBarChart').append('svg')
    .attr('width', width + margin.left + margin.right)
    .attr('height', height + margin.top + margin.bottom)
    .append('g').attr('transform', `translate(${margin.left},${margin.top})`);
  const x = d3.scaleBand().domain(data.map(d => d.destination)).range([0, width]).padding(0.2);
  const y = d3.scaleLinear().domain([0, d3.max(data, d => d.count)]).nice().range([height, 0]);
  svg.append('g').call(d3.axisLeft(y));
  svg.append('g').attr('transform', `translate(0,${height})`).call(d3.axisBottom(x)).selectAll('text').attr('transform', 'rotate(-30)').style('text-anchor', 'end');
  // Add Y-axis label
  svg.append('text')
    .attr('transform', 'rotate(-90)')
    .attr('y', 0 - margin.left)
    .attr('x', 0 - (height / 2))
    .attr('dy', '1em')
    .style('text-anchor', 'middle')
    .text('Count');
  // Add X-axis label
  svg.append('text')
    .attr('transform', `translate(${width / 2}, ${height + 50})`)
    .style('text-anchor', 'middle')
    .text('Destination');
  svg.selectAll('.bar').data(data).enter().append('rect')
    .attr('class', 'bar')
    .attr('x', d => x(d.destination))
    .attr('y', d => y(d.count))
    .attr('width', x.bandwidth())
    .attr('height', d => height - y(d.count))
    .attr('fill', '#A259F7')
    .on('mousemove', (event, d) => showTooltip(`<b>${d.destination}</b>: ${d.count}`, event.pageX, event.pageY))
    .on('mouseleave', hideTooltip);
}

// 3. Travel Activities Pie Chart
async function drawActivityPie() {
  const data = await fetchJSON('d3_visualization/travel_activities.json');
  const width = 400, height = 350, radius = Math.min(width, height) / 2 - 10;
  const svg = d3.select('#activityPieChart').append('svg')
    .attr('width', width).attr('height', height)
    .append('g').attr('transform', `translate(${width / 2},${height / 2})`);
  const color = d3.scaleOrdinal().domain(data.map(d => d.activity)).range(d3.schemeSet2);
  const pie = d3.pie().value(d => d.count);
  const arc = d3.arc().innerRadius(0).outerRadius(radius);
  svg.selectAll('path').data(pie(data)).enter().append('path')
    .attr('d', arc)
    .attr('fill', d => color(d.data.activity))
    .attr('stroke', '#fff').attr('stroke-width', 2)
    .on('mousemove', (event, d) => showTooltip(`<b>${d.data.activity}</b>: ${d.data.count}`, event.pageX, event.pageY))
    .on('mouseleave', hideTooltip);
  // Add legend below with percentages
  const total = d3.sum(data, d => d.count);
  const legend = d3.select('#activityPieLegend');
  legend.selectAll('*').remove();
  const legendItems = legend.selectAll('.legend-item')
    .data(data)
    .enter().append('div')
    .attr('class', 'legend-item')
    .style('display', 'inline-block')
    .style('margin-right', '18px')
    .style('margin-bottom', '6px');
  legendItems.append('span')
    .style('display', 'inline-block')
    .style('width', '16px')
    .style('height', '16px')
    .style('background', d => color(d.activity))
    .style('margin-right', '6px')
    .style('vertical-align', 'middle');
  legendItems.append('span')
    .style('vertical-align', 'middle')
    .text(d => {
      const percent = ((d.count / total) * 100).toFixed(1);
      return `${d.activity} (${percent}%)`;
    });
}

// Run all
window.addEventListener('DOMContentLoaded', () => {
  drawCategoryBar();
  drawDestBar();
  drawActivityPie();
});
