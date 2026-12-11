"use client";

import { GeocodingSchema, WeatherApiSchema } from "./schemas/weather";
import { useState, useEffect } from "react";

interface WeatherData {
  city: string;
  temperature: number;
  windSpeed: number;
  description: string;
}

function getWeatherDescription(code: number): string {
  if (code === 0) return "Ясно и чисто";
  if (code >= 1 && code <= 3) return "Переменная облачность";
  if (code === 45 || code === 48) return "Туман";
  if (code >= 51 && code <= 67) return "Дождь";
  if (code >= 71 && code <= 77) return "Снег";
  if (code >= 80 && code <= 82) return "Ливень";
  if (code >= 85 && code <= 86) return "Снегопад";
  if (code >= 95) return "Гроза";
  return "Осадки";
}

export default function WeatherPage() {
  const [cityInput, setCityInput] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchWeatherByCity(cityName: string): Promise<WeatherData> {
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        cityName,
      )}&count=1&language=ru&format=json`,
    );

    if (!geoResponse.ok) {
      throw new Error("Не удалось найти город. Попробуйте позже.");
    }

    const geoJson: unknown = await geoResponse.json();

    const geoResult = GeocodingSchema.safeParse(geoJson);

    if (!geoResult.success) {
      throw new Error("Сервер вернул некорректные данные о городе.");
    }

    const geoData = geoResult.data;

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("Город не найден. Проверьте название.");
    }

    const location = geoData.results[0];

    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,wind_speed_10m,weather_code&wind_speed_unit=ms`,
    );

    if (!weatherResponse.ok) {
      throw new Error("Не удалось получить данные о погоде.");
    }

    const weatherJson: unknown = await weatherResponse.json();

    const weatherResult = WeatherApiSchema.safeParse(weatherJson);

    if (!weatherResult.success) {
      throw new Error("Сервер вернул некорректные данные о погоде.");
    }

    const weatherData = weatherResult.data;

    return {
      city: location.name,
      temperature: Math.round(weatherData.current.temperature_2m),
      windSpeed: weatherData.current.wind_speed_10m,
      description: getWeatherDescription(weatherData.current.weather_code),
    };
  }

  useEffect(() => {
    let cancelled = false;

    fetchWeatherByCity("Красноярск")
      .then((data) => {
        if (!cancelled) {
          setWeather(data);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Ошибка соединения с сервером.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSearch = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    const cityName = cityInput.trim();

    if (!cityName) return;

    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchWeatherByCity(cityName);
      setWeather(data);
      setCityInput("");
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Ошибка соединения с сервером.",
      );
      setWeather(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-slate-100 flex flex-col items-center justify-start sm:justify-center px-4 py-8 sm:p-6 font-sans">
      <div className="w-full max-w-md bg-slate-900/70 backdrop-blur-xl border border-slate-800 rounded-3xl p-5 sm:p-8 shadow-2xl flex flex-col gap-5 sm:gap-6">
        <div className="text-center">
          <h1 className="text-2xl font-black tracking-wider text-sky-400 uppercase">
            SkyCast//Погода
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Прогноз в реальном времени
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            placeholder="Введите город..."
            className="w-full min-w-0 flex-1 bg-slate-950/80 border border-slate-800 focus:border-sky-500/60 rounded-2xl px-4 py-3 text-sm text-white outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-black text-sm px-5 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer"
          >
            {isLoading ? "..." : "Найти"}
          </button>
        </form>

        {isLoading && (
          <div className="text-center text-sky-300 text-sm py-8 animate-pulse">
            Загружаем данные о погоде...
          </div>
        )}

        {error && !isLoading && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs text-center p-3 rounded-2xl">
            {error}
          </div>
        )}

        {weather && !isLoading && (
          <div className="w-full bg-slate-950/60 border border-slate-800/80 rounded-2xl p-5 sm:p-6 flex flex-col items-center gap-4 text-center">
            <span className="text-base sm:text-lg font-bold text-slate-200 tracking-wide">
              📍{weather.city}
            </span>

            <div className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-300 to-blue-500">
              {weather.temperature > 0
                ? `+${weather.temperature}° `
                : `${weather.temperature}°`}
            </div>

            <span className="text-sm font-medium text-sky-300 bg-sky-500/10 border border-sky-500/20 px-3 py-1 rounded-full">
              {weather.description}
            </span>

            <div className="w-full border-t border-slate-800/80 pt-4 mt-2 flex justify-between text-xs text-slate-400">
              <span>Скорость ветра</span>
              <span className="font-bold text-slate-200">
                {weather.windSpeed} м/с
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
