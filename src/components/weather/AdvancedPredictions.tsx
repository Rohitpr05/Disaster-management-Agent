import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, TrendingUp, AlertTriangle, Lightbulb } from "lucide-react";

interface ForecastDay {
  date: string;
  day: {
    maxtemp_c: number;
    mintemp_c: number;
    avgtemp_c: number;
    condition: {
      text: string;
    };
    daily_chance_of_rain: number;
    maxwind_kph: number;
    avghumidity: number;
    uv: number;
    daily_will_it_rain: number;
    daily_chance_of_snow: number;
  };
}

interface AdvancedPredictionsProps {
  forecast: ForecastDay[];
  currentTemp: number;
  currentWind: number;
  currentHumidity: number;
  currentUV: number;
}

interface Prediction {
  type: 'warning' | 'advisory' | 'insight' | 'recommendation';
  title: string;
  description: string;
  confidence: number;
  timeframe: string;
}

const generateAdvancedPredictions = (
  forecast: ForecastDay[], 
  currentTemp: number, 
  currentWind: number,
  currentHumidity: number,
  currentUV: number
): Prediction[] => {
  const predictions: Prediction[] = [];

  // Temperature trend analysis
  const tempTrend = forecast.slice(0, 5).map(d => d.day.avgtemp_c);
  const tempChange = tempTrend[tempTrend.length - 1] - tempTrend[0];
  
  if (Math.abs(tempChange) > 10) {
    predictions.push({
      type: 'warning',
      title: tempChange > 0 ? 'Warming Trend' : 'Cooling Trend',
      description: `Temperature will ${tempChange > 0 ? 'rise' : 'drop'} by ${Math.abs(tempChange).toFixed(1)}°C over the next 5 days`,
      confidence: 85,
      timeframe: '5 days'
    });
  }

  // Severe weather risk assessment
  const highWindDays = forecast.filter(day => day.day.maxwind_kph > 40).length;
  const highRainDays = forecast.filter(day => day.day.daily_chance_of_rain > 80).length;
  
  if (highWindDays >= 2 && highRainDays >= 2) {
    predictions.push({
      type: 'warning',
      title: 'Storm System Approaching',
      description: 'Multiple days of high winds and heavy rain expected. Prepare for potential power outages and travel disruptions.',
      confidence: 90,
      timeframe: '3-5 days'
    });
  }

  // Heat stress analysis
  const heatStressDays = forecast.filter(day => day.day.maxtemp_c > 35 && day.day.avghumidity > 70);
  if (heatStressDays.length >= 2) {
    predictions.push({
      type: 'advisory',
      title: 'Heat Stress Risk',
      description: 'High temperature and humidity combination may cause discomfort. Plan outdoor activities for early morning or evening.',
      confidence: 80,
      timeframe: '2-4 days'
    });
  }

  // UV exposure warning
  const highUVDays = forecast.filter(day => day.day.uv > 7).length;
  if (highUVDays >= 3 || currentUV > 8) {
    predictions.push({
      type: 'advisory',
      title: 'Extended UV Exposure',
      description: 'High UV levels expected. Use SPF 30+ sunscreen and seek shade during midday hours (10 AM - 4 PM).',
      confidence: 95,
      timeframe: '3-7 days'
    });
  }

  // Weather stability analysis
  const tempVariance = forecast.slice(0, 5).reduce((acc, day) => {
    const dailyRange = day.day.maxtemp_c - day.day.mintemp_c;
    return acc + dailyRange;
  }, 0) / 5;

  if (tempVariance > 15) {
    predictions.push({
      type: 'recommendation',
      title: 'Variable Daily Temperatures',
      description: 'Large temperature swings expected. Layer clothing and be prepared for temperature changes throughout the day.',
      confidence: 75,
      timeframe: '5 days'
    });
  }

  // Humidity comfort analysis
  const avgHumidity = forecast.slice(0, 3).reduce((acc, day) => acc + day.day.avghumidity, 0) / 3;
  if (avgHumidity > 80) {
    predictions.push({
      type: 'insight',
      title: 'High Humidity Period',
      description: 'Expect muggy conditions that may make temperatures feel warmer. Consider using dehumidifiers indoors.',
      confidence: 85,
      timeframe: '3 days'
    });
  }

  // Precipitation pattern analysis
  const rainPattern = forecast.slice(0, 7).map(d => d.day.daily_chance_of_rain);
  const consecutiveRainDays = rainPattern.filter(r => r > 60).length;
  
  if (consecutiveRainDays >= 4) {
    predictions.push({
      type: 'advisory',
      title: 'Extended Wet Period',
      description: 'Prolonged rainy conditions may lead to flooding in low-lying areas. Monitor local flood warnings.',
      confidence: 80,
      timeframe: '4-7 days'
    });
  }

  // Ideal outdoor activity recommendations
  const idealDays = forecast.filter(day => 
    day.day.maxtemp_c >= 18 && day.day.maxtemp_c <= 28 && 
    day.day.daily_chance_of_rain < 30 && 
    day.day.maxwind_kph < 25
  );

  if (idealDays.length >= 2) {
    predictions.push({
      type: 'recommendation',
      title: 'Ideal Outdoor Conditions',
      description: `${idealDays.length} days with perfect weather for outdoor activities. Plan hiking, sports, or outdoor events.`,
      confidence: 90,
      timeframe: '7 days'
    });
  }

  return predictions.sort((a, b) => b.confidence - a.confidence);
};

