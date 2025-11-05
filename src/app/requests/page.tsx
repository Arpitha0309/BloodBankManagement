"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { 
  FileText, 
  ArrowLeft, 
  Plus,
  AlertCircle,
  CheckCircle,
  Clock,
  XCircle,
  Building2,
  User,
  Droplets,
  Phone,
  Mail,
  Check,
  X,
  Package,
  Activity,
  Sparkles,
  Zap,
  Heart
} from 'lucide-react';
import { useSession } from "@/lib/auth-client";
import { motion } from "framer-motion";

interface BloodRequest {
  _id: string;
  patientName: string;
  hospitalName: string;
  bloodType: string;
  quantityMl: number;
  urgency: string;
  status: string;
  requestDate: string;
  requiredByDate: string;
  contactPhone: string;
  contactEmail: string;
  reason: string;
  approvedBy: string | null;
  fulfilledDate: string | null;
}

interface Donation {
  _id: string;
  donorId: string;
  donationDate: string;
  quantityMl: number;
  bloodType: string;
  status: string;
  notes?: string;
  donorName?: string;
  donorEmail?: string;
  donorPhone?: string;
}

interface Donor {
  _id: string;
  name: string;
  email: string;
  phone: string;
  bloodType: string;
}

export default function RequestsPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterUrgency, setFilterUrgency] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  
  // Action dialogs state
  const [approveDialog, setApproveDialog] = useState<{ open: boolean; requestId: string | null }>({ open: false, requestId: null });
  const [rejectDialog, setRejectDialog] = useState<{ open: boolean; requestId: string | null }>({ open: false, requestId: null });
  const [fulfillDialog, setFulfillDialog] = useState<{ open: boolean; requestId: string | null }>({ open: false, requestId: null });
  const [approverName, setApproverName] = useState('');
  
  // Donation dialog state
  const [donateDialog, setDonateDialog] = useState<{ open: boolean; request: BloodRequest | null }>({ open: false, request: null });
  const [donationForm, setDonationForm] = useState({
    donorName: '',
    donorEmail: '',
    donorPhone: '',
    donorAddress: '',
    donationAmount: '450',
    notes: '',
  });
  
  const [formData, setFormData] = useState({
    patientName: '',
    hospitalName: '',
    bloodType: '',
    quantityMl: '',
    urgency: '',
    requiredByDate: '',
    contactPhone: '',
    contactEmail: '',
    reason: '',
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/login?redirect=/requests");
    }
  }, [session, isPending, router]);

  useEffect(() => {
    if (session?.user) {
      fetchRequests();
    }
  }, [session]);

  // Show loading while checking auth
  if (isPending) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-background to-orange-50 dark:from-yellow-950/20 dark:via-background dark:to-orange-950/20 flex items-center justify-center">
        <div className="text-center">
          <Activity className="h-12 w-12 text-yellow-600 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render if not authenticated
  if (!session?.user) {
    return null;
  }

  const fetchRequests = async () => {
    try {
      const [requestsRes, donationsRes, donorsRes] = await Promise.all([
        fetch('/api/requests?limit=100'),
        fetch('/api/donations?limit=100'),
        fetch('/api/donors?limit=100')
      ]);
      
      if (!requestsRes.ok || !donationsRes.ok || !donorsRes.ok) {
        throw new Error('Failed to fetch data');
      }
      
      const requestsData = await requestsRes.json();
      const donationsData = await donationsRes.json();
      const donorsData = await donorsRes.json();

      setRequests(Array.isArray(requestsData) ? requestsData : []);
      setDonations(Array.isArray(donationsData) ? donationsData : []);
      setDonors(Array.isArray(donorsData) ? donorsData : []);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch data:', err);
      setError('Failed to load data. Please check your database connection.');
    } finally {
      setLoading(false);
    }
  };
  
  // Get donations matching this request
  const getRequestDonations = (request: BloodRequest) => {
    // Priority 1: Get donations specifically for this request (check notes for request ID)
    const requestSpecificDonations = donations.filter(d => 
      d.notes?.includes(request._id) && 
      d.status === 'completed'
    );
    
    // Priority 2: If no request-specific donations, match by blood type
    const bloodTypeMatches = requestSpecificDonations.length === 0 
      ? donations.filter(d => 
          d.bloodType === request.bloodType && 
          d.status === 'completed'
        )
      : [];
    
    const matchingDonations = [...requestSpecificDonations, ...bloodTypeMatches];
    
    // Enrich with donor information - Compare IDs as strings (handles both ObjectId and string types)
    return matchingDonations.map(donation => {
      // Convert both IDs to strings for reliable comparison
      const donor = donors.find(d => String(d._id) === String(donation.donorId));
      
      // Debug logging (you can remove this after confirming it works)
      if (!donor) {
        console.log('Donor not found for donation:', {
          donationId: donation._id,
          donorId: donation.donorId,
          totalDonors: donors.length,
          availableDonorIds: donors.map(d => String(d._id))
        });
      }
      
      return {
        ...donation,
        donorName: donor?.name || 'Anonymous Donor',
        donorEmail: donor?.email || null,
        donorPhone: donor?.phone || null
      };
    }).slice(0, 10); // Show up to 10 donations
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          quantityMl: parseInt(formData.quantityMl),
          requestDate: new Date().toISOString(),
        }),
      });
      
      if (response.ok) {
        const newRequest = await response.json();
        setRequests([newRequest, ...requests]);
        setIsDialogOpen(false);
        setFormData({
          patientName: '',
          hospitalName: '',
          bloodType: '',
          quantityMl: '',
          urgency: '',
          requiredByDate: '',
          contactPhone: '',
          contactEmail: '',
          reason: '',
        });
        toast.success('Blood request created successfully');
      }
    } catch (err) {
      console.error('Failed to create request:', err);
      toast.error('Failed to create request');
    }
  };

  const handleDonateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!donateDialog.request) return;

    setActionLoading(donateDialog.request._id);
    
    try {
      // Create/update donor and donation
      const response = await fetch('/api/donors', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('bearer_token')}`
        },
        body: JSON.stringify({
          name: donationForm.donorName,
          email: donationForm.donorEmail,
          phone: donationForm.donorPhone,
          bloodType: donateDialog.request.bloodType,
          address: donationForm.donorAddress,
          dateOfBirth: new Date(Date.now() - 25 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Default age: 25 years
          gender: 'Other', // Default gender
          status: 'active',
          bloodQuantityMl: parseInt(donationForm.donationAmount),
          unitsOfBlood: 1, // Fixed at 1 unit per donation
          notes: `${donationForm.notes}\n[Donation for request: ${donateDialog.request._id} - Patient: ${donateDialog.request.patientName}]`,
          requestId: donateDialog.request._id, // Link to specific request
        }),
      });

      const responseData = await response.json();

      if (!response.ok) {
        // Handle specific error codes
        if (responseData.code === 'EMAIL_EXISTS') {
          toast.error('This email is already registered as a donor. If you\'ve donated before, your donation history is already recorded.');
        } else if (responseData.code === 'MISSING_FIELDS') {
          toast.error('Please fill in all required fields.');
        } else if (responseData.code === 'INVALID_BLOOD_TYPE') {
          toast.error('Invalid blood type selected.');
        } else {
          toast.error(responseData.error || 'Failed to register donation. Please try again.');
        }
        return;
      }

      // Success - don't show toast notification, just display under request
      
      // Reset form and close dialog
      setDonationForm({
        donorName: '',
        donorEmail: '',
        donorPhone: '',
        donorAddress: '',
        donationAmount: '450',
        notes: '',
      });
      setDonateDialog({ open: false, request: null });
      
      // Refresh requests to show updated data
      fetchRequests();
    } catch (err) {
      console.error('Failed to register donation:', err);
      toast.error('Failed to register donation. Please check your connection and try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleStatusUpdate = async (requestId: string, newStatus: string, approvedBy?: string) => {
    setActionLoading(requestId);
    try {
      const updateData: any = { status: newStatus };
      
      if (newStatus === 'approved' && approvedBy) {
        updateData.approvedBy = approvedBy;
      }
      
      if (newStatus === 'fulfilled') {
        updateData.fulfilledDate = new Date().toISOString();
      }

      const response = await fetch(`/api/requests/${requestId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error('Failed to update request');
      }

      const updatedRequest = await response.json();
      
      // Update local state
      setRequests(requests.map(req => 
        req._id === requestId ? updatedRequest : req
      ));

      // Show success message
      const messages = {
        approved: 'Request approved successfully',
        rejected: 'Request rejected',
        fulfilled: 'Request marked as fulfilled',
      };
      toast.success(messages[newStatus as keyof typeof messages]);
      
    } catch (err) {
      console.error('Failed to update request:', err);
      toast.error('Failed to update request status');
    } finally {
      setActionLoading(null);
    }
  };

  const handleApproveConfirm = () => {
    if (approveDialog.requestId && approverName.trim()) {
      handleStatusUpdate(approveDialog.requestId, 'approved', approverName.trim());
      setApproveDialog({ open: false, requestId: null });
      setApproverName('');
    }
  };

  const handleRejectConfirm = () => {
    if (rejectDialog.requestId) {
      handleStatusUpdate(rejectDialog.requestId, 'rejected');
      setRejectDialog({ open: false, requestId: null });
    }
  };

  const handleFulfillConfirm = () => {
    if (fulfillDialog.requestId) {
      handleStatusUpdate(fulfillDialog.requestId, 'fulfilled');
      setFulfillDialog({ open: false, requestId: null });
    }
  };

  const handleApprove = (requestId: string) => {
    const approvedBy = prompt('Enter your name:');
    if (approvedBy) {
      handleStatusUpdate(requestId, 'approved', approvedBy);
    }
  };

  const handleReject = (requestId: string) => {
    if (confirm('Are you sure you want to reject this request?')) {
      handleStatusUpdate(requestId, 'rejected');
    }
  };

  const handleFulfill = (requestId: string) => {
    if (confirm('Confirm that this request has been fulfilled?')) {
      handleStatusUpdate(requestId, 'fulfilled');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'approved': return <CheckCircle className="h-4 w-4" />;
      case 'fulfilled': return <CheckCircle className="h-4 w-4" />;
      case 'rejected': return <XCircle className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'approved': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'fulfilled': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const filteredRequests = requests.filter(request => {
    const matchesStatus = filterStatus === 'all' || request.status === filterStatus;
    const matchesUrgency = filterUrgency === 'all' || request.urgency === filterUrgency;
    return matchesStatus && matchesUrgency;
  });

  const stats = {
    pending: requests.filter(r => r.status === 'pending').length,
    approved: requests.filter(r => r.status === 'approved').length,
    fulfilled: requests.filter(r => r.status === 'fulfilled').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-background to-orange-50 dark:from-yellow-950/20 dark:via-background dark:to-orange-950/20 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-12 w-64" />
          <div className="grid gap-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-48" />)}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-background to-orange-50 dark:from-yellow-950/20 dark:via-background dark:to-orange-950/20 p-6">
        <div className="max-w-7xl mx-auto">
          <Card className="p-12 text-center bg-white dark:bg-gray-800">
            <FileText className="h-16 w-16 text-red-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Database Connection Error
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {error}
            </p>
            <Button onClick={fetchRequests}>Retry</Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-background to-orange-50 dark:from-yellow-950/20 dark:via-background dark:to-orange-950/20">
      {/* Animated Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.3, 1], rotate: [0, 180, 360] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="absolute top-20 right-20 w-96 h-96 bg-yellow-300/20 dark:bg-yellow-600/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ scale: [1.3, 1, 1.3], rotate: [360, 180, 0] }}
          transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-20 left-20 w-96 h-96 bg-orange-300/20 dark:bg-orange-600/10 rounded-full blur-3xl"
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 relative space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <Link href="/">
              <Button variant="ghost" size="sm" className="mb-2 hover:bg-yellow-100 dark:hover:bg-yellow-950/20">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
            </Link>
            <div className="flex items-center gap-4">
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className="p-4 rounded-2xl bg-gradient-to-br from-yellow-600 to-orange-600 shadow-xl"
              >
                <FileText className="h-10 w-10 text-white" />
              </motion.div>
              <div>
                <h1 className="text-5xl font-black bg-gradient-to-r from-yellow-600 via-orange-600 to-red-600 bg-clip-text text-transparent">
                  Blood Requests
                </h1>
                <p className="text-muted-foreground text-lg mt-1">
                  Manage blood requests from hospitals and patients
                </p>
              </div>
            </div>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button className="bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white shadow-xl hover:shadow-2xl px-6 py-6 text-lg">
                  <Plus className="mr-2 h-5 w-5" />
                  New Request
                </Button>
              </motion.div>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Blood Request</DialogTitle>
                <DialogDescription>
                  Submit a new blood request for a patient
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="patientName">Patient Name *</Label>
                    <Input
                      id="patientName"
                      required
                      value={formData.patientName}
                      onChange={(e) => setFormData({...formData, patientName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hospitalName">Hospital Name *</Label>
                    <Input
                      id="hospitalName"
                      required
                      value={formData.hospitalName}
                      onChange={(e) => setFormData({...formData, hospitalName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bloodType">Blood Type *</Label>
                    <Select value={formData.bloodType} onValueChange={(value) => setFormData({...formData, bloodType: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select blood type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="O+">O+</SelectItem>
                        <SelectItem value="O-">O-</SelectItem>
                        <SelectItem value="A+">A+</SelectItem>
                        <SelectItem value="A-">A-</SelectItem>
                        <SelectItem value="B+">B+</SelectItem>
                        <SelectItem value="B-">B-</SelectItem>
                        <SelectItem value="AB+">AB+</SelectItem>
                        <SelectItem value="AB-">AB-</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="quantityMl">Quantity (ml) *</Label>
                    <Input
                      id="quantityMl"
                      type="number"
                      required
                      value={formData.quantityMl}
                      onChange={(e) => setFormData({...formData, quantityMl: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="urgency">Urgency Level *</Label>
                    <Select value={formData.urgency} onValueChange={(value) => setFormData({...formData, urgency: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select urgency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="critical">Critical</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="requiredByDate">Required By *</Label>
                    <Input
                      id="requiredByDate"
                      type="date"
                      required
                      value={formData.requiredByDate}
                      onChange={(e) => setFormData({...formData, requiredByDate: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactPhone">Contact Phone *</Label>
                    <Input
                      id="contactPhone"
                      required
                      value={formData.contactPhone}
                      onChange={(e) => setFormData({...formData, contactPhone: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactEmail">Contact Email *</Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      required
                      value={formData.contactEmail}
                      onChange={(e) => setFormData({...formData, contactEmail: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reason">Reason for Request *</Label>
                  <Textarea
                    id="reason"
                    required
                    rows={3}
                    value={formData.reason}
                    onChange={(e) => setFormData({...formData, reason: e.target.value})}
                  />
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-yellow-600 hover:bg-yellow-700">
                    Submit Request
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { label: "Pending", value: stats.pending, icon: Clock, gradient: "from-yellow-500 to-amber-500", color: "yellow" },
            { label: "Approved", value: stats.approved, icon: CheckCircle, gradient: "from-blue-500 to-indigo-500", color: "blue" },
            { label: "Fulfilled", value: stats.fulfilled, icon: CheckCircle, gradient: "from-green-500 to-emerald-500", color: "green" },
            { label: "Rejected", value: stats.rejected, icon: XCircle, gradient: "from-red-500 to-pink-500", color: "red" },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="relative overflow-hidden bg-gradient-to-br from-white/70 to-white/50 dark:from-gray-800/70 dark:to-gray-800/50 backdrop-blur-xl border-2 border-white/20 dark:border-gray-700/50 p-6 shadow-xl hover:shadow-2xl transition-all group">
                <div className={`absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br ${stat.gradient} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`} />
                <div className="flex items-center justify-between relative z-10">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">{stat.label}</p>
                    <motion.p
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200 }}
                      className="text-4xl font-black text-foreground mt-2"
                    >
                      {stat.value}
                    </motion.p>
                  </div>
                  <motion.div
                    whileHover={{ rotate: 360, scale: 1.2 }}
                    transition={{ duration: 0.6 }}
                    className={`p-4 rounded-xl bg-gradient-to-br ${stat.gradient} shadow-lg`}
                  >
                    <stat.icon className="h-8 w-8 text-white" />
                  </motion.div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="p-4 bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl border border-white/20 dark:border-gray-700/50 shadow-lg">
            <div className="flex flex-col md:flex-row gap-4">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-full md:w-48 border-2">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="fulfilled">Fulfilled</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterUrgency} onValueChange={setFilterUrgency}>
                <SelectTrigger className="w-full md:w-48 border-2">
                  <SelectValue placeholder="Filter by urgency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Urgency</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </Card>
        </motion.div>

        {/* Requests List */}
        <div className="grid gap-6">
          {filteredRequests.map((request, index) => (
            <motion.div
              key={request._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="relative overflow-hidden bg-gradient-to-br from-white/70 to-white/50 dark:from-gray-800/70 dark:to-gray-800/50 backdrop-blur-xl border-2 border-white/20 dark:border-gray-700/50 p-6 shadow-xl hover:shadow-2xl transition-all group">
                {/* Urgency indicator background */}
                <div className={`absolute top-0 left-0 w-2 h-full bg-gradient-to-b ${
                  request.urgency === 'critical' ? 'from-red-500 to-pink-500' :
                  request.urgency === 'high' ? 'from-orange-500 to-yellow-500' :
                  request.urgency === 'medium' ? 'from-yellow-500 to-amber-500' :
                  'from-green-500 to-emerald-500'
                }`} />
                
                <div className="flex flex-col gap-4 pl-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <motion.h3
                          whileHover={{ scale: 1.05 }}
                          className="text-2xl font-bold text-foreground"
                        >
                          {request.patientName}
                        </motion.h3>
                        <Badge className="text-lg font-black px-3 py-1 bg-gradient-to-r from-red-600 to-pink-600 text-white shadow-lg">
                          {request.bloodType}
                        </Badge>
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          <Badge className={`capitalize font-semibold ${
                            request.urgency === 'critical' ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200' :
                            request.urgency === 'high' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-200' :
                            request.urgency === 'medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200' :
                            'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200'
                          }`}>
                            {request.urgency === 'critical' && <Zap className="h-3 w-3 mr-1 inline" />}
                            {request.urgency} Priority
                          </Badge>
                        </motion.div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-muted-foreground mb-4">
                        <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-950/20 px-3 py-2 rounded-lg">
                          <Building2 className="h-4 w-4 text-blue-600" />
                          <span className="font-medium">{request.hospitalName}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-purple-50 dark:bg-purple-950/20 px-3 py-2 rounded-lg">
                          <Droplets className="h-4 w-4 text-purple-600" />
                          <span className="font-medium">Quantity: {request.quantityMl}ml</span>
                        </div>
                        <div className="flex items-center gap-2 bg-green-50 dark:bg-green-950/20 px-3 py-2 rounded-lg">
                          <Phone className="h-4 w-4 text-green-600" />
                          <span className="font-medium">{request.contactPhone}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-pink-50 dark:bg-pink-950/20 px-3 py-2 rounded-lg">
                          <Mail className="h-4 w-4 text-pink-600" />
                          <span className="font-medium truncate">{request.contactEmail}</span>
                        </div>
                      </div>

                      <div className="bg-muted/50 rounded-lg p-3 mb-3">
                        <p className="text-sm text-foreground">
                          <strong className="text-muted-foreground">Reason:</strong> {request.reason}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Badge className={`${getStatusColor(request.status)} px-3 py-1 text-sm font-semibold`}>
                          {getStatusIcon(request.status)}
                          <span className="ml-1.5">{request.status.toUpperCase()}</span>
                        </Badge>
                        <Badge variant="outline" className="border-2">
                          <Clock className="h-3 w-3 mr-1" />
                          Required by: {new Date(request.requiredByDate).toLocaleDateString()}
                        </Badge>
                      </div>
                      
                      {/* Donation Details Section */}
                      {(() => {
                        const requestDonations = getRequestDonations(request);
                        return requestDonations.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-border/50">
                            <h4 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                              <Heart className="h-4 w-4 text-red-600" fill="currentColor" />
                              Donations Submitted ({requestDonations.length})
                            </h4>
                            <div className="space-y-2">
                              {requestDonations.map((donation) => (
                                <div key={donation._id} className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1 space-y-1">
                                      <div className="flex items-center gap-2">
                                        <User className="h-4 w-4 text-green-600 flex-shrink-0" />
                                        <span className="font-semibold text-foreground">
                                          {donation.donorName || 'Anonymous Donor'}
                                        </span>
                                      </div>
                                      {donation.donorEmail && (
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                          <Mail className="h-3 w-3 text-green-600" />
                                          <span>{donation.donorEmail}</span>
                                        </div>
                                      )}
                                      {donation.donorPhone && (
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                          <Phone className="h-3 w-3 text-green-600" />
                                          <span>{donation.donorPhone}</span>
                                        </div>
                                      )}
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                      <Badge className="bg-gradient-to-r from-green-600 to-emerald-600 text-white mb-1">
                                        {donation.quantityMl}ml
                                      </Badge>
                                      <p className="text-xs text-muted-foreground">
                                        {new Date(donation.donationDate).toLocaleDateString()}
                                      </p>
                                      <Badge className="text-xs mt-1" variant="outline">
                                        <CheckCircle className="h-3 w-3 mr-1 text-green-600" />
                                        {donation.status}
                                      </Badge>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    <div className="text-right">
                      <div className="text-sm text-muted-foreground mb-4 space-y-1">
                        <p className="font-medium">Requested: {new Date(request.requestDate).toLocaleDateString()}</p>
                        {request.approvedBy && (
                          <p className="text-green-600 dark:text-green-400 font-medium">
                            <Sparkles className="h-3 w-3 inline mr-1" />
                            Approved by: {request.approvedBy}
                          </p>
                        )}
                        {request.fulfilledDate && (
                          <p className="text-blue-600 dark:text-blue-400 font-medium">
                            Fulfilled: {new Date(request.fulfilledDate).toLocaleDateString()}
                          </p>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col gap-2">
                        {/* Donate Button - Available for all pending/approved requests */}
                        {(request.status === 'pending' || request.status === 'approved') && (
                          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                            <Button
                              size="sm"
                              className="bg-gradient-to-r from-pink-600 to-red-600 hover:from-pink-700 hover:to-red-700 text-white shadow-lg w-full"
                              onClick={() => setDonateDialog({ open: true, request })}
                              disabled={actionLoading === request._id}
                            >
                              <Heart className="mr-2 h-4 w-4" />
                              Donate Blood
                            </Button>
                          </motion.div>
                        )}
                        
                        {request.status === 'pending' && (
                          <>
                            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                              <Button
                                size="sm"
                                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg w-full"
                                onClick={() => setApproveDialog({ open: true, requestId: request._id })}
                                disabled={actionLoading === request._id}
                              >
                                <Check className="mr-2 h-4 w-4" />
                                Approve
                              </Button>
                            </motion.div>
                            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                              <Button
                                size="sm"
                                className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white shadow-lg w-full"
                                onClick={() => setRejectDialog({ open: true, requestId: request._id })}
                                disabled={actionLoading === request._id}
                              >
                                <X className="mr-2 h-4 w-4" />
                                Reject
                              </Button>
                            </motion.div>
                          </>
                        )}
                        
                        {request.status === 'approved' && (
                          <>
                            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                              <Button
                                size="sm"
                                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg w-full"
                                onClick={() => setFulfillDialog({ open: true, requestId: request._id })}
                                disabled={actionLoading === request._id}
                              >
                                <Package className="mr-2 h-4 w-4" />
                                Mark Fulfilled
                              </Button>
                            </motion.div>
                            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                              <Button
                                size="sm"
                                className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white shadow-lg w-full"
                                onClick={() => setRejectDialog({ open: true, requestId: request._id })}
                                disabled={actionLoading === request._id}
                              >
                                <X className="mr-2 h-4 w-4" />
                                Reject
                              </Button>
                            </motion.div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {filteredRequests.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card className="p-12 text-center bg-gradient-to-br from-white/70 to-white/50 dark:from-gray-800/70 dark:to-gray-800/50 backdrop-blur-xl border-2">
              <FileText className="h-20 w-20 text-gray-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-foreground mb-2">
                No requests found
              </h3>
              <p className="text-muted-foreground">
                Try adjusting your filters
              </p>
            </Card>
          </motion.div>
        )}
      </div>

      {/* Approve Dialog */}
      <Dialog open={approveDialog.open} onOpenChange={(open) => {
        setApproveDialog({ open, requestId: open ? approveDialog.requestId : null });
        if (!open) setApproverName('');
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Blood Request</DialogTitle>
            <DialogDescription>
              Enter your name to approve this request
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="approver">Your Name *</Label>
              <Input
                id="approver"
                placeholder="Enter your name"
                value={approverName}
                onChange={(e) => setApproverName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && approverName.trim()) {
                    handleApproveConfirm();
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setApproveDialog({ open: false, requestId: null });
                setApproverName('');
              }}
            >
              Cancel
            </Button>
            <Button 
              className="bg-green-600 hover:bg-green-700"
              onClick={handleApproveConfirm}
              disabled={!approverName.trim()}
            >
              Approve Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialog.open} onOpenChange={(open) => setRejectDialog({ open, requestId: open ? rejectDialog.requestId : null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Blood Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to reject this request? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setRejectDialog({ open: false, requestId: null })}
            >
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={handleRejectConfirm}
            >
              Reject Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Fulfill Dialog */}
      <Dialog open={fulfillDialog.open} onOpenChange={(open) => setFulfillDialog({ open, requestId: open ? fulfillDialog.requestId : null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark Request as Fulfilled</DialogTitle>
            <DialogDescription>
              Confirm that this blood request has been successfully fulfilled
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setFulfillDialog({ open: false, requestId: null })}
            >
              Cancel
            </Button>
            <Button 
              className="bg-blue-600 hover:bg-blue-700"
              onClick={handleFulfillConfirm}
            >
              Mark as Fulfilled
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Donation Dialog */}
      <Dialog open={donateDialog.open} onOpenChange={(open) => {
        setDonateDialog({ open, request: open ? donateDialog.request : null });
        if (!open) {
          setDonationForm({
            donorName: '',
            donorEmail: '',
            donorPhone: '',
            donorAddress: '',
            donationAmount: '450',
            notes: '',
          });
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl">
              <Heart className="h-6 w-6 text-red-600" fill="currentColor" />
              Donate Blood
            </DialogTitle>
            <DialogDescription>
              {donateDialog.request && (
                <div className="mt-2 space-y-2">
                  <p className="text-base">
                    Help save a life by donating <span className="font-bold text-red-600">{donateDialog.request.bloodType}</span> blood for{' '}
                    <span className="font-semibold">{donateDialog.request.patientName}</span> at{' '}
                    <span className="font-semibold">{donateDialog.request.hospitalName}</span>
                  </p>
                  <div className="flex gap-2 items-center text-sm">
                    <Badge className="bg-gradient-to-r from-red-600 to-pink-600 text-white">
                      {donateDialog.request.bloodType}
                    </Badge>
                    <Badge variant="outline">
                      Needed: {donateDialog.request.quantityMl}ml
                    </Badge>
                    <Badge className={`capitalize ${
                      donateDialog.request.urgency === 'critical' ? 'bg-red-100 text-red-700' :
                      donateDialog.request.urgency === 'high' ? 'bg-orange-100 text-orange-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {donateDialog.request.urgency} Priority
                    </Badge>
                  </div>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleDonateSubmit} className="space-y-4">
            <div className="bg-red-50 dark:bg-red-950/20 border-2 border-red-200 dark:border-red-800 rounded-lg p-4">
              <h4 className="font-semibold text-red-900 dark:text-red-100 mb-2 flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                Important Information
              </h4>
              <ul className="text-sm text-red-800 dark:text-red-200 space-y-1">
                <li>• You must be 18-65 years old and weigh at least 50kg</li>
                <li>• You should be in good health with no recent illness</li>
                <li>• Standard donation is 450ml (1 unit of blood)</li>
                <li>• Please eat a meal and drink water before donating</li>
              </ul>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="donorName">Your Full Name *</Label>
                <Input
                  id="donorName"
                  required
                  placeholder="Enter your full name"
                  value={donationForm.donorName}
                  onChange={(e) => setDonationForm({...donationForm, donorName: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="donorEmail">Email Address *</Label>
                <Input
                  id="donorEmail"
                  type="email"
                  required
                  placeholder="your.email@example.com"
                  value={donationForm.donorEmail}
                  onChange={(e) => setDonationForm({...donationForm, donorEmail: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="donorPhone">Phone Number *</Label>
                <Input
                  id="donorPhone"
                  type="tel"
                  required
                  placeholder="+1 (555) 000-0000"
                  value={donationForm.donorPhone}
                  onChange={(e) => setDonationForm({...donationForm, donorPhone: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="donationAmount">Donation Amount (ml) *</Label>
                <Input
                  id="donationAmount"
                  type="number"
                  required
                  min="200"
                  max="500"
                  value={donationForm.donationAmount}
                  onChange={(e) => setDonationForm({...donationForm, donationAmount: e.target.value})}
                />
                <p className="text-xs text-muted-foreground">Standard: 450ml | Range: 200-500ml</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="donorAddress">Your Address *</Label>
              <Textarea
                id="donorAddress"
                required
                rows={2}
                placeholder="Enter your complete address"
                value={donationForm.donorAddress}
                onChange={(e) => setDonationForm({...donationForm, donorAddress: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes (Optional)</Label>
              <Textarea
                id="notes"
                rows={2}
                placeholder="Any additional information..."
                value={donationForm.notes}
                onChange={(e) => setDonationForm({...donationForm, notes: e.target.value})}
              />
            </div>

            <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
              <p className="text-sm text-green-800 dark:text-green-200">
                <CheckCircle className="h-4 w-4 inline mr-1" />
                Your donation will be registered immediately and the blood inventory will be updated
              </p>
            </div>

            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setDonateDialog({ open: false, request: null })}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700"
                disabled={actionLoading === donateDialog.request?._id}
              >
                <Heart className="mr-2 h-4 w-4" />
                {actionLoading === donateDialog.request?._id ? 'Processing...' : 'Donate Now'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}