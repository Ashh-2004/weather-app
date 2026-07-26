/* ============================================
   WEATHER API MODULE
   Handles all weather data fetching
   Uses Open-Meteo API (free, no API key)
   ============================================ */

const WeatherAPI = (() => {
    const API_BASE = 'https://api.open-meteo.com/v1/forecast';
    const GEOCODING_API = 'https://geocoding-api.open-meteo.com/v1/search';
    
    /**
     * Get coordinates from location name
     */
    async function getCoordinates(locationName) {
        try {
            const response = await fetch(
                `${GEOCODING_API}?name=${encodeURIComponent(locationName)}&count=1&language=en&format=json`
            );
            
            if (!response.ok) {
                throw new Error('Location not found');
            }
            
            const data = await response.json();
            
            if (!data.results || data.results.length === 0) {
                throw new Error('Location not found');
            }
            
            const location = data.results[0];
            return {
                name: location.name,
                country: location.country,
                latitude: location.latitude,
                longitude: location.longitude,
                timezone: location.timezone
            };
        } catch (error) {
            console.error('Geocoding error:', error);
            throw new Error('Could not find location. Please check spelling.');
        }
    }
    
    /**
     * Get location name from coordinates (reverse geocoding)
     */
    async function getLocationName(lat, lon) {
        try {
            // Open-Meteo doesn't have reverse geocoding, so we'll use a basic approach
            // For production, consider using Nominatim or another service
            return {
                name: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
                country: 'Unknown',
                latitude: lat,
                longitude: lon,
                timezone: 'UTC'
            };
        } catch (error) {
            console.error('Reverse geocoding error:', error);
            return {
                name: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
                country: 'Unknown',
                latitude: lat,
                longitude: lon,
                timezone: 'UTC'
            };
        }
    }
    
    /**
     * Get current weather data
     */
    async function getCurrentWeather(latitude, longitude) {
        try {
            const params = new URLSearchParams({
                latitude: latitude,
                longitude: longitude,
                current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m',
                hourly: 'temperature_2m,precipitation_probability,weather_code',
                daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max',
                timezone: 'auto',
                forecast_days: 3
            });
            
            const response = await fetch(`${API_BASE}?${params}`);
            
            if (!response.ok) {
                throw new Error('Weather data unavailable');
            }
            
            const data = await response.json();
            return parseWeatherData(data);
        } catch (error) {
            console.error('Weather fetch error:', error);
            throw new Error('Could not retrieve weather data');
        }
    }
    
    /**
     * Parse raw weather data into usable format
     */
    function parseWeatherData(data) {
        const current = data.current;
        const hourly = data.hourly;
        const daily = data.daily;
        
        return {
            current: {
                temperature: Math.round(current.temperature_2m),
                feelsLike: Math.round(current.apparent_temperature),
                humidity: current.relative_humidity_2m,
                precipitation: current.precipitation,
                weatherCode: current.weather_code,
                condition: getWeatherCondition(current.weather_code),
                cloudCover: current.cloud_cover,
                windSpeed: Math.round(current.wind_speed_10m),
                windDirection: current.wind_direction_10m,
                timestamp: current.time
            },
            hourly: {
                times: hourly.time.slice(0, 24),
                temperatures: hourly.temperature_2m.slice(0, 24),
                precipitation: hourly.precipitation_probability.slice(0, 24),
                weatherCodes: hourly.weather_code.slice(0, 24)
            },
            daily: {
                dates: daily.time,
                maxTemps: daily.temperature_2m_max,
                minTemps: daily.temperature_2m_min,
                precipitation: daily.precipitation_sum,
                precipProbability: daily.precipitation_probability_max
            },
            timezone: data.timezone
        };
    }
    
    /**
     * Convert weather code to readable condition
     * WMO Weather interpretation codes
     */
    function getWeatherCondition(code) {
        const conditions = {
            0: 'Clear sky',
            1: 'Mainly clear',
            2: 'Partly cloudy',
            3: 'Overcast',
            45: 'Foggy',
            48: 'Depositing rime fog',
            51: 'Light drizzle',
            53: 'Moderate drizzle',
            55: 'Dense drizzle',
            56: 'Light freezing drizzle',
            57: 'Dense freezing drizzle',
            61: 'Slight rain',
            63: 'Moderate rain',
            65: 'Heavy rain',
            66: 'Light freezing rain',
            67: 'Heavy freezing rain',
            71: 'Slight snow',
            73: 'Moderate snow',
            75: 'Heavy snow',
            77: 'Snow grains',
            80: 'Slight rain showers',
            81: 'Moderate rain showers',
            82: 'Violent rain showers',
            85: 'Slight snow showers',
            86: 'Heavy snow showers',
            95: 'Thunderstorm',
            96: 'Thunderstorm with slight hail',
            99: 'Thunderstorm with heavy hail'
        };
        
        return conditions[code] || 'Unknown';
    }
    
    /**
     * Get weather state for styling (clear, cloudy, rain, storm)
     */
    function getWeatherState(code) {
        if (code === 0 || code === 1) return 'clear';
        if (code >= 2 && code <= 3) return 'cloudy';
        if (code >= 51 && code <= 82) return 'rain';
        if (code >= 95) return 'storm';
        return 'cloudy';
    }
    
    /**
     * Get temperature class for styling
     */
    function getTemperatureClass(temp) {
        if (temp < 0) return 'temp-freezing';
        if (temp < 10) return 'temp-cold';
        if (temp < 20) return 'temp-cool';
        if (temp < 30) return 'temp-warm';
        if (temp < 40) return 'temp-hot';
        return 'temp-extreme';
    }
    
    /**
     * Format wind direction
     */
    function getWindDirection(degrees) {
        const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
        const index = Math.round(degrees / 45) % 8;
        return directions[index];
    }
    
    // Public API
    return {
        getCoordinates,
        getLocationName,
        getCurrentWeather,
        getWeatherCondition,
        getWeatherState,
        getTemperatureClass,
        getWindDirection
    };
})();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WeatherAPI;
}
