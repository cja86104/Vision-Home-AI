'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Search,
  MapPin,
  Star,
  Phone,
  Mail,
  ExternalLink,
  Filter,
  ChevronDown,
  CheckCircle,
  Clock,
  DollarSign,
  FileText,
  Send,
  Building2,
  Hammer,
  TreeDeciduous,
  Paintbrush,
  Loader2,
  Plus,
  MessageSquare,
  Calendar,
  Shield,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { PageHeader } from '@/components/ui/section-header';
import { toast } from '@/lib/hooks/use-toast';
import { cn } from '@/lib/utils';
import { formatCurrency, formatDate } from '@/lib/utils';

// =============================================================================
// TYPES
// =============================================================================

interface Contractor {
  id: string;
  name: string;
  company: string;
  specialty: string[];
  rating: number;
  reviewCount: number;
  location: string;
  distance?: number;
  verified: boolean;
  licensed: boolean;
  insured: boolean;
  responseTime: string;
  projectsCompleted: number;
  avatarUrl?: string;
  phone?: string;
  email?: string;
  website?: string;
}

interface QuoteRequest {
  id: string;
  projectId: string;
  projectName: string;
  contractorId: string;
  contractorName: string;
  status: 'pending' | 'viewed' | 'quoted' | 'accepted' | 'declined';
  createdAt: string;
  quotedAmount?: number;
  message?: string;
  transformationTypes: string[];
}

// =============================================================================
// CONSTANTS
// =============================================================================

const SPECIALTIES = [
  { id: 'general', name: 'General Contractor', icon: Building2 },
  { id: 'deck_patio', name: 'Decks & Patios', icon: Hammer },
  { id: 'landscaping', name: 'Landscaping', icon: TreeDeciduous },
  { id: 'painting', name: 'Painting', icon: Paintbrush },
  { id: 'roofing', name: 'Roofing', icon: Building2 },
  { id: 'siding', name: 'Siding & Exterior', icon: Building2 },
  { id: 'pool', name: 'Pools & Spas', icon: Building2 },
  { id: 'interior', name: 'Interior Remodel', icon: Building2 },
];

// =============================================================================
// CONTRACTOR HUB PAGE
// =============================================================================

