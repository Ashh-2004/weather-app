# Technical Documentation

## Architecture Decisions

### Why Vanilla JavaScript?

1. **Zero Dependencies**: No npm packages to maintain or update
2. **Future-Proof**: Won't break when frameworks change
3. **Performance**: No framework overhead
4. **Learning**: Great for understanding fundamentals
5. **Deployment**: Copy files and go

### Module Pattern

Each script uses the Revealing Module Pattern:

```javascript
const ModuleName = (() => {
    // Private variables and functions
    let privateVar = 'secret';
    
    function privateFunction() {
        // Only accessible within module
    }
    
    // Public API
    return {
        publicMethod() {
            // Exposed to other modules
        }
    };
})();
```

**Benefits:**
- Encapsulation
- Namespace management
- Clear public/private separation
- No global pollution

## API Integration Details

### Open-Meteo API

**Geocoding Endpoint:**
```
GET https://geocoding-api.open-meteo.com/v1/search
Parameters:
  - name: Location name
  - count: Number of results (we use 1)
  - language: en
  - format: json
```

**Weather Forecast Endpoint:**
```
GET https://api.open-meteo.com/v1/forecast
Parameters:
  - latitude: Decimal degrees
  - longitude: Decimal degrees
  - current: Comma-separated current variables
  - hourly: Comma-separated hourly variables
  - daily: Comma-separated daily variables
  - timezone: auto
  - forecast_days: 3
```

**Rate Limiting:**
- No authentication required
- Fair use: ~10,000 requests/day
- Recommended: Implement caching
- Production: Add request throttling

### Weather Codes (WMO)

Open-Meteo uses WMO weather codes:

```javascript
0   - Clear sky
1-3 - Mainly clear to overcast
45-48 - Fog
51-67 - Precipitation (drizzle to freezing rain)
71-77 - Snow
80-82 - Rain showers
85-86 - Snow showers
95-99 - Thunderstorm
```

## Component Breakdown

### 1. Weather.js Module

**Purpose**: Handle all API communication

**Key Functions:**
- `getCoordinates(locationName)` - Convert name to lat/lon
- `getLocationName(lat, lon)` - Reverse geocoding
- `getCurrentWeather(lat, lon)` - Fetch weather data
- `parseWeatherData(data)` - Transform API response
- `getWeatherCondition(code)` - Convert WMO codes

**Error Handling:**
```javascript
try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('API error');
    const data = await response.json();
    return parseData(data);
} catch (error) {
    console.error('Weather fetch error:', error);
    throw new Error('User-friendly message');
}
```

### 2. Globe.js Module

**Purpose**: Interactive 3D Earth visualization

**Technology**: Three.js (WebGL)

**Key Components:**
- Scene: 3D environment
- Camera: Perspective view
- Renderer: WebGL drawing
- Raycaster: Click detection
- Mesh: Earth sphere

**Click Detection Flow:**
```
1. User clicks canvas
2. Update mouse position (normalized)
3. Raycaster checks intersection
4. Convert 3D point to lat/lon
5. Trigger weather fetch callback
```

**Performance:**
- 60fps animation loop
- Minimal geometry (64 segments)
- Efficient rendering
- Request animation frame

### 3. AI-Summary.js Module

**Purpose**: Generate weather narratives

**Logic Layers:**
1. Current conditions description
2. Next 24 hours forecast
3. Risk identification
4. Overall assessment

**Risk Detection:**
```javascript
// Wind risk
if (windSpeed > 50) → Hazardous
if (windSpeed > 30) → Caution

// Temperature extremes
if (temp > 35) → Heat advisory
if (temp < -10) → Cold warning

// Precipitation
if (weatherCode 63-67) → Heavy rain
if (weatherCode >= 95) → Thunderstorm
```

**Tone Calibration:**
- Calm and factual
- Never alarmist
- Specific and actionable
- Evidence-based

### 4. Recommendations.js Module

**Purpose**: Outfit and umbrella logic

**Outfit Algorithm:**
```
1. Check temperature → Base clothing
2. Check wind → Add wind protection
3. Check precipitation → Add rain gear
4. Check humidity → Adjust fabric
5. Check feels-like → Final adjustment
```

**Umbrella Decision Tree:**
```
Current precipitation > 0 → YES (high confidence)
Max precipitation ≥ 60% → YES (high confidence)
Max ≥ 40% AND avg ≥ 25% → YES (medium confidence)
Max ≥ 30% → MAYBE (low confidence)
Max < 30% → NO (high confidence)
```

### 5. App.js Module

**Purpose**: Orchestrate all modules

