// Enhanced D3 Visualization with Interactive Charts and World Map
// Travel Prompts Visualization Dashboard

// ============= UTILITIES =============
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

async function fetchJSON(path) {
  return fetch(path).then(r => r.json());
}

// ============= 1. ENHANCED CATEGORY BAR CHART =============
async function drawCategoryBar() {
  const data = await fetchJSON('d3_visualization/category_distribution.json');

  // Sort data by count descending
  data.sort((a, b) => b.count - a.count);

  const margin = { top: 40, right: 30, bottom: 80, left: 100 };
  const width = 900;
  const height = 450;

  const svg = d3.select('#categoryBarChart').append('svg')
    .attr('width', width + margin.left + margin.right)
    .attr('height', height + margin.top + margin.bottom)
    .append('g')
    .attr('transform', `translate(${margin.left},${margin.top})`);

  // Scales
  const x = d3.scaleBand()
    .domain(data.map(d => d.category))
    .range([0, width])
    .padding(0.3);

  const y = d3.scaleLinear()
    .domain([0, d3.max(data, d => d.count)])
    .nice()
    .range([height, 0]);

  // Color scale - gradient
  const color = d3.scaleLinear()
    .domain([0, d3.max(data, d => d.count)])
    .range(['#a8d5ff', '#667eea']);

  // Y-Axis
  svg.append('g')
    .attr('class', 'axis')
    .call(d3.axisLeft(y)
      .tickFormat(d => d3.format('.0f')(d)))
    .style('font-size', '12px');

  // X-Axis
  svg.append('g')
    .attr('class', 'axis')
    .attr('transform', `translate(0,${height})`)
    .call(d3.axisBottom(x))
    .selectAll('text')
    .attr('transform', 'rotate(-45)')
    .style('text-anchor', 'end')
    .style('font-size', '12px');

  // Y-Axis Label
  svg.append('text')
    .attr('class', 'axis-label')
    .attr('transform', 'rotate(-90)')
    .attr('y', 0 - margin.left)
    .attr('x', 0 - (height / 2))
    .attr('dy', '1em')
    .style('text-anchor', 'middle')
    .text('Number of Prompts')
    .style('font-size', '14px');

  // X-Axis Label
  svg.append('text')
    .attr('class', 'axis-label')
    .attr('transform', `translate(${width / 2}, ${height + 70})`)
    .style('text-anchor', 'middle')
    .text('Category')
    .style('font-size', '14px');

  // Bars with animation
  svg.selectAll('.bar')
    .data(data)
    .enter()
    .append('rect')
    .attr('class', 'bar')
    .attr('x', d => x(d.category))
    .attr('y', height)
    .attr('width', x.bandwidth())
    .attr('height', 0)
    .attr('fill', d => color(d.count))
    .attr('rx', 4)
    .transition()
    .duration(800)
    .ease(d3.easeElastic)
    .attr('y', d => y(d.count))
    .attr('height', d => height - y(d.count));

  // Add value labels on bars
  svg.selectAll('.bar-label')
    .data(data)
    .enter()
    .append('text')
    .attr('class', 'bar-label')
    .attr('x', d => x(d.category) + x.bandwidth() / 2)
    .attr('y', d => y(d.count) - 5)
    .attr('text-anchor', 'middle')
    .style('font-size', '11px')
    .style('font-weight', 'bold')
    .style('fill', '#333')
    .text(d => d.count);

  // Interactive hover effects
  d3.selectAll('.bar')
    .on('mousemove', (event, d) => {
      d3.select(event.target).attr('opacity', 0.7);
      showTooltip(`
        <strong>${d.category}</strong><br/>
        Count: ${d.count.toLocaleString()}
      `, event.pageX, event.pageY);
    })
    .on('mouseleave', (event) => {
      d3.select(event.target).attr('opacity', 1);
      hideTooltip();
    });

  // Statistics badge
  const totalCount = d3.sum(data, d => d.count);
  const avgCount = Math.round(totalCount / data.length);
  d3.select('#categoryStats').html(`Total Prompts: ${totalCount.toLocaleString()} | Average per Category: ${avgCount}`);
}

