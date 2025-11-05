"use client";

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Phone, Mail } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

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

interface DonorMapProps {
  donors: Donor[];
  userLocation: [number, number] | null;
  mapCenter: [number, number];
}

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, 13);
    }
  }, [center, map]);
  
  return null;
}

export default function DonorMap({ donors, userLocation, mapCenter }: DonorMapProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    
    // Fix Leaflet default icon issue
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <MapContainer
      center={mapCenter}
      zoom={13}
      style={{ height: '100%', width: '100%' }}
      scrollWheelZoom={true}
    >
      <MapUpdater center={mapCenter} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {/* User location marker */}
      {userLocation && userLocation[0] && userLocation[1] && (
        <Marker position={userLocation}>
          <Popup>
            <div className="text-center">
              <p className="font-semibold">Your Location</p>
            </div>
          </Popup>
        </Marker>
      )}

      {/* Donor markers */}
      {donors.map((donor) => {
        if (!donor.latitude || !donor.longitude) return null;
        
        return (
          <Marker 
            key={donor._id} 
            position={[donor.latitude, donor.longitude]}
          >
            <Popup>
              <div className="min-w-[200px]">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-base">{donor.name}</h3>
                  <Badge className="bg-red-100 text-red-700">
                    {donor.bloodType}
                  </Badge>
                </div>
                <div className="space-y-1 text-sm">
                  <p className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {donor.city || donor.address}
                  </p>
                  <p className="flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    {donor.phone}
                  </p>
                  <p className="flex items-center gap-1">
                    <Mail className="h-3 w-3" />
                    {donor.email}
                  </p>
                  <p className="text-muted-foreground">
                    Donations: {donor.totalDonations}
                  </p>
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
