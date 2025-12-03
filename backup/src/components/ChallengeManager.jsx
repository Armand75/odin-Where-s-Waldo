// src/components/ChallengeManager.jsx
import { useState, useEffect } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { challengeApi } from "../api";
import { Plus, Trash2, Edit } from "lucide-react";
import { CreateChallengeDialog } from "./CreateChallengeDialog";

export function ChallengeManager() {
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  useEffect(() => {
    loadChallenges();
  }, []);

  const loadChallenges = async () => {
    try {
      setLoading(true);
      const data = await challengeApi.getAllAdmin();
      setChallenges(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this challenge?")) return;

    try {
      await challengeApi.delete(id);
      setChallenges(challenges.filter((c) => c.id !== id));
    } catch (err) {
      alert("Failed to delete challenge: " + err.message);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Loading challenges...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Challenges</h2>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Challenge
        </Button>
      </div>

      {challenges.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground mb-4">No challenges yet.</p>
          <Button onClick={() => setShowCreateDialog(true)}>
            Create Your First Challenge
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {challenges.map((challenge) => (
            <Card key={challenge.id} className="overflow-hidden">
              <div className="relative aspect-video">
                <img
                  src={challengeApi.getImageUrl(challenge.id)}
                  alt={challenge.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 space-y-3">
                <div>
                  <h3 className="font-bold text-lg">{challenge.title}</h3>
                  {challenge.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {challenge.description}
                    </p>
                  )}
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Badge>{challenge.characters?.length || 0} characters</Badge>
                  <Badge variant="outline">
                    {challenge._count?.scores || 0} plays
                  </Badge>
                  <Badge variant="outline">
                    {challenge._count?.sessions || 0} sessions
                  </Badge>
                </div>
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={() => handleDelete(challenge.id)}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
      <CreateChallengeDialog
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onCreated={() => {
          setShowCreateDialog(false);
          loadChallenges();
        }}
      />
    </div>
  );
}
