# Quick Start Guide

## Instant Setup (30 seconds)

### Method 1: Python Server (Recommended)

```bash
# Navigate to the project folder
cd path/to/weather-app

# Start server
python -m http.server 8000

# Open browser to:
http://localhost:8000
```

### Method 2: Live Server (VS Code)

1. Install "Live Server" extension in VS Code
2. Right-click `index.html`
3. Select "Open with Live Server"

### Method 3: Deploy Online (2 minutes)

**Netlify Drop:**
1. Go to https://app.netlify.com/drop
2. Drag the entire folder
3. Get instant live URL

## First Steps

1. **Try the search**: Type "London" and click "Get Weather"
2. **Click the globe**: Click anywhere on Earth
3. **Analyze a route**: Enter "Paris" to "Berlin"
4. **Check recommendations**: See outfit and umbrella advice

## Key Features to Explore

✅ **Current Weather** - Real-time conditions with detailed metrics  
✅ **Interactive Globe** - Click any location on Earth  
✅ **AI Summary** - Natural language weather analysis  
✅ **Route Planner** - Compare two locations for travel  
✅ **Outfit Advice** - Smart clothing recommendations  
✅ **Umbrella Decision** - Clear YES/NO with reasoning  

## Troubleshooting

**Issue**: Blank page  
**Fix**: Must use a web server (not file://)

**Issue**: Globe not visible  
**Fix**: Check browser supports WebGL

**Issue**: "Location not found"  
**Fix**: Try different spelling or add country name

## Architecture Overview

```
index.html          → Main page structure
styles/
  ├─ tokens.css     → Design system variables
  ├─ layout.css     → Page structure
  └─ components.css → UI elements
scripts/
  ├─ weather.js     → API integration
  ├─ globe.js       → 3D globe
  ├─ ai-summary.js  → Weather narratives
  ├─ recommendations.js → Outfit/umbrella logic
  └─ app.js         → Main orchestrator
```

## Customization Quick Reference

### Change Colors
Edit `styles/tokens.css`:
```css
--text-primary: #000000;    /* Main text */
--border-default: #000000;  /* Borders */
--bg-clear: #FFFFFF;        /* Background */
```

### Adjust Weather Logic
Edit `scripts/ai-summary.js`:
```javascript
// Line ~80: Risk thresholds
if (current.windSpeed > 50) {
    risks.push('Strong wind...');
}
```

### Modify Recommendations
Edit `scripts/recommendations.js`:
```javascript
// Line ~20: Temperature thresholds
if (current.temperature < 0) {
    items.push('Heavy winter coat');
}
```

## No API Key Needed! 🎉

This app uses the free Open-Meteo API with:
- ✅ No registration required
- ✅ No rate limits for reasonable use
- ✅ High-quality weather data
- ✅ Global coverage

---

**Need help?** Check the full README.md for detailed documentation.