// ============= 2. INTERACTIVE 2D WORLD MAP FOR DESTINATIONS =============
async function drawDestinationMap() {
  const destinationData = await fetchJSON('d3_visualization/top_destinations.json');
  destinationData.sort((a, b) => b.count - a.count);

  // Fetch world map TopoJSON from CDN
  const world = await fetchJSON('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json');

  // City coordinates
  const cityCoords = {
    'Rio': [-43.1729, -22.9068],
    'New York': [-74.0060, 40.7128],
    'London': [-0.1278, 51.5074],
    'Paris': [2.3522, 48.8566],
    'Rome': [12.4964, 41.9028],
    'Tokyo': [139.6917, 35.6895],
    'Sydney': [151.2093, -33.8688],
    'Berlin': [13.4050, 52.52],
    'Toronto': [-79.3832, 43.6532],
    'Beijing': [116.4074, 39.9042],
    'Mexico City': [-99.1332, 19.4326],
    'Mumbai': [72.8777, 19.0760],
    'Delhi': [77.1025, 28.7041],
    'Bangkok': [100.5018, 13.7563],
    'Istanbul': [28.9784, 41.0082],
    'Los Angeles': [-118.2437, 34.0522],
    'Chicago': [-87.6298, 41.8781],
    'Madrid': [-3.7038, 40.4168],
    'Barcelona': [2.1734, 41.3851],
    'Dubai': [55.2708, 25.2048],
    'Singapore': [103.8198, 1.3521],
    'Cape Town': [18.4241, -33.9249],
    'Moscow': [37.6173, 55.7558],
    'Johannesburg': [28.0473, -26.2041],
    'Rio de Janeiro': [-43.1729, -22.9068],
    'Melbourne': [144.9631, -37.8136],
    'San Francisco': [-122.4194, 37.7749],
    'Vancouver': [-123.1216, 49.2827],
    'Montreal': [-73.5673, 45.5017],
    'Munich': [11.5820, 48.1351],
    'Hamburg': [9.9937, 53.5511],
    'Vienna': [16.3738, 48.2082],
    'Zurich': [8.5417, 47.3769],
    'Brussels': [4.3517, 50.8503],
    'Amsterdam': [4.9041, 52.3676],
    'Lisbon': [-9.1393, 38.7223],
    'Prague': [14.4378, 50.0755],
    'Budapest': [19.0402, 47.4979],
    'Warsaw': [21.0122, 52.2297],
    'Athens': [23.7275, 37.9838],
    'Copenhagen': [12.5683, 55.6761],
    'Stockholm': [18.0686, 59.3293],
    'Oslo': [10.7522, 59.9139],
    'Helsinki': [24.9384, 60.1699],
    'Dublin': [-6.2603, 53.3498],
    'Edinburgh': [-3.1883, 55.9533],
    'Venice': [12.3155, 45.4408],
    'Florence': [11.2558, 43.7696],
    'Naples': [14.2681, 40.8518],
    'Milan': [9.1900, 45.4642]
  };

  const margin = { top: 20, right: 20, bottom: 20, left: 20 };
  const width = 1000;
  const height = 600;

  const svg = d3.select('#destMapChart').append('svg')
    .attr('width', width + margin.left + margin.right)
    .attr('height', height + margin.top + margin.bottom)
    .call(d3.zoom()
      .scaleExtent([1, 8])
      .on('zoom', (event) => {
        mapGroup.attr('transform', event.transform);
      })
    );

  const mapGroup = svg.append('g').attr('class', 'map-group');

  // Mercator projection for 2D world map
  const projection = d3.geoMercator()
    .scale(155)
    .translate([width / 2, height / 1.6]);

  const path = d3.geoPath().projection(projection);

  // Draw countries from TopoJSON
  const countries = topojson.feature(world, world.objects.countries).features;

  // Map cities to countries and normalize country names
  const cityToCountry = {
    'Rio': 'Brazil',
    'Rio de Janeiro': 'Brazil',
    'New York': 'United States of America',
    'London': 'United Kingdom',
    'Paris': 'France',
    'Rome': 'Italy',
    'Tokyo': 'Japan',
    'Sydney': 'Australia',
    'Berlin': 'Germany',
    'Toronto': 'Canada',
    'Beijing': 'China',
    'Mexico City': 'Mexico',
    'Mumbai': 'India',
    'Delhi': 'India',
    'Bangkok': 'Thailand',
    'Istanbul': 'Turkey',
    'Los Angeles': 'United States of America',
    'Chicago': 'United States of America',
    'Madrid': 'Spain',
    'Barcelona': 'Spain',
    'Dubai': 'United Arab Emirates',
    'Singapore': 'Singapore',
    'Cape Town': 'South Africa',
    'Moscow': 'Russia',
    'Johannesburg': 'South Africa',
    'Melbourne': 'Australia',
    'San Francisco': 'United States of America',
    'Vancouver': 'Canada',
    'Montreal': 'Canada',
    'Munich': 'Germany',
    'Hamburg': 'Germany',
    'Vienna': 'Austria',
    'Zurich': 'Switzerland',
    'Brussels': 'Belgium',
    'Amsterdam': 'Netherlands',
    'Lisbon': 'Portugal',
    'Prague': 'Czech Republic',
    'Budapest': 'Hungary',
    'Warsaw': 'Poland',
    'Athens': 'Greece',
    'Copenhagen': 'Denmark',
    'Stockholm': 'Sweden',
    'Oslo': 'Norway',
    'Helsinki': 'Finland',
    'Dublin': 'Ireland',
    'Edinburgh': 'United Kingdom',
    'Venice': 'Italy',
    'Florence': 'Italy',
    'Naples': 'Italy',
    'Milan': 'Italy'
  };

  // Normalize country names to match TopoJSON
  const normalizeCountryName = (name) => {
    const nameMap = {
      'Uk': 'United Kingdom',
      'Usa': 'United States of America',
      'United States': 'United States of America',
      'UAE': 'United Arab Emirates',
      'United Arab Emirates': 'United Arab Emirates'
    };
    return nameMap[name] || name;
  };

  // Compute country intensity (sum of mentions)
  const countryIntensity = {};
  destinationData.forEach(d => {
    let countryName = d.destination;
    
    // If it's a city, map to country
    if (cityToCountry[countryName]) {
      countryName = cityToCountry[countryName];
    } else {
      // Normalize country name
      countryName = normalizeCountryName(countryName);
    }
    
    if (!countryIntensity[countryName]) countryIntensity[countryName] = 0;
    countryIntensity[countryName] += d.count;
  });

  // Calculate max count for color scale (for countries)
  const maxCountryIntensity = d3.max(Object.values(countryIntensity)) || 0;
  
  // Calculate max count for city dots color scale
  const maxCount = d3.max(destinationData, d => d.count);

  // Color scale for country intensity grading (content-based)
  // Use a color scale that goes from light yellow to dark red
  const countryColorScale = d3.scaleSequential()
    .domain([0, maxCountryIntensity || 1])
    .interpolator(d3.interpolateYlOrRd);
  
  // Color scale for city dots (keep unchanged)
  const colorScale = d3.scaleSequential(d3.interpolateYlOrRd)
    .domain([0, maxCount]);

  // Helper function to find matching country intensity
  const getCountryIntensity = (topoJsonName) => {
    if (!topoJsonName) return 0;
    
    // Direct match
    if (countryIntensity[topoJsonName]) {
      return countryIntensity[topoJsonName];
    }
    
    // Try case-insensitive match
    const lowerName = topoJsonName.toLowerCase();
    for (const [country, intensity] of Object.entries(countryIntensity)) {
      if (country.toLowerCase() === lowerName) {
        return intensity;
      }
    }
    
    // Try partial matches (e.g., "United States" matches "United States of America")
    for (const [country, intensity] of Object.entries(countryIntensity)) {
      const lowerCountry = country.toLowerCase();
      if (topoJsonName.toLowerCase().includes(lowerCountry) || lowerCountry.includes(lowerName)) {
        return intensity;
      }
    }
    
    // Additional name mappings for TopoJSON variations
    const nameVariations = {
      'United States of America': ['United States', 'USA', 'U.S.A.', 'US'],
      'United Kingdom': ['UK', 'Great Britain', 'Britain'],
      'Russia': ['Russian Federation'],
      'Czech Republic': ['Czechia'],
      'South Korea': ['Korea', 'Republic of Korea'],
      'North Korea': ['Democratic People\'s Republic of Korea', 'DPRK']
    };
    
    for (const [standardName, variations] of Object.entries(nameVariations)) {
      if (variations.some(v => topoJsonName.toLowerCase().includes(v.toLowerCase()))) {
        return countryIntensity[standardName] || 0;
      }
      if (topoJsonName === standardName) {
        return countryIntensity[standardName] || 0;
      }
    }
    
    return 0;
  };

  // Debug: Check TopoJSON structure
  if (countries.length > 0) {
    console.log('Sample TopoJSON properties:', countries[0].properties);
    console.log('Country intensity map:', countryIntensity);
  }

  // Draw countries with content-based color (mention count)
  mapGroup.selectAll('.country')
    .data(countries)
    .enter()
    .append('path')
    .attr('class', 'country')
    .attr('d', path)
    .style('fill', function(d) {
      const countryName = d.properties.NAME || d.properties.NAME_LONG || d.properties.name;
      const intensity = getCountryIntensity(countryName);
      const color = countryColorScale(intensity);
      // Ensure we always return a valid color
      return color || '#ffffcc'; // Light yellow as fallback
    })
    .style('fill-opacity', 1) // Ensure opacity is set
    .attr('stroke', '#444')
    .attr('stroke-width', 0.7)
    .on('mouseenter', function (event, d) {
      const countryName = d.properties.NAME || d.properties.NAME_LONG || d.properties.name;
      const intensity = getCountryIntensity(countryName);
      showTooltip(`
        <strong>${countryName}</strong><br/>
        Mentions: <strong>${intensity}</strong>
      `, event.pageX, event.pageY);
      d3.select(this).attr('stroke', '#222').attr('stroke-width', 2);
    })
    .on('mousemove', function (event) {
      tooltip.style('left', (event.pageX + 10) + 'px').style('top', (event.pageY + 10) + 'px');
    })
    .on('mouseleave', function () {
      hideTooltip();
      d3.select(this).attr('stroke', '#444').attr('stroke-width', 0.7);
    });

  // Add smaller, static city dots with color grading
  mapGroup.selectAll('.destination-circle')
    .data(destinationData)
    .enter()
    .append('circle')
    .attr('class', 'destination-circle')
    .attr('cx', d => {
      const coords = cityCoords[d.destination] || cityCoords[d.destination.replace(/ .*/, '')];
      return coords ? projection(coords)[0] : null;
    })
    .attr('cy', d => {
      const coords = cityCoords[d.destination] || cityCoords[d.destination.replace(/ .*/, '')];
      return coords ? projection(coords)[1] : null;
    })
    .attr('r', 5) // static small dots
    .attr('fill', d => colorScale(d.count))
    .attr('fill-opacity', 0.95)
    .attr('stroke', '#fff')
    .attr('stroke-width', 1.1)
    .on('mouseenter', function (event, d) {
      showTooltip(`
        <strong>${d.destination}</strong><br/>
        Mentions: <strong>${d.count.toLocaleString()}</strong><br/>
        <span style='color:#4facfe;'>${((d.count / d3.sum(destinationData, x => x.count)) * 100).toFixed(1)}% of total</span>
      `, event.pageX, event.pageY);
    })
    .on('mousemove', function (event) {
      tooltip.style('left', (event.pageX + 10) + 'px').style('top', (event.pageY + 10) + 'px');
    })
    .on('mouseleave', function () {
      hideTooltip();
    });

  // Add legend showing content-based color scale (country mentions)
  const legend = svg.append('g').attr('class', 'content-legend').attr('transform', `translate(30,40)`);

  legend.append('text')
    .attr('x', 0)
    .attr('y', 0)
    .text('📍 Country Mentions')
    .style('font-size', '13px')
    .style('font-weight', 'bold')
    .style('fill', '#333');

  const contentData = [
    { count: 0, label: '0 mentions' },
    { count: maxCountryIntensity / 3, label: 'Low' },
    { count: (maxCountryIntensity * 2) / 3, label: 'Medium' },
    { count: maxCountryIntensity, label: 'High' }
  ];

  contentData.forEach((d, i) => {
    const y = 25 + (i * 28);
    legend.append('rect')
      .attr('x', 0)
      .attr('y', y - 8)
      .attr('width', 16)
      .attr('height', 16)
      .attr('fill', countryColorScale(d.count))
      .attr('stroke', '#444')
      .attr('stroke-width', 0.5);

    legend.append('text')
      .attr('x', 22)
      .attr('y', y + 5)
      .text(d.label)
      .style('font-size', '12px')
      .style('fill', '#333');
  });

  // Add styles (no animation)
  const defs = svg.append('defs');
  defs.append('style').text(`
    .destination-circle {
      cursor: pointer;
      transition: opacity 0.2s ease;
    }

    .destination-circle:hover {
      filter: drop-shadow(0 0 6px rgba(255, 100, 0, 0.6));
    }
  `);

  // Statistics
  const totalDestCount = d3.sum(destinationData, d => d.count);
  d3.select('#mapStats').html(`
    🌍 <strong>Global Travel Hotspots</strong> | 
    Total: ${totalDestCount.toLocaleString()} | 
    Top: <strong>${destinationData[0].destination}</strong> (${destinationData[0].count})
  `);
}

