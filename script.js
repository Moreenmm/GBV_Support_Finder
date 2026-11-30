// API address: Flask serves the page and the API from the same place,
// so use relative URLs. Only fall back to localhost:5000 when index.html
// is opened directly as a file.
const API_BASE = window.location.protocol === 'file:'
  ? 'http://localhost:5000'
  : '';
// GLOBAL STATE
let allResults = [];
let currentFilter = 'all';

// TYPE MAPPING
const typeMap = {
  'medical':    { label: 'Medical',     cls: 'medical',  icon: '+' },
  'legal aid':  { label: 'Legal Aid',   cls: 'legal',    icon: 'L' },
  'shelter':    { label: 'Shelter',     cls: 'shelter',  icon: 'S' },
  'counselling':{ label: 'Counselling', cls: 'mental',   icon: 'C' },
};

function getTypeInfo(type = '') {
  return typeMap[type.toLowerCase()] || { label: type, cls: '', icon: '*' };
}

// RENDER CARDS
function renderCards(data) {
  const grid = document.getElementById('results');
  const empty = document.getElementById('emptyState');

  if (!data || data.length === 0) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');

  grid.innerHTML = data.map((c) => {
    const info = getTypeInfo(c.type);
    const location = c.location || '';
    const county = c.county ? ` · ${c.county} County` : '';

    return `
      <div class="facility-card">
        <div class="card-top">
          <div class="card-icon">${info.icon}</div>
          <span class="card-badge">${info.label}</span>
        </div>

        <div class="card-name">${c.name}</div>

        <div class="card-meta">
          <div class="meta-item">
            <span>${location}${county}</span>
          </div>

          ${c.phone ? `
          <div class="meta-item">
            <span>${c.phone}</span>
          </div>` : ''}
        </div>

        <div class="card-tags">
          <span class="tag ${info.cls}">${info.label}</span>
        </div>

        <div class="card-footer">
          ${c.phone ? `<a href="tel:${c.phone}" class="btn-call">Call Now</a>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

// FILTER
const filterMap = {
  medical: 'medical',
  legal:   'legal aid',
  shelter: 'shelter',
  mental:  'counselling',
};

function filterServices(type, btn) {
  currentFilter = type;

  document.querySelectorAll('.filter-btn').forEach(b => {
    b.classList.remove('active');
  });

  if (btn) btn.classList.add('active');

  applyFilter();
}

// Show allResults, narrowed to the currently selected filter
function applyFilter() {
  if (currentFilter === 'all') {
    renderCards(allResults);
    return;
  }

  const filtered = allResults.filter(
    c => c.type?.toLowerCase() === filterMap[currentFilter]
  );

  renderCards(filtered);
}

// SEARCH
async function searchServices() {
  const input = document.getElementById('locationInput');
  const location = input.value.trim();

  const loading = document.getElementById('loadingState');
  const error   = document.getElementById('errorState');
  const empty   = document.getElementById('emptyState');
  const grid    = document.getElementById('results');

  error.classList.add('hidden');
  empty.classList.add('hidden');
  grid.innerHTML = '';

  loading.innerHTML = `
    <div class="skeleton-grid">
      ${Array(6).fill('<div class="skeleton-card"></div>').join('')}
    </div>`;

  try {
    let data;
    try{
      const url = location
        ? `${API_BASE}/api/centers?location=${encodeURIComponent(location)}`
        : `${API_BASE}/api/centers`;

      const res = await fetch(url);
      if (!res.ok) throw new Error('Server error');
      data = await res.json();

    } catch (apiErr) {
      console.warn('API unavailable, using centers.json instead:', apiErr);

      const res = await fetch('centers.json');
      if (!res.ok) throw new Error('Could not load centers.json');
      const all = await res.json();

      const q = location.toLowerCase();
      data = q
        ? all.filter(c =>
            (c.location || '').toLowerCase().includes(q) ||
            (c.county || '').toLowerCase().includes(q))
        : all;
    }

    allResults = data;
    loading.innerHTML = '';
    applyFilter();

  } catch (err) {
    loading.innerHTML = '';
    error.classList.remove('hidden');
    console.error("Fetch error:", err);
  }
}

// GEOLOCATION
function getLocation() {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported by your browser");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
        );
        const data = await res.json();

        const addr = data.address || {};

        const place =
          addr.city ||
          addr.town ||
          addr.village ||
          addr.county ||
          addr.state ||
          "Nairobi";

        document.getElementById("locationInput").value = place;

        searchServices();

      } catch (err) {
        console.error("Geolocation error:", err);
        document.getElementById("locationInput").value = "Nairobi";
        searchServices();
      }
    },
    () => {
      alert("Please allow location access");
    }
  );
}

// EMERGENCY BANNER
function closeBanner() {
  document.getElementById('emergencyBanner')?.classList.add('hidden');
}

document.addEventListener('DOMContentLoaded', () => {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  searchServices();

  document.getElementById('locationInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') searchServices();
  });
});