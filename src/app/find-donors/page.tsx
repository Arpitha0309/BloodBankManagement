"use client";

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  ArrowLeft, 
  MapPin, 
  Users,
  Phone,
  Mail,
  Loader2,
  Navigation
} from 'lucide-react';
import { toast } from 'sonner';
import 'leaflet/dist/leaflet.css';

interface Donor {
  _id: string;
  name: string;
  email: string;
  phone: string;
  bloodType: string;
  address: string;
  latitude?: number;
  longitude?: number;
  city?: string;
  status: string;
  totalDonations: number;
}

// Dynamically import the entire map component
const DonorMap = dynamic(
  () => import('@/components/donor-map'),
  { 
    ssr: false,
    loading: () => (
      <div className="h-full w-full flex items-center justify-center bg-muted">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }
);

export default function FindDonorsPage() {
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterBloodType, setFilterBloodType] = useState('all');
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [locatingUser, setLocatingUser] = useState(false);
  const [mapCenter, setMapCenter] = useState<[number, number]>([20.5937, 78.9629]);

  useEffect(() => {
    fetchDonors();
  }, []);

  const fetchDonors = async () => {
    try {
      const response = await fetch('/api/donors?limit=1000');
      if (!response.ok) throw new Error('Failed to fetch donors');
      
      const data = await response.json();
      const donorsWithLocation = data.filter((d: Donor) => d.latitude && d.longitude && d.status === 'active');
      setDonors(donorsWithLocation);
      
      if (donorsWithLocation.length > 0 && donorsWithLocation[0].latitude && donorsWithLocation[0].longitude) {
        setMapCenter([donorsWithLocation[0].latitude, donorsWithLocation[0].longitude]);
      }
    } catch (error) {
      console.error('Failed to fetch donors:', error);
      toast.error('Failed to load donors');
    } finally {
      setLoading(false);
    }
  };

  const getUserLocation = async () => {
    setLocatingUser(true);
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
      setUserLocation([latitude, longitude]);
      setMapCenter([latitude, longitude]);
      toast.success('Location found! Showing nearby donors');
    } catch (error: any) {
      if (error.code === 1) {
        toast.error('Location access denied. Please enable location permissions.');
      } else {
        toast.error('Failed to get your location');
      }
    } finally {
      setLocatingUser(false);
    }
  };

  const filteredDonors = useMemo(() => {
    if (filterBloodType === 'all') return donors;
    return donors.filter(d => d.bloodType === filterBloodType);
  }, [donors, filterBloodType]);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const donorsWithDistance = useMemo(() => {
    if (!userLocation) return filteredDonors;
    
    return filteredDonors
      .map(donor => ({
        ...donor,
        distance: donor.latitude && donor.longitude 
          ? calculateDistance(userLocation[0], userLocation[1], donor.latitude, donor.longitude)
          : Infinity
      }))
      .sort((a, b) => a.distance - b.distance);
  }, [filteredDonors, userLocation]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <Link href="/">
                <Button variant="ghost" size="sm" className="mb-2">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Home
                </Button>
              </Link>
              <h1 className="text-4xl font-bold text-foreground flex items-center gap-3">
                <MapPin className="h-10 w-10 text-red-600" />
                Find Blood Donors
              </h1>
              <p className="text-muted-foreground mt-1">
                Locate nearby blood donors based on your location
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              onClick={getUserLocation}
              disabled={locatingUser}
              className="bg-red-600 hover:bg-red-700"
            >
              {locatingUser ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Finding Your Location...
                </>
              ) : (
                <>
                  <Navigation className="mr-2 h-4 w-4" />
                  Find Donors Near Me
                </>
              )}
            </Button>

            <Select value={filterBloodType} onValueChange={setFilterBloodType}>
              <SelectTrigger className="w-full sm:w-48">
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

            <Card className="px-4 py-2 bg-card">
              <p className="text-sm text-muted-foreground">
                <Users className="inline h-4 w-4 mr-1" />
                <span className="font-semibold text-foreground">{filteredDonors.length}</span> donors with location
              </p>
            </Card>
          </div>
        </div>

        {/* Map and List */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map */}
          <Card className="lg:col-span-2 p-0 overflow-hidden h-[600px]">
            <DonorMap 
              donors={filteredDonors}
              userLocation={userLocation}
              mapCenter={mapCenter}
            />
          </Card>

          {/* Donor List */}
          <div className="space-y-4 max-h-[600px] overflow-y-auto">
            <h2 className="text-xl font-semibold text-foreground sticky top-0 bg-background py-2">
              {userLocation ? 'Nearest Donors' : 'Available Donors'}
            </h2>
            
            {donorsWithDistance.length === 0 ? (
              <Card className="p-8 text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  No donors found with location data
                </p>
              </Card>
            ) : (
              donorsWithDistance.map((donor) => (
                <Card 
                  key={donor._id} 
                  className="p-4 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => {
                    if (donor.latitude && donor.longitude) {
                      setMapCenter([donor.latitude, donor.longitude]);
                    }
                  }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-foreground">{donor.name}</h3>
                      <Badge className="bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200">
                        {donor.bloodType}
                      </Badge>
                    </div>
                    {userLocation && 'distance' in donor && donor.distance !== Infinity && (
                      <Badge variant="outline" className="text-xs">
                        {donor.distance < 1 
                          ? `${(donor.distance * 1000).toFixed(0)}m`
                          : `${donor.distance.toFixed(1)}km`
                        }
                      </Badge>
                    )}
                  </div>
                  
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {donor.city || donor.address}
                    </p>
                    <p className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {donor.phone}
                    </p>
                    <p className="text-xs">
                      {donor.totalDonations} donations
                    </p>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Info Banner */}
        {filteredDonors.length === 0 && (
          <Card className="p-6 bg-muted/50">
            <p className="text-center text-muted-foreground">
              No donors have registered with location information yet. 
              <Link href="/donor" className="text-primary hover:underline ml-1">
                Register as a donor
              </Link> and share your location to help others find blood nearby.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}