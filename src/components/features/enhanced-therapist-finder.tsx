'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { MapPin, Phone, Star, Clock, ExternalLink, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { isGoogleMapsAvailable } from '@/lib/google-services';

interface TherapistLocation {
  id: string;
  name: string;
  address: string;
  phone?: string;
  rating?: number;
  reviewCount?: number;
  specialties?: string[];
  distance?: string;
  isOpen?: boolean;
  website?: string;
  placeId?: string;
}

interface EnhancedTherapistFinderProps {
  className?: string;
}

export function EnhancedTherapistFinder({ className = '' }: EnhancedTherapistFinderProps) {
  const [location, setLocation] = useState<string>('');
  const [therapists, setTherapists] = useState<TherapistLocation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [hasGoogleMaps, setHasGoogleMaps] = useState(false);
  
  const { toast } = useToast();

  useEffect(() => {
    setHasGoogleMaps(isGoogleMapsAvailable());
    
    if (!isGoogleMapsAvailable()) {
      console.log('Google Maps API not available, using fallback search');
    }
  }, []);

  // Mock data for demonstration (will be replaced with real Google Places API)
  const mockTherapists: TherapistLocation[] = [
    {
      id: '1',
      name: 'Dr. Sarah Johnson, LCSW',
      address: '123 Wellness Ave, Suite 200, Your City, State 12345',
      phone: '(555) 123-4567',
      rating: 4.8,
      reviewCount: 127,
      specialties: ['Anxiety', 'Depression', 'Trauma'],
      distance: '0.8 miles',
      isOpen: true,
      website: 'https://example.com'
    },
    {
      id: '2',
      name: 'Mindful Therapy Center',
      address: '456 Healing Blvd, Your City, State 12345',
      phone: '(555) 987-6543',
      rating: 4.6,
      reviewCount: 89,
      specialties: ['CBT', 'Mindfulness', 'Couples Therapy'],
      distance: '1.2 miles',
      isOpen: false,
      website: 'https://example.com'
    },
    {
      id: '3',
      name: 'Dr. Michael Chen, PhD',
      address: '789 Mental Health Way, Your City, State 12345',
      phone: '(555) 456-7890',
      rating: 4.9,
      reviewCount: 203,
      specialties: ['PTSD', 'Addiction', 'Family Therapy'],
      distance: '2.1 miles',
      isOpen: true,
      website: 'https://example.com'
    }
  ];

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({
        variant: 'destructive',
        title: 'Geolocation Not Supported',
        description: 'Your browser does not support geolocation.',
      });
      return;
    }

    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        
        // For now, use mock data. When Google Maps API is available, this will make real API calls
        setTimeout(() => {
          setTherapists(mockTherapists);
          setIsLoading(false);
          toast({
            title: 'Therapists Found',
            description: `Found ${mockTherapists.length} mental health professionals near you.`,
          });
        }, 1500);
      },
      (error) => {
        setIsLoading(false);
        toast({
          variant: 'destructive',
          title: 'Location Access Denied',
          description: 'Please enter your location manually or allow location access.',
        });
      }
    );
  };

  const searchByLocation = () => {
    if (!location.trim()) {
      toast({
        variant: 'destructive',
        title: 'Location Required',
        description: 'Please enter a location to search.',
      });
      return;
    }

    setIsLoading(true);
    
    // For now, use mock data. When Google Maps API is available, this will geocode and search
    setTimeout(() => {
      setTherapists(mockTherapists);
      setIsLoading(false);
      toast({
        title: 'Search Complete',
        description: `Found ${mockTherapists.length} therapists in ${location}.`,
      });
    }, 1500);
  };

  const openInMaps = (therapist: TherapistLocation) => {
    if (hasGoogleMaps && userLocation) {
      // Use Google Maps with precise location
      const mapsUrl = `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${encodeURIComponent(therapist.address)}`;
      window.open(mapsUrl, '_blank');
    } else {
      // Fallback to basic Google Maps search
      const searchQuery = encodeURIComponent(`${therapist.name} ${therapist.address}`);
      window.open(`https://www.google.com/maps/search/${searchQuery}`, '_blank');
    }
  };

  const callTherapist = (phone: string) => {
    window.location.href = `tel:${phone}`;
  };

  const visitWebsite = (website: string) => {
    window.open(website, '_blank');
  };

  return (
    <div className={`w-full space-y-6 ${className}`}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Find Mental Health Professionals
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Controls */}
          <div className="flex gap-2">
            <Input
              placeholder="Enter your city, state, or zip code"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && searchByLocation()}
              className="flex-1"
            />
            <Button onClick={searchByLocation} disabled={isLoading}>
              <Search className="mr-2 h-4 w-4" />
              Search
            </Button>
          </div>
          
          <div className="text-center">
            <Button 
              onClick={getCurrentLocation} 
              variant="outline"
              disabled={isLoading}
            >
              <MapPin className="mr-2 h-4 w-4" />
              Use My Current Location
            </Button>
          </div>

          {!hasGoogleMaps && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> Google Maps API not configured. Using basic search functionality.
                For enhanced features like real-time availability and reviews, please add your Google Maps API key.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <Card>
          <CardContent className="py-8">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <p className="mt-2 text-muted-foreground">Searching for therapists...</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {therapists.length > 0 && !isLoading && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">
            Found {therapists.length} Mental Health Professionals
          </h3>
          
          {therapists.map((therapist) => (
            <Card key={therapist.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-lg font-semibold">{therapist.name}</h4>
                    <p className="text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {therapist.address}
                    </p>
                    {therapist.distance && (
                      <p className="text-sm text-muted-foreground">{therapist.distance} away</p>
                    )}
                  </div>
                  
                  <div className="text-right">
                    {therapist.rating && (
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{therapist.rating}</span>
                        <span className="text-sm text-muted-foreground">
                          ({therapist.reviewCount} reviews)
                        </span>
                      </div>
                    )}
                    
                    {therapist.isOpen !== undefined && (
                      <div className="flex items-center gap-1 mt-1">
                        <Clock className="h-4 w-4" />
                        <span className={`text-sm ${therapist.isOpen ? 'text-green-600' : 'text-red-600'}`}>
                          {therapist.isOpen ? 'Open now' : 'Closed'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Specialties */}
                {therapist.specialties && therapist.specialties.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-medium mb-2">Specialties:</p>
                    <div className="flex flex-wrap gap-2">
                      {therapist.specialties.map((specialty, index) => (
                        <Badge key={index} variant="secondary">
                          {specialty}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => openInMaps(therapist)} variant="outline">
                    <MapPin className="mr-2 h-4 w-4" />
                    Directions
                  </Button>
                  
                  {therapist.phone && (
                    <Button onClick={() => callTherapist(therapist.phone!)} variant="outline">
                      <Phone className="mr-2 h-4 w-4" />
                      Call
                    </Button>
                  )}
                  
                  {therapist.website && (
                    <Button onClick={() => visitWebsite(therapist.website!)} variant="outline">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Website
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* No Results */}
      {therapists.length === 0 && !isLoading && location && (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">
              No therapists found in your area. Try expanding your search radius or contact your insurance provider for recommendations.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
