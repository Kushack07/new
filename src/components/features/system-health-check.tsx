'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Loader2, 
  RefreshCw,
  Server,
  Database,
  Zap,
  MessageCircle,
  Heart,
  Mic,
  Camera,
  Cloud
} from 'lucide-react';
import { useUser, useDatabase, useAuth } from '@/firebase';

interface HealthStatus {
  timestamp: string;
  status: 'healthy' | 'degraded' | 'error' | 'checking';
  apis: Record<string, any>;
  databases: Record<string, any>;
  features: Record<string, any>;
  environment: Record<string, any>;
  summary?: {
    workingAPIs: string;
    criticalFeatures: string;
    readyForDeployment: boolean;
  };
}

export function SystemHealthCheck() {
  const [healthStatus, setHealthStatus] = useState<HealthStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  
  const { user, isUserLoading } = useUser();
  const database = useDatabase();
  const auth = useAuth();

  const checkSystemHealth = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/system-health');
      const data = await response.json();
      setHealthStatus(data);
      setLastChecked(new Date());
    } catch (error) {
      console.error('Health check failed:', error);
      setHealthStatus({
        timestamp: new Date().toISOString(),
        status: 'error',
        apis: {},
        databases: {},
        features: {},
        environment: {},
        summary: {
          workingAPIs: '0/0',
          criticalFeatures: 'error',
          readyForDeployment: false
        }
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkSystemHealth();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'working':
      case 'healthy':
      case 'configured':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'degraded':
      case 'invalid_uri':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case 'error':
      case 'not_configured':
      case 'no_api_key':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'checking':
        return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variant = 
      status === 'working' || status === 'healthy' || status === 'configured' ? 'default' :
      status === 'degraded' || status === 'invalid_uri' ? 'secondary' :
      status === 'error' || status === 'not_configured' || status === 'no_api_key' ? 'destructive' :
      'outline';
    
    return <Badge variant={variant}>{status.replace('_', ' ')}</Badge>;
  };

  const testClientFeatures = () => {
    const features = {
      firebase: {
        auth: !!auth,
        database: !!database,
        user: !!user,
        userLoading: isUserLoading
      },
      browser: {
        speechRecognition: !!(window as any).SpeechRecognition || !!(window as any).webkitSpeechRecognition,
        mediaDevices: !!navigator.mediaDevices,
        getUserMedia: !!navigator.mediaDevices?.getUserMedia,
        localStorage: typeof Storage !== 'undefined',
        sessionStorage: typeof sessionStorage !== 'undefined'
      },
      apis: {
        fetch: typeof fetch !== 'undefined',
        webAudio: typeof AudioContext !== 'undefined' || typeof (window as any).webkitAudioContext !== 'undefined'
      }
    };
    
    return features;
  };

  if (!healthStatus && isLoading) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin" />
            System Health Check
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
              <p className="text-muted-foreground">Checking system health...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const clientFeatures = testClientFeatures();

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Overall Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              {getStatusIcon(healthStatus?.status || 'error')}
              System Health Check
            </CardTitle>
            <div className="flex items-center gap-2">
              {lastChecked && (
                <span className="text-sm text-muted-foreground">
                  Last checked: {lastChecked.toLocaleTimeString()}
                </span>
              )}
              <Button onClick={checkSystemHealth} disabled={isLoading} size="sm">
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {healthStatus?.summary?.workingAPIs || '0/0'}
              </div>
              <div className="text-sm text-muted-foreground">APIs Working</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">
                {getStatusBadge(healthStatus?.summary?.criticalFeatures || 'error')}
              </div>
              <div className="text-sm text-muted-foreground">Critical Features</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">
                {healthStatus?.summary?.readyForDeployment ? (
                  <Badge className="bg-green-500"><Cloud className="w-4 h-4 mr-1" />Ready</Badge>
                ) : (
                  <Badge variant="destructive"><AlertCircle className="w-4 h-4 mr-1" />Not Ready</Badge>
                )}
              </div>
              <div className="text-sm text-muted-foreground">Deployment Status</div>
            </div>
          </div>
          
          {healthStatus?.summary?.readyForDeployment ? (
            <Alert className="mt-4 border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                ✅ System is healthy and ready for cloud deployment! All critical features are working properly.
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="mt-4" variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                ⚠️ System has issues that should be resolved before deployment. Check the details below.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* API Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="w-5 h-5" />
            API Endpoints
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {healthStatus?.apis && Object.entries(healthStatus.apis).map(([name, status]) => (
              <div key={name} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  {name === 'chat' && <MessageCircle className="w-4 h-4" />}
                  {name === 'googleAI' && <Zap className="w-4 h-4" />}
                  {name === 'aiSuggestion' && <Heart className="w-4 h-4" />}
                  {name === 'moodForecast' && <Heart className="w-4 h-4" />}
                  <span className="font-medium capitalize">{name.replace(/([A-Z])/g, ' $1')}</span>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusIcon(status.status)}
                  {getStatusBadge(status.status)}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Database Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Databases & Storage
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {healthStatus?.databases && Object.entries(healthStatus.databases).map(([name, status]) => (
              <div key={name} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4" />
                  <span className="font-medium capitalize">{name}</span>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusIcon(status.status)}
                  {getStatusBadge(status.status)}
                </div>
              </div>
            ))}
            
            {/* Firebase Status */}
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4" />
                <span className="font-medium">Firebase</span>
              </div>
              <div className="flex items-center gap-2">
                {getStatusIcon(clientFeatures.firebase.auth && clientFeatures.firebase.database ? 'working' : 'error')}
                {getStatusBadge(clientFeatures.firebase.auth && clientFeatures.firebase.database ? 'working' : 'error')}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Feature Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Features & Capabilities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Server Features */}
            {healthStatus?.features && Object.entries(healthStatus.features).map(([name, working]) => (
              <div key={name} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  {name === 'chatbot' && <MessageCircle className="w-4 h-4" />}
                  {name === 'emotionMirroring' && <Heart className="w-4 h-4" />}
                  {name === 'voiceInput' && <Mic className="w-4 h-4" />}
                  {name === 'dataStorage' && <Database className="w-4 h-4" />}
                  <span className="font-medium capitalize">{name.replace(/([A-Z])/g, ' $1')}</span>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusIcon(working ? 'working' : 'error')}
                  {getStatusBadge(working ? 'working' : 'error')}
                </div>
              </div>
            ))}
            
            {/* Client Features */}
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4" />
                <span className="font-medium">Speech Recognition</span>
              </div>
              <div className="flex items-center gap-2">
                {getStatusIcon(clientFeatures.browser.speechRecognition ? 'working' : 'not_configured')}
                {getStatusBadge(clientFeatures.browser.speechRecognition ? 'working' : 'not_configured')}
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4" />
                <span className="font-medium">Camera Access</span>
              </div>
              <div className="flex items-center gap-2">
                {getStatusIcon(clientFeatures.browser.getUserMedia ? 'working' : 'not_configured')}
                {getStatusBadge(clientFeatures.browser.getUserMedia ? 'working' : 'not_configured')}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Environment Variables */}
      <Card>
        <CardHeader>
          <CardTitle>Environment Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {healthStatus?.environment && Object.entries(healthStatus.environment).map(([category, configs]) => (
              <div key={category}>
                <h4 className="font-semibold mb-2 capitalize">{category}</h4>
                <div className="space-y-2">
                  {Object.entries(configs as Record<string, any>).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{key}</span>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(value ? 'working' : 'not_configured')}
                        <span className={value ? 'text-green-600' : 'text-red-600'}>
                          {typeof value === 'boolean' ? (value ? 'Set' : 'Missing') : value}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
