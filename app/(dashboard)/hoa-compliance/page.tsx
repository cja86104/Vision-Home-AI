'use client';

import * as React from 'react';
import {
  Shield,
  Upload,
  FileText,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  Loader2,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  Eye,
  Edit,
  HelpCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PageHeader } from '@/components/ui/section-header';
import { toast } from '@/lib/hooks/use-toast';
import { cn } from '@/lib/utils';

// =============================================================================
// TYPES
// =============================================================================

interface HOAGuideline {
  id: string;
  name: string;
  category: string;
  content: string;
  extractedRules: HOARule[];
  createdAt: string;
}

interface HOARule {
  id: string;
  category: string;
  rule: string;
  restrictions?: string[];
  allowedValues?: string[];
  maxValue?: number;
  minValue?: number;
  unit?: string;
}

interface ComplianceCheck {
  ruleId: string;
  rule: string;
  status: 'pass' | 'warning' | 'violation';
  message: string;
  suggestion?: string;
  affectedElement?: string;
}

interface ComplianceReport {
  projectId: string;
  projectName: string;
  checkedAt: string;
  overallStatus: 'compliant' | 'warnings' | 'violations';
  passCount: number;
  warningCount: number;
  violationCount: number;
  checks: ComplianceCheck[];
}

// =============================================================================
// RULE CATEGORIES
// =============================================================================

const RULE_CATEGORIES = [
  { id: 'fencing', name: 'Fencing & Walls' },
  { id: 'colors', name: 'Exterior Colors' },
  { id: 'landscaping', name: 'Landscaping' },
  { id: 'structures', name: 'Structures & Additions' },
  { id: 'roofing', name: 'Roofing' },
  { id: 'lighting', name: 'Outdoor Lighting' },
  { id: 'pools', name: 'Pools & Water Features' },
  { id: 'parking', name: 'Parking & Driveways' },
  { id: 'general', name: 'General' },
];

// =============================================================================
// HOA COMPLIANCE PAGE
// =============================================================================

