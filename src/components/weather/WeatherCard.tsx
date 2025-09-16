import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface WeatherData {
  location: {
    name: string;
    country: string;
  };
  current: {
    temp_c: number;
    condition: {
      text: string;
      icon: string;
    };
    wind_kph: number;
    humidity: number;
    uv: number;
  };
}

interface WeatherCardProps {
  weather: WeatherData;
  alerts: string[];
}

const getWeatherEmoji = (condition: string): string => {
  const lower = condition.toLowerCase();
  if (lower.includes('sunny') || lower.includes('clear')) return '☀️';
  if (lower.includes('cloudy') || lower.includes('overcast')) return '☁️';
  if (lower.includes('rain') || lower.includes('drizzle')) return '🌧️';
  if (lower.includes('storm') || lower.includes('thunder')) return '⛈️';
  if (lower.includes('snow')) return '❄️';
  if (lower.includes('fog') || lower.includes('mist')) return '🌫️';
  return '🌤️';
};

export default function WeatherCard({ weather, alerts }: WeatherCardProps) {
  return (
    <Card className="glass-card">
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Location */}
          <div className="text-center">
            <h2 className="text-2xl font-semibold">{weather.location.name}</h2>
            <p className="text-muted-foreground">{weather.location.country}</p>
          </div>

          {/* Current Temperature */}
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3">
              <span className="text-4xl" role="img" aria-label="weather-icon">
                {getWeatherEmoji(weather.current.condition.text)}
              </span>
              <span className="text-5xl font-light">{Math.round(weather.current.temp_c)}°</span>
            </div>
            <p className="text-lg text-muted-foreground mt-2">
              {weather.current.condition.text}
            </p>
          </div>

          {/* Weather Details */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-weather-border">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Wind</p>
              <p className="font-medium">{Math.round(weather.current.wind_kph)} km/h</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Humidity</p>
              <p className="font-medium">{weather.current.humidity}%</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">UV Index</p>
              <p className="font-medium">{weather.current.uv}</p>
            </div>
          </div>

          {/* Alerts */}
          {alerts.length > 0 && (
            <div className="space-y-2 pt-4 border-t border-weather-border">
              <h3 className="font-medium text-sm">Weather Alerts</h3>
              {alerts.map((alert, index) => (
                <Badge 
                  key={index} 
                  variant="destructive" 
                  className="bg-weather-alert text-weather-alert-foreground text-xs"
                >
                  {alert}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}