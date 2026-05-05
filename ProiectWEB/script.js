// ============================================================
// Proiect 11 – Aplicație Meteo Smart
// Echipă: Crenganiș Andreea-Bianca, Istratuc Iraida
// Tehnologii: HTML5, CSS3, JavaScript ES6+, Leaflet.js
// Date furnizate de: OpenWeatherMap API
// ============================================================

// 1. CONFIGURARE API
// Autor: Crenganiș Andreea-Bianca
const API_KEY = "0a17ea16c8000719bce15ca0cb50314a";
const BASE_URL = "https://api.openweathermap.org/data/2.5";
const UNITS = "metric";
const LANG = "ro";

// 2. STAREA APLICAȚIEI
// Autor: Crenganiș Andreea-Bianca
let currentCity = null;
let currentLat = null;
let currentLon = null;
let isDark = false;

// Ultimele căutări salvate în browser
// Autor: Istratuc Iraida
let recentSearches = JSON.parse(localStorage.getItem("meteo_recent") || "[]");
// Orașele favorite salvate în browser
// Autor: Istratuc Iraida
let favorites = JSON.parse(
  localStorage.getItem("meteo_favorites") ||
    '["Iași","București","Cluj-Napoca"]',
);

// Harta principală Leaflet
// Autor: Crenganiș Andreea-Bianca
let mainMap = null;

// Markerul de pe hartă
// Autor: Crenganiș Andreea-Bianca
let mainMarker = null;

// 3. FUNCȚII SCURTE PENTRU SELECTAREA ELEMENTELOR HTML
// Autor: Istratuc Iraida
// Selectează un element după id
const $ = (id) => document.getElementById(id);

// 4. PORNIREA APLICAȚIEI
// Autor: Crenganiș Andreea-Bianca, Istratuc Iraida
document.addEventListener("DOMContentLoaded", () => {
  // Actualizează ora din footer – Istratuc Iraida
  updateFooterTime();
  setInterval(updateFooterTime, 1000);
  // Afișează istoricul și favoritele salvate – Istratuc Iraida
  renderChips();
  // Inițializează harta – Crenganiș Andreea-Bianca
  initMainMap();
  // Dacă există căutări recente, încarcă automat ultima căutare – Crenganiș Andreea-Bianca
  if (recentSearches.length > 0) {
    fetchWeather(recentSearches[0]);
  }

  // Căutare oraș la click pe buton – Crenganiș Andreea-Bianca
  $("searchBtn").addEventListener("click", () => {
    const city = $("cityInput").value.trim();
    if (city) fetchWeather(city);
    else showError("Introdu un nume de oraș valid.");
  });
  // Căutare oraș la apăsarea tastei Enter – Crenganiș Andreea-Bianca
  $("cityInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") $("searchBtn").click();
  });

  // Folosirea locației curente (Geolocation API) – Crenganiș Andreea-Bianca
  $("locationBtn").addEventListener("click", () => {
    if (!navigator.geolocation) {
      showError("Geolocalizarea nu este suportată.");
      return;
    }
    $("locationBtn").textContent = "📍 Se detectează...";
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
        $("locationBtn").textContent = "📍 Folosește locația mea";
      },
      () => {
        showError("Nu s-a putut accesa locația.");
        $("locationBtn").textContent = "📍 Folosește locația mea";
      },
    );
  });

  // Dark mode – Istratuc Iraida
  $("darkToggle").addEventListener("click", () => {
    isDark = !isDark;
    document.body.classList.toggle("dark", isDark);
    $("darkToggle").querySelector(".toggle-icon").textContent = isDark
      ? "☀️"
      : "🌙";
    $("darkToggle").querySelector(".toggle-label").textContent = isDark
      ? "Light mode"
      : "Dark mode";
  });

  // Adăugare oraș la favorite – Istratuc Iraida
  $("addFavBtn").addEventListener("click", () => {
    if (!currentCity) return;

    if (!favorites.includes(currentCity)) {
      favorites.push(currentCity);
      saveFavorites();
      renderChips();

      $("addFavBtn").textContent = "✅ Adăugat la favorite!";
      $("addFavBtn").classList.add("added");

      setTimeout(() => {
        $("addFavBtn").textContent = "⭐ Adaugă orașul la favorite";
        $("addFavBtn").classList.remove("added");
      }, 2500);
    } else {
      $("addFavBtn").textContent = "⭐ Deja în favorite";

      setTimeout(() => {
        $("addFavBtn").textContent = "⭐ Adaugă orașul la favorite";
      }, 2000);
    }
  });
  // Ștergere istoric căutări – Istratuc Iraida
  $("clearRecent").addEventListener("click", (e) => {
    e.preventDefault();
    recentSearches = [];
    localStorage.setItem("meteo_recent", "[]");
    renderChips();
  });
  // Gestionare favorite: ștergere după nume – Istratuc Iraida
  $("manageFav").addEventListener("click", (e) => {
    e.preventDefault();
    const city = prompt("Șterge un oraș din favorite:");
    if (city) {
      favorites = favorites.filter(
        (f) => f.toLowerCase() !== city.toLowerCase(),
      );
      saveFavorites();
      renderChips();
    }
  });
});

