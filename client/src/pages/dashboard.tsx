
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCurrentUser, logout } from "@/lib/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Mail, 
  Headphones, 
  Shield, 
  Monitor, 
  FileText, 
  GitBranch, 
  Container, 
  Eye, 
  Activity,
  LogOut 
} from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

const applications = [
  {
    name: "FleetDM",
    description: "Mobile Device Management",
    icon: Shield,
    url: "https://mdm.star.ca:8081/",
    category: "Security",
    roles: ["secadmins"]
  },
  {
    name: "Portainer",
    description: "Docker container management",
    icon: Container,
    url: "https://docker.star.ca:9443/",
    category: "DevOps",
    roles: ["developers", "secadmins", "sysadmins"]
  },
  {
    name: "Zammad",
    description: "Helpdesk and customer support",
    icon: Headphones,
    url: "http://zammad.star.ca:8080/",
    category: "Support",
    roles: ["marketing", "sales", "finance", "developers", "secadmins", "sysadmins"]
  },
  {
    name: "Gitea",
    description: "Git repository hosting",
    icon: GitBranch,
    url: "http://git.star.ca:3000/",
    category: "Development",
    roles: ["developers", "secadmins", "sysadmins"]
  },
  {
    name: "OnlyOffice",
    description: "Document collaboration suite",
    icon: FileText,
    url: "http://office.star.ca",
    category: "Productivity",
    roles: ["marketing", "sales", "finance", "developers", "secadmins", "sysadmins"]
  },
  {
    name: "Zimbra",
    description: "Email and collaboration platform",
    icon: Mail,
    url: "https://mail.star.ca",
    category: "Communication",
    roles: ["marketing", "sales", "finance", "developers", "secadmins", "sysadmins"]
  },
  {
    name: "Wazuh",
    description: "Security monitoring platform",
    icon: Eye,
    url: "https://wazuh.star.ca",
    category: "Security",
    roles: ["secadmins"]
  },
  {
    name: "Nagios",
    description: "Network monitoring system",
    icon: Activity,
    url: "http://nagios.star.ca/nagios4/",
    category: "Monitoring",
    roles: ["secadmins", "sysadmins"]
  },
  {
    name: "Guacamole",
    description: "Remote desktop gateway",
    icon: Monitor,
    url: "http://remote.star.ca/guacamole",
    category: "Remote Access",
    roles: ["secadmins", "sysadmins"]
  }
];

export default function Dashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  
  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/auth/me"],
    queryFn: getCurrentUser,
  });

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.clear();
      toast({
        title: "Logged out successfully",
        description: "You have been signed out of your account.",
      });
      setLocation("/");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to logout",
        variant: "destructive",
      });
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const handleAppClick = (app: any) => {
    window.open(app.url, '_blank');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Loading...</h2>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Please log in</h2>
        </div>
      </div>
    );
  }

  const filteredApplications = applications.filter(app => 
    app.roles.includes(user.role || "employee")
  );

  // Group applications by category
  const groupedApplications = filteredApplications.reduce((acc: any, app) => {
    if (!acc[app.category]) {
      acc[app.category] = [];
    }
    acc[app.category].push(app);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-purple-600 rounded-lg"></div>
              <div>
                <h1 className="text-xl font-bold text-foreground">STAR Solutions</h1>
                <p className="text-sm text-muted-foreground">Enterprise Dashboard</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-foreground">{user.displayName}</p>
                <p className="text-xs text-muted-foreground">{user.department}</p>
                <Badge variant="secondary" className="text-xs mt-1">
                  {user.role}
                </Badge>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">
            Welcome back, {user.displayName}
          </h2>
          <p className="text-muted-foreground">
            Access your enterprise applications based on your role permissions
          </p>
        </div>

        {/* Applications Grid */}
<div className="space-y-8">
  {Object.entries(groupedApplications).map(([category, apps]: [string, any]) => (
    <div key={category}>
      <h3 className="text-xl font-semibold text-foreground mb-4">{category}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-4">
        {apps.map((app: any) => {
          const IconComponent = app.icon;
          return (
            <Card 
              key={app.name} 
              className="group cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 border-border/50 hover:border-border"
              onClick={() => handleAppClick(app)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-gradient-to-r from-orange-500/10 to-purple-600/10 group-hover:from-orange-500/20 group-hover:to-purple-600/20 transition-colors">
                    <IconComponent className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                  </div>
                  <CardTitle className="text-lg text-foreground group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                    {app.name}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-muted-foreground">
                  {app.description}
                </CardDescription>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  ))}
</div>

        {filteredApplications.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-foreground mb-2">No applications available</h3>
            <p className="text-muted-foreground">
              Contact your administrator to request access to applications.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
