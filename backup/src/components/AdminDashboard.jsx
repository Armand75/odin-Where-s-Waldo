// src/components/AdminDashboard.jsx
import { useState, useEffect } from "react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { adminApi } from "../api";
import { Users, Trophy, Gamepad2, Image } from "lucide-react";

export function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getDashboard();
      setStats(data);
    } catch (error) {
      console.error("Failed to load dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-6">
            <div className="animate-pulse space-y-3">
              <div className="h-4 bg-muted rounded w-3/4"></div>
              <div className="h-8 bg-muted rounded w-1/2"></div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (!stats) return null;

  const statCards = [
    {
      label: "Total Challenges",
      value: stats.stats.totalChallenges,
      icon: Image,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      label: "Total Players",
      value: stats.stats.totalDevices,
      icon: Users,
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      label: "Game Sessions",
      value: stats.stats.totalSessions,
      icon: Gamepad2,
      color: "text-purple-600",
      bg: "bg-purple-100",
    },
    {
      label: "Completed Games",
      value: stats.stats.totalScores,
      icon: Trophy,
      color: "text-yellow-600",
      bg: "bg-yellow-100",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <Card key={stat.label} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-3xl font-bold mt-2">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-full ${stat.bg}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Completion Rate */}
      <Card className="p-6">
        <h3 className="font-semibold mb-2">Completion Rate</h3>
        <div className="flex items-center gap-4">
          <div className="flex-1 bg-muted rounded-full h-4 overflow-hidden">
            <div
              className="bg-green-500 h-full transition-all"
              style={{ width: `${stats.stats.completionRate}%` }}
            />
          </div>
          <Badge variant="outline">{stats.stats.completionRate}%</Badge>
        </div>
      </Card>

      {/* Recent Scores */}
      {stats.recentScores.length > 0 && (
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Recent Scores</h3>
          <div className="space-y-2">
            {stats.recentScores.map((score) => (
              <div
                key={score.id}
                className="flex items-center justify-between p-3 bg-muted rounded-lg"
              >
                <div>
                  <p className="font-medium">{score.username}</p>
                  <p className="text-sm text-muted-foreground">
                    {score.challenge.title}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">
                    {Math.floor(score.timeInSeconds / 60)}m{" "}
                    {score.timeInSeconds % 60}s
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(score.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}