// 5. HARTA LEAFLET
// Autor: Crenganiș Andreea-Bianca
const CARTO_TILE =
  "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
const CARTO_ATTR =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>';

// Creează o hartă Leaflet în containerul specificat – Crenganiș Andreea-Bianca
function createLeafletMap(containerId, lat, lon, zoom) {
  const map = L.map(containerId, {
    zoomControl: true,
    scrollWheelZoom: true,
  }).setView([lat, lon], zoom);

  L.tileLayer(CARTO_TILE, {
    attribution: CARTO_ATTR,
    maxZoom: 18,
    subdomains: "abcd",
  }).addTo(map);
  return map;
}

// Inițializează harta pe România – Crenganiș Andreea-Bianca
function initMainMap() {
  if (mainMap) return;

  mainMap = createLeafletMap("mainMap", 45.8, 24.9, 6);
}
// Mută harta pe orașul căutat și pune marker – Crenganiș Andreea-Bianca
function updateMainMapLocation(lat, lon, cityName, zoom = 8) {
  if (!mainMap) {
    initMainMap();
  }

  mainMap.setView([lat, lon], zoom, { animate: true });

  if (mainMarker) {
    mainMarker.remove();
    mainMarker = null;
  }

  mainMarker = L.marker([lat, lon])
    .addTo(mainMap)
    .bindPopup(`<b>${cityName}</b>`)
    .openPopup();

  setTimeout(() => {
    mainMap.invalidateSize();
  }, 150);
}

// 6. PRELUARE DATE DIN API
// Autor: Crenganiș Andreea-Bianca

// Caută vremea după numele orașului
// Folosește Promise.all pentru a face ambele cereri simultan (weather + forecast)
function fetchWeather(city) {
  showError("");
  setLoading(true);
  return Promise.all([
    fetch(
      `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=${UNITS}&lang=${LANG}`,
    ),
    fetch(
      `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=${UNITS}&lang=${LANG}`,
    ),
  ])
    .then(([wRes, fRes]) => {
      if (!wRes.ok) {
        if (wRes.status === 401) throw new Error("Cheie API invalidă.");
        if (wRes.status === 404)
          throw new Error(`Orașul "${city}" nu a fost găsit.`);
        throw new Error("Eroare server meteo.");
      }
      return Promise.all([wRes.json(), fRes.json()]);
    })
    .then(([weather, forecast]) => {
      applyWeatherData(weather, forecast);
    })
    .catch((error) => {
      showError(error.message);
      $("cityInput").focus();
      $("cityInput").select();
    })
    .finally(() => {
      setLoading(false);
    });
}

// Caută vremea după coordonate GPS – Crenganiș Andreea-Bianca
function fetchWeatherByCoords(lat, lon) {
  showError("");
  setLoading(true);
  return Promise.all([
    fetch(
      `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${UNITS}&lang=${LANG}`,
    ),
    fetch(
      `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${UNITS}&lang=${LANG}`,
    ),
  ])
    .then(([wRes, fRes]) => {
      if (!wRes.ok) throw new Error("Eroare la obținerea datelor meteo.");
      return Promise.all([wRes.json(), fRes.json()]);
    })
    .then(([weather, forecast]) => {
      $("cityInput").value = weather.name;
      applyWeatherData(weather, forecast);
    })
    .catch((err) => {
      showError(err.message);
    })
    .finally(() => {
      setLoading(false);
    });
}

// Preia indicele UV printr-un apel separat la API – Crenganiș Andreea-Bianca
function fetchUVI(lat, lon) {
  return fetch(`${BASE_URL}/uvi?lat=${lat}&lon=${lon}&appid=${API_KEY}`)
    .then((res) => {
      if (!res.ok) {
        setUV(null);
        return;
      }
      return res.json();
    })
    .then((d) => {
      if (d) setUV(d.value);
    })
    .catch(() => {
      setUV(null);
    });
}

