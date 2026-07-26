/* ============================================
   MAIN APPLICATION ORCHESTRATOR
   Connects all modules and handles UI updates
   ============================================ */

// Application state
const AppState = {
    currentLocation: null,
    currentWeather: null,
    routeData: null
};

// UI Elements
const UI = {
    locationInput: null,
    searchBtn: null,
    getLocationBtn: null,
    currentWeatherDisplay: null,
    aiSummaryDisplay: null,
    outfitDisplay: null,
    umbrellaDisplay: null,
    routeStartInput: null,
    routeEndInput: null,
    analyzeRouteBtn: null,
    routeAnalysisDisplay: null,
    errorToast: null
};

/**
 * Initialize application
 */
function initApp() {
    console.log('Initializing Global Weather Intelligence...');
    
    // Cache UI elements
    cacheUIElements();
    
    // Initialize globe
    Globe.init('globe-canvas', handleGlobeClick);
    
    // Attach event listeners
    attachEventListeners();
    
    console.log('Application ready.');
}

/**
 * Cache UI elements
 */
function cacheUIElements() {
    UI.locationInput = document.getElementById('location-input');
    UI.searchBtn = document.getElementById('search-btn');
    UI.getLocationBtn = document.getElementById('get-location-btn');
    UI.currentWeatherDisplay = document.getElementById('current-weather-display');
    UI.aiSummaryDisplay = document.getElementById('ai-summary-display');
    UI.outfitDisplay = document.getElementById('outfit-display');
    UI.umbrellaDisplay = document.getElementById('umbrella-display');
    UI.routeStartInput = document.getElementById('route-start');
    UI.routeEndInput = document.getElementById('route-end');
    UI.analyzeRouteBtn = document.getElementById('analyze-route-btn');
    UI.routeAnalysisDisplay = document.getElementById('route-analysis-display');
    UI.errorToast = document.getElementById('error-toast');
}

/**
 * Attach event listeners
 */
function attachEventListeners() {
    UI.searchBtn.addEventListener('click', handleSearchClick);
    UI.locationInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearchClick();
    });
    UI.getLocationBtn.addEventListener('click', handleGetLocationClick);
    UI.analyzeRouteBtn.addEventListener('click', handleAnalyzeRouteClick);
}

/**
 * Handle search button click
 */
async function handleSearchClick() {
    const locationName = UI.locationInput.value.trim();
    
    if (!locationName) {
        showError('Please enter a location name');
        return;
    }
    
    try {
        setLoading(UI.searchBtn, true);
        
        // Get coordinates from location name
        const location = await WeatherAPI.getCoordinates(locationName);
        
        // Fetch and display weather
        await fetchAndDisplayWeather(location);
        
    } catch (error) {
        showError(error.message);
    } finally {
        setLoading(UI.searchBtn, false);
    }
}

/**
 * Handle get current location click
 */
function handleGetLocationClick() {
    if (!navigator.geolocation) {
        showError('Geolocation is not supported by your browser');
        return;
    }
    
    setLoading(UI.getLocationBtn, true);
    
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            try {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                
                const location = await WeatherAPI.getLocationName(lat, lon);
                await fetchAndDisplayWeather(location);
                
            } catch (error) {
                showError(error.message);
            } finally {
                setLoading(UI.getLocationBtn, false);
            }
        },
        (error) => {
            setLoading(UI.getLocationBtn, false);
            showError('Could not get your location. Please check permissions.');
        }
    );
}

/**
 * Handle globe click
 */
async function handleGlobeClick(lat, lon) {
    try {
        // Update coordinates display
        Globe.updateCoordinatesDisplay(lat, lon);
        
        // Show loading
        const loadingEl = document.getElementById('globe-loading');
        loadingEl.classList.remove('hidden');
        
        // Get location info
        const location = await WeatherAPI.getLocationName(lat, lon);
        
        // Fetch and display weather
        await fetchAndDisplayWeather(location);
        
        // Hide loading
        loadingEl.classList.add('hidden');
        
    } catch (error) {
        showError(error.message);
        document.getElementById('globe-loading').classList.add('hidden');
    }
}

/**
 * Fetch and display weather for a location
 */
