"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Users, 
  ArrowLeft, 
  UserPlus, 
  Heart,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Activity,
  Search,
  Loader2,
  History,
  Sparkles,
  Zap,
  Droplet
} from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from "@/lib/auth-client";
import { motion } from "framer-motion";

interface Donor {
  _id: string;
  name: string;
  email: string;
  phone: string;
  bloodType: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  latitude?: number;
  longitude?: number;
  city?: string;
  lastDonationDate: string | null;
  totalDonations: number;
  status: string;
  createdAt: string;
}

interface Donation {
  _id: string;
  donorId: string;
  donationDate: string;
  quantityMl: number;
  bloodType: string;
  hemoglobinLevel: string;
  bloodPressure: string;
  status: string;
  notes: string | null;
}

export default function DonorPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [donors, setDonors] = useState<Donor[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBloodType, setFilterBloodType] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [capturingLocation, setCapturingLocation] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    bloodType: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    latitude: undefined as number | undefined,
    longitude: undefined as number | undefined,
    city: '',
    bloodQuantityMl: 450,
    unitsOfBlood: 1,
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/login?redirect=/donor");
    }
  }, [session, isPending, router]);

  useEffect(() => {
    if (session?.user) {
      fetchData();
    }
  }, [session]);

  // Show loading while checking auth
  if (isPending) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-background to-indigo-50 dark:from-blue-950/20 dark:via-background dark:to-indigo-950/20 flex items-center justify-center">
        <div className="text-center">
          <Activity className="h-12 w-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render if not authenticated
  if (!session?.user) {
    return null;
  }

  const fetchData = async () => {
    try {
      const [donorsRes, donationsRes] = await Promise.all([
        fetch('/api/donors?limit=100'),
        fetch('/api/donations?limit=100')
      ]);

      if (!donorsRes.ok || !donationsRes.ok) {
        throw new Error('Failed to fetch data');
      }

      const donorsData = await donorsRes.json();
      const donationsData = await donationsRes.json();

      setDonors(Array.isArray(donorsData) ? donorsData : []);
      setDonations(Array.isArray(donationsData) ? donationsData : []);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch data:', err);
      setError('Failed to load data. Please check your database connection.');
    } finally {
      setLoading(false);
    }
  };

  const captureLocation = async () => {
    setCapturingLocation(true);
    try {
      if (!navigator.geolocation) {
        toast.error('Geolocation is not supported by your browser');
        return;
      }

      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        });
      });

      const { latitude, longitude } = position.coords;
      
      // Reverse geocoding to get city name
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
        );
        const data = await response.json();
        const city = data.address?.city || data.address?.town || data.address?.village || 'Unknown';
        
        setFormData(prev => ({
          ...prev,
          latitude,
          longitude,
          city
        }));
        
        toast.success(`Location captured: ${city}`);
      } catch (error) {
        setFormData(prev => ({
          ...prev,
          latitude,
          longitude,
          city: 'Unknown'
        }));
        toast.success('Location captured successfully');
      }
    } catch (error: any) {
      if (error.code === 1) {
        toast.error('Location access denied. Please enable location permissions.');
      } else if (error.code === 2) {
        toast.error('Location unavailable. Please try again.');
      } else if (error.code === 3) {
        toast.error('Location request timeout. Please try again.');
      } else {
        toast.error('Failed to capture location');
      }
    } finally {
      setCapturingLocation(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate units is exactly 1
    if (formData.unitsOfBlood !== 1) {
      toast.error('Only 1 unit of blood can be donated at a time');
      return;
    }
    
    try {
      const response = await fetch('/api/donors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        const newDonor = await response.json();
        setDonors([newDonor, ...donors]);
        setIsDialogOpen(false);
        setFormData({
          name: '',
          email: '',
          phone: '',
          bloodType: '',
          dateOfBirth: '',
          gender: '',
          address: '',
          latitude: undefined,
          longitude: undefined,
          city: '',
          bloodQuantityMl: 450,
          unitsOfBlood: 1,
        });
        toast.success('Donor registered successfully! Blood inventory updated.');
        
        // Refresh data to show updated inventory
        fetchData();
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Failed to register donor');
      }
    } catch (err) {
      console.error('Failed to create donor:', err);
      toast.error('Failed to register donor');
    }
  };

  const filteredDonors = donors.filter(donor => {
    const matchesSearch = donor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         donor.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBloodType = filterBloodType === 'all' || donor.bloodType === filterBloodType;
    return matchesSearch && matchesBloodType;
  });

  const getDonorDonations = (donorId: string) => {
    return donations.filter(d => d.donorId === donorId);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'inactive': return 'bg-yellow-500';
      case 'blocked': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-background to-indigo-50 dark:from-blue-950/20 dark:via-background dark:to-indigo-950/20 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-12 w-64" />
          <div className="grid gap-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-32" />)}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-background to-indigo-50 dark:from-blue-950/20 dark:via-background dark:to-indigo-950/20 p-6">
        <div className="max-w-7xl mx-auto">
          <Card className="p-12 text-center bg-white dark:bg-gray-800">
            <Users className="h-16 w-16 text-red-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Database Connection Error
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {error}
            </p>
            <Button onClick={fetchData}>Retry</Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-background to-indigo-50 dark:from-blue-950/20 dark:via-background dark:to-indigo-950/20">
      {/* Animated Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.4, 1], x: [0, 100, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute top-20 left-20 w-96 h-96 bg-blue-300/20 dark:bg-blue-600/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ scale: [1.4, 1, 1.4], x: [0, -100, 0] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-20 right-20 w-96 h-96 bg-indigo-300/20 dark:bg-indigo-600/10 rounded-full blur-3xl"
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
              <Button variant="ghost" size="sm" className="mb-2 hover:bg-blue-100 dark:hover:bg-blue-950/20">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
            </Link>
            <div className="flex items-center gap-4">
              <motion.div
                animate={{ 
                  rotate: [0, 360],
                  scale: [1, 1.1, 1]
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="p-4 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-xl"
              >
                <Users className="h-10 w-10 text-white" />
              </motion.div>
              <div>
                <h1 className="text-5xl font-black bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Donor Management
                </h1>
                <p className="text-muted-foreground text-lg mt-1">
                  Register donors and track donation history
                </p>
              </div>
            </div>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xl hover:shadow-2xl px-6 py-6 text-lg">
                  <UserPlus className="mr-2 h-5 w-5" />
                  Register Donor
                </Button>
              </motion.div>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Register New Donor</DialogTitle>
                <DialogDescription>
                  Add a new blood donor to the system. Inventory will be updated automatically.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone *</Label>
                    <Input
                      id="phone"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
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
                    <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                    <Input
                      id="dateOfBirth"
                      type="date"
                      required
                      value={formData.dateOfBirth}
                      onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender *</Label>
                    <Select value={formData.gender} onValueChange={(value) => setFormData({...formData, gender: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* Units of Blood - Fixed at 1 unit */}
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="unitsOfBlood" className="flex items-center gap-2">
                      <Droplet className="h-4 w-4 text-red-600" />
                      Units of Blood *
                    </Label>
                    <div className="relative">
                      <Input
                        id="unitsOfBlood"
                        type="number"
                        required
                        value={1}
                        readOnly
                        disabled
                        className="bg-muted/50 cursor-not-allowed font-bold text-lg"
                      />
                      <Badge className="absolute right-2 top-1/2 -translate-y-1/2 bg-red-600 text-white">
                        Fixed: 1 Unit
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <span className="font-semibold text-red-600">⚠️ Restricted:</span> 
                      Only 1 unit of blood can be donated per registration (1 unit = 450ml)
                    </p>
                  </div>
                  
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="bloodQuantityMl">Blood Volume (ml) *</Label>
                    <Input
                      id="bloodQuantityMl"
                      type="number"
                      required
                      value={450}
                      readOnly
                      className="bg-muted/50 cursor-not-allowed font-semibold"
                    />
                    <p className="text-xs text-muted-foreground">
                      Standard donation: 450ml per unit
                    </p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="address">Address *</Label>
                  <Input
                    id="address"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                  />
                </div>
                
                {/* Location Capture */}
                <div className="space-y-2">
                  <Label>Location (Optional)</Label>
                  <div className="flex items-center gap-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={captureLocation}
                      disabled={capturingLocation}
                      className="w-full"
                    >
                      {capturingLocation ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Capturing Location...
                        </>
                      ) : (
                        <>
                          <MapPin className="mr-2 h-4 w-4" />
                          {formData.latitude && formData.longitude ? 'Update Location' : 'Capture Current Location'}
                        </>
                      )}
                    </Button>
                  </div>
                  {formData.latitude && formData.longitude && (
                    <p className="text-sm text-green-600 dark:text-green-400">
                      ✓ Location captured: {formData.city || 'Unknown location'} ({formData.latitude.toFixed(4)}, {formData.longitude.toFixed(4)})
                    </p>
                  )}
                </div>
                
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                    <Droplet className="mr-2 h-4 w-4" />
                    Register Donor (1 Unit)
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { label: "Total Donors", value: donors.length, icon: Users, gradient: "from-blue-500 to-cyan-500" },
            { label: "Active Donors", value: donors.filter(d => d.status === 'active').length, icon: Activity, gradient: "from-green-500 to-emerald-500" },
            { label: "Total Donations", value: donations.filter(d => d.status === 'completed').length, icon: Heart, gradient: "from-red-500 to-pink-500" },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="relative overflow-hidden bg-gradient-to-br from-white/70 to-white/50 dark:from-gray-800/70 dark:to-gray-800/50 backdrop-blur-xl border-2 border-white/20 dark:border-gray-700/50 p-6 shadow-xl hover:shadow-2xl transition-all group">
                <div className={`absolute -top-10 -right-10 w-40 h-40 bg-gradient-to-br ${stat.gradient} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`} />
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
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-2 bg-white dark:bg-gray-900"
                />
              </div>
              <Select value={filterBloodType} onValueChange={setFilterBloodType}>
                <SelectTrigger className="w-full md:w-48 border-2">
                  <SelectValue placeholder="Filter by blood type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Blood Types</SelectItem>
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
          </Card>
        </motion.div>

        {/* Donors List */}
        <div className="grid gap-6">
          {filteredDonors.map((donor, index) => {
            const donorDonations = getDonorDonations(donor._id);
            const bloodTypeGradients: any = {
              'O+': 'from-red-500 to-pink-500',
              'O-': 'from-red-600 to-rose-600',
              'A+': 'from-blue-500 to-indigo-500',
              'A-': 'from-blue-600 to-purple-600',
              'B+': 'from-green-500 to-emerald-500',
              'B-': 'from-green-600 to-teal-600',
              'AB+': 'from-purple-500 to-pink-500',
              'AB-': 'from-purple-600 to-fuchsia-600',
            };

            return (
              <motion.div
                key={donor._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="relative overflow-hidden bg-gradient-to-br from-white/70 to-white/50 dark:from-gray-800/70 dark:to-gray-800/50 backdrop-blur-xl border-2 border-white/20 dark:border-gray-700/50 p-6 shadow-xl hover:shadow-2xl transition-all group">
                  {/* Decorative background element */}
                  <div className={`absolute -top-16 -right-16 w-48 h-48 bg-gradient-to-br ${bloodTypeGradients[donor.bloodType]} opacity-5 rounded-full blur-3xl`} />
                  
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3 flex-wrap">
                        <motion.h3
                          whileHover={{ scale: 1.05 }}
                          className="text-2xl font-bold text-foreground"
                        >
                          {donor.name}
                        </motion.h3>
                        <Badge className={`text-lg font-black px-3 py-1.5 bg-gradient-to-r ${bloodTypeGradients[donor.bloodType]} text-white shadow-lg`}>
                          {donor.bloodType}
                        </Badge>
                        {/* Units Badge */}
                        <Badge className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border border-red-300 dark:border-red-700 px-3 py-1.5 flex items-center gap-1.5">
                          <Droplet className="h-3.5 w-3.5" fill="currentColor" />
                          <span className="font-bold">1 Unit</span>
                        </Badge>
                        <motion.div
                          animate={{ 
                            scale: donor.status === 'active' ? [1, 1.2, 1] : 1,
                            opacity: donor.status === 'active' ? [1, 0.7, 1] : 0.5
                          }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className={`h-3 w-3 rounded-full ${getStatusColor(donor.status)}`}
                          title={donor.status}
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm mb-4">
                        <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-950/20 px-3 py-2 rounded-lg">
                          <Mail className="h-4 w-4 text-blue-600 flex-shrink-0" />
                          <span className="font-medium truncate">{donor.email}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-green-50 dark:bg-green-950/20 px-3 py-2 rounded-lg">
                          <Phone className="h-4 w-4 text-green-600 flex-shrink-0" />
                          <span className="font-medium">{donor.phone}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-purple-50 dark:bg-purple-950/20 px-3 py-2 rounded-lg">
                          <MapPin className="h-4 w-4 text-purple-600 flex-shrink-0" />
                          <span className="font-medium truncate">{donor.address}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-orange-50 dark:bg-orange-950/20 px-3 py-2 rounded-lg">
                          <Calendar className="h-4 w-4 text-orange-600 flex-shrink-0" />
                          <span className="font-medium">DOB: {new Date(donor.dateOfBirth).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {/* Recent Donations */}
                      {donorDonations.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-border/50">
                          <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-yellow-600" />
                            Recent Donations
                          </h4>
                          <div className="space-y-2">
                            {donorDonations.slice(0, 3).map((donation) => (
                              <div key={donation._id} className="flex items-center justify-between text-sm bg-muted/30 px-3 py-2 rounded-lg">
                                <span className="text-muted-foreground font-medium">
                                  {new Date(donation.donationDate).toLocaleDateString()}
                                </span>
                                <span className="font-bold text-foreground">
                                  {donation.quantityMl}ml
                                </span>
                                <Badge variant={donation.status === 'completed' ? 'default' : 'secondary'} className="text-xs">
                                  {donation.status}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-3">
                      <div className="text-right bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 p-4 rounded-xl border border-blue-200 dark:border-blue-800">
                        <motion.p
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", stiffness: 200 }}
                          className="text-4xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"
                        >
                          {donor.totalDonations}
                        </motion.p>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          Total Donations
                        </p>
                        <p className="text-xs font-bold text-red-600 mt-1 flex items-center gap-1 justify-end">
                          <Droplet className="h-3 w-3" fill="currentColor" />
                          {donor.totalDonations} Units
                        </p>
                      </div>
                      {donor.lastDonationDate && (
                        <p className="text-xs text-muted-foreground bg-muted/50 px-3 py-1 rounded-full">
                          Last: {new Date(donor.lastDonationDate).toLocaleDateString()}
                        </p>
                      )}
                      <Link href={`/donor/${donor._id}/history`}>
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                          <Button variant="outline" size="sm" className="border-2 hover:bg-blue-50 dark:hover:bg-blue-950/20 hover:border-blue-500">
                            <History className="mr-2 h-4 w-4" />
                            View History
                          </Button>
                        </motion.div>
                      </Link>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {filteredDonors.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card className="p-12 text-center bg-gradient-to-br from-white/70 to-white/50 dark:from-gray-800/70 dark:to-gray-800/50 backdrop-blur-xl border-2">
              <Users className="h-20 w-20 text-gray-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-foreground mb-2">
                No donors found
              </h3>
              <p className="text-muted-foreground">
                Try adjusting your search or filters
              </p>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}