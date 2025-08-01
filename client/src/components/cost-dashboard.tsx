import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

interface ApiCostLog {
  id: string;
  videoGenerationId: string | null;
  apiProvider: string;
  apiEndpoint: string;
  requestTokens: number | null;
  responseTokens: number | null;
  estimatedCostUsd: string;
  actualCostUsd: string | null;
  metadata: string | null;
  createdAt: string;
}

interface TotalCosts {
  totalEstimated: number;
  totalActual: number;
}

export function CostDashboard() {
  const { data: totalCosts, isLoading: loadingTotals } = useQuery<TotalCosts>({
    queryKey: ["/api/total-costs"],
    refetchInterval: 30000,
  });

  const { data: costLogs, isLoading: loadingLogs } = useQuery<ApiCostLog[]>({
    queryKey: ["/api/cost-logs"],
    refetchInterval: 30000,
  });

  if (loadingTotals || loadingLogs) {
    return (
      <div className="space-y-6">
        <Card className="bg-dark-surface border-dark-border">
          <CardHeader>
            <CardTitle className="text-white">API Costs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-slate-700 rounded w-1/3"></div>
              <div className="h-4 bg-slate-700 rounded w-1/2"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Total Costs Summary */}
      <Card className="bg-dark-surface border-dark-border">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <svg className="w-5 h-5 text-accent mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
            Total API Costs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-slate-400">Estimated Total</p>
              <p className="text-2xl font-bold text-accent" data-testid="text-total-estimated">
                ${totalCosts?.totalEstimated.toFixed(4) || "0.0000"}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-400">Actual Total</p>
              <p className="text-2xl font-bold text-success" data-testid="text-total-actual">
                ${totalCosts?.totalActual.toFixed(4) || "0.0000"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Cost Logs */}
      <Card className="bg-dark-surface border-dark-border">
        <CardHeader>
          <CardTitle className="text-white">Recent API Calls</CardTitle>
        </CardHeader>
        <CardContent>
          {!costLogs || costLogs.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <p>No API calls logged yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {costLogs.slice(0, 10).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-3 bg-dark-bg rounded-lg border border-dark-border"
                  data-testid={`cost-log-${log.id}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-1 bg-primary/20 text-primary text-xs rounded">
                        {log.apiProvider}
                      </span>
                      <span className="text-sm text-slate-300">
                        {log.apiEndpoint}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {format(new Date(log.createdAt), 'MMM d, h:mm:ss a')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-accent" data-testid={`cost-estimated-${log.id}`}>
                      ${parseFloat(log.estimatedCostUsd).toFixed(4)}
                    </p>
                    {log.actualCostUsd && (
                      <p className="text-xs text-success" data-testid={`cost-actual-${log.id}`}>
                        Actual: ${parseFloat(log.actualCostUsd).toFixed(4)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}