async function fetchAndDisplayWeather(location) {
    try {
        // Fetch weather data
        const weatherData = await WeatherAPI.getCurrentWeather(
            location.latitude,
            location.longitude
        );
        
        // Store in state
        AppState.currentLocation = location;
        AppState.currentWeather = weatherData;
        
        // Update all displays
        displayCurrentWeather(weatherData, location);
        displayAISummary(weatherData, location);
        displayRecommendations(weatherData);
        
        // Update input with location name
        UI.locationInput.value = location.name;
        
    } catch (error) {
        throw error;
    }
}

/**
 * Display current weather
 */
function displayCurrentWeather(weatherData, location) {
    const { current } = weatherData;
    
    const locationName = location.name !== location.country 
        ? `${location.name}, ${location.country}` 
        : location.name;
    
    const tempClass = WeatherAPI.getTemperatureClass(current.temperature);
    const windDir = WeatherAPI.getWindDirection(current.windDirection);
    
    const html = `
        <div class="weather-card">
            <h3 class="location-name">${locationName}</h3>
            <p class="coordinates">
                ${location.latitude.toFixed(4)}°, ${location.longitude.toFixed(4)}°
            </p>
            
            <div class="temperature-display ${tempClass}">
                ${current.temperature}°C
            </div>
            
            <p class="condition-display">${current.condition}</p>
            
            <div class="weather-details">
                <div class="weather-detail-item">
                    <span class="detail-label">Feels Like</span>
                    <span class="detail-value">${current.feelsLike}°C</span>
                </div>
                
                <div class="weather-detail-item">
                    <span class="detail-label">Humidity</span>
                    <span class="detail-value">${current.humidity}%</span>
                </div>
                
                <div class="weather-detail-item">
                    <span class="detail-label">Wind</span>
                    <span class="detail-value">${current.windSpeed} km/h ${windDir}</span>
                </div>
                
                <div class="weather-detail-item">
                    <span class="detail-label">Cloud Cover</span>
                    <span class="detail-value">${current.cloudCover}%</span>
                </div>
            </div>
        </div>
    `;
    
    UI.currentWeatherDisplay.innerHTML = html;
}

/**
 * Display AI summary
 */
function displayAISummary(weatherData, location) {
    const summary = AISummary.generateSummary(weatherData, location);
    const formattedHTML = AISummary.formatSummary(summary);
    
    UI.aiSummaryDisplay.innerHTML = formattedHTML;
}

/**
 * Display recommendations
 */
function displayRecommendations(weatherData) {
    const recommendations = Recommendations.generateAllRecommendations(weatherData);
    
    // Outfit
    const outfitHTML = Recommendations.formatOutfitDisplay(recommendations.outfit);
    UI.outfitDisplay.innerHTML = outfitHTML;
    
    // Umbrella
    const umbrellaHTML = Recommendations.formatUmbrellaDisplay(recommendations.umbrella);
    UI.umbrellaDisplay.innerHTML = umbrellaHTML;
}

/**
 * Handle analyze route click
 */
async function handleAnalyzeRouteClick() {
    const startLocation = UI.routeStartInput.value.trim();
    const endLocation = UI.routeEndInput.value.trim();
    
    if (!startLocation || !endLocation) {
        showError('Please enter both start and destination locations');
        return;
    }
    
    try {
        setLoading(UI.analyzeRouteBtn, true);
        
        // Get coordinates for both locations
        const [start, end] = await Promise.all([
            WeatherAPI.getCoordinates(startLocation),
            WeatherAPI.getCoordinates(endLocation)
        ]);
        
        // Get weather for both locations
        const [startWeather, endWeather] = await Promise.all([
            WeatherAPI.getCurrentWeather(start.latitude, start.longitude),
            WeatherAPI.getCurrentWeather(end.latitude, end.longitude)
        ]);
        
        // Display route analysis
        displayRouteAnalysis(start, end, startWeather, endWeather);
        
    } catch (error) {
        showError(error.message);
    } finally {
        setLoading(UI.analyzeRouteBtn, false);
    }
}

/**
 * Display route analysis
 */