export default function ContractorHubPage() {
  const [activeTab, setActiveTab] = React.useState('find');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedSpecialty, setSelectedSpecialty] = React.useState<string>('all');
  const [contractors, setContractors] = React.useState<Contractor[]>([]);
  const [quoteRequests, setQuoteRequests] = React.useState<QuoteRequest[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [selectedContractor, setSelectedContractor] = React.useState<Contractor | null>(null);
  const [isRequestingQuote, setIsRequestingQuote] = React.useState(false);

  // Fetch data
  React.useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        const [contractorsRes, quotesRes] = await Promise.all([
          fetch('/api/contractors'),
          fetch('/api/quote-requests'),
        ]);

        if (contractorsRes.ok) {
          const data = await contractorsRes.json();
          setContractors(data.contractors || []);
        }

        if (quotesRes.ok) {
          const data = await quotesRes.json();
          setQuoteRequests(data.requests || []);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, []);

  // Filter contractors
  const filteredContractors = React.useMemo(() => {
    return contractors.filter((contractor) => {
      const matchesSearch =
        !searchQuery ||
        contractor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        contractor.company.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesSpecialty =
        selectedSpecialty === 'all' ||
        contractor.specialty.includes(selectedSpecialty);

      return matchesSearch && matchesSpecialty;
    });
  }, [contractors, searchQuery, selectedSpecialty]);

  // Request quote
  const handleRequestQuote = async (contractorId: string, projectId: string, message: string) => {
    setIsRequestingQuote(true);
    try {
      const res = await fetch('/api/quote-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractorId, projectId, message }),
      });

      if (res.ok) {
        const data = await res.json();
        setQuoteRequests((prev) => [data.request, ...prev]);
        toast.success({ title: 'Quote request sent!' });
        setSelectedContractor(null);
      } else {
        throw new Error('Failed to send request');
      }
    } catch (error) {
      toast.error({ title: 'Failed to send quote request' });
    } finally {
      setIsRequestingQuote(false);
    }
  };

  const pendingQuotes = quoteRequests.filter((q) => q.status === 'pending' || q.status === 'viewed');
  const receivedQuotes = quoteRequests.filter((q) => q.status === 'quoted');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Contractor Hub"
        description="Find contractors, request quotes, and manage your renovation projects"
      />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="find">Find Contractors</TabsTrigger>
          <TabsTrigger value="quotes">
            Quote Requests
            {pendingQuotes.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {pendingQuotes.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="received">
            Received Quotes
            {receivedQuotes.length > 0 && (
              <Badge className="ml-2">{receivedQuotes.length}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Find Contractors Tab */}
        <TabsContent value="find" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search contractors..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
                  <SelectTrigger className="w-full sm:w-[200px]">
                    <SelectValue placeholder="Specialty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Specialties</SelectItem>
                    {SPECIALTIES.map((spec) => (
                      <SelectItem key={spec.id} value={spec.id}>
                        {spec.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Contractor List */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredContractors.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No contractors found</h3>
                <p className="text-sm text-muted-foreground">
                  Try adjusting your search or filters
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredContractors.map((contractor) => (
                <ContractorCard
                  key={contractor.id}
                  contractor={contractor}
                  onRequestQuote={() => setSelectedContractor(contractor)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Quote Requests Tab */}
        <TabsContent value="quotes" className="space-y-4">
          {pendingQuotes.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No pending requests</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Find a contractor and request a quote to get started
                </p>
                <Button onClick={() => setActiveTab('find')}>
                  Find Contractors
                </Button>
              </CardContent>
            </Card>
          ) : (
            pendingQuotes.map((request) => (
              <QuoteRequestCard key={request.id} request={request} />
            ))
          )}
        </TabsContent>

        {/* Received Quotes Tab */}
        <TabsContent value="received" className="space-y-4">
          {receivedQuotes.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <DollarSign className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No quotes yet</h3>
                <p className="text-sm text-muted-foreground">
                  Quotes from contractors will appear here
                </p>
              </CardContent>
            </Card>
          ) : (
            receivedQuotes.map((request) => (
              <ReceivedQuoteCard key={request.id} request={request} />
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Request Quote Dialog */}
      <RequestQuoteDialog
        contractor={selectedContractor}
        open={!!selectedContractor}
        onClose={() => setSelectedContractor(null)}
        onSubmit={handleRequestQuote}
        isSubmitting={isRequestingQuote}
      />
    </div>
  );
}

// =============================================================================
// CONTRACTOR CARD
// =============================================================================

function ContractorCard({
  contractor,
  onRequestQuote,
}: {
  contractor: Contractor;
  onRequestQuote: () => void;
}) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="flex gap-4 p-4">
          {/* Avatar */}
          <div className="relative h-16 w-16 shrink-0 rounded-full bg-muted overflow-hidden">
            {contractor.avatarUrl ? (
              <Image
                src={contractor.avatarUrl}
                alt={contractor.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-muted-foreground">
                {contractor.name.charAt(0)}
              </div>
            )}
            {contractor.verified && (
              <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-blue-500 flex items-center justify-center">
                <CheckCircle className="h-4 w-4 text-white" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold truncate">{contractor.name}</h3>
                <p className="text-sm text-muted-foreground truncate">
                  {contractor.company}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="font-medium">{contractor.rating.toFixed(1)}</span>
                <span className="text-sm text-muted-foreground">
                  ({contractor.reviewCount})
                </span>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap gap-1">
              {contractor.specialty.slice(0, 3).map((spec) => (
                <Badge key={spec} variant="secondary" className="text-xs">
                  {SPECIALTIES.find((s) => s.id === spec)?.name || spec}
                </Badge>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {contractor.location}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {contractor.responseTime}
              </span>
            </div>
          </div>
        </div>

        {/* Badges & Actions */}
        <div className="flex items-center justify-between border-t bg-muted/30 px-4 py-3">
          <div className="flex gap-2">
            {contractor.licensed && (
              <Badge variant="outline" className="text-xs">
                <Shield className="mr-1 h-3 w-3" />
                Licensed
              </Badge>
            )}
            {contractor.insured && (
              <Badge variant="outline" className="text-xs">
                <Shield className="mr-1 h-3 w-3" />
                Insured
              </Badge>
            )}
          </div>
          <Button size="sm" onClick={onRequestQuote}>
            <Send className="mr-2 h-3.5 w-3.5" />
            Request Quote
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// =============================================================================
// QUOTE REQUEST CARD
// =============================================================================

function QuoteRequestCard({ request }: { request: QuoteRequest }) {
  const statusConfig = {
    pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700' },
    viewed: { label: 'Viewed', color: 'bg-blue-100 text-blue-700' },
    quoted: { label: 'Quote Received', color: 'bg-green-100 text-green-700' },
    accepted: { label: 'Accepted', color: 'bg-green-100 text-green-700' },
    declined: { label: 'Declined', color: 'bg-red-100 text-red-700' },
  };

  const status = statusConfig[request.status];

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold">{request.projectName}</h3>
              <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium', status.color)}>
                {status.label}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Sent to {request.contractorName}
            </p>
            <div className="mt-2 flex flex-wrap gap-1">
              {request.transformationTypes.map((type) => (
                <Badge key={type} variant="outline" className="text-xs">
                  {type}
                </Badge>
              ))}
            </div>
          </div>
          <div className="text-right text-sm text-muted-foreground">
            {formatDate(request.createdAt)}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// =============================================================================
// RECEIVED QUOTE CARD
// =============================================================================

function ReceivedQuoteCard({ request }: { request: QuoteRequest }) {
  return (
    <Card className="border-green-200 bg-green-50/50">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold">{request.projectName}</h3>
              <Badge className="bg-green-600">Quote Received</Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-2">
              From {request.contractorName}
            </p>
            {request.quotedAmount && (
              <p className="text-2xl font-bold text-green-700">
                {formatCurrency(request.quotedAmount)}
              </p>
            )}
            {request.message && (
              <p className="mt-2 text-sm text-muted-foreground">
                "{request.message}"
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Button size="sm">Accept Quote</Button>
            <Button size="sm" variant="outline">
              <MessageSquare className="mr-2 h-3.5 w-3.5" />
              Message
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// =============================================================================
// REQUEST QUOTE DIALOG
// =============================================================================

function RequestQuoteDialog({
  contractor,
  open,
  onClose,
  onSubmit,
  isSubmitting,
}: {
  contractor: Contractor | null;
  open: boolean;
  onClose: () => void;
  onSubmit: (contractorId: string, projectId: string, message: string) => void;
  isSubmitting: boolean;
}) {
  const [selectedProject, setSelectedProject] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [projects, setProjects] = React.useState<{ id: string; name: string }[]>([]);

  React.useEffect(() => {
    if (open) {
      fetch('/api/projects?limit=50')
        .then((res) => res.json())
        .then((data) => setProjects(data.projects || []))
        .catch(console.error);
    }
  }, [open]);

  const handleSubmit = () => {
    if (!contractor || !selectedProject) return;
    onSubmit(contractor.id, selectedProject, message);
  };

  if (!contractor) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request Quote from {contractor.name}</DialogTitle>
          <DialogDescription>
            Select a project and add any details for the contractor
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Select Project</Label>
            <Select value={selectedProject} onValueChange={setSelectedProject}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a project" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Message (optional)</Label>
            <Textarea
              placeholder="Add any details about your project, timeline, or specific requirements..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!selectedProject || isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Send Request
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
