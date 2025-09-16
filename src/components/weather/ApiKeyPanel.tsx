import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Key, CheckCircle, Settings } from "lucide-react";

interface ApiKeyPanelProps {
  onApiKeySet: (apiKey: string) => void;
  tempApiKey?: string;
}

export default function ApiKeyPanel({ onApiKeySet, tempApiKey }: ApiKeyPanelProps) {
  const [apiKey, setApiKey] = useState("");
  const [showInput, setShowInput] = useState(false);
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    // Check for existing API key
    const storedApiKey = localStorage.getItem("weather-api-key");
    if (storedApiKey || tempApiKey) {
      setHasKey(true);
      setApiKey(storedApiKey || tempApiKey || "");
    } else {
      setShowInput(true);
    }
  }, [tempApiKey]);

  const handleSaveApiKey = () => {
    if (!apiKey.trim()) return;
    
    localStorage.setItem("weather-api-key", apiKey);
    onApiKeySet(apiKey);
    setHasKey(true);
    setShowInput(false);
  };

  const handleChangeKey = () => {
    setShowInput(true);
    setHasKey(false);
  };

  return (
    <Card className="glass-card h-fit">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Settings className="h-4 w-4" />
          API Configuration
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {hasKey && !showInput ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle className="h-4 w-4 text-green-500" />
              API Key Active
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleChangeKey}
              className="w-full glass-button text-xs"
            >
              Change API Key
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <Label htmlFor="apiKey" className="text-xs font-medium">
              WeatherAPI Key
            </Label>
            <div className="relative">
              <Key className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
              <Input
                id="apiKey"
                type="password"
                placeholder="Enter API key..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="pl-8 text-xs glass border-0"
              />
            </div>
            <Button 
              onClick={handleSaveApiKey}
              size="sm"
              className="w-full glass-button-primary text-xs"
              disabled={!apiKey.trim()}
            >
              Save Key
            </Button>
            <p className="text-xs text-muted-foreground">
              Get free key from{" "}
              <a 
                href="https://www.weatherapi.com/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="underline hover:no-underline"
              >
                WeatherAPI.com
              </a>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}