function displayRouteAnalysis(startLoc, endLoc, startWeather, endWeather) {
    // Analyze route safety
    const safety = analyzeRouteSafety(startWeather, endWeather);
    
    const html = `
        <div class="route-location">
            <h4 class="route-location-title">Start: ${startLoc.name}, ${startLoc.country}</h4>
            <div class="route-weather-summary">
                <div class="weather-detail-item">
                    <span class="detail-label">Conditions</span>
                    <span class="detail-value">${startWeather.current.condition}</span>
                </div>
                <div class="weather-detail-item">
                    <span class="detail-label">Temperature</span>
                    <span class="detail-value">${startWeather.current.temperature}°C</span>
                </div>
                <div class="weather-detail-item">
                    <span class="detail-label">Wind</span>
                    <span class="detail-value">${startWeather.current.windSpeed} km/h</span>
                </div>
                <div class="weather-detail-item">
                    <span class="detail-label">Precip. Prob.</span>
                    <span class="detail-value">${Math.max(...startWeather.hourly.precipitation.slice(0, 12))}%</span>
                </div>
            </div>
        </div>
        
        <div class="route-location">
            <h4 class="route-location-title">Destination: ${endLoc.name}, ${endLoc.country}</h4>
            <div class="route-weather-summary">
                <div class="weather-detail-item">
                    <span class="detail-label">Conditions</span>
                    <span class="detail-value">${endWeather.current.condition}</span>
                </div>
                <div class="weather-detail-item">
                    <span class="detail-label">Temperature</span>
                    <span class="detail-value">${endWeather.current.temperature}°C</span>
                </div>
                <div class="weather-detail-item">
                    <span class="detail-label">Wind</span>
                    <span class="detail-value">${endWeather.current.windSpeed} km/h</span>
                </div>
                <div class="weather-detail-item">
                    <span class="detail-label">Precip. Prob.</span>
                    <span class="detail-value">${Math.max(...endWeather.hourly.precipitation.slice(0, 12))}%</span>
                </div>
            </div>
        </div>
        
        <div class="route-safety">
            <div class="safety-status ${safety.level}">${safety.status}</div>
            <p class="safety-details">${safety.details}</p>
        </div>
    `;
    
    UI.routeAnalysisDisplay.innerHTML = html;
}

/**
 * Analyze route safety
 */
function analyzeRouteSafety(startWeather, endWeather) {
    const issues = [];
    
    // Check precipitation
    const startPrecip = Math.max(...startWeather.hourly.precipitation.slice(0, 12));
    const endPrecip = Math.max(...endWeather.hourly.precipitation.slice(0, 12));
    
    if (startPrecip > 60 || endPrecip > 60) {
        issues.push('Heavy rain expected along route');
    }
    
    // Check wind
    if (startWeather.current.windSpeed > 50 || endWeather.current.windSpeed > 50) {
        issues.push('Strong wind conditions detected');
    }
    
    // Check temperature extremes
    if (startWeather.current.temperature > 35 || endWeather.current.temperature > 35) {
        issues.push('Extreme heat present');
    }
    if (startWeather.current.temperature < -10 || endWeather.current.temperature < -10) {
        issues.push('Extreme cold present');
    }
    
    // Check storms
    if (startWeather.current.weatherCode >= 95 || endWeather.current.weatherCode >= 95) {
        issues.push('Thunderstorm activity detected');
    }
    
    // Determine safety level
    if (issues.length === 0) {
        return {
            status: 'ROUTE SAFE',
            level: 'safe',
            details: 'No significant weather hazards detected along this route. Conditions are favorable for travel.'
        };
    } else if (issues.length <= 2 && !issues.some(i => i.includes('Extreme') || i.includes('Thunderstorm'))) {
        return {
            status: 'EXERCISE CAUTION',
            level: 'warning',
            details: `Minor weather concerns: ${issues.join(', ')}. Plan accordingly and monitor conditions.`
        };
    } else {
        return {
            status: 'ROUTE HAZARDOUS',
            level: 'danger',
            details: `Significant weather risks: ${issues.join(', ')}. Consider postponing travel or alternative route.`
        };
    }
}

/**
 * Show error toast
 */
function showError(message) {
    UI.errorToast.textContent = message;
    UI.errorToast.classList.remove('hidden');
    
    setTimeout(() => {
        UI.errorToast.classList.add('hidden');
    }, 5000);
}

/**
 * Set loading state on button
 */
function setLoading(button, isLoading) {
    if (isLoading) {
        button.disabled = true;
        button.dataset.originalText = button.textContent;
        button.innerHTML = '<span class="loading"></span> Loading...';
    } else {
        button.disabled = false;
        button.textContent = button.dataset.originalText || button.textContent;
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
