import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Download } from "lucide-react";
import WeatherForm from "@/components/weather/WeatherForm";
import WeatherCard from "@/components/weather/WeatherCard";
import ForecastCard from "@/components/weather/ForecastCard";
import ApiKeyPanel from "@/components/weather/ApiKeyPanel";
import AdvancedPredictions from "@/components/weather/AdvancedPredictions";
import WeatherUtilities from "@/components/weather/WeatherUtilities";
import DisasterDetection from "@/components/weather/DisasterDetection";
import DarkModeToggle from "@/components/weather/DarkModeToggle";
import { WeatherService, type ForecastData } from "@/services/weatherService";
import { generateWeatherReport } from "@/utils/pdfGenerator";

type AppState = 'idle' | 'searching' | 'needsApiKey' | 'fetching' | 'display';

const Index = () => {
  const [state, setState] = useState<AppState>('idle');
  const [weatherData, setWeatherData] = useState<ForecastData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchLocation, setSearchLocation] = useState<string>("");
  const [tempApiKey, setTempApiKey] = useState<string>("");
  const { toast } = useToast();

  const handleLocationSearch = (location: string) => {
    setSearchLocation(location);
    setState('searching');
    
    // Check if we have an API key
    const storedApiKey = localStorage.getItem("weather-api-key");
    if (storedApiKey || tempApiKey) {
      handleWeatherFetch(location, storedApiKey || tempApiKey);
    } else {
      setState('needsApiKey');
    }
  };

  const handleApiKeySet = (apiKey: string) => {
    setTempApiKey(apiKey);
    if (searchLocation) {
      handleWeatherFetch(searchLocation, apiKey);
    }
  };

  const handleWeatherFetch = async (location: string, apiKey: string) => {
    setState('fetching');
    setError(null);

    try {
      const weatherService = new WeatherService(apiKey);
      const forecast = await weatherService.getForecast(location, 7);
      setWeatherData(forecast);
      setState('display');
      
      toast({
        title: "Weather data loaded",
        description: `Showing forecast for ${forecast.location.name}`,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      
      // If it's an API key error, go to needsApiKey state
      // If it's a location error, go back to idle state
      if (errorMessage.includes('Invalid API key') || errorMessage.includes('API key')) {
        setState('needsApiKey');
      } else {
        setState('idle');
      }
      
      toast({
        title: "Error fetching weather",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleDownloadReport = async () => {
    if (!weatherData) return;

    try {
      const predictions = [
        // Generate predictions for PDF
        ...(weatherData.forecast.forecastday.filter(day => day.day.daily_chance_of_rain > 70).length >= 2 
          ? ["Rainy period ahead - consider waterproof gear"] : []),
        ...(weatherData.forecast.forecastday.filter(day => day.day.maxtemp_c > 38).length >= 3 
          ? ["Heatwave likely - stay hydrated and avoid midday sun"] : []),
        ...(weatherData.forecast.forecastday.filter(day => day.day.maxwind_kph > 50).length > 0 || weatherData.current.wind_kph > 50
          ? ["Storm risk expected - secure loose objects"] : []),
        ...(weatherData.forecast.forecastday.filter(day => day.day.mintemp_c < 10).length >= 3 
          ? ["Cold wave possibility - dress warmly"] : []),
      ];

      await generateWeatherReport(
        {
          location: weatherData.location,
          current: weatherData.current
        },
        weatherData.forecast.forecastday,
        predictions
      );

      toast({
        title: "Report downloaded",
        description: "Weather report saved as PDF",
      });
    } catch (err) {
      toast({
        title: "Download failed",
        description: "Could not generate PDF report",
        variant: "destructive",
      });
    }
  };

  const generateAlerts = (weather: ForecastData): string[] => {
    const alerts: string[] = [];
    
    // High UV alert
    if (weather.current.uv >= 8) {
      alerts.push("High UV today - wear sunscreen");
    }
    
    // High wind alert
    if (weather.current.wind_kph > 50) {
      alerts.push("Strong winds detected");
    }
    
    // Rain alert for today
    const today = weather.forecast.forecastday[0];
    if (today?.day.daily_chance_of_rain > 70) {
      alerts.push("High chance of rain today");
    }

    return alerts;
  };

  const handleBackToForm = () => {
    setState('idle');
    setWeatherData(null);
    setError(null);
    setSearchLocation("");
  };

  return (
    <div className="min-h-screen bg-background relative">
      <DarkModeToggle />
      
      <div className="container mx-auto px-5 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Weather Assistant</h1>
          <p className="text-muted-foreground mt-2">
            Minimal weather forecasting with intelligent insights
          </p>
        </div>

        {state === 'idle' && (
          <div className="max-w-md mx-auto px-4">
            <WeatherForm 
              onSubmit={handleLocationSearch} 
              isLoading={false}
            />
            {error && (
              <div className="mt-4 p-4 glass rounded-lg border border-destructive/20">
                <p className="text-destructive text-sm">{error}</p>
              </div>
            )}
          </div>
        )}

        {(state === 'searching' || state === 'fetching') && (
          <div className="max-w-md mx-auto px-4">
            <WeatherForm 
              onSubmit={handleLocationSearch} 
              isLoading={true}
            />
          </div>
        )}

        {state === 'needsApiKey' && (
          <div className="max-w-4xl mx-auto px-4">
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="glass-card p-6">
                  <h2 className="text-lg font-semibold mb-2">Location Found: {searchLocation}</h2>
                  <p className="text-sm text-muted-foreground">
                    Please provide your WeatherAPI key to get the weather data for this location.
                  </p>
                </div>
                {error && (
                  <div className="glass rounded-lg p-4 border border-destructive/20">
                    <p className="text-destructive text-sm">{error}</p>
                  </div>
                )}
              </div>
              <div>
                <ApiKeyPanel onApiKeySet={handleApiKeySet} tempApiKey={tempApiKey} />
              </div>
            </div>
          </div>
        )}

        {state === 'display' && weatherData && (
          <div className="space-y-6" id="weather-report">
            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button 
                variant="outline" 
                onClick={handleBackToForm}
                className="order-2 sm:order-1 glass-button"
              >
                New Search
              </Button>
              <Button 
                onClick={handleDownloadReport}
                className="order-1 sm:order-2 glass-button"
              >
                <Download className="mr-2 h-4 w-4" />
                Download Report
              </Button>
            </div>

            {/* Weather Display Grid - Fully Horizontal Layout */}
            <div className="grid gap-5 grid-cols-1 xl:grid-cols-6 lg:grid-cols-3">
              {/* Main Weather Info */}
              <div className="xl:col-span-2 lg:col-span-1">
                <WeatherCard 
                  weather={weatherData} 
                  alerts={generateAlerts(weatherData)}
                />
              </div>
              
              {/* Forecast */}
              <div className="xl:col-span-2 lg:col-span-1">
                <ForecastCard forecast={weatherData.forecast.forecastday} />
              </div>

              {/* Right Panel - Utilities & Settings */}
              <div className="xl:col-span-2 lg:col-span-1 space-y-4">
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-1">
                  <WeatherUtilities 
                    current={weatherData.current}
                    forecast={weatherData.forecast.forecastday}
                  />
                  <ApiKeyPanel onApiKeySet={handleApiKeySet} tempApiKey={tempApiKey} />
                </div>
              </div>
            </div>

            {/* Bottom Row - Advanced Features */}
            <div className="grid gap-5 grid-cols-1 lg:grid-cols-2 mt-6">
              <AdvancedPredictions 
                forecast={weatherData.forecast.forecastday}
                currentTemp={weatherData.current.temp_c}
                currentWind={weatherData.current.wind_kph}
                currentHumidity={weatherData.current.humidity}
                currentUV={weatherData.current.uv}
              />
              <DisasterDetection 
                location={weatherData.location}
                weatherData={weatherData}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;