// Afișează indicele UV cu badge colorat în funcție de nivel – Crenganiș Andreea-Bianca
function setUV(val) {
  const el = $("dUV");
  if (val === null || val === undefined) {
    el.innerHTML = "—";
    return;
  }
  const v = Math.round(val);
  let cls = "uv-low",
    label = "Scăzut";
  if (v >= 3 && v <= 5) {
    cls = "uv-mod";
    label = "Moderat";
  }
  if (v >= 6 && v <= 7) {
    cls = "uv-high";
    label = "Ridicat";
  }
  if (v >= 8 && v <= 10) {
    cls = "uv-high";
    label = "F. ridicat";
  }
  if (v >= 11) {
    cls = "uv-high";
    label = "Extrem";
  }
  el.innerHTML = `${v} <span class="uv-badge ${cls}">${label}</span>`;
}

// 7. APLICAREA DATELOR ÎN INTERFAȚĂ
// Autor: Crenganiș Andreea-Bianca, Istratuc Iraida

// Funcția centrală: primește datele și actualizează toată aplicația
// Autor: Crenganiș Andreea-Bianca
function applyWeatherData(weather, forecast) {
  currentCity = weather.name;
  currentLat = weather.coord.lat;
  currentLon = weather.coord.lon;

  addToRecent(weather.name);       // salvează în istoric – Istratuc Iraida
  renderCurrentWeather(weather);   // afișează vremea curentă – Istratuc Iraida
  renderForecast(forecast);        // afișează prognoza 5 zile – Istratuc Iraida
  renderMapFooter(weather);        // actualizează footer-ul hărții – Crenganiș Andreea-Bianca
  updateMainMapLocation(           // mută harta pe oraș – Crenganiș Andreea-Bianca
    currentLat,
    currentLon,
    `${weather.name}, ${weather.sys.country}`,
    7,
  );
  fetchUVI(currentLat, currentLon); // apel separat pentru indicele UV – Crenganiș Andreea-Bianca

  animateEl("currentWeather");
  animateEl("detailsGrid");
}

// Afișează vremea curentă în panoul din dreapta
// Autor: Istratuc Iraida
function renderCurrentWeather(d) {
  const { name, sys, weather, main, wind, visibility, clouds } = d;
  const isNight = weather[0].icon.endsWith("n");

  $("cwLocation").textContent = `${name}, ${sys.country}`;
  $("cwIcon").textContent = getEmoji(weather[0].id, isNight);
  $("cwDesc").textContent = cap(weather[0].description);
  // Temperatura afișată atât în Celsius cât și în Fahrenheit
  $("cwTemp").textContent =
    `${Math.round(main.temp)}°C / ${Math.round((main.temp * 9) / 5 + 32)}°F`;

  $("dHumidity").textContent = `${main.humidity}%`;
  // Viteza vântului convertită din m/s în km/h
  $("dWind").textContent = `${(wind.speed * 3.6).toFixed(1)} km/h`;
  // Direcția vântului convertită din grade în puncte cardinale
  $("dWindDir").textContent = deg2dir(wind.deg);

  $("dSunrise").textContent = fmtTime(new Date(sys.sunrise * 1000));
  $("dSunset").textContent = fmtTime(new Date(sys.sunset * 1000));
  $("dPressure").textContent = `${main.pressure} hPa`;
  $("dFeels").textContent = `${Math.round(main.feels_like)}°C`;
  $("dUV").textContent = "Se încarcă...";
  $("dVisibility").textContent = visibility
    ? `${(visibility / 1000).toFixed(1)} km`
    : "—";

  const rainMm = d.rain ? d.rain["1h"] || d.rain["3h"] || 0 : 0;
  $("ePrecip").textContent = `${rainMm.toFixed(1)} mm`;
  $("eGust").textContent = wind.gust
    ? `${(wind.gust * 3.6).toFixed(1)} km/h`
    : "Fără rafale";
  $("eClouds").textContent = `${clouds.all}%`;
  // Punct de rouă calculat din temperatură și umiditate
  $("eDew").textContent =
    `${(main.temp - (100 - main.humidity) / 5).toFixed(1)}°C`;

  buildRecommendation(
    main.temp,
    weather[0].id,
    wind.speed * 3.6,
    main.humidity,
  );
}

