// ============================================================
// utils.js – Funcții pure extrase din script.js pentru testare
// Proiect 11 – Aplicație Meteo Smart
// Echipă: Crenganiș Andreea-Bianca, Istratuc Iraida
// ============================================================

// Returnează emoji în funcție de codul meteo OWM și momentul zilei
// Autor: Crenganiș Andreea-Bianca
function getEmoji(id, isNight = false) {
  if (id === 800) return isNight ? "🌙" : "☀️";
  if (id >= 801 && id <= 802) return isNight ? "🌤️" : "⛅";
  if (id >= 803 && id <= 804) return "☁️";
  if (id >= 200 && id < 300) return "⛈️";
  if (id >= 300 && id < 400) return "🌦️";
  if (id >= 500 && id < 510) return "🌧️";
  if (id >= 510 && id < 600) return "❄️";
  if (id >= 600 && id < 700) return isNight ? "🌨️" : "❄️";
  if (id >= 700 && id < 800) return "🌫️";
  return "🌡️";
}

// Transformă gradele vântului (0-360°) în direcții cardinale
// Autor: Crenganiș Andreea-Bianca
function deg2dir(deg) {
  if (deg == null) return "—";
  return ["N", "NE", "E", "SE", "S", "SV", "V", "NV"][Math.round(deg / 45) % 8];
}

// Pune prima literă cu majusculă
// Autor: Istratuc Iraida
function cap(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
}

// Calculează punctul de rouă din temperatură și umiditate
// Autor: Istratuc Iraida
function calcDewPoint(temp, humidity) {
  return parseFloat((temp - (100 - humidity) / 5).toFixed(1));
}

// Convertește viteza vântului din m/s în km/h
// Autor: Crenganiș Andreea-Bianca
function msToKmh(ms) {
  return parseFloat((ms * 3.6).toFixed(1));
}

// Convertește temperatura din Celsius în Fahrenheit
// Autor: Istratuc Iraida
function celsiusToFahrenheit(c) {
  return Math.round((c * 9) / 5 + 32);
}

module.exports = { getEmoji, deg2dir, cap, calcDewPoint, msToKmh, celsiusToFahrenheit };
