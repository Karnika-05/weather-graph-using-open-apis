// ES6 module: arrow functions, async/await, promises, callbacks demo
let chart = null;

const $ = (sel) => document.querySelector(sel);

const API_BASE = 'https://api.openweathermap.org/data/2.5/forecast';

// Read inputs
const getInputs = () => ({
  city: $('#city').value.trim(),
  apiKey: $('#apiKey').value.trim()
});

// Small helper to show messages
const setInfo = (msg) => { $('#info').textContent = msg; };

// Fetch wrapper using async/await (returns a Promise)
const fetchForecast = async (city, apiKey) => {
  if (!apiKey) {
    throw new Error('Please provide an OpenWeatherMap API key');
  }
  const url = `${API_BASE}?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`;
  const res = await fetch(url);
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`HTTP ${res.status}: ${res.statusText} ${errText}`);
  }
  return res.json();
};

// Transform API response into labels and values using array map
const toChartData = (data) => {
  const labels = data.list.map(i => i.dt_txt);
  const temps = data.list.map(i => i.main.temp);
  return { labels, temps, cityName: `${data.city.name}, ${data.city.country}` };
};

// Render Chart.js line chart
const renderChart = ({labels, temps}) => {
  const ctx = $('#weatherChart').getContext('2d');
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Temp (°C)',
        data: temps,
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75,192,192,0.1)',
        tension: 0.2,
        pointRadius: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { x: { display: true }, y: { display: true } }
    }
  });
};

// Demonstrate a callback: called after chart renders
const afterRender = (cb) => {
  // small async wait to simulate work, then call callback
  setTimeout(() => cb && cb(), 100);
};

// Main handler using async/await and showing errors
const handleFetch = async () => {
  const {city, apiKey} = getInputs();
  if (!city) { setInfo('Please enter a city'); return; }
  setInfo('Fetching...');
  try {
    const raw = await fetchForecast(city, apiKey); // promise resolved with await
    const chartData = toChartData(raw);
    renderChart(chartData);
    // callback-style continuation
    afterRender(() => setInfo(`Forecast for ${chartData.cityName} — ${chartData.labels.length} points`));
  } catch (err) {
    setInfo(err.message);
  }
};

// Wire UI with event listeners (arrow functions)
$('#fetchBtn').addEventListener('click', () => handleFetch());

// Also allow Enter in API key field
$('#apiKey').addEventListener('keydown', (e) => { if (e.key === 'Enter') handleFetch(); });

// Export nothing; module acts directly on DOM