// Afișează prognoza pe 5 zile, alegând înregistrarea de la ora 12:00 pentru fiecare zi
// Autor: Istratuc Iraida
function renderForecast(data) {
  const days = {};
  data.list.forEach((item) => {
    const key = new Date(item.dt * 1000).toISOString().split("T")[0];
    const hour = new Date(item.dt * 1000).getHours();
    if (
      !days[key] ||
      Math.abs(hour - 12) <
        Math.abs(new Date(days[key].dt * 1000).getHours() - 12)
    )
      days[key] = item;
  });

  const today = new Date().toISOString().split("T")[0];
  const dayNames = ["Dum", "Lun", "Mar", "Mie", "Joi", "Vin", "Sâm"];
  const monthNames = [
    "ian", "feb", "mar", "apr", "mai", "iun",
    "iul", "aug", "sep", "oct", "nov", "dec",
  ];
  const container = $("forecastRow");
  container.innerHTML = "";

  Object.keys(days)
    .slice(0, 5)
    .forEach((key, i) => {
      const item = days[key];
      const date = new Date(item.dt * 1000);
      const isToday = key === today;
      const isNight = item.weather[0].icon.endsWith("n");
      const dayEntries = data.list.filter(
        (e) => new Date(e.dt * 1000).toISOString().split("T")[0] === key,
      );
      const minT = Math.min(...dayEntries.map((e) => e.main.temp_min));
      const maxT = Math.max(...dayEntries.map((e) => e.main.temp_max));
      // pop = probability of precipitation (0-1), calculat ca medie a zilei
      const pop =
        dayEntries.reduce((s, e) => s + (e.pop || 0), 0) / dayEntries.length;

      const card = document.createElement("div");
      card.className = `forecast-day animate-in${isToday ? " today" : ""}`;
      card.style.animationDelay = `${i * 0.07}s`;
      card.innerHTML = `
      <div class="fd-day">${isToday ? "Azi" : dayNames[date.getDay()]}</div>
      <div class="fd-date">${date.getDate()} ${monthNames[date.getMonth()]}</div>
      <div class="fd-icon">${getEmoji(item.weather[0].id, isNight)}</div>
      <div class="fd-temps">
        <span class="fd-max">${Math.round(maxT)}°</span>
        <span class="fd-min">${Math.round(minT)}°</span>
      </div>
      <div class="fd-desc">${cap(item.weather[0].description)}</div>
      <div class="fd-precip">💧 ${Math.round(pop * 100)}%</div>
    `;
      container.appendChild(card);
    });
}

// Actualizează informațiile de sub hartă (coordonate și oraș)
// Autor: Crenganiș Andreea-Bianca
function renderMapFooter(data) {
  $("mapCity").textContent = `${data.name}, ${data.sys.country}`;
  $("mapWindInfo").textContent =
    `Coordonate: ${data.coord.lat.toFixed(2)}, ${data.coord.lon.toFixed(2)}`;
  $("mapUpdate").textContent = "Actualizat acum câteva momente";
}

// Generează recomandarea meteo bazată pe cod vreme, temperatură, vânt și umiditate
// Autor: Istratuc Iraida
function buildRecommendation(temp, id, windKmh, hum) {
  let icon = "☀️",
    text = "";
  if (id >= 200 && id < 300) {
    icon = "⛈️";
    text = "Furtuni cu tunete! Stai în interior.";
  } else if (id >= 300 && id < 400) {
    icon = "☂️";
    text = "Burnițe ușoare. Ia o umbrelă ușoară.";
  } else if (id >= 500 && id < 600) {
    icon = "🌧️";
    text = "Ploaie! Ia umbrela și impermeabilul.";
  } else if (id >= 600 && id < 700) {
    icon = "❄️";
    text = "Ninsoare! Haine groase și atenție pe gheață.";
  } else if (id >= 700 && id < 800) {
    icon = "🌫️";
    text = "Vizibilitate redusă. Conduce cu prudență!";
  } else if (id === 800) {
    if (temp > 28) {
      icon = "☀️";
      text = "Cer senin și cald! Protecție solară necesară.";
    } else if (temp > 15) {
      icon = "😊";
      text = "Zi frumoasă! Ideal pentru activități în aer liber.";
    } else {
      icon = "🧥";
      text = "Cer senin dar răcoros. Ia o jachetă ușoară.";
    }
  } else {
    if (temp < 5) {
      icon = "🧤";
      text = "Temperaturi scăzute! Mănuși și căciulă obligatorii.";
    } else if (temp < 12) {
      icon = "🧥";
      text = "Parțial noros și răcoros. O haină caldă este necesară.";
    } else {
      icon = "👕";
      text = "Vreme moale cu nori. Îmbrăcăminte normală.";
    }
  }
  if (windKmh > 40) text += " Vânt puternic!";
  if (hum > 85) text += " Umiditate ridicată.";
  $("recIcon").textContent = icon;
  $("recText").textContent = text;
}

