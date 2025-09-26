import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  Eye,
  Calendar
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCustomers } from '@/contexts/CustomerContext';

const Dashboard = () => {
  const { 
    customers, 
    isLoading, 
    getTotalBalance, 
    getAverageBalance, 
    getRecentCustomers 
  } = useCustomers();

  const totalCustomers = customers.length;
  const activeCustomers = customers.filter(c => c.status === 'active').length;
  const totalBalance = getTotalBalance();
  const averageBalance = getAverageBalance();
  const recentCustomers = getRecentCustomers(5);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="status-active">Active</Badge>;
      case 'frozen':
        return <Badge className="status-frozen">Frozen</Badge>;
      case 'closed':
        return <Badge className="status-closed">Closed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-48" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back! Here's an overview of your banking operations.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Calendar className="w-4 h-4 mr-2" />
            Last 30 days
          </Button>
          <Button asChild>
            <Link to="/dashboard/customers/new">
              <Users className="w-4 h-4 mr-2" />
              Add Customer
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Customers */}
        <Card className="banking-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Customers
              </CardTitle>
              <Users className="w-4 h-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{totalCustomers}</div>
            <div className="flex items-center text-sm text-success mt-1">
              <ArrowUpRight className="w-3 h-3 mr-1" />
              <span>{activeCustomers} active</span>
            </div>
          </CardContent>
        </Card>

        {/* Total Balance */}
        <Card className="banking-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Balance
              </CardTitle>
              <DollarSign className="w-4 h-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {formatCurrency(totalBalance)}
            </div>
            <div className="flex items-center text-sm text-success mt-1">
              <TrendingUp className="w-3 h-3 mr-1" />
              <span>+12.5% from last month</span>
            </div>
          </CardContent>
        </Card>

        {/* Average Balance */}
        <Card className="banking-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Average Balance
              </CardTitle>
              <Activity className="w-4 h-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {formatCurrency(averageBalance)}
            </div>
            <div className="flex items-center text-sm text-muted-foreground mt-1">
              <span>Per active account</span>
            </div>
          </CardContent>
        </Card>

        {/* Account Growth */}
        <Card className="banking-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Account Growth
              </CardTitle>
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">+5.2%</div>
            <div className="flex items-center text-sm text-success mt-1">
              <ArrowUpRight className="w-3 h-3 mr-1" />
              <span>This quarter</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Customers */}
      <Card className="banking-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl font-semibold">Recent Customers</CardTitle>
              <CardDescription>
                Latest customer accounts created
              </CardDescription>
            </div>
            <Button variant="outline" asChild>
              <Link to="/dashboard/customers">
                View All
                <ArrowUpRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {recentCustomers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="w-8 h-8 mx-auto mb-3 opacity-50" />
              <p>No customers found</p>
              <Button asChild className="mt-3">
                <Link to="/dashboard/customers/new">Add First Customer</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {recentCustomers.map((customer) => (
                <div
                  key={customer.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-fast"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                      {customer.holderName.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{customer.holderName}</p>
                      <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                        <span>#{customer.accountNumber}</span>
                        <span>•</span>
                        <span>{formatCurrency(customer.balance)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    {getStatusBadge(customer.status)}
                    <span className="text-sm text-muted-foreground">
                      {formatDate(customer.createdAt)}
                    </span>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to={`/dashboard/customers/${customer.id}`}>
                        <Eye className="w-4 h-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="banking-card">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
            <CardDescription>Common administrative tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild className="w-full justify-start" variant="outline">
              <Link to="/dashboard/customers/new">
                <Users className="w-4 h-4 mr-2" />
                Add New Customer
              </Link>
            </Button>
            <Button asChild className="w-full justify-start" variant="outline">
              <Link to="/dashboard/customers">
                <Activity className="w-4 h-4 mr-2" />
                View All Customers
              </Link>
            </Button>
            <Button asChild className="w-full justify-start" variant="outline">
              <Link to="/dashboard/settings">
                <DollarSign className="w-4 h-4 mr-2" />
                Export Data
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="banking-card">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">System Status</CardTitle>
            <CardDescription>Application health and performance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground">Data Storage</span>
              <Badge className="status-active">Operational</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground">Authentication</span>
              <Badge className="status-active">Secure</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground">Local Storage</span>
              <Badge className="status-active">Available</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;