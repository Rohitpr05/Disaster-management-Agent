import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, 
  Shield, 
  MapPin, 
  Key, 
  RefreshCw,
  Waves,
  Zap,
  Mountain,
  Flame,
  Wind
} from "lucide-react";

interface DisasterDetectionProps {
  location: {
    name: string;
    country: string;
    region: string;
  };
  weatherData: any;
}

interface DisasterAlert {
  type: 'earthquake' | 'flood' | 'cyclone' | 'wildfire' | 'tsunami' | 'general';
  severity: 'low' | 'moderate' | 'high' | 'extreme';
  title: string;
  description: string;
  precautions: string[];
  source: string;
  lastUpdated: string;
}

export default function DisasterDetection({ location, weatherData }: DisasterDetectionProps) {
  const [disasterApiKey, setDisasterApiKey] = useState("");
  const [showApiInput, setShowApiInput] = useState(false);
  const [tempApiKey, setTempApiKey] = useState(""); // buffer for editing
  const [alerts, setAlerts] = useState<DisasterAlert[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);

  useEffect(() => {
    const storedKey = localStorage.getItem("disaster-api-key");
    if (storedKey) {
      setDisasterApiKey(storedKey);
      setHasApiKey(true);
      setShowApiInput(false);
    }
  }, []);

  const handleSaveApiKey = () => {
    if (!tempApiKey.trim()) return;
    localStorage.setItem("disaster-api-key", tempApiKey);
    setDisasterApiKey(tempApiKey);
    setHasApiKey(true);
    setShowApiInput(false);
  };

  const handleChangeApiKey = () => {
    setTempApiKey(disasterApiKey);
    setShowApiInput(true);
    setShowAlerts(false); // Reset alerts when changing key
  };

  const handleCancelApiInput = () => {
    const storedKey = localStorage.getItem("disaster-api-key");
    if (storedKey) {
      setTempApiKey(storedKey); // discard edits and use stored value in input buffer
      setDisasterApiKey(storedKey); // keep active as stored
      setShowApiInput(false);
    } else {
      setTempApiKey("");
      setHasApiKey(false);
      setShowApiInput(true);
    }
  };

  const generateMockAlerts = (): DisasterAlert[] => {
    const mockAlerts: DisasterAlert[] = [];
    
    // Weather-based disaster assessment
    const { current, forecast } = weatherData;
    
    // Flood risk based on heavy rain
    if (forecast.forecastday.some((day: any) => day.day.daily_chance_of_rain > 80)) {
      mockAlerts.push({
        type: 'flood',
        severity: 'moderate',
        title: 'Flood Watch',
        description: `High rainfall expected in ${location.name}, ${location.country}. Monitor local water levels.`,
        precautions: [
          'Avoid low-lying areas and underpasses',
          'Keep emergency supplies ready',
          'Monitor local flood warnings',
          'Avoid driving through flooded roads'
        ],
        source: 'Weather Analysis',
        lastUpdated: new Date().toISOString()
      });
    }

    // Cyclone/Storm risk
    if (current.wind_kph > 40 || forecast.forecastday.some((day: any) => day.day.maxwind_kph > 50)) {
      mockAlerts.push({
        type: 'cyclone',
        severity: 'high',
        title: 'Storm Warning',
        description: `Strong winds detected in ${location.region}. Potential for severe weather conditions.`,
        precautions: [
          'Secure loose outdoor items',
          'Stay indoors during peak winds',
          'Keep flashlights and batteries ready',
          'Avoid tall trees and power lines'
        ],
        source: 'Meteorological Analysis',
        lastUpdated: new Date().toISOString()
      });
    }

    // Heat wave risk
    if (forecast.forecastday.filter((day: any) => day.day.maxtemp_c > 38).length >= 3) {
      mockAlerts.push({
        type: 'general',
        severity: 'moderate',
        title: 'Heat Wave Alert',
        description: `Extended high temperatures forecast for ${location.name}. Health risks possible.`,
        precautions: [
          'Stay hydrated and avoid outdoor activities during peak hours',
          'Use air conditioning or fans',
          'Check on elderly neighbors and relatives',
          'Wear light-colored, loose-fitting clothing'
        ],
        source: 'Health Advisory',
        lastUpdated: new Date().toISOString()
      });
    }

    // Country-specific earthquake risk (mock data)
    const highRiskCountries = ['Japan', 'Indonesia', 'Philippines', 'Chile', 'Turkey', 'Iran'];
    if (highRiskCountries.includes(location.country)) {
      mockAlerts.push({
        type: 'earthquake',
        severity: 'low',
        title: 'Seismic Activity Monitoring',
        description: `${location.country} is in an active seismic zone. General preparedness recommended.`,
        precautions: [
          'Secure heavy furniture to walls',
          'Keep emergency kit accessible',
          'Know evacuation routes',
          'Practice drop, cover, and hold on'
        ],
        source: 'Geological Survey',
        lastUpdated: new Date().toISOString()
      });
    }

    return mockAlerts;
  };

  const handleCheckDisasters = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      const generatedAlerts = generateMockAlerts();
      setAlerts(generatedAlerts);
      setShowAlerts(true);
      setIsLoading(false);
    }, 1500);
  };

  const getDisasterIcon = (type: DisasterAlert['type']) => {
    switch (type) {
      case 'earthquake': return <Mountain className="h-4 w-4" />;
      case 'flood': return <Waves className="h-4 w-4" />;
      case 'cyclone': return <Wind className="h-4 w-4" />;
      case 'wildfire': return <Flame className="h-4 w-4" />;
      case 'tsunami': return <Waves className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const getSeverityColor = (severity: DisasterAlert['severity']) => {
    switch (severity) {
      case 'low': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300';
      case 'moderate': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300';
      case 'extreme': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300';
    }
  };

  return (
    <Card className="glass-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Shield className="h-4 w-4" />
          Disaster Detection
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {showApiInput ? (
          <div className="space-y-3">
            <Label htmlFor="disasterApiKey" className="text-xs font-medium">
              Disaster API Key (Optional)
            </Label>
            <div className="relative">
              <Key className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
              <Input
                id="disasterApiKey"
                type="password"
                placeholder="Enter disaster monitoring API key..."
                value={tempApiKey}
                onChange={(e) => setTempApiKey(e.target.value)}
                className="pl-8 text-xs glass border-0"
              />
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleSaveApiKey}
                size="sm"
                className="flex-1 glass-button-primary text-xs"
                disabled={!disasterApiKey.trim()}
              >
                Save Key
              </Button>
              <Button 
                onClick={handleCancelApiInput}
                variant="outline"
                size="sm"
                className="glass-button text-xs"
              >
                Cancel
              </Button>
              {!hasApiKey && (
                <Button 
                  onClick={() => {
                    setShowApiInput(false);
                    setHasApiKey(true);
                  }}
                  variant="outline"
                  size="sm"
                  className="glass-button text-xs"
                >
                  Skip
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {hasApiKey ? "Update your API key or cancel to keep current" : "Or skip to use weather-based analysis"}
            </p>
          </div>
        ) : !showAlerts ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />
              Monitoring: {location.name}, {location.country}
            </div>
            
            {/* API Key Configuration Section */}
            <div className="space-y-2">
              {hasApiKey ? (
                <div className="flex items-center justify-between p-2 glass rounded-lg">
                  <div className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                    <Key className="h-3 w-3" />
                    API Key Active
                  </div>
                  <Button 
                    variant="outline"
                    size="sm"
                    onClick={handleChangeApiKey}
                    className="glass-button text-xs h-6"
                  >
                    Change
                  </Button>
                </div>
              ) : (
                <Button 
                  variant="outline"
                  size="sm"
                  onClick={() => { setTempApiKey(""); setShowApiInput(true); }}
                  className="w-full glass-button text-xs"
                >
                  <Key className="mr-2 h-3 w-3" />
                  Add API Key
                </Button>
              )}
            </div>

            <Button 
              onClick={handleCheckDisasters}
              disabled={isLoading}
              className="w-full glass-button-primary text-xs"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="mr-2 h-3 w-3 animate-spin" />
                  Scanning...
                </>
              ) : (
                <>
                  <Shield className="mr-2 h-3 w-3" />
                  Check Disasters
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-medium">Active Alerts</h4>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setShowAlerts(false)}
                className="glass-button text-xs"
              >
                Hide
              </Button>
            </div>
            
            {alerts.length === 0 ? (
              <div className="text-center p-3 glass rounded-lg">
                <Shield className="h-6 w-6 mx-auto mb-2 text-green-500" />
                <p className="text-xs text-muted-foreground">
                  No active disaster alerts for {location.name}
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {alerts.map((alert, index) => (
                  <div key={index} className="glass rounded-lg p-3 space-y-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        {getDisasterIcon(alert.type)}
                        <h5 className="text-xs font-medium">{alert.title}</h5>
                      </div>
                      <Badge className={`text-xs ${getSeverityColor(alert.severity)}`}>
                        {alert.severity}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{alert.description}</p>
                    <div className="space-y-1">
                      <h6 className="text-xs font-medium">Precautions:</h6>
                      <ul className="text-xs text-muted-foreground space-y-1">
                        {alert.precautions.slice(0, 2).map((precaution, idx) => (
                          <li key={idx} className="flex items-start gap-1">
                            <span className="mt-1">•</span>
                            <span>{precaution}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Source: {alert.source}
                    </div>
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