**State Management:**
```javascript
const AppState = {
    currentLocation: null,    // Current selected location
    currentWeather: null,     // Latest weather data
    routeData: null          // Route analysis results
};
```

**Event Flow:**
```
User Input → Event Handler → API Call → State Update → UI Render
```

## CSS Architecture

### Design Tokens (CSS Variables)

**Benefits:**
- Single source of truth
- Easy theme switching
- Consistent spacing/colors
- Runtime updates

**Categories:**
```css
/* Colors */
--bg-clear, --bg-rain, --text-primary...

/* Typography */
--font-display, --text-lg, --font-bold...

/* Spacing */
--space-xs through --space-3xl

/* Layout */
--container-max, --section-gap...
```

### Layout Strategy

**Mobile-First Approach:**
```css
/* Base: Mobile */
.element { ... }

/* Tablet and up */
@media (min-width: 768px) { ... }

/* Desktop and up */
@media (min-width: 1024px) { ... }
```

**Grid System:**
```css
.recommendations-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: var(--space-xl);
}
```

## Performance Optimization

### API Calls
- Batch related requests with Promise.all
- Implement debouncing on search
- Cache recent locations
- Minimize redundant calls

### Rendering
- Use document fragments for batch DOM updates
- Minimize reflows
- Cache DOM queries
- Use event delegation

### Globe Animation
- RequestAnimationFrame for smooth 60fps
- Minimal geometry updates
- Efficient raycasting
- Dispose unused objects

## Accessibility Implementation

### ARIA Labels
```html
<input aria-label="Search location">
<div role="region" aria-live="polite">
```

### Keyboard Navigation
- Tab through all interactive elements
- Enter to submit forms
- Focus indicators visible

### Screen Readers
- Semantic HTML
- ARIA live regions
- Descriptive labels
- Status announcements

## Error Handling Strategy

### Layers
1. **API Level**: Catch fetch errors
2. **Module Level**: Transform to user messages
3. **UI Level**: Display error toast
4. **Console**: Log for debugging

### User-Friendly Messages
```javascript
// ❌ Bad
throw new Error('404 Not Found');

// ✅ Good
throw new Error('Location not found. Please check spelling.');
```

## Testing Recommendations

### Manual Testing Checklist
- [ ] Search various cities
- [ ] Use current location
- [ ] Click globe multiple times
- [ ] Analyze route between cities
- [ ] Check all recommendations
- [ ] Test on mobile
- [ ] Test keyboard navigation
- [ ] Test with screen reader

### Edge Cases
- Non-existent locations
- Network errors
- Denied location permission
- Extreme coordinates (poles)
- Special characters in search

## Deployment Checklist

### Pre-Deploy
- [ ] Test on target browsers
- [ ] Verify mobile responsiveness
- [ ] Check console for errors
- [ ] Test with slow network
- [ ] Validate HTML/CSS
- [ ] Check accessibility

### Post-Deploy
- [ ] Monitor error rates
- [ ] Track API usage
- [ ] Measure load times
- [ ] Gather user feedback

## Future Enhancements

### Potential Features
1. **Historical Data**: Weather trends over time
2. **Forecasts**: 7-day or 14-day outlook
3. **Radar**: Precipitation maps
4. **Alerts**: Push notifications for warnings
5. **Favorites**: Save frequent locations
6. **Comparison**: Side-by-side locations
7. **Units**: Fahrenheit, MPH options
8. **Themes**: Light/dark mode

### Technical Improvements
1. Service worker for offline support
2. IndexedDB for data caching
3. Web Workers for heavy computation
4. Progressive Web App (PWA)
5. WebAssembly for performance
6. GraphQL for efficient queries

## Code Style Guide

### Naming Conventions
```javascript
// PascalCase for modules
const WeatherAPI = {};

// camelCase for functions/variables
function getCurrentWeather() {}
let weatherData = {};

// UPPER_SNAKE_CASE for constants
const API_BASE_URL = 'https://...';

// kebab-case for CSS
.weather-card {}
```

### Comments
```javascript
/**
 * Function description
 * @param {type} name - Description
 * @returns {type} Description
 */
```

### File Organization
```
1. Module IIFE wrapper
2. Private constants
3. Private functions
4. Public API
5. Return statement
6. Export (if needed)
```

## Security Considerations

### API Keys
- None needed for Open-Meteo
- If adding paid API, use environment variables
- Never commit keys to version control

### Input Validation
- Sanitize location searches
- Validate coordinates
- Prevent XSS through innerHTML

### HTTPS
- Always use HTTPS in production
- Secure API endpoints
- Enable CSP headers

---

**Maintained with ❤️ by following web standards and best practices.**
