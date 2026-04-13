import { useEffect, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Button } from './ui/button';
import { AlertCircle, RefreshCw, Server, Terminal } from 'lucide-react';
import { Card } from './ui/card';

export function ApiStatusChecker() {
  const [apiStatus, setApiStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [lastCheck, setLastCheck] = useState<Date>(new Date());

  const checkApiStatus = async () => {
    setApiStatus('checking');
    try {
      const response = await fetch('http://localhost:8080/api/health', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      
      if (response.ok) {
        setApiStatus('online');
      } else {
        setApiStatus('offline');
      }
    } catch (error) {
      setApiStatus('offline');
    }
    setLastCheck(new Date());
  };

  useEffect(() => {
    checkApiStatus();
    const interval = setInterval(checkApiStatus, 10000); // Check every 10 seconds
    return () => clearInterval(interval);
  }, []);

  if (apiStatus === 'checking') {
    return null; // Don't show anything while checking
  }

  if (apiStatus === 'online') {
    return null; // API is working, no need to show anything
  }

  // API is offline - show helpful instructions
  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md animate-in slide-in-from-bottom-5">
      <Alert variant="destructive" className="border-2 shadow-2xl">
        <AlertCircle className="h-5 w-5" />
        <AlertTitle className="flex items-center gap-2 mb-2">
          <Server className="h-4 w-4" />
          API Server Not Running
        </AlertTitle>
        <AlertDescription className="space-y-3">
          <p className="text-sm">
            The backend API server is not responding. Start it to load data from the database.
          </p>
          
          <Card className="p-3 bg-destructive/5 border-destructive/20">
            <div className="flex items-start gap-2 text-xs">
              <Terminal className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <div className="space-y-1 flex-1">
                <p className="font-mono">cd api</p>
                <p className="font-mono">npm start</p>
              </div>
            </div>
          </Card>
          
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={checkApiStatus}
              className="flex items-center gap-2"
            >
              <RefreshCw className={`h-3 w-3 ${apiStatus === 'checking' ? 'animate-spin' : ''}`} />
              Recheck
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => window.open('/START_SERVERS.md', '_blank')}
            >
              View Guide
            </Button>
          </div>
          
          <p className="text-xs text-muted-foreground">
            Last checked: {lastCheck.toLocaleTimeString()}
          </p>
        </AlertDescription>
      </Alert>
    </div>
  );
}
