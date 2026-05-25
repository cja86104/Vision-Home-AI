'use client';

import { useState } from 'react';
import { useWorkspace } from '@/lib/workspace-context';
import { usePermissions } from '@/hooks/use-permissions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Download,
  FileJson,
  FileSpreadsheet,
  Users,
  FileText,
  Code,
  Activity,
  Package,
  CalendarIcon,
  Loader2,
  Shield,
  AlertTriangle,
} from 'lucide-react';
import { format, subDays } from 'date-fns';
import { toast } from 'sonner';
import { ExportFormat, ExportableResource } from '@/lib/export';

interface ExportOption {
  id: ExportableResource;
  label: string;
  description: string;
  icon: React.ReactNode;
  supportsDateFilter: boolean;
}

const EXPORT_OPTIONS: ExportOption[] = [
  {
    id: 'contacts',
    label: 'Contacts',
    description: 'All contacts with tags, status, and metadata',
    icon: <Users className="h-5 w-5" />,
    supportsDateFilter: true,
  },
  {
    id: 'landing_pages',
    label: 'Landing Pages',
    description: 'Page configurations and settings',
    icon: <FileText className="h-5 w-5" />,
    supportsDateFilter: false,
  },
  {
    id: 'vault_items',
    label: 'Code Vault',
    description: 'All code snippets and their metadata',
    icon: <Code className="h-5 w-5" />,
    supportsDateFilter: false,
  },
  {
    id: 'activities',
    label: 'Activity Log',
    description: 'Workspace activity history',
    icon: <Activity className="h-5 w-5" />,
    supportsDateFilter: true,
  },
  {
    id: 'all',
    label: 'Full Export',
    description: 'Complete workspace data backup',
    icon: <Package className="h-5 w-5" />,
    supportsDateFilter: false,
  },
];

export default function DataExportPage() {
  const { currentWorkspace, isLoading: workspaceLoading } = useWorkspace();
  const { isOwner, isAdmin } = usePermissions();

  const [selectedResource, setSelectedResource] = useState<ExportableResource>('contacts');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('json');
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });
  const [useDateFilter, setUseDateFilter] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const selectedOption = EXPORT_OPTIONS.find((o) => o.id === selectedResource);
  const canUseDateFilter = selectedOption?.supportsDateFilter ?? false;

  const handleExport = async () => {
    if (!currentWorkspace) return;

    setIsExporting(true);
    try {
      const body: Record<string, unknown> = {
        workspace_id: currentWorkspace.id,
        resource: selectedResource,
        format: selectedResource === 'all' ? 'json' : exportFormat,
      };

      if (useDateFilter && canUseDateFilter) {
        if (dateRange.from) body.date_from = dateRange.from.toISOString();
        if (dateRange.to) body.date_to = dateRange.to.toISOString();
      }

      const response = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Export failed');
      }

      const recordCount = response.headers.get('X-Record-Count');
      const contentDisposition = response.headers.get('Content-Disposition');
      const filename = contentDisposition?.match(/filename="(.+)"/)?.[1] || 'export';

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success(`Exported ${recordCount} records successfully`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Export failed');
    } finally {
      setIsExporting(false);
    }
  };

  if (workspaceLoading) {
    return (
      <div className="container max-w-4xl py-8">
        <Skeleton className="h-10 w-48 mb-6" />
        <Skeleton className="h-[500px]" />
      </div>
    );
  }

  if (!currentWorkspace) {
    return (
      <div className="container max-w-4xl py-8">
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-muted-foreground">No workspace selected</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isOwner && !isAdmin) {
    return (
      <div className="container max-w-4xl py-8">
        <Card>
          <CardContent className="py-16 text-center">
            <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">
              Only workspace owners and admins can export data.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Download className="h-8 w-8" />
          Data Export
        </h1>
        <p className="text-muted-foreground mt-1">
          Export your workspace data for backup or migration
        </p>
      </div>

      <div className="grid gap-6">
        {/* Select Data to Export */}
        <Card>
          <CardHeader>
            <CardTitle>Select Data</CardTitle>
            <CardDescription>
              Choose what data you want to export
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {EXPORT_OPTIONS.map((option) => (
                <div
                  key={option.id}
                  className={`flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition-colors ${
                    selectedResource === option.id
                      ? 'border-primary bg-primary/5'
                      : 'hover:bg-muted/50'
                  }`}
                  onClick={() => setSelectedResource(option.id)}
                >
                  <div
                    className={`p-2 rounded-lg ${
                      selectedResource === option.id
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    {option.icon}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{option.label}</p>
                    <p className="text-sm text-muted-foreground">
                      {option.description}
                    </p>
                  </div>
                  <input
                    type="radio"
                    checked={selectedResource === option.id}
                    onChange={() => setSelectedResource(option.id)}
                    className="h-4 w-4"
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Export Options */}
        <Card>
          <CardHeader>
            <CardTitle>Export Options</CardTitle>
            <CardDescription>
              Configure your export settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Format Selection */}
            {selectedResource !== 'all' && (
              <div className="space-y-2">
                <Label>Format</Label>
                <div className="flex gap-4">
                  <Button
                    variant={exportFormat === 'json' ? 'default' : 'outline'}
                    onClick={() => setExportFormat('json')}
                    className="flex-1"
                  >
                    <FileJson className="h-4 w-4 mr-2" />
                    JSON
                  </Button>
                  <Button
                    variant={exportFormat === 'csv' ? 'default' : 'outline'}
                    onClick={() => setExportFormat('csv')}
                    className="flex-1"
                  >
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    CSV
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  {exportFormat === 'json'
                    ? 'JSON includes all data including nested objects and metadata'
                    : 'CSV is compatible with spreadsheet applications'}
                </p>
              </div>
            )}

            {/* Date Filter */}
            {canUseDateFilter && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="date-filter"
                    checked={useDateFilter}
                    onCheckedChange={(checked) =>
                      setUseDateFilter(checked as boolean)
                    }
                  />
                  <Label htmlFor="date-filter">Filter by date range</Label>
                </div>

                {useDateFilter && (
                  <div className="flex gap-4">
                    <div className="space-y-2">
                      <Label>From</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-[200px] justify-start">
                            <CalendarIcon className="h-4 w-4 mr-2" />
                            {dateRange.from
                              ? format(dateRange.from, 'MMM d, yyyy')
                              : 'Select date'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={dateRange.from}
                            onSelect={(date) =>
                              setDateRange({ ...dateRange, from: date })
                            }
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="space-y-2">
                      <Label>To</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-[200px] justify-start">
                            <CalendarIcon className="h-4 w-4 mr-2" />
                            {dateRange.to
                              ? format(dateRange.to, 'MMM d, yyyy')
                              : 'Select date'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={dateRange.to}
                            onSelect={(date) =>
                              setDateRange({ ...dateRange, to: date })
                            }
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
          <CardFooter className="flex justify-between">
            <Alert className="flex-1 mr-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Exports may contain sensitive data. Handle with care.
              </AlertDescription>
            </Alert>
            <Button onClick={handleExport} disabled={isExporting} size="lg">
              {isExporting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Download className="h-4 w-4 mr-2" />
              )}
              Export Data
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
