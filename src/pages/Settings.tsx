import React, { useState } from 'react';
import { 
  Download, 
  Upload, 
  Trash2, 
  Database, 
  Shield, 
  AlertTriangle,
  CheckCircle,
  Info,
  FileText,
  Key
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCustomers } from '@/contexts/CustomerContext';
import { useToast } from '@/hooks/use-toast';
import { customerStorage } from '@/lib/storage';

const Settings = () => {
  const { customers, refreshCustomers } = useCustomers();
  const { toast } = useToast();
  const [isImporting, setIsImporting] = useState(false);

  const handleExportData = () => {
    try {
      const jsonData = customerStorage.exportToJson();
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `banking-admin-customers-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: 'Export successful',
        description: `Exported ${customers.length} customers to JSON file`,
      });
    } catch (error) {
      toast({
        title: 'Export failed',
        description: 'Failed to export customer data',
        variant: 'destructive',
      });
    }
  };

  const handleImportData = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);

    try {
      const text = await file.text();
      const result = customerStorage.importFromJson(text);

      if (result.success) {
        refreshCustomers();
        toast({
          title: 'Import successful',
          description: `Imported ${result.imported} customers successfully`,
        });
      } else {
        toast({
          title: 'Import failed',
          description: result.error || 'Failed to import data',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Import failed',
        description: 'Invalid file format or corrupted data',
        variant: 'destructive',
      });
    } finally {
      setIsImporting(false);
      // Reset file input
      event.target.value = '';
    }
  };

  const handleClearAllData = () => {
    if (window.confirm('Are you sure you want to delete ALL customer data? This action cannot be undone.')) {
      if (window.confirm('This will permanently delete all customers and cannot be recovered. Are you absolutely sure?')) {
        try {
          customerStorage.save([]);
          refreshCustomers();
          toast({
            title: 'Data cleared',
            description: 'All customer data has been deleted',
          });
        } catch (error) {
          toast({
            title: 'Error',
            description: 'Failed to clear data',
            variant: 'destructive',
          });
        }
      }
    }
  };

  const storageUsed = JSON.stringify(customers).length;
  const storageUsedKB = (storageUsed / 1024).toFixed(2);

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage application settings and data
        </p>
      </div>

      {/* System Information */}
      <Card className="banking-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Info className="w-5 h-5 mr-2" />
            System Information
          </CardTitle>
          <CardDescription>
            Current application status and storage information
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center space-x-3">
              <Database className="w-8 h-8 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">Total Customers</p>
                <p className="text-2xl font-bold text-primary">{customers.length}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-success" />
              <div>
                <p className="text-sm font-medium text-foreground">Storage Used</p>
                <p className="text-2xl font-bold text-success">{storageUsedKB} KB</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-8 h-8 text-success" />
              <div>
                <p className="text-sm font-medium text-foreground">Status</p>
                <p className="text-lg font-semibold text-success">Operational</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card className="banking-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Database className="w-5 h-5 mr-2" />
            Data Management
          </CardTitle>
          <CardDescription>
            Export, import, and manage your customer data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Export Section */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-3">Export Data</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Download all customer data as a JSON file for backup or migration purposes.
            </p>
            <Button onClick={handleExportData} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export Customer Data
            </Button>
          </div>

          <Separator />

          {/* Import Section */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-3">Import Data</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Import customer data from a previously exported JSON file. This will replace all existing data.
            </p>
            
            <Alert className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Warning</AlertTitle>
              <AlertDescription>
                Importing data will replace all existing customers. Make sure to export your current data first.
              </AlertDescription>
            </Alert>

            <div className="flex items-center space-x-4">
              <Label htmlFor="import-file" className="cursor-pointer">
                <Button variant="outline" disabled={isImporting} asChild>
                  <span>
                    <Upload className="w-4 h-4 mr-2" />
                    {isImporting ? 'Importing...' : 'Choose File to Import'}
                  </span>
                </Button>
              </Label>
              <Input
                id="import-file"
                type="file"
                accept=".json"
                onChange={handleImportData}
                className="hidden"
                disabled={isImporting}
              />
            </div>
          </div>

          <Separator />

          {/* Clear Data Section */}
          <div>
            <h3 className="text-lg font-semibold text-destructive mb-3">Danger Zone</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Permanently delete all customer data. This action cannot be undone.
            </p>
            
            <Alert variant="destructive" className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Danger</AlertTitle>
              <AlertDescription>
                This will permanently delete all {customers.length} customers and cannot be recovered.
              </AlertDescription>
            </Alert>

            <Button 
              onClick={handleClearAllData} 
              variant="destructive"
              disabled={customers.length === 0}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete All Customer Data
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Application Information */}
      <Card className="banking-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="w-5 h-5 mr-2" />
            Application Information
          </CardTitle>
          <CardDescription>
            About this Banking Admin Panel
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-foreground mb-2">Version</h4>
              <p className="text-muted-foreground">Banking Admin Panel v1.0</p>
            </div>
            
            <div>
              <h4 className="font-semibold text-foreground mb-2">Storage Method</h4>
              <p className="text-muted-foreground">Browser localStorage (local-only)</p>
            </div>
            
            <div>
              <h4 className="font-semibold text-foreground mb-2">Data Security</h4>
              <p className="text-muted-foreground">All data remains on your device</p>
            </div>
            
            <div>
              <h4 className="font-semibold text-foreground mb-2">Account Numbers</h4>
              <p className="text-muted-foreground">Auto-generated unique 12-digit numbers</p>
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="font-semibold text-foreground mb-2">Demo Login Credentials</h4>
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <div className="flex items-center space-x-2">
                <Key className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">
                  <strong>Email:</strong> admin@example.com
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Key className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">
                  <strong>Password:</strong> admin123
                </span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-2">How to Reset Data</h4>
            <p className="text-sm text-muted-foreground">
              To completely reset the application, clear your browser's localStorage or use the "Delete All Customer Data" button above.
              The application will regenerate demo data on the next login.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-2">Extending with Real Database</h4>
            <p className="text-sm text-muted-foreground">
              This application is designed to be easily extended with a real backend database. 
              Replace the localStorage calls in the storage service with API calls to connect to your preferred database system.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;