// ============================================================
// script.test.js – Teste unitare Jest
// Proiect 11 – Aplicație Meteo Smart
// Echipă: Crenganiș Andreea-Bianca, Istratuc Iraida
// ============================================================

const { getEmoji, deg2dir, cap, calcDewPoint, msToKmh, celsiusToFahrenheit } = require("./utils");

// ──────────────────────────────────────────────
// getEmoji – Autor: Crenganiș Andreea-Bianca
// ──────────────────────────────────────────────
describe("getEmoji()", () => {
  test("cer senin ziua → ☀️", () => {
    expect(getEmoji(800, false)).toBe("☀️");
  });

  test("cer senin noaptea → 🌙", () => {
    expect(getEmoji(800, true)).toBe("🌙");
  });

  test("parțial noros ziua → ⛅", () => {
    expect(getEmoji(801, false)).toBe("⛅");
  });

  test("parțial noros noaptea → 🌤️", () => {
    expect(getEmoji(802, true)).toBe("🌤️");
  });

  test("noros → ☁️", () => {
    expect(getEmoji(804)).toBe("☁️");
  });

  test("furtună → ⛈️", () => {
    expect(getEmoji(211)).toBe("⛈️");
  });

  test("ploaie → 🌧️", () => {
    expect(getEmoji(501)).toBe("🌧️");
  });

  test("ninsoare ziua → ❄️", () => {
    expect(getEmoji(601, false)).toBe("❄️");
  });

  test("ninsoare noaptea → 🌨️", () => {
    expect(getEmoji(601, true)).toBe("🌨️");
  });

  test("ceață → 🌫️", () => {
    expect(getEmoji(741)).toBe("🌫️");
  });
});

// ──────────────────────────────────────────────
// deg2dir – Autor: Crenganiș Andreea-Bianca
// ──────────────────────────────────────────────
describe("deg2dir()", () => {
  test("0° → N (nord)", () => {
    expect(deg2dir(0)).toBe("N");
  });

  test("45° → NE (nord-est)", () => {
    expect(deg2dir(45)).toBe("NE");
  });

  test("90° → E (est)", () => {
    expect(deg2dir(90)).toBe("E");
  });

  test("180° → S (sud)", () => {
    expect(deg2dir(180)).toBe("S");
  });

  test("270° → V (vest)", () => {
    expect(deg2dir(270)).toBe("V");
  });

  test("360° → N (echivalent cu 0°)", () => {
    expect(deg2dir(360)).toBe("N");
  });

  test("null → —", () => {
    expect(deg2dir(null)).toBe("—");
  });
});

// ──────────────────────────────────────────────
// cap – Autor: Istratuc Iraida
// ──────────────────────────────────────────────
describe("cap()", () => {
  test("pune majusculă la primul caracter", () => {
    expect(cap("cer senin")).toBe("Cer senin");
  });

  test("șir deja cu majusculă rămâne neschimbat", () => {
    expect(cap("Ploaie")).toBe("Ploaie");
  });

  test("șir gol → șir gol", () => {
    expect(cap("")).toBe("");
  });

  test("null/undefined → șir gol", () => {
    expect(cap(null)).toBe("");
    expect(cap(undefined)).toBe("");
  });
});

// ──────────────────────────────────────────────
// calcDewPoint – Autor: Istratuc Iraida
// ──────────────────────────────────────────────
describe("calcDewPoint()", () => {
  test("20°C și 50% umiditate → 10°C punct de rouă", () => {
    expect(calcDewPoint(20, 50)).toBe(10.0);
  });

  test("25°C și 80% umiditate → 21°C punct de rouă", () => {
    expect(calcDewPoint(25, 80)).toBe(21.0);
  });

  test("0°C și 100% umiditate → 0°C punct de rouă", () => {
    expect(calcDewPoint(0, 100)).toBe(0.0);
  });
});

// ──────────────────────────────────────────────
// msToKmh – Autor: Crenganiș Andreea-Bianca
// ──────────────────────────────────────────────
describe("msToKmh()", () => {
  test("1 m/s → 3.6 km/h", () => {
    expect(msToKmh(1)).toBe(3.6);
  });

  test("10 m/s → 36 km/h", () => {
    expect(msToKmh(10)).toBe(36.0);
  });

  test("0 m/s → 0 km/h", () => {
    expect(msToKmh(0)).toBe(0.0);
  });
});

// ──────────────────────────────────────────────
// celsiusToFahrenheit – Autor: Istratuc Iraida
// ──────────────────────────────────────────────
describe("celsiusToFahrenheit()", () => {
  test("0°C → 32°F (punct de îngheț)", () => {
    expect(celsiusToFahrenheit(0)).toBe(32);
  });

  test("100°C → 212°F (punct de fierbere)", () => {
    expect(celsiusToFahrenheit(100)).toBe(212);
  });

  test("20°C → 68°F (temperatura camerei)", () => {
    expect(celsiusToFahrenheit(20)).toBe(68);
  });

  test("-40°C → -40°F (punct de intersecție scări)", () => {
    expect(celsiusToFahrenheit(-40)).toBe(-40);
  });
});
