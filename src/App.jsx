import { useState } from "react";
import "./App.css";

const API_KEY = "133108b17a7330ec410c96654e3976e2";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [error, setError] = useState("");

  const getWeatherEmoji = (type) => {
    switch (type) {
      case "Clouds":
        return "☁️";
      case "Rain":
        return "🌧️";
      case "Clear":
        return "☀️";
      case "Snow":
        return "❄️";
      case "Thunderstorm":
        return "🌩️";
      default:
        return "🌤️";
    }
  };

  const getWeather = async () => {
    if (!city.trim()) return;

    setError("");

    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
      );

      if (!res.ok) throw new Error("City not found");

      const data = await res.json();
      setWeather(data);

      getForecast(city);
    } catch (err) {
      setWeather(null);
      setForecast([]);
      setError("The city is not found!");
    }
  };

  const getForecast = async (city) => {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
    );

    const data = await res.json();

    const days = {};
    data.list.forEach((item) => {
      const date = item.dt_txt.split(" ")[0];
      if (!days[date]) days[date] = item;
    });

    const forecastArray = Object.keys(days)
      .slice(1, 6)
      .map((date) => ({
        date,
        temp: Math.round(days[date].main.temp),
        type: days[date].weather[0].main,
      }));

    setForecast(forecastArray);
  };

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="container">
      <h1 className="app-title">Weather App</h1>

      <div className="search-box">
        <input
          type="text"
          placeholder="Search for a city..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button onClick={getWeather}>🔍</button>
      </div>

      {error && <p className="error">{error}</p>}

      {weather && (
        <>
          <div className="weather-card">
            <h2 className="city">{weather.name}</h2>
            <p className="today">{today}</p>

            <div className="weather-icon">
              {getWeatherEmoji(weather.weather[0].main)}
            </div>

            <div className="temp">
              {Math.round(weather.main.temp)}°C
            </div>

            <p className="desc">
              {weather.weather[0].description}
            </p>

            <div className="details">
              <div className="detail-item">
                <div className="icon">🌬️</div>
                <p>Wind</p>
                <span>{weather.wind.speed} km/h</span>
              </div>

              <div className="detail-item">
                <div className="icon">💧</div>
                <p>Humidity</p>
                <span>{weather.main.humidity}%</span>
              </div>

              <div className="detail-item">
                <div className="icon">👁️</div>
                <p>Visibility</p>
                <span>
                  {(weather.visibility / 1000).toFixed(1)} km
                </span>
              </div>
            </div>
          </div>

          {forecast.length > 0 && (
            <>
              <h3 className="forecast-title">5-Day Forecast</h3>

              <div className="forecast">
                {forecast.map((day, index) => (
                  <div key={index} className="day">
                    <p>
                      {new Date(day.date).toLocaleDateString("en-US", {
                        weekday: "short",
                      })}
                    </p>
                    <span>{getWeatherEmoji(day.type)}</span>
                    <p>{day.temp}°C</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default App;