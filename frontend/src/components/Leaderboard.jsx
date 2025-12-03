// src/components/Leaderboard.jsx
import { useState, useEffect } from "react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Trophy, Medal, Award, RefreshCw } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "./ui/utils";
import { leaderboardApi } from "../api";

export function Leaderboard({ challengeId }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (challengeId) {
      loadLeaderboard();
    }
  }, [challengeId]);

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await leaderboardApi.getForChallenge(challengeId, 10);
      setLeaderboard(data);
    } catch (err) {
      console.error("Error loading leaderboard:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return minutes > 0 ? `${minutes}m ${secs}s` : `${secs}s`;
  };

  const getRankIcon = (index) => {
    switch (index) {
      case 0:
        return <Trophy className="h-5 w-5 text-yellow-500" />;
      case 1:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 2:
        return <Award className="h-5 w-5 text-amber-600" />;
      default:
        return <span className="text-muted-foreground font-semibold">#{index + 1}</span>;
    }
  };

  const getRankBadgeColor = (index) => {
    switch (index) {
      case 0:
        return "bg-yellow-100 text-yellow-700 border-yellow-300";
      case 1:
        return "bg-gray-100 text-gray-700 border-gray-300";
      case 2:
        return "bg-amber-100 text-amber-700 border-amber-300";
      default:
        return "bg-muted";
    }
  };

  if (loading) {
    return (
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold">🏆 Leaderboard</h3>
        </div>
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-16 bg-muted rounded-lg"></div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold">🏆 Leaderboard</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={loadLeaderboard}
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
        <div className="text-center py-4">
          <p className="text-sm text-red-600 mb-2">Failed to load leaderboard</p>
          <Button variant="outline" size="sm" onClick={loadLeaderboard}>
            Try Again
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">🏆 Leaderboard</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={loadLeaderboard}
          disabled={loading}
        >
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
        </Button>
      </div>

      {leaderboard.length === 0 ? (
        <div className="text-center py-8">
          <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">
            No scores yet. Be the first!
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {leaderboard.map((entry, index) => (
            <div
              key={entry.id}
              className={cn(
                "flex items-center justify-between p-3 rounded-lg transition-all",
                getRankBadgeColor(index),
                index < 3 && "border"
              )}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-8 flex justify-center flex-shrink-0">
                  {getRankIcon(index)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-sm truncate">
                    {entry.username}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(entry.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
              <Badge 
                variant={index < 3 ? "default" : "outline"}
                className={cn(
                  "font-mono flex-shrink-0",
                  index === 0 && "bg-yellow-500 hover:bg-yellow-600",
                  index === 1 && "bg-gray-500 hover:bg-gray-600",
                  index === 2 && "bg-amber-600 hover:bg-amber-700"
                )}
              >
                {formatTime(entry.timeInSeconds)}
              </Badge>
            </div>
          ))}
        </div>
      )}

      {leaderboard.length > 0 && (
        <div className="mt-3 pt-3 border-t text-center">
          <p className="text-xs text-muted-foreground">
            Showing top {leaderboard.length} scores
          </p>
        </div>
      )}
    </Card>
  );
}