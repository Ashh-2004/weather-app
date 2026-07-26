/* ============================================
   AI WEATHER SUMMARY MODULE
   Generates natural language weather analysis
   Rule-based system (no external API needed)
   ============================================ */

const AISummary = (() => {
    
    /**
     * Generate comprehensive weather summary
     */
    function generateSummary(weatherData, locationInfo) {
        const { current, hourly, daily } = weatherData;
        
        const sections = [];
        
        // Current conditions
        sections.push(getCurrentConditionsText(current, locationInfo));
        
        // Next 24 hours forecast
        sections.push(getNext24HoursText(hourly, current));
        
        // Potential risks
        const risks = identifyRisks(current, hourly, daily);
        if (risks.length > 0) {
            sections.push(risks.join(' '));
        }
        
        // Overall assessment
        sections.push(getOverallAssessment(current, hourly));
        
        return sections.filter(s => s).join(' ');
    }
    
    /**
     * Current conditions description
     */
    function getCurrentConditionsText(current, location) {
        const locationName = location.name !== location.country 
            ? `${location.name}, ${location.country}` 
            : location.name;
        
        const tempDesc = getTemperatureDescription(current.temperature);
        const condition = current.condition.toLowerCase();
        
        return `Current conditions in ${locationName}: ${condition} with ${tempDesc} temperature of ${current.temperature}°C. Feels like ${current.feelsLike}°C.`;
    }
    
    /**
     * Next 24 hours forecast
     */
    function getNext24HoursText(hourly, current) {
        const now = new Date();
        const currentHour = now.getHours();
        
        // Check for precipitation in next 12 hours
        const precipHours = hourly.precipitation.slice(0, 12);
        const maxPrecip = Math.max(...precipHours);
        
        if (maxPrecip > 60) {
            const peakHour = precipHours.indexOf(maxPrecip);
            const timeOfDay = getTimeOfDay(currentHour + peakHour);
            return `High chance of precipitation ${timeOfDay}, with probability reaching ${maxPrecip}%.`;
        } else if (maxPrecip > 30) {
            const peakHour = precipHours.indexOf(maxPrecip);
            const timeOfDay = getTimeOfDay(currentHour + peakHour);
            return `Moderate precipitation possible ${timeOfDay}.`;
        }
        
        // Check temperature trend
        const temps = hourly.temperatures.slice(0, 12);
        const tempChange = temps[temps.length - 1] - current.temperature;
        
        if (Math.abs(tempChange) > 5) {
            const direction = tempChange > 0 ? 'rise' : 'drop';
            return `Temperatures expected to ${direction} by ${Math.abs(Math.round(tempChange))}°C over the next 12 hours.`;
        }
        
        return 'Conditions expected to remain relatively stable over the next 12 hours.';
    }
    
    /**
     * Identify weather risks
     */
    function identifyRisks(current, hourly, daily) {
        const risks = [];
        
        // Wind risk
        if (current.windSpeed > 50) {
            risks.push('Strong wind conditions present. Outdoor activities may be hazardous.');
        } else if (current.windSpeed > 30) {
            risks.push('Elevated wind speeds detected. Exercise caution outdoors.');
        }
        
        // Temperature extremes
        if (current.temperature > 35) {
            risks.push('Extreme heat advisory. Stay hydrated and limit outdoor exposure.');
        } else if (current.temperature < -10) {
            risks.push('Extreme cold warning. Risk of frostbite and hypothermia.');
        }
        
        // Visibility (fog)
        if (current.weatherCode === 45 || current.weatherCode === 48) {
            risks.push('Reduced visibility due to fog. Drive with caution.');
        }
        
        // Heavy precipitation
        if (current.weatherCode >= 63 && current.weatherCode <= 67) {
            risks.push('Heavy precipitation ongoing. Flooding possible in low-lying areas.');
        }
        
        // Thunderstorms
        if (current.weatherCode >= 95) {
            risks.push('Thunderstorm activity detected. Seek shelter indoors.');
        }
        
        return risks;
    }
    
    /**
     * Overall assessment
     */
    function getOverallAssessment(current, hourly) {
        const avgPrecip = hourly.precipitation.slice(0, 12).reduce((a, b) => a + b, 0) / 12;
        const tempRange = Math.max(...hourly.temperatures.slice(0, 12)) - Math.min(...hourly.temperatures.slice(0, 12));
        
        if (avgPrecip > 50 || current.windSpeed > 40 || current.temperature > 35 || current.temperature < -5) {
            return 'Conditions require careful planning and preparation.';
        } else if (avgPrecip > 30 || tempRange > 10) {
            return 'Generally manageable conditions with standard precautions.';
        } else {
            return 'Favorable conditions for outdoor activities.';
        }
    }
    
    /**
     * Get temperature description
     */
    function getTemperatureDescription(temp) {
        if (temp < 0) return 'freezing';
        if (temp < 10) return 'cold';
        if (temp < 20) return 'cool';
        if (temp < 25) return 'mild';
        if (temp < 30) return 'warm';
        if (temp < 35) return 'hot';
        return 'extremely hot';
    }
    
    /**
     * Get time of day description
     */
    function getTimeOfDay(hour) {
        hour = hour % 24;
        
        if (hour < 6) return 'during early morning hours';
        if (hour < 12) return 'during morning hours';
        if (hour < 16) return 'during afternoon';
        if (hour < 20) return 'during evening';
        return 'during night hours';
    }
    
    /**
     * Format summary for display
     */
    function formatSummary(summaryText) {
        return `
            <div class="ai-summary-content">
                <p class="summary-text">${summaryText}</p>
                <p class="summary-meta">Generated: ${new Date().toLocaleString('en-US', { 
                    month: 'short', 
                    day: 'numeric', 
                    hour: '2-digit', 
                    minute: '2-digit' 
                })}</p>
            </div>
        `;
    }
    
    // Public API
    return {
        generateSummary,
        formatSummary
    };
})();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AISummary;
}