// 8. ISTORIC ȘI FAVORITE
// Autor: Istratuc Iraida

// Afișează chips-urile pentru istoricul de căutări și orașele favorite
function renderChips() {
  $("recentList").innerHTML = "";
  recentSearches
    .slice(0, 5)
    .forEach((c) =>
      $("recentList").appendChild(makeChip("🕐", c, () => fetchWeather(c))),
    );
  $("favList").innerHTML = "";
  favorites
    .slice(0, 6)
    .forEach((c) =>
      $("favList").appendChild(makeChip(favIcon(c), c, () => fetchWeather(c))),
    );
}

// Creează un chip/buton clickabil pentru un oraș – Istratuc Iraida
function makeChip(icon, label, onClick) {
  const d = document.createElement("div");
  d.className = "chip";
  d.innerHTML = `<span class="chip-icon">${icon}</span>${label}`;
  d.addEventListener("click", onClick);
  return d;
}

// Iconițe predefinite pentru orașe cunoscute – Istratuc Iraida
const FAV_ICONS = {
  Sibiu: "☀️",
  Oradea: "🌤️",
  Londra: "🌧️",
  Paris: "☀️",
  Barcelona: "☀️",
  București: "🌤️",
  Iași: "🌤️",
};
const favIcon = (c) => FAV_ICONS[c] || "⭐";

// 9. FUNCȚII AJUTĂTOARE
// Autor: Crenganiș Andreea-Bianca, Istratuc Iraida

// Returnează emoji reprezentativ în funcție de codul meteo OWM și momentul zilei
// Autor: Crenganiș Andreea-Bianca
function getEmoji(id, isNight = false) {
  if (id === 800) return isNight ? "🌙" : "☀️";
  if (id >= 801 && id <= 802) return isNight ? "🌤️" : "⛅";
  if (id >= 803 && id <= 804) return "☁️";
  if (id >= 200 && id < 300) return "⛈️";
  if (id >= 300 && id < 400) return "🌦️";
  if (id >= 500 && id < 510) return "🌧️";
  if (id >= 510 && id < 600) return "❄️"; // freezing rain / sleet
  if (id >= 600 && id < 700) return isNight ? "🌨️" : "❄️";
  if (id >= 700 && id < 800) return "🌫️";
  return "🌡️";
}

// Transformă gradele vântului (0-360°) în direcții cardinale (N, NE, E...)
// Autor: Crenganiș Andreea-Bianca
function deg2dir(deg) {
  if (deg == null) return "—";
  return ["N", "NE", "E", "SE", "S", "SV", "V", "NV"][Math.round(deg / 45) % 8];
}

// Formatează un obiect Date ca oră HH:MM în română – Istratuc Iraida
function fmtTime(date) {
  return date.toLocaleTimeString("ro-RO", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Pune prima literă cu majusculă – Istratuc Iraida
function cap(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
}

// Adaugă orașul în istoricul căutărilor și îl salvează în LocalStorage
// Autor: Istratuc Iraida
function addToRecent(city) {
  recentSearches = recentSearches.filter(
    (c) => c.toLowerCase() !== city.toLowerCase(),
  );
  recentSearches.unshift(city);
  recentSearches = recentSearches.slice(0, 8);
  localStorage.setItem("meteo_recent", JSON.stringify(recentSearches));
  renderChips();
}

// Salvează lista de favorite în LocalStorage – Istratuc Iraida
function saveFavorites() {
  localStorage.setItem("meteo_favorites", JSON.stringify(favorites));
}

// Afișează sau ascunde mesajul de eroare – Istratuc Iraida
function showError(msg) {
  $("errorMsg").textContent = msg;
  $("errorMsg").classList.toggle("visible", msg.length > 0);
}

// Dezactivează/activează butonul de căutare în timpul încărcării – Istratuc Iraida
function setLoading(state) {
  $("searchBtn").textContent = state ? "..." : "Caută";
  $("searchBtn").disabled = state;
}

// Repornește animația CSS a unui element (forțează reflow) – Istratuc Iraida
function animateEl(id) {
  const el = $(id);
  if (!el) return;
  el.classList.remove("animate-in");
  void el.offsetWidth;
  el.classList.add("animate-in");
}

// Actualizează ora afișată în footer în timp real – Istratuc Iraida
function updateFooterTime() {
  const now = new Date();
  $("footerTime").textContent =
    `Actualizat: ${now.toLocaleDateString("ro-RO", { day: "2-digit", month: "short", year: "numeric" })} ${fmtTime(now)}`;
}
