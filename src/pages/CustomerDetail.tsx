import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  UserCheck, 
  UserX, 
  Mail, 
  Phone, 
  MapPin, 
  CreditCard,
  Calendar,
  DollarSign,
  Building2,
  MoreHorizontal
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCustomers } from '@/contexts/CustomerContext';
import { useToast } from '@/hooks/use-toast';
import { type Customer } from '@/lib/storage';

const CustomerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getCustomerById, updateCustomer, deleteCustomer } = useCustomers();
  const { toast } = useToast();

  const customer = id ? getCustomerById(id) : null;

  if (!customer) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <UserX className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-semibold text-foreground mb-2">Customer not found</h3>
          <p className="text-muted-foreground mb-4">
            The customer you are looking for does not exist or has been removed.
          </p>
          <Button asChild>
            <Link to="/dashboard/customers">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Customers
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: Customer['status']) => {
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

  const handleStatusToggle = async () => {
    const newStatus: Customer['status'] = customer.status === 'active' ? 'frozen' : 'active';
    
    try {
      await updateCustomer(customer.id, { status: newStatus });
      toast({
        title: 'Status updated',
        description: `Customer account is now ${newStatus}`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update customer status',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete ${customer.holderName}? This action cannot be undone.`)) {
      try {
        await deleteCustomer(customer.id);
        toast({
          title: 'Customer deleted',
          description: `${customer.holderName} has been removed`,
        });
        navigate('/dashboard/customers');
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to delete customer',
          variant: 'destructive',
        });
      }
    }
  };

  const fullAddress = [
    customer.addressLine1,
    customer.addressLine2,
    customer.city && customer.state ? `${customer.city}, ${customer.state}` : customer.city || customer.state,
    customer.postalCode,
  ].filter(Boolean).join(', ');

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" asChild>
            <Link to="/dashboard/customers">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Customers
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">{customer.holderName}</h1>
            <p className="text-muted-foreground mt-1">
              Account #{customer.accountNumber}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {getStatusBadge(customer.status)}
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link to={`/dashboard/customers/${customer.id}/edit`}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Customer
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={handleStatusToggle}
                disabled={customer.status === 'closed'}
              >
                {customer.status === 'active' ? (
                  <>
                    <UserX className="w-4 h-4 mr-2" />
                    Freeze Account
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4 mr-2" />
                    Activate Account
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={handleDelete}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Customer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer Overview */}
        <Card className="banking-card-primary lg:col-span-1">
          <CardHeader className="text-center">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
              {customer.holderName.charAt(0)}
            </div>
            <CardTitle className="text-2xl text-white">{customer.holderName}</CardTitle>
            <CardDescription className="text-white/80">
              Account Holder
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="bg-white/10 rounded-lg p-4">
              <p className="text-sm text-white/80 mb-1">Current Balance</p>
              <p className="text-3xl font-bold text-white">
                {formatCurrency(customer.balance)}
              </p>
            </div>
            
            <div className="bg-white/10 rounded-lg p-4">
              <p className="text-sm text-white/80 mb-1">Account Number</p>
              <p className="text-lg font-mono text-white">
                {customer.accountNumber}
              </p>
            </div>

            <Button 
              asChild 
              className="w-full bg-white text-primary hover:bg-white/90"
            >
              <Link to={`/dashboard/customers/${customer.id}/edit`}>
                <Edit className="w-4 h-4 mr-2" />
                Edit Customer
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Customer Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Identity Information */}
          <Card className="banking-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <CreditCard className="w-5 h-5 mr-2" />
                Identity Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label>PAN Number</Label>
                  <p className="text-lg font-mono text-foreground mt-1">
                    {customer.pan}
                  </p>
                </div>
                <div>
                  <Label>Account Status</Label>
                  <div className="mt-1">
                    {getStatusBadge(customer.status)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card className="banking-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Phone className="w-5 h-5 mr-2" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {customer.email && (
                  <div className="flex items-center space-x-3">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <Label>Email Address</Label>
                      <p className="text-foreground">{customer.email}</p>
                    </div>
                  </div>
                )}
                
                {customer.phone && (
                  <div className="flex items-center space-x-3">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <Label>Phone Number</Label>
                      <p className="text-foreground">{customer.phone}</p>
                    </div>
                  </div>
                )}
              </div>

              {!customer.email && !customer.phone && (
                <div className="text-center py-4 text-muted-foreground">
                  <p>No contact information available</p>
                  <Button variant="outline" size="sm" asChild className="mt-2">
                    <Link to={`/dashboard/customers/${customer.id}/edit`}>
                      Add Contact Info
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Address Information */}
          <Card className="banking-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="w-5 h-5 mr-2" />
                Address Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              {fullAddress ? (
                <p className="text-foreground leading-relaxed">{fullAddress}</p>
              ) : (
                <div className="text-center py-4 text-muted-foreground">
                  <p>No address information available</p>
                  <Button variant="outline" size="sm" asChild className="mt-2">
                    <Link to={`/dashboard/customers/${customer.id}/edit`}>
                      Add Address
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Account Details */}
          <Card className="banking-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Building2 className="w-5 h-5 mr-2" />
                Account Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label>Created Date</Label>
                  <p className="text-foreground mt-1">
                    {formatDate(customer.createdAt)}
                  </p>
                </div>
                <div>
                  <Label>Last Updated</Label>
                  <p className="text-foreground mt-1">
                    {formatDate(customer.updatedAt)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Transaction History Placeholder */}
          <Card className="banking-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <DollarSign className="w-5 h-5 mr-2" />
                Transaction History
              </CardTitle>
              <CardDescription>
                Recent account activity and transactions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="w-8 h-8 mx-auto mb-3 opacity-50" />
                <h4 className="font-semibold mb-2">Transactions Coming Soon</h4>
                <p className="text-sm">
                  Transaction history and activity tracking will be available in a future update.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

// Helper component for labels
const Label = ({ children }: { children: React.ReactNode }) => (
  <span className="text-sm font-medium text-muted-foreground">{children}</span>
);

export default CustomerDetail;