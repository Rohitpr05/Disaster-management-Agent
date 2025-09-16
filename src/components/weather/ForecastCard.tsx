import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ForecastDay {
  date: string;
  day: {
    maxtemp_c: number;
    mintemp_c: number;
    condition: {
      text: string;
      icon: string;
    };
    daily_chance_of_rain: number;
    maxwind_kph: number;
  };
}

interface ForecastCardProps {
  forecast: ForecastDay[];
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

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

export default function ForecastCard({ forecast }: ForecastCardProps) {
  return (
    <Card className="glass-card h-full">
      <CardHeader>
        <CardTitle className="text-lg">7-Day Forecast</CardTitle>
      </CardHeader>
      <CardContent className="p-6 pt-0">
        <div className="space-y-4">
          {forecast.map((day, index) => (
            <div 
              key={index} 
              className="flex items-center justify-between py-4 px-3 rounded-lg glass border border-white/10 dark:border-white/5"
            >
              <div className="flex items-center space-x-4 flex-1">
                <span className="text-2xl" role="img" aria-label="weather-icon">
                  {getWeatherEmoji(day.day.condition.text)}
                </span>
                <div className="flex-1">
                  <p className="font-semibold text-base">{formatDate(day.date)}</p>
                  <p className="text-sm text-muted-foreground">{day.day.condition.text}</p>
                  {day.day.maxwind_kph > 20 && (
                    <p className="text-xs text-muted-foreground flex items-center">
                      💨 {Math.round(day.day.maxwind_kph)} km/h
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex flex-col items-end space-y-1 text-sm min-w-[100px]">
                <p className="font-bold text-lg">
                  {Math.round(day.day.maxtemp_c)}°
                </p>
                <p className="text-muted-foreground">
                  {Math.round(day.day.mintemp_c)}°
                </p>
                {day.day.daily_chance_of_rain > 20 && (
                  <div className="flex items-center space-x-1">
                    <span className="text-blue-400">💧</span>
                    <p className="text-xs font-medium text-blue-400">
                      {day.day.daily_chance_of_rain}%
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}