// ============= 3. ENHANCED INTERACTIVE PIE CHART =============
async function drawActivityPie() {
  const data = await fetchJSON('d3_visualization/travel_activities.json');

  const width = 500;
  const height = 450;
  const radius = Math.min(width, height) / 2 - 30;

  const svg = d3.select('#activityPieChart').append('svg')
    .attr('width', width)
    .attr('height', height)
    .append('g')
    .attr('transform', `translate(${width / 2},${height / 2})`);

  // Color scale
  const color = d3.scaleOrdinal()
    .domain(data.map(d => d.activity))
    .range(['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a']);

  // Pie generator
  const pie = d3.pie().value(d => d.count);
  const arc = d3.arc()
    .innerRadius(radius * 0.3)
    .outerRadius(radius);

  const arcHover = d3.arc()
    .innerRadius(radius * 0.3)
    .outerRadius(radius + 10);

  // Draw pie slices
  const slices = svg.selectAll('.slice')
    .data(pie(data))
    .enter()
    .append('g')
    .attr('class', 'slice');

  slices.append('path')
    .attr('class', 'pie-path')
    .attr('d', arc)
    .attr('fill', d => color(d.data.activity))
    .attr('stroke', 'white')
    .attr('stroke-width', 2)
    .on('mousemove', function (event, d) {
      d3.select(this).transition().duration(200).attr('d', arcHover);
      const percent = ((d.data.count / d3.sum(data, x => x.count)) * 100).toFixed(1);
      showTooltip(`
        <strong>${d.data.activity}</strong><br/>
        Count: ${d.data.count.toLocaleString()}<br/>
        Percentage: ${percent}%
      `, event.pageX, event.pageY);
    })
    .on('mouseleave', function () {
      d3.select(this).transition().duration(200).attr('d', arc);
      hideTooltip();
    });

  // Add animation on load
  slices.selectAll('.pie-path')
    .transition()
    .duration(800)
    .ease(d3.easeElastic)
    .attr('d', arc);

  // Legend with percentages
  const total = d3.sum(data, d => d.count);
  const legend = d3.select('#activityPieLegend');
  legend.selectAll('*').remove();

  const legendItems = legend.selectAll('.legend-item')
    .data(data)
    .enter()
    .append('div')
    .attr('class', 'legend-item');

  legendItems.append('span')
    .attr('class', 'legend-color')
    .style('background-color', d => color(d.activity));

  legendItems.append('span')
    .text(d => {
      const percent = ((d.count / total) * 100).toFixed(1);
      return `${d.activity}: ${d.count} (${percent}%)`;
    });

  // Statistics
  const topActivity = data.reduce((max, d) => d.count > max.count ? d : max);
  d3.select('#activityStats').html(`Total Activities: ${total.toLocaleString()} | Most Common: ${topActivity.activity} (${topActivity.count})`);
}

// ============= INITIALIZE ALL VISUALIZATIONS =============
window.addEventListener('DOMContentLoaded', () => {
  console.log('Loading visualizations...');

  Promise.all([
    drawCategoryBar(),
    drawDestinationMap(),
    drawActivityPie()
  ]).then(() => {
    console.log('All visualizations loaded successfully!');
  }).catch(err => {
    console.error('Error loading visualizations:', err);
  });
});
