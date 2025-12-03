import { useState, useEffect } from "react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Trophy, Medal, Award } from "lucide-react";
import { cn } from "./ui/utils";

export function Leaderboard({ scores = [], onRefresh }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [storageAvailable, setStorageAvailable] = useState(false);

  useEffect(() => {
    // Check if storage API is available
    if (typeof window !== 'undefined' && window.storage) {
      setStorageAvailable(true);
      loadLeaderboard();
    } else {
      // Use local scores if storage isn't available
      setLeaderboard(scores.sort((a, b) => a.time - b.time).slice(0, 10));
      setLoading(false);
    }
  }, [scores]);

  const loadLeaderboard = async () => {
    try {
      const result = await window.storage.list("score:", true);
      if (result && result.keys) {
        const scoreData = await Promise.all(
          result.keys.map(async (key) => {
            try {
              const data = await window.storage.get(key, true);
              return data ? JSON.parse(data.value) : null;
            } catch {
              return null;
            }
          })
        );

        const sortedScores = scoreData
          .filter(Boolean)
          .sort((a, b) => a.time - b.time)
          .slice(0, 10);

        setLeaderboard(sortedScores);
      }
    } catch (error) {
      console.error("Error loading leaderboard:", error);
      // Fallback to local scores
      setLeaderboard(scores.sort((a, b) => a.time - b.time).slice(0, 10));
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
        return <span className="text-muted-foreground">#{index + 1}</span>;
    }
  };

  if (loading) {
    return (
      <Card className="p-4">
        <h3 className="mb-3">Leaderboard</h3>
        <p className="text-sm text-muted-foreground">Loading...</p>
      </Card>
    );
  }

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3>🏆 Leaderboard</h3>
        {!storageAvailable && (
          <Badge variant="outline" className="text-xs">
            Session Only
          </Badge>
        )}
      </div>
      {leaderboard.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No scores yet. Be the first!
        </p>
      ) : (
        <div className="space-y-2">
          {leaderboard.map((entry, index) => (
            <div
              key={entry.id}
              className={cn(
                "flex items-center justify-between p-2 rounded-lg",
                index < 3 ? "bg-muted/50" : "bg-muted/20"
              )}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 flex justify-center">
                  {getRankIcon(index)}
                </div>
                <div>
                  <p className="font-medium text-sm">{entry.username}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(entry.date).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <Badge variant="outline">{formatTime(entry.time)}</Badge>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}