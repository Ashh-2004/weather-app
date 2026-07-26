/* ============================================
   RECOMMENDATIONS MODULE
   Outfit suggestions and umbrella decisions
   Logic-based, explainable recommendations
   ============================================ */

const Recommendations = (() => {
    
    /**
     * Generate outfit recommendation
     */
    function generateOutfitRecommendation(weatherData) {
        const { current, hourly } = weatherData;
        const items = [];
        const reasons = [];
        
        // Temperature-based clothing
        if (current.temperature < 0) {
            items.push('Heavy winter coat');
            items.push('Thermal layers');
            items.push('Insulated gloves');
            items.push('Winter hat');
            reasons.push(`Temperature at ${current.temperature}°C requires maximum insulation`);
        } else if (current.temperature < 10) {
            items.push('Warm jacket or coat');
            items.push('Long sleeves');
            items.push('Light gloves recommended');
            reasons.push(`Cold temperature of ${current.temperature}°C`);
        } else if (current.temperature < 20) {
            items.push('Light jacket or cardigan');
            items.push('Long pants recommended');
            reasons.push(`Cool temperature of ${current.temperature}°C`);
        } else if (current.temperature < 30) {
            items.push('Light, breathable clothing');
            items.push('Short sleeves acceptable');
            reasons.push(`Comfortable temperature of ${current.temperature}°C`);
        } else {
            items.push('Minimal, breathable clothing');
            items.push('Light colors recommended');
            items.push('Sun protection essential');
            reasons.push(`High temperature of ${current.temperature}°C`);
        }
        
        // Wind considerations
        if (current.windSpeed > 30) {
            items.push('Windbreaker or wind-resistant layer');
            reasons.push(`Strong winds at ${current.windSpeed} km/h`);
        } else if (current.windSpeed > 15) {
            items.push('Light wind-resistant layer recommended');
            reasons.push(`Moderate winds at ${current.windSpeed} km/h`);
        }
        
        // Precipitation considerations
        const maxPrecipProb = Math.max(...hourly.precipitation.slice(0, 12));
        if (maxPrecipProb > 60) {
            items.push('Waterproof jacket or raincoat');
            items.push('Water-resistant footwear');
            reasons.push(`High precipitation probability of ${maxPrecipProb}%`);
        } else if (maxPrecipProb > 30) {
            items.push('Light rain jacket (optional)');
            reasons.push(`Moderate precipitation risk of ${maxPrecipProb}%`);
        }
        
        // Humidity considerations
        if (current.humidity > 80) {
            items.push('Moisture-wicking fabrics preferred');
            reasons.push(`High humidity at ${current.humidity}%`);
        }
        
        // Feels-like temperature
        if (Math.abs(current.feelsLike - current.temperature) > 5) {
            if (current.feelsLike < current.temperature) {
                reasons.push(`Wind chill makes it feel like ${current.feelsLike}°C`);
            } else {
                reasons.push(`Heat index makes it feel like ${current.feelsLike}°C`);
            }
        }
        
        return {
            items,
            reasons,
            summary: generateOutfitSummary(current.temperature, current.windSpeed, maxPrecipProb)
        };
    }
    
    /**
     * Generate outfit summary
     */
    function generateOutfitSummary(temp, wind, precip) {
        let summary = '';
        
        if (temp < 10 && wind > 20) {
            summary = 'Layer up for cold and windy conditions.';
        } else if (temp > 30 && precip < 20) {
            summary = 'Stay cool with light, breathable fabrics.';
        } else if (precip > 60) {
            summary = 'Waterproof clothing essential today.';
        } else if (temp >= 10 && temp <= 25 && precip < 30) {
            summary = 'Comfortable conditions for standard casual wear.';
        } else {
            summary = 'Dress according to personal comfort preferences.';
        }
        
        return summary;
    }
    
    /**
     * Make umbrella decision
     */
    function makeUmbrellaDecision(weatherData) {
        const { current, hourly } = weatherData;
        
        // Check current precipitation
        if (current.precipitation > 0) {
            return {
                decision: 'YES',
                reason: 'Currently experiencing precipitation.',
                confidence: 'high'
            };
        }
        
        // Check next 12 hours
        const precipProbs = hourly.precipitation.slice(0, 12);
        const maxProb = Math.max(...precipProbs);
        const avgProb = precipProbs.reduce((a, b) => a + b, 0) / precipProbs.length;
        
        // Decision logic
        if (maxProb >= 60) {
            const peakHour = precipProbs.indexOf(maxProb);
            const timeDesc = getPrecipitationTiming(peakHour);
            
            return {
                decision: 'YES',
                reason: `Rain probability exceeds 60% ${timeDesc} (peak: ${maxProb}%).`,
                confidence: 'high'
            };
        } else if (maxProb >= 40 && avgProb >= 25) {
            return {
                decision: 'YES',
                reason: `Moderate rain risk throughout the period. Maximum probability: ${maxProb}%.`,
                confidence: 'medium'
            };
        } else if (maxProb >= 30) {
            return {
                decision: 'MAYBE',
                reason: `Low to moderate precipitation risk. Probability up to ${maxProb}%. Consider bringing one to be safe.`,
                confidence: 'low'
            };
        } else {
            return {
                decision: 'NO',
                reason: `Low precipitation probability (maximum ${maxProb}%). Clear conditions expected.`,
                confidence: 'high'
            };
        }
    }
    
    /**
     * Get precipitation timing description
     */
    function getPrecipitationTiming(hourOffset) {
        if (hourOffset <= 2) return 'within the next 2 hours';
        if (hourOffset <= 4) return 'between 2-4 hours';
        if (hourOffset <= 8) return 'in the mid-period';
        return 'later in the period';
    }
    
    /**
     * Format outfit recommendation for display
     */
    function formatOutfitDisplay(recommendation) {
        const itemsHTML = recommendation.items
            .map(item => `<li>${item}</li>`)
            .join('');
        
        const reasonsHTML = recommendation.reasons
            .map(reason => `<p class="outfit-reason">${reason}</p>`)
            .join('');
        
        return `
            <div class="outfit-recommendation">
                <p class="outfit-summary"><strong>${recommendation.summary}</strong></p>
                <ul class="outfit-items">
                    ${itemsHTML}
                </ul>
                <div class="outfit-reasoning">
                    ${reasonsHTML}
                </div>
            </div>
        `;
    }
    
    /**
     * Format umbrella decision for display
     */
    function formatUmbrellaDisplay(decision) {
        const answerClass = decision.decision === 'YES' ? 'yes' : 
                           decision.decision === 'NO' ? 'no' : 'maybe';
        
        return `
            <div class="umbrella-decision">
                <div class="umbrella-answer ${answerClass}">${decision.decision}</div>
                <p class="umbrella-reason">${decision.reason}</p>
                <p class="umbrella-confidence">Confidence: ${decision.confidence.toUpperCase()}</p>
            </div>
        `;
    }
    
    /**
     * Generate both recommendations
     */
    function generateAllRecommendations(weatherData) {
        return {
            outfit: generateOutfitRecommendation(weatherData),
            umbrella: makeUmbrellaDecision(weatherData)
        };
    }
    
    // Public API
    return {
        generateOutfitRecommendation,
        makeUmbrellaDecision,
        generateAllRecommendations,
        formatOutfitDisplay,
        formatUmbrellaDisplay
    };
})();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Recommendations;
}
