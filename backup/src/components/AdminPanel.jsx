// src/components/AdminPanel.jsx
import { useState } from "react";
import { Button } from "./ui/button";
import { AdminDashboard } from "./AdminDashboard";
import { ChallengeManager } from "./ChallengeManager";
import { AdminManager } from "./AdminManager";
import { adminApi } from "../api";
import { LogOut, LayoutDashboard, Image, Users } from "lucide-react";

export function AdminPanel({ onLogout }) {
  const [activeTab, setActiveTab] = useState("dashboard");

  const handleLogout = () => {
    adminApi.logout();
    onLogout();
  };

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "challenges", label: "Challenges", icon: Image },
    { id: "admins", label: "Admins", icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-purple-600">Admin Panel</h1>
            <p className="text-muted-foreground mt-1">
              Manage your Where's Waldo game
            </p>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-purple-600 text-purple-600"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div>
          {activeTab === "dashboard" && <AdminDashboard />}
          {activeTab === "challenges" && <ChallengeManager />}
          {activeTab === "admins" && <AdminManager />}
        </div>
      </div>
    </div>
  );
}