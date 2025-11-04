import { SystemHealthCheck } from '@/components/features/system-health-check';

export default function HealthCheckPage() {
  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            System Health Check
          </h1>
          <p className="text-muted-foreground">
            Comprehensive check of all APIs, databases, and features before cloud deployment
          </p>
        </div>
        
        <SystemHealthCheck />
      </div>
    </div>
  );
}
