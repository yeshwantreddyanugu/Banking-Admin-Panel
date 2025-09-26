import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Building2, Shield, Users, BarChart3 } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-primary/5">
      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-primary rounded-3xl mb-6 shadow-primary">
            <Building2 className="w-10 h-10 text-primary-foreground" />
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
            Banking Admin Panel
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            A comprehensive admin dashboard for managing customer accounts, 
            tracking balances, and overseeing banking operations with local data storage.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button asChild size="lg" className="gradient-primary shadow-primary hover:shadow-elevated transition-smooth">
              <Link to="/login">
                <Shield className="w-5 h-5 mr-2" />
                Access Admin Panel
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
            
            <Button asChild variant="outline" size="lg">
              <Link to="/dashboard">
                <BarChart3 className="w-5 h-5 mr-2" />
                View Dashboard
              </Link>
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="banking-card text-center">
            <div className="w-12 h-12 bg-gradient-primary rounded-xl mx-auto mb-4 flex items-center justify-center">
              <Users className="w-6 h-6 text-primary-foreground" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">Customer Management</h3>
            <p className="text-muted-foreground">
              Add, edit, and manage customer accounts with complete profile information and banking details.
            </p>
          </div>

          <div className="banking-card text-center">
            <div className="w-12 h-12 bg-gradient-primary rounded-xl mx-auto mb-4 flex items-center justify-center">
              <Shield className="w-6 h-6 text-primary-foreground" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">Secure Authentication</h3>
            <p className="text-muted-foreground">
              Protected admin access with session management and secure local storage for all data.
            </p>
          </div>

          <div className="banking-card text-center">
            <div className="w-12 h-12 bg-gradient-primary rounded-xl mx-auto mb-4 flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-primary-foreground" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">Analytics Dashboard</h3>
            <p className="text-muted-foreground">
              View comprehensive statistics, balance summaries, and customer insights at a glance.
            </p>
          </div>
        </div>

        {/* Demo Credentials */}
        <div className="banking-card max-w-md mx-auto">
          <h3 className="text-lg font-semibold text-foreground mb-4 text-center">Demo Access</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Email:</span>
              <span className="font-mono text-foreground">admin@example.com</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Password:</span>
              <span className="font-mono text-foreground">admin123</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-4 text-center">
            All data is stored locally in your browser
          </p>
        </div>
      </div>
    </div>
  );
};

export default Index;