export default function AdvancedPredictions({ 
  forecast, 
  currentTemp, 
  currentWind, 
  currentHumidity, 
  currentUV 
}: AdvancedPredictionsProps) {
  const [showPredictions, setShowPredictions] = useState(false);
  const [predictions, setPredictions] = useState<Prediction[]>([]);

  const handleGetPredictions = () => {
    const generatedPredictions = generateAdvancedPredictions(
      forecast, 
      currentTemp, 
      currentWind, 
      currentHumidity, 
      currentUV
    );
    setPredictions(generatedPredictions);
    setShowPredictions(true);
  };

  const getTypeIcon = (type: Prediction['type']) => {
    switch (type) {
      case 'warning': return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      case 'advisory': return <TrendingUp className="h-4 w-4 text-blue-500" />;
      case 'insight': return <Lightbulb className="h-4 w-4 text-yellow-500" />;
      case 'recommendation': return <Brain className="h-4 w-4 text-green-500" />;
    }
  };

  const getTypeColor = (type: Prediction['type']) => {
    switch (type) {
      case 'warning': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300';
      case 'advisory': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300';
      case 'insight': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
      case 'recommendation': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
    }
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Brain className="h-5 w-5" />
          AI Weather Intelligence
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {!showPredictions ? (
          <div className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              Get advanced weather insights and predictions powered by pattern analysis
            </p>
            <Button 
              onClick={handleGetPredictions}
              className="glass-button-primary"
            >
              <Brain className="mr-2 h-4 w-4" />
              Generate Predictions
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium">Weather Intelligence Report</h3>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setShowPredictions(false)}
                className="glass-button text-xs"
              >
                Hide
              </Button>
            </div>
            
            {predictions.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No significant weather patterns detected. Conditions appear stable.
              </p>
            ) : (
              <div className="space-y-3">
                {predictions.map((prediction, index) => (
                  <div key={index} className="glass rounded-lg p-3 space-y-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        {getTypeIcon(prediction.type)}
                        <h4 className="text-sm font-medium">{prediction.title}</h4>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className={`text-xs ${getTypeColor(prediction.type)}`}>
                          {prediction.type}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {prediction.confidence}% confidence
                        </Badge>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">{prediction.description}</p>
                    <p className="text-xs text-muted-foreground font-medium">
                      Timeframe: {prediction.timeframe}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}