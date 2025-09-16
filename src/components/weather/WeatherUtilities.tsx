import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Droplets, 
  Eye, 
  Wind, 
  Thermometer, 
  Sun, 
  Umbrella,
  Activity,
  MapPin
} from "lucide-react";

interface WeatherUtilitiesProps {
  current: {
    humidity: number;
    vis_km: number;
    wind_kph: number;
    wind_dir: string;
    feelslike_c: number;
    uv: number;
    pressure_mb: number;
  };
  forecast: Array<{
    date: string;
    day: {
      daily_chance_of_rain: number;
      maxtemp_c: number;
      mintemp_c: number;
    };
  }>;
}

export default function WeatherUtilities({ current, forecast }: WeatherUtilitiesProps) {
  const getUVLevel = (uv: number) => {
    if (uv <= 2) return { level: "Low", color: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300" };
    if (uv <= 5) return { level: "Moderate", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300" };
    if (uv <= 7) return { level: "High", color: "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300" };
    if (uv <= 10) return { level: "Very High", color: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300" };
    return { level: "Extreme", color: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300" };
  };

  const getVisibilityStatus = (visibility: number) => {
    if (visibility >= 10) return { status: "Excellent", color: "text-green-600" };
    if (visibility >= 5) return { status: "Good", color: "text-blue-600" };
    if (visibility >= 2) return { status: "Moderate", color: "text-yellow-600" };
    return { status: "Poor", color: "text-red-600" };
  };

  const getHumidityComfort = (humidity: number) => {
    if (humidity < 30) return { comfort: "Dry", color: "text-orange-600" };
    if (humidity <= 60) return { comfort: "Comfortable", color: "text-green-600" };
    if (humidity <= 80) return { comfort: "Humid", color: "text-yellow-600" };
    return { comfort: "Very Humid", color: "text-red-600" };
  };

  const getPressureStatus = (pressure: number) => {
    if (pressure < 1000) return { status: "Low", trend: "Stormy weather possible" };
    if (pressure <= 1020) return { status: "Normal", trend: "Stable conditions" };
    return { status: "High", trend: "Clear skies likely" };
  };

  const getWindDescription = (windSpeed: number) => {
    if (windSpeed < 10) return "Light breeze";
    if (windSpeed < 20) return "Gentle breeze";
    if (windSpeed < 30) return "Moderate breeze";
    if (windSpeed < 40) return "Fresh breeze";
    if (windSpeed < 50) return "Strong breeze";
    return "Strong winds";
  };

  const uvLevel = getUVLevel(current.uv);
  const visibilityStatus = getVisibilityStatus(current.vis_km);
  const humidityComfort = getHumidityComfort(current.humidity);
  const pressureStatus = getPressureStatus(current.pressure_mb);

  return (
    <div className="space-y-4">
      {/* Air Quality & Comfort */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Air Quality & Comfort
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Droplets className="h-3 w-3" />
                Humidity
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{current.humidity}%</span>
                <span className={`text-xs ${humidityComfort.color}`}>
                  {humidityComfort.comfort}
                </span>
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Eye className="h-3 w-3" />
                Visibility
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{current.vis_km} km</span>
                <span className={`text-xs ${visibilityStatus.color}`}>
                  {visibilityStatus.status}
                </span>
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Thermometer className="h-3 w-3" />
                Feels Like
              </div>
              <span className="text-sm font-medium">{current.feelslike_c}°C</span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Activity className="h-3 w-3" />
                Cloud Cover
              </div>
              <span className="text-sm font-medium">{current.humidity > 70 ? 'High' : current.humidity > 40 ? 'Moderate' : 'Low'}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Wind & Pressure */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Wind className="h-4 w-4" />
            Wind & Atmospheric
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground">Wind Speed</div>
                <div className="text-sm font-medium">{current.wind_kph} km/h {current.wind_dir}</div>
              </div>
              <Badge variant="outline" className="text-xs">
                {getWindDescription(current.wind_kph)}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground">Pressure</div>
                <div className="text-sm font-medium">{current.pressure_mb} mb</div>
              </div>
              <div className="text-right">
                <div className="text-xs font-medium">{pressureStatus.status}</div>
                <div className="text-xs text-muted-foreground">{pressureStatus.trend}</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* UV & Sun Safety */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Sun className="h-4 w-4" />
            UV & Sun Safety
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground">UV Index</div>
                <div className="text-sm font-medium">{current.uv}</div>
              </div>
              <Badge className={`text-xs ${uvLevel.color}`}>
                {uvLevel.level}
              </Badge>
            </div>
            {current.uv > 3 && (
              <div className="glass rounded-md p-2">
                <div className="text-xs text-muted-foreground">
                  ☀️ Sun protection recommended: Use sunscreen, wear sunglasses and protective clothing
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Weekly Rain Outlook */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Umbrella className="h-4 w-4" />
            7-Day Rain Outlook
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            {forecast.map((day, index) => (
              <div key={index} className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </span>
                <div className="flex items-center gap-2">
                  <span>{day.day.daily_chance_of_rain}%</span>
                  <div className="w-16 h-1 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 transition-all duration-300"
                      style={{ width: `${day.day.daily_chance_of_rain}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}