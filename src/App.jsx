import React, { useState, useEffect } from 'react';
import { Search, MapPin, Heart, Sun, Cloud, CloudRain, CloudSnow, Wind, Thermometer, Droplets, Eye, Gauge } from 'lucide-react';

// Replace with your actual API key
const API_KEY = "1522b012b328e41cd6d9e6862a40bdac";

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [unit, setUnit] = useState('metric');
  const [favorites, setFavorites] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);

  useEffect(() => {
    // Load saved data from localStorage
    const savedFavorites = localStorage.getItem('weatherFavorites');
    const savedRecent = localStorage.getItem('recentSearches');
    
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
    if (savedRecent) setRecentSearches(JSON.parse(savedRecent));
    
    // Get user's location on app load
    getCurrentLocationWeather();
  }, []);

  const getCurrentLocationWeather = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          await fetchWeatherByCoords(latitude, longitude);
        },
        (error) => {
          console.log('Geolocation error:', error);
        }
      );
    }
  };

  const fetchWeatherByCoords = async (lat, lon) => {
    setLoading(true);
    setError("");
    
    try {
      const [weatherRes, forecastRes] = await Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${unit}`),
        fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${unit}`)
      ]);

      if (!weatherRes.ok || !forecastRes.ok) {
        throw new Error("Failed to fetch weather data");
      }

      const [weatherData, forecastData] = await Promise.all([
        weatherRes.json(),
        forecastRes.json()
      ]);

      setWeather(weatherData);
      setForecast(forecastData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const fetchWeather = async (searchCity) => {
    const cityToSearch = searchCity || city;
    if (!cityToSearch) {
      setError("Please enter a city name");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const [weatherRes, forecastRes] = await Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/weather?q=${cityToSearch}&appid=${API_KEY}&units=${unit}`),
        fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${cityToSearch}&appid=${API_KEY}&units=${unit}`)
      ]);

      if (!weatherRes.ok || !forecastRes.ok) {
        throw new Error("City not found");
      }

      const [weatherData, forecastData] = await Promise.all([
        weatherRes.json(),
        forecastRes.json()
      ]);

      setWeather(weatherData);
      setForecast(forecastData);
      
      // Add to recent searches
      const newRecentSearches = [cityToSearch, ...recentSearches.filter(s => s !== cityToSearch)].slice(0, 5);
      setRecentSearches(newRecentSearches);
      localStorage.setItem('recentSearches', JSON.stringify(newRecentSearches));
      
      setCity("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setWeather(null);
      setForecast(null);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (cityName) => {
    const newFavorites = favorites.includes(cityName)
      ? favorites.filter(f => f !== cityName)
      : [...favorites, cityName];
    
    setFavorites(newFavorites);
    localStorage.setItem('weatherFavorites', JSON.stringify(newFavorites));
  };

  const toggleUnit = () => {
    setUnit(unit === 'metric' ? 'imperial' : 'metric');
  };

  const getWeatherIcon = (weatherMain) => {
    switch (weatherMain.toLowerCase()) {
      case 'clear':
        return <Sun className="w-8 h-8 text-yellow-400" />;
      case 'clouds':
        return <Cloud className="w-8 h-8 text-gray-400" />;
      case 'rain':
      case 'drizzle':
        return <CloudRain className="w-8 h-8 text-blue-400" />;
      case 'snow':
        return <CloudSnow className="w-8 h-8 text-blue-200" />;
      default:
        return <Cloud className="w-8 h-8 text-gray-400" />;
    }
  };

  const getBackgroundClass = (weatherMain) => {
    if (!weatherMain) return 'from-blue-400 to-purple-600';
    
    switch (weatherMain.toLowerCase()) {
      case 'clear':
        return 'from-yellow-400 to-orange-500';
      case 'clouds':
        return 'from-gray-400 to-gray-600';
      case 'rain':
      case 'drizzle':
        return 'from-blue-500 to-indigo-600';
      case 'snow':
        return 'from-blue-200 to-blue-400';
      default:
        return 'from-blue-400 to-purple-600';
    }
  };

  const formatTemperature = (temp) => {
    return `${Math.round(temp)}°${unit === 'metric' ? 'C' : 'F'}`;
  };

  const getDailyForecast = () => {
    if (!forecast) return [];
    
    const dailyData = {};
    
    forecast.list.forEach(item => {
      const date = new Date(item.dt * 1000).toDateString();
      if (!dailyData[date]) {
        dailyData[date] = item;
      }
    });
    
    return Object.values(dailyData).slice(0, 5);
  };

  return (
    <div className={`min-h-screen flex items-center justify-center bg-gradient-to-br ${getBackgroundClass(weather?.weather[0]?.main)} transition-all duration-1000`}>
      <div className="min-h-screen bg-black/10 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg">
              Weather Pro
            </h1>
            <p className="text-white/80 text-lg">Advanced Weather Forecasting</p>
          </div>

          {/* Search Section */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 shadow-2xl">
              <div className="flex flex-col sm:fle
              x-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Enter city name..."
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && fetchWeather()}
                    className="w-full pl-10 pr-4 py-3 bg-white/20 backdrop-blur-sm rounded-xl text-white placeholder-white/60 border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all duration-300"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => fetchWeather()}
                    disabled={loading}
                    className="px-6 py-3 bg-white/30 hover:bg-white/40 backdrop-blur-sm rounded-xl text-white font-semibold transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? "Searching..." : "Search"}
                  </button>
                  <button
                    onClick={getCurrentLocationWeather}
                    disabled={loading}
                    className="p-3 bg-white/30 hover:bg-white/40 backdrop-blur-sm rounded-xl text-white transition-all duration-300 hover:scale-105 disabled:opacity-50"
                  >
                    <MapPin className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Quick Access */}
              <div className="mt-4 flex flex-wrap gap-2">
                {recentSearches.slice(0, 3).map((search) => (
                  <button
                    key={search}
                    onClick={() => fetchWeather(search)}
                    className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-white text-sm transition-all duration-300"
                  >
                    {search}
                  </button>
                ))}
                {favorites.slice(0, 2).map((fav) => (
                  <button
                    key={fav}
                    onClick={() => fetchWeather(fav)}
                    className="px-3 py-1 bg-red-500/30 hover:bg-red-500/40 rounded-lg text-white text-sm transition-all duration-300 flex items-center gap-1"
                  >
                    <Heart className="w-3 h-3" />
                    {fav}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <div className="max-w-2xl mx-auto mb-8">
              <div className="bg-red-500/20 backdrop-blur-md border border-red-500/30 rounded-xl p-4 text-red-100 text-center">
                {error}
              </div>
            </div>
          )}

          {weather && (
            <div className="max-w-6xl mx-auto">
              {/* Current Weather Card */}
              <div className="bg-white/20 backdrop-blur-md rounded-2xl p-8 shadow-2xl mb-8">
                <div className="flex flex-col lg:flex-row items-start justify-between mb-6">
                  <div className="flex items-center gap-4 mb-4 lg:mb-0">
                    <div className="text-6xl">
                      {getWeatherIcon(weather.weather[0].main)}
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-white flex items-center gap-2">
                        {weather.name}, {weather.sys.country}
                        <button
                          onClick={() => toggleFavorite(`${weather.name}, ${weather.sys.country}`)}
                          className="p-1 hover:scale-110 transition-transform duration-300"
                        >
                          <Heart 
                            className={`w-6 h-6 ${
                              favorites.includes(`${weather.name}, ${weather.sys.country}`)
                                ? 'text-red-400 fill-red-400'
                                : 'text-white/60'
                            }`}
                          />
                        </button>
                      </h2>
                      <p className="text-white/80 text-lg capitalize">
                        {weather.weather[0].description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-5xl font-bold text-white">
                      {formatTemperature(weather.main.temp)}
                    </div>
                    <button
                      onClick={toggleUnit}
                      className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-white text-sm transition-all duration-300"
                    >
                      °{unit === 'metric' ? 'F' : 'C'}
                    </button>
                  </div>
                </div>

                {/* Weather Details Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                    <Thermometer className="w-6 h-6 text-white/80 mx-auto mb-2" />
                    <p className="text-white/60 text-sm">Feels like</p>
                    <p className="text-white font-semibold">{formatTemperature(weather.main.feels_like)}</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                    <Droplets className="w-6 h-6 text-white/80 mx-auto mb-2" />
                    <p className="text-white/60 text-sm">Humidity</p>
                    <p className="text-white font-semibold">{weather.main.humidity}%</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                    <Wind className="w-6 h-6 text-white/80 mx-auto mb-2" />
                    <p className="text-white/60 text-sm">Wind Speed</p>
                    <p className="text-white font-semibold">
                      {weather.wind.speed} {unit === 'metric' ? 'm/s' : 'mph'}
                    </p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                    <Gauge className="w-6 h-6 text-white/80 mx-auto mb-2" />
                    <p className="text-white/60 text-sm">Pressure</p>
                    <p className="text-white font-semibold">{weather.main.pressure} hPa</p>
                  </div>
                </div>
              </div>

              {/* 5-Day Forecast */}
              {forecast && (
                <div className="bg-white/20 backdrop-blur-md rounded-2xl p-8 shadow-2xl">
                  <h3 className="text-2xl font-bold text-white mb-6">5-Day Forecast</h3>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {getDailyForecast().map((day, index) => (
                      <div
                        key={index}
                        className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center hover:bg-white/20 transition-all duration-300 hover:scale-105"
                      >
                        <p className="text-white/80 text-sm mb-2">
                          {index === 0 ? 'Today' : new Date(day.dt * 1000).toLocaleDateString('en', { weekday: 'short' })}
                        </p>
                        <div className="flex justify-center mb-2">
                          {getWeatherIcon(day.weather[0].main)}
                        </div>
                        <p className="text-white font-semibold text-lg">
                          {formatTemperature(day.main.temp)}
                        </p>
                        <p className="text-white/60 text-xs capitalize">
                          {day.weather[0].description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {!weather && !loading && !error && (
            <div className="text-center">
              <div className="bg-white/20 backdrop-blur-md rounded-2xl p-12 max-w-md mx-auto">
                <Sun className="w-16 h-16 text-white/80 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-white mb-2">Welcome to Weather Pro</h3>
                <p className="text-white/80">Search for a city or use your current location to get started</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}