export default function HOACompliancePage() {
  const [guidelines, setGuidelines] = React.useState<HOAGuideline[]>([]);
  const [selectedGuideline, setSelectedGuideline] = React.useState<HOAGuideline | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isUploading, setIsUploading] = React.useState(false);
  const [isChecking, setIsChecking] = React.useState(false);
  const [showUploadDialog, setShowUploadDialog] = React.useState(false);
  const [showAddRuleDialog, setShowAddRuleDialog] = React.useState(false);
  const [complianceReport, setComplianceReport] = React.useState<ComplianceReport | null>(null);
  const [selectedProjectId, setSelectedProjectId] = React.useState<string>('');
  const [projects, setProjects] = React.useState<{ id: string; name: string }[]>([]);

  // Fetch guidelines
  React.useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        const [guidelinesRes, projectsRes] = await Promise.all([
          fetch('/api/hoa-compliance/guidelines'),
          fetch('/api/projects?limit=50'),
        ]);

        if (guidelinesRes.ok) {
          const data = await guidelinesRes.json();
          setGuidelines(data.guidelines || []);
          if (data.guidelines?.length > 0) {
            setSelectedGuideline(data.guidelines[0]);
          }
        }

        if (projectsRes.ok) {
          const data = await projectsRes.json();
          setProjects(data.projects || []);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, []);

  // Upload and parse HOA document
  const handleUploadGuidelines = async (file: File, name: string) => {
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('name', name);

      const res = await fetch('/api/hoa-compliance/guidelines', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setGuidelines((prev) => [...prev, data.guideline]);
        setSelectedGuideline(data.guideline);
        toast.success({
          title: 'Guidelines uploaded!',
          description: `Extracted ${data.guideline.extractedRules.length} rules`,
        });
        setShowUploadDialog(false);
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      toast.error({ title: 'Failed to upload guidelines' });
    } finally {
      setIsUploading(false);
    }
  };

  // Add manual rule
  const handleAddRule = async (rule: Omit<HOARule, 'id'>) => {
    if (!selectedGuideline) return;

    try {
      const res = await fetch(`/api/hoa-compliance/guidelines/${selectedGuideline.id}/rules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rule),
      });

      if (res.ok) {
        const data = await res.json();
        setSelectedGuideline((prev) =>
          prev
            ? { ...prev, extractedRules: [...prev.extractedRules, data.rule] }
            : prev
        );
        toast.success({ title: 'Rule added!' });
        setShowAddRuleDialog(false);
      }
    } catch (error) {
      toast.error({ title: 'Failed to add rule' });
    }
  };

  // Run compliance check
  const handleCheckCompliance = async () => {
    if (!selectedGuideline || !selectedProjectId) {
      toast.error({ title: 'Select a project to check' });
      return;
    }

    setIsChecking(true);
    setComplianceReport(null);

    try {
      const res = await fetch('/api/hoa-compliance/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guidelineId: selectedGuideline.id,
          projectId: selectedProjectId,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setComplianceReport(data.report);
      } else {
        throw new Error('Check failed');
      }
    } catch (error) {
      toast.error({ title: 'Failed to check compliance' });
    } finally {
      setIsChecking(false);
    }
  };

  // Delete rule
  const handleDeleteRule = async (ruleId: string) => {
    if (!selectedGuideline || !confirm('Delete this rule?')) return;

    try {
      await fetch(`/api/hoa-compliance/guidelines/${selectedGuideline.id}/rules/${ruleId}`, {
        method: 'DELETE',
      });

      setSelectedGuideline((prev) =>
        prev
          ? { ...prev, extractedRules: prev.extractedRules.filter((r) => r.id !== ruleId) }
          : prev
      );
      toast.success({ title: 'Rule deleted' });
    } catch (error) {
      toast.error({ title: 'Failed to delete rule' });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="HOA Compliance Checker"
        description="Upload your HOA guidelines and check your designs for potential violations"
      />

      {guidelines.length === 0 ? (
        /* Empty State */
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Shield className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No HOA Guidelines Yet</h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-md">
              Upload your HOA guidelines document and our AI will extract the rules 
              to check your designs against
            </p>
            <Button onClick={() => setShowUploadDialog(true)}>
              <Upload className="mr-2 h-4 w-4" />
              Upload Guidelines
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Guidelines Sidebar */}
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Your Guidelines</CardTitle>
                  <Button size="sm" variant="ghost" onClick={() => setShowUploadDialog(true)}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {guidelines.map((guideline) => (
                  <button
                    key={guideline.id}
                    onClick={() => {
                      setSelectedGuideline(guideline);
                      setComplianceReport(null);
                    }}
                    className={cn(
                      'w-full flex items-center gap-3 rounded-lg p-2 text-left transition-colors',
                      selectedGuideline?.id === guideline.id
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                    )}
                  >
                    <FileText className="h-4 w-4 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{guideline.name}</p>
                      <p className={cn(
                        'text-xs',
                        selectedGuideline?.id === guideline.id
                          ? 'text-primary-foreground/70'
                          : 'text-muted-foreground'
                      )}>
                        {guideline.extractedRules.length} rules
                      </p>
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>

            {/* Check Project */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Check a Project</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleCheckCompliance}
                  disabled={!selectedProjectId || isChecking}
                  className="w-full"
                >
                  {isChecking ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    <>
                      <Shield className="mr-2 h-4 w-4" />
                      Check Compliance
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Compliance Report */}
            {complianceReport && (
              <ComplianceReportCard report={complianceReport} />
            )}

            {/* Rules List */}
            {selectedGuideline && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base">{selectedGuideline.name}</CardTitle>
                      <CardDescription>
                        {selectedGuideline.extractedRules.length} extracted rules
                      </CardDescription>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => setShowAddRuleDialog(true)}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Rule
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {selectedGuideline.extractedRules.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <p className="mb-2">No rules extracted yet</p>
                      <Button variant="outline" size="sm" onClick={() => setShowAddRuleDialog(true)}>
                        Add Rule Manually
                      </Button>
                    </div>
                  ) : (
                    <Accordion type="multiple" className="w-full">
                      {RULE_CATEGORIES.map((category) => {
                        const categoryRules = selectedGuideline.extractedRules.filter(
                          (r) => r.category === category.id
                        );
                        if (categoryRules.length === 0) return null;

                        return (
                          <AccordionItem key={category.id} value={category.id}>
                            <AccordionTrigger className="text-sm">
                              <span className="flex items-center gap-2">
                                {category.name}
                                <Badge variant="secondary" className="text-xs">
                                  {categoryRules.length}
                                </Badge>
                              </span>
                            </AccordionTrigger>
                            <AccordionContent>
                              <div className="space-y-2">
                                {categoryRules.map((rule) => (
                                  <RuleItem
                                    key={rule.id}
                                    rule={rule}
                                    onDelete={() => handleDeleteRule(rule.id)}
                                  />
                                ))}
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        );
                      })}
                    </Accordion>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Upload Dialog */}
      <UploadGuidelinesDialog
        open={showUploadDialog}
        onClose={() => setShowUploadDialog(false)}
        onUpload={handleUploadGuidelines}
        isUploading={isUploading}
      />

      {/* Add Rule Dialog */}
      <AddRuleDialog
        open={showAddRuleDialog}
        onClose={() => setShowAddRuleDialog(false)}
        onAdd={handleAddRule}
      />
    </div>
  );
}

// =============================================================================
// COMPLIANCE REPORT CARD
// =============================================================================

function ComplianceReportCard({ report }: { report: ComplianceReport }) {
  const statusConfig = {
    compliant: {
      icon: CheckCircle,
      color: 'text-green-600',
      bg: 'bg-green-50',
      border: 'border-green-200',
      label: 'Compliant',
    },
    warnings: {
      icon: AlertTriangle,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      label: 'Warnings',
    },
    violations: {
      icon: XCircle,
      color: 'text-red-600',
      bg: 'bg-red-50',
      border: 'border-red-200',
      label: 'Violations Found',
    },
  };

  const status = statusConfig[report.overallStatus];
  const StatusIcon = status.icon;

  return (
    <Card className={cn('border-2', status.border, status.bg)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <StatusIcon className={cn('h-6 w-6', status.color)} />
            <div>
              <CardTitle className="text-base">{report.projectName}</CardTitle>
              <CardDescription>Compliance Report</CardDescription>
            </div>
          </div>
          <Badge className={cn(
            report.overallStatus === 'compliant' && 'bg-green-600',
            report.overallStatus === 'warnings' && 'bg-amber-500',
            report.overallStatus === 'violations' && 'bg-red-600'
          )}>
            {status.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="rounded-lg bg-white p-3">
            <p className="text-2xl font-bold text-green-600">{report.passCount}</p>
            <p className="text-xs text-muted-foreground">Passed</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-2xl font-bold text-amber-500">{report.warningCount}</p>
            <p className="text-xs text-muted-foreground">Warnings</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-2xl font-bold text-red-600">{report.violationCount}</p>
            <p className="text-xs text-muted-foreground">Violations</p>
          </div>
        </div>

        {/* Issues List */}
        {(report.warningCount > 0 || report.violationCount > 0) && (
          <div className="space-y-2">
            {report.checks
              .filter((c) => c.status !== 'pass')
              .map((check, index) => (
                <div
                  key={index}
                  className={cn(
                    'rounded-lg p-3 bg-white border',
                    check.status === 'violation' && 'border-red-200',
                    check.status === 'warning' && 'border-amber-200'
                  )}
                >
                  <div className="flex items-start gap-2">
                    {check.status === 'violation' ? (
                      <XCircle className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className="text-sm font-medium">{check.rule}</p>
                      <p className="text-sm text-muted-foreground">{check.message}</p>
                      {check.suggestion && (
                        <p className="text-sm text-primary mt-1">
                          💡 {check.suggestion}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// =============================================================================
// RULE ITEM
// =============================================================================

function RuleItem({ rule, onDelete }: { rule: HOARule; onDelete: () => void }) {
  return (
    <div className="flex items-start justify-between gap-2 rounded-lg border p-3">
      <div className="flex-1">
        <p className="text-sm">{rule.rule}</p>
        {rule.restrictions && rule.restrictions.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {rule.restrictions.map((r, i) => (
              <Badge key={i} variant="outline" className="text-xs">
                {r}
              </Badge>
            ))}
          </div>
        )}
        {(rule.maxValue || rule.minValue) && (
          <p className="text-xs text-muted-foreground mt-1">
            {rule.minValue && `Min: ${rule.minValue}${rule.unit || ''}`}
            {rule.minValue && rule.maxValue && ' • '}
            {rule.maxValue && `Max: ${rule.maxValue}${rule.unit || ''}`}
          </p>
        )}
      </div>
      <Button variant="ghost" size="icon" onClick={onDelete}>
        <Trash2 className="h-4 w-4 text-muted-foreground" />
      </Button>
    </div>
  );
}

// =============================================================================
// UPLOAD GUIDELINES DIALOG
// =============================================================================

function UploadGuidelinesDialog({
  open,
  onClose,
  onUpload,
  isUploading,
}: {
  open: boolean;
  onClose: () => void;
  onUpload: (file: File, name: string) => void;
  isUploading: boolean;
}) {
  const [file, setFile] = React.useState<File | null>(null);
  const [name, setName] = React.useState('');

  const handleSubmit = () => {
    if (!file || !name.trim()) return;
    onUpload(file, name.trim());
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload HOA Guidelines</DialogTitle>
          <DialogDescription>
            Upload a PDF or text document with your HOA rules. Our AI will extract the relevant guidelines.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Oakwood HOA Guidelines 2024"
            />
          </div>

          <div className="space-y-2">
            <Label>Document</Label>
            <div className="border-2 border-dashed rounded-lg p-6 text-center">
              <input
                type="file"
                accept=".pdf,.txt,.doc,.docx"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
                id="hoa-file"
              />
              <label htmlFor="hoa-file" className="cursor-pointer">
                {file ? (
                  <div className="flex items-center justify-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <span className="text-sm font-medium">{file.name}</span>
                  </div>
                ) : (
                  <>
                    <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">
                      Click to upload PDF, TXT, or Word document
                    </p>
                  </>
                )}
              </label>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!file || !name.trim() || isUploading}>
            {isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Upload & Extract Rules
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// =============================================================================
// ADD RULE DIALOG
// =============================================================================

function AddRuleDialog({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (rule: Omit<HOARule, 'id'>) => void;
}) {
  const [category, setCategory] = React.useState('general');
  const [rule, setRule] = React.useState('');
  const [maxValue, setMaxValue] = React.useState('');
  const [unit, setUnit] = React.useState('');

  const handleSubmit = () => {
    if (!rule.trim()) return;
    onAdd({
      category,
      rule: rule.trim(),
      maxValue: maxValue ? parseFloat(maxValue) : undefined,
      unit: unit || undefined,
    });
    setRule('');
    setMaxValue('');
    setUnit('');
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Rule Manually</DialogTitle>
          <DialogDescription>
            Add a specific HOA rule that wasn't extracted automatically
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RULE_CATEGORIES.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Rule Description</Label>
            <Textarea
              value={rule}
              onChange={(e) => setRule(e.target.value)}
              placeholder="e.g., Fences in front yards cannot exceed 4 feet in height"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Max Value (optional)</Label>
              <Input
                type="number"
                value={maxValue}
                onChange={(e) => setMaxValue(e.target.value)}
                placeholder="e.g., 4"
              />
            </div>
            <div className="space-y-2">
              <Label>Unit (optional)</Label>
              <Input
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="e.g., feet, inches"
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!rule.trim()}>
            <Plus className="mr-2 h-4 w-4" />
            Add Rule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
