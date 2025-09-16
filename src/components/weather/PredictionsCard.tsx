import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ForecastDay {
  date: string;
  day: {
    maxtemp_c: number;
    mintemp_c: number;
    condition: {
      text: string;
    };
    daily_chance_of_rain: number;
    maxwind_kph: number;
  };
}

interface PredictionsCardProps {
  forecast: ForecastDay[];
  currentTemp: number;
  currentWind: number;
}

const generatePredictions = (forecast: ForecastDay[], currentTemp: number, currentWind: number): string[] => {
  const predictions: string[] = [];

  // Rain prediction
  const highRainDays = forecast.filter(day => day.day.daily_chance_of_rain > 70);
  if (highRainDays.length >= 2) {
    predictions.push("Rainy period ahead - consider waterproof gear");
  }

  // Heatwave prediction
  const hotDays = forecast.filter(day => day.day.maxtemp_c > 38);
  if (hotDays.length >= 3) {
    predictions.push("Heatwave likely - stay hydrated and avoid midday sun");
  }

  // Storm risk prediction
  const windyDays = forecast.filter(day => day.day.maxwind_kph > 50);
  if (windyDays.length > 0 || currentWind > 50) {
    predictions.push("Storm risk expected - secure loose objects");
  }

  // Cold wave prediction
  const coldDays = forecast.filter(day => day.day.mintemp_c < 10);
  if (coldDays.length >= 3) {
    predictions.push("Cold wave possibility - dress warmly");
  }

  // UV warning based on clear/sunny days
  const clearDays = forecast.filter(day => 
    day.day.condition.text.toLowerCase().includes('sunny') || 
    day.day.condition.text.toLowerCase().includes('clear')
  );
  if (clearDays.length >= 3) {
    predictions.push("Extended sunny period - apply sunscreen regularly");
  }

  // Temperature swing warning
  const tempSwings = forecast.filter(day => 
    (day.day.maxtemp_c - day.day.mintemp_c) > 15
  );
  if (tempSwings.length >= 2) {
    predictions.push("Large temperature swings expected - dress in layers");
  }

  return predictions;
};

export default function PredictionsCard({ forecast, currentTemp, currentWind }: PredictionsCardProps) {
  const predictions = generatePredictions(forecast, currentTemp, currentWind);

  if (predictions.length === 0) {
    return (
      <Card className="bg-weather-card border-weather-border shadow-weather">
        <CardHeader>
          <CardTitle className="text-lg">Weather Insights</CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <p className="text-muted-foreground text-sm">
            No significant weather patterns detected. Conditions appear stable.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-weather-card border-weather-border shadow-weather">
      <CardHeader>
        <CardTitle className="text-lg">Weather Insights</CardTitle>
      </CardHeader>
      <CardContent className="p-6 pt-0">
        <div className="space-y-3">
          {predictions.map((prediction, index) => (
            <div key={index} className="flex items-start space-x-3">
              <span className="text-lg">⚠️</span>
              <p className="text-sm flex-1">{prediction}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}