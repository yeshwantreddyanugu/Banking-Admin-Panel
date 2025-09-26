import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, User, Mail, Phone, MapPin, CreditCard, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCustomers } from '@/contexts/CustomerContext';
import { useToast } from '@/hooks/use-toast';
import { type Customer } from '@/lib/storage';

const CustomerForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { addCustomer, updateCustomer, getCustomerById } = useCustomers();
  const { toast } = useToast();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  
  const [formData, setFormData] = useState({
    holderName: '',
    email: '',
    phone: '',
    pan: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    balance: '',
    status: 'active' as Customer['status'],
  });

  const isEditing = !!id;

  // Load customer data for editing
  useEffect(() => {
    if (isEditing) {
      const customer = getCustomerById(id);
      if (customer) {
        setFormData({
          holderName: customer.holderName,
          email: customer.email || '',
          phone: customer.phone || '',
          pan: customer.pan,
          addressLine1: customer.addressLine1 || '',
          addressLine2: customer.addressLine2 || '',
          city: customer.city || '',
          state: customer.state || '',
          postalCode: customer.postalCode || '',
          balance: customer.balance.toString(),
          status: customer.status,
        });
      } else {
        toast({
          title: 'Customer not found',
          description: 'The customer you are trying to edit does not exist.',
          variant: 'destructive',
        });
        navigate('/dashboard/customers');
      }
    }
  }, [id, isEditing, getCustomerById, navigate, toast]);

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    // Required fields
    if (!formData.holderName.trim()) {
      newErrors.holderName = 'Holder name is required';
    } else if (formData.holderName.length < 2) {
      newErrors.holderName = 'Holder name must be at least 2 characters';
    }

    if (!formData.pan.trim()) {
      newErrors.pan = 'PAN is required';
    } else if (formData.pan.length !== 10) {
      newErrors.pan = 'PAN must be exactly 10 characters';
    } else if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.pan.toUpperCase())) {
      newErrors.pan = 'Invalid PAN format (e.g., ABCDE1234F)';
    }

    // Email validation (optional but must be valid if provided)
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email address';
    }

    // Phone validation (optional but must be valid if provided)
    if (formData.phone && !/^[\+]?[1-9][\d]{0,15}$/.test(formData.phone.replace(/[-\s\(\)]/g, ''))) {
      newErrors.phone = 'Invalid phone number';
    }

    // Balance validation
    const balance = parseFloat(formData.balance);
    if (isNaN(balance) || balance < 0) {
      newErrors.balance = 'Balance must be a non-negative number';
    }

    // Postal code validation (optional)
    if (formData.postalCode && !/^\d{5}(-\d{4})?$/.test(formData.postalCode)) {
      newErrors.postalCode = 'Invalid postal code format';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const customerData = {
        holderName: formData.holderName.trim(),
        email: formData.email.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        pan: formData.pan.toUpperCase(),
        addressLine1: formData.addressLine1.trim() || undefined,
        addressLine2: formData.addressLine2.trim() || undefined,
        city: formData.city.trim() || undefined,
        state: formData.state.trim() || undefined,
        postalCode: formData.postalCode.trim() || undefined,
        balance: parseFloat(formData.balance),
        status: formData.status,
      };

      if (isEditing) {
        await updateCustomer(id, customerData);
        toast({
          title: 'Customer updated',
          description: `${customerData.holderName} has been updated successfully.`,
        });
        navigate(`/dashboard/customers/${id}`);
      } else {
        const newCustomer = await addCustomer(customerData);
        toast({
          title: 'Customer added',
          description: `${customerData.holderName} has been added successfully.`,
        });
        navigate(`/dashboard/customers/${newCustomer.id}`);
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to ${isEditing ? 'update' : 'add'} customer. Please try again.`,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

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
            <h1 className="text-3xl font-bold text-foreground">
              {isEditing ? 'Edit Customer' : 'Add New Customer'}
            </h1>
            <p className="text-muted-foreground mt-1">
              {isEditing ? 'Update customer information and account details' : 'Create a new customer account with banking details'}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Personal Information */}
          <Card className="banking-card lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="w-5 h-5 mr-2" />
                Personal Information
              </CardTitle>
              <CardDescription>
                Basic customer details and identification
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Holder Name */}
              <div className="space-y-2">
                <Label htmlFor="holderName">
                  Holder Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="holderName"
                  type="text"
                  placeholder="Enter full name"
                  value={formData.holderName}
                  onChange={(e) => handleInputChange('holderName', e.target.value)}
                  className={errors.holderName ? 'border-destructive' : ''}
                  disabled={isSubmitting}
                />
                {errors.holderName && (
                  <p className="text-sm text-destructive">{errors.holderName}</p>
                )}
              </div>

              {/* PAN */}
              <div className="space-y-2">
                <Label htmlFor="pan">
                  PAN Number <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="pan"
                  type="text"
                  placeholder="ABCDE1234F"
                  value={formData.pan}
                  onChange={(e) => handleInputChange('pan', e.target.value.toUpperCase())}
                  className={errors.pan ? 'border-destructive' : ''}
                  maxLength={10}
                  disabled={isSubmitting}
                />
                {errors.pan && (
                  <p className="text-sm text-destructive">{errors.pan}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  Format: 5 letters + 4 digits + 1 letter
                </p>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="customer@example.com"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className={errors.email ? 'border-destructive' : ''}
                    disabled={isSubmitting}
                  />
                  {errors.email && (
                    <p className="text-sm text-destructive">{errors.email}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+1-555-0123"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className={errors.phone ? 'border-destructive' : ''}
                    disabled={isSubmitting}
                  />
                  {errors.phone && (
                    <p className="text-sm text-destructive">{errors.phone}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Information */}
          <Card className="banking-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <CreditCard className="w-5 h-5 mr-2" />
                Account Details
              </CardTitle>
              <CardDescription>
                Banking account configuration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Opening Balance */}
              <div className="space-y-2">
                <Label htmlFor="balance">
                  Opening Balance <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="balance"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={formData.balance}
                    onChange={(e) => handleInputChange('balance', e.target.value)}
                    className={`pl-10 ${errors.balance ? 'border-destructive' : ''}`}
                    disabled={isSubmitting}
                  />
                </div>
                {errors.balance && (
                  <p className="text-sm text-destructive">{errors.balance}</p>
                )}
              </div>

              {/* Account Status */}
              <div className="space-y-2">
                <Label htmlFor="status">Account Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value: Customer['status']) => handleInputChange('status', value)}
                  disabled={isSubmitting}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="frozen">Frozen</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {isEditing && (
                <div className="pt-4 border-t text-xs text-muted-foreground">
                  Account number cannot be changed after creation
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Address Information */}
        <Card className="banking-card">
          <CardHeader>
            <CardTitle className="flex items-center">
              <MapPin className="w-5 h-5 mr-2" />
              Address Information
            </CardTitle>
            <CardDescription>
              Customer's residential or business address
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="addressLine1">Address Line 1</Label>
                <Input
                  id="addressLine1"
                  type="text"
                  placeholder="Street address"
                  value={formData.addressLine1}
                  onChange={(e) => handleInputChange('addressLine1', e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="addressLine2">Address Line 2</Label>
                <Input
                  id="addressLine2"
                  type="text"
                  placeholder="Apartment, suite, etc."
                  value={formData.addressLine2}
                  onChange={(e) => handleInputChange('addressLine2', e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  type="text"
                  placeholder="City"
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input
                  id="state"
                  type="text"
                  placeholder="State"
                  value={formData.state}
                  onChange={(e) => handleInputChange('state', e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="postalCode">Postal Code</Label>
                <Input
                  id="postalCode"
                  type="text"
                  placeholder="12345"
                  value={formData.postalCode}
                  onChange={(e) => handleInputChange('postalCode', e.target.value)}
                  className={errors.postalCode ? 'border-destructive' : ''}
                  disabled={isSubmitting}
                />
                {errors.postalCode && (
                  <p className="text-sm text-destructive">{errors.postalCode}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex items-center justify-end space-x-4 pt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/dashboard/customers')}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="gradient-primary shadow-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                <span>{isEditing ? 'Updating...' : 'Creating...'}</span>
              </div>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                {isEditing ? 'Update Customer' : 'Create Customer'}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CustomerForm;