# Global Weather Intelligence

A professional, production-grade weather forecasting application built with semantic HTML, CSS, and vanilla JavaScript. No frameworks, no build tools—just clean, maintainable code.

## Features

### ✅ Implemented Features

1. **Current Weather Display**
   - Real-time weather conditions
   - Temperature, humidity, wind speed
   - Feels-like temperature
   - Cloud cover and precipitation

2. **Interactive 3D Globe**
   - Click anywhere on Earth to get weather
   - Smooth rotation and interaction
   - Visual feedback on selection

3. **AI Weather Intelligence Summary**
   - Natural language weather analysis
   - Next 24-hour forecast
   - Risk identification
   - Overall assessment

4. **Route Weather Analysis**
   - Compare weather between two locations
   - Safety assessment
   - Hazard warnings
   - Travel recommendations

5. **Outfit Recommendation**
   - Temperature-based clothing suggestions
   - Wind and precipitation considerations
   - Humidity adjustments
   - Explainable logic

6. **Umbrella Advisory**
   - Binary YES/NO decision
   - Confidence level
   - Detailed justification
   - Timing information

## Tech Stack

- **HTML5**: Semantic markup, accessibility-first
- **CSS3**: Custom properties (design tokens), responsive grid
- **JavaScript ES6+**: Modular architecture, no dependencies
- **Three.js**: 3D globe visualization (CDN)
- **Open-Meteo API**: Free weather data (no API key required)

## File Structure

```
weather-app/
├── index.html              # Main HTML structure
├── styles/
│   ├── tokens.css          # Design system variables
│   ├── layout.css          # Page structure and sections
│   └── components.css      # Buttons, cards, UI elements
├── scripts/
│   ├── weather.js          # Weather API integration
│   ├── globe.js            # Interactive 3D globe
│   ├── ai-summary.js       # Weather narrative generation
│   ├── recommendations.js  # Outfit and umbrella logic
│   └── app.js              # Main application orchestrator
└── README.md               # This file
```

## Setup Instructions

### Option 1: Local Development

1. **Clone or Download** this repository

2. **Start a local server** (required for CORS):

   ```bash
   # Using Python 3
   python -m http.server 8000
   
   # Using Python 2
   python -m SimpleHTTPServer 8000
   
   # Using Node.js (install http-server globally first)
   npx http-server -p 8000
   
   # Using PHP
   php -S localhost:8000
   ```

3. **Open in browser**:
   ```
   http://localhost:8000
   ```

### Option 2: Deploy to Static Hosting

Deploy to any static hosting service:

- **Netlify**: Drag and drop the folder
- **Vercel**: `vercel deploy`
- **GitHub Pages**: Push to `gh-pages` branch
- **Cloudflare Pages**: Connect your repository

No build step required—just upload the files!

## Usage Guide

### Search for a Location

1. Type a city name in the search box
2. Click "Get Weather" or press Enter
3. All sections update automatically

### Use Your Current Location

1. Click "Use My Location"
2. Grant browser location permission
3. Weather loads for your coordinates

### Explore the Globe

1. Click anywhere on the 3D globe
2. Weather data loads for clicked coordinates
3. Coordinates display in top-left corner

### Analyze a Route

1. Enter start location
2. Enter destination
3. Click "Analyze Route"
4. View safety assessment and conditions

## API Information

This application uses the **Open-Meteo API**:

- ✅ **Completely free**
- ✅ **No API key required**
- ✅ **No rate limits for reasonable use**
- ✅ **High-quality data**

API Documentation: https://open-meteo.com/

### Rate Limits

- No authentication required
- Fair use policy applies
- Recommended: Cache results for same location
- For production: Consider implementing request throttling

## Design System

### Color Philosophy

Colors communicate weather states, not decoration:

- **Clear**: White backgrounds
- **Cloudy**: Light gray
- **Rain**: Medium gray
- **Storm**: Dark gray/black

### Typography

- **Display**: Playfair Display (location names, titles)
- **Body**: Inter (descriptions, content)
- **Mono**: JetBrains Mono (data, coordinates, time)

### Layout Principles

- Maximum width: 1200px
- Strong horizontal dividers
- No decorative shadows
- Minimal border radius
- Clean, readable spacing

## Browser Support

- **Chrome/Edge**: ✅ Full support
- **Firefox**: ✅ Full support
- **Safari**: ✅ Full support
- **Mobile browsers**: ✅ Responsive design

Requires:
- ES6+ JavaScript
- CSS Grid
- CSS Custom Properties
- WebGL (for 3D globe)

## Accessibility

- ✅ Keyboard navigation
- ✅ ARIA labels
- ✅ Screen reader friendly
- ✅ High contrast text
- ✅ Focus indicators
- ✅ Semantic HTML

## Performance

- No bundling required
- Minimal JavaScript execution
- Efficient API calls
- Smooth 60fps globe animation
- < 2 second initial load

## Customization

### Change Design Tokens

Edit `styles/tokens.css`:

```css
:root {
    --text-primary: #000000;  /* Change primary text color */
    --border-default: #000000; /* Change border color */
    /* ... other tokens */
}
```

### Modify Weather Logic

Edit `scripts/ai-summary.js` or `scripts/recommendations.js` to adjust:
- Risk thresholds
- Outfit recommendations
- Umbrella decision logic
- Summary generation

### Add New Features

The modular architecture makes it easy to extend:

1. Create new module in `scripts/`
2. Import in `index.html`
3. Call from `app.js`

## Troubleshooting

### "Location not found"
- Check spelling
- Try including country name
- Use coordinates instead

### Globe not displaying
- Check browser WebGL support
- Ensure JavaScript is enabled
- Check browser console for errors

### Weather data not loading
- Check internet connection
- Verify API is accessible
- Check browser console for errors

### CORS errors
- Must run from a web server
- Cannot open `index.html` directly
- Use local server (see Setup)

## Production Considerations

For production deployment:

1. **Add Error Monitoring**
   - Integrate Sentry or similar
   - Track API failures
   - Monitor user errors

2. **Implement Caching**
   - Cache weather data (5-15 minutes)
   - Store recent searches
   - Use localStorage for preferences

3. **Add Analytics**
   - Track location searches
   - Monitor feature usage
   - Measure performance

4. **Enhance SEO**
   - Add meta descriptions
   - Implement Open Graph tags
   - Add structured data

5. **Consider CDN**
   - Serve static assets from CDN
   - Use service worker for offline support
   - Implement lazy loading

## License

This is a demonstration project. Feel free to use and modify for your purposes.

## Credits

- **Weather Data**: [Open-Meteo API](https://open-meteo.com/)
- **3D Rendering**: [Three.js](https://threejs.org/)
- **Fonts**: [Google Fonts](https://fonts.google.com/)

---

Built with vanilla JavaScript. No frameworks harmed in the making of this application.
