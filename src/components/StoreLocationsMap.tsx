/// <reference types="google.maps" />
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Car, Compass, ExternalLink, Footprints, LocateFixed, MapPin, Navigation, RefreshCw, Search } from 'lucide-react';
import { BRAND_PROFILES } from '../data/brandConfig';
import { BrandId } from '../types/store';

interface StudioSearchSeed {
  brand: BrandId;
  searchQuery: string;
  pinBackground: string;
  pinBorder: string;
  pinGlyph: string;
  glyphLabel: string;
  studioHoursNote: string;
}

const STUDIO_SEEDS: StudioSearchSeed[] = [
  {
    brand: 'hellbound',
    searchQuery: 'Jhamsikhel, Lalitpur, Nepal',
    pinBackground: '#b91c1c',
    pinBorder: '#fecaca',
    pinGlyph: '#ffffff',
    glyphLabel: 'HB',
    studioHoursNote: 'Biker Streetwear Showroom & Custom Mockup Drop-off',
  },
  {
    brand: 'glasskin',
    searchQuery: 'Durbar Marg, Kathmandu, Nepal',
    pinBackground: '#e8e0cf',
    pinBorder: '#1f241f',
    pinGlyph: '#1f241f',
    glyphLabel: 'GK',
    studioHoursNote: 'Skincare Bar, Makeup Bookings & Scented Vessel Atelier',
  },
  {
    brand: 'draken',
    searchQuery: 'Patan Durbar Square, Lalitpur, Nepal',
    pinBackground: '#c9a24d',
    pinBorder: '#1c1810',
    pinGlyph: '#090807',
    glyphLabel: 'DR',
    studioHoursNote: 'Mythology Apparel Archive & Limited Drop Viewing',
  },
];

interface ResolvedStudioLocation {
  brand: BrandId;
  placeId: string;
  districtAddress: string;
  position: google.maps.LatLngLiteral;
}

interface RouteSummary {
  distanceMeters: number;
  durationMillis: number;
}

const VALLEY_DEFAULT_CENTER: google.maps.LatLngLiteral = { lat: 27.6915, lng: 85.3206 };

function isQuotaError(err: unknown): boolean {
  const str = err instanceof Error ? err.message : String(err ?? '');
  return (
    str.includes('RESOURCE_EXHAUSTED') ||
    str.includes('OVER_QUERY_LIMIT') ||
    str.includes('QuotaExceededError') ||
    str.includes('OverQuotaMapError') ||
    str.includes('429')
  );
}

function serializeLatLngVal(
  pt: google.maps.LatLng | google.maps.LatLngLiteral | null | undefined
): string {
  if (!pt) return '';
  const lat = typeof pt.lat === 'function' ? pt.lat() : pt.lat;
  const lng = typeof pt.lng === 'function' ? pt.lng() : pt.lng;
  return `${lat},${lng}`;
}

function useAutocompleteSuggestions(inputString: string) {
  const placesLib = useMapsLibrary('places');
  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);

  const [suggestions, setSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const trimmed = inputString.trim();

  useEffect(() => {
    if (!placesLib) return;

    if (trimmed.length < 2) {
      lastFetchedKeyRef.current = null;
      setSuggestions((prev) => (prev.length > 0 ? [] : prev));
      setError(null);
      setIsLoading(false);
      return;
    }

    const requestKey = `${trimmed}::NP::${retryCount}`;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;
    let completed = false;

    const timerId = window.setTimeout(() => {
      if (cancelled) return;
      lastFetchedKeyRef.current = requestKey;

      const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;
      if (!sessionTokenRef.current) {
        sessionTokenRef.current = new AutocompleteSessionToken();
      }

      setIsLoading(true);
      setError(null);

      AutocompleteSuggestion.fetchAutocompleteSuggestions({
        input: trimmed,
        includedRegionCodes: ['NP'],
        language: 'en',
        region: 'NP',
        sessionToken: sessionTokenRef.current,
      })
        .then((res) => {
          if (cancelled) return;
          completed = true;
          setSuggestions(res.suggestions ?? []);
          setIsLoading(false);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          completed = true;
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          setSuggestions([]);
          setIsLoading(false);
          setError(err instanceof Error ? err.message : 'Unable to search places right now.');
        });
    }, 320);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      if (!completed) {
        if (lastFetchedKeyRef.current === requestKey) {
          lastFetchedKeyRef.current = null;
        }
        setIsLoading(false);
      }
    };
  }, [placesLib, trimmed, retryCount]);

  const retry = useCallback(() => {
    lastFetchedKeyRef.current = null;
    setError(null);
    setRetryCount((c) => c + 1);
  }, []);

  const resetSession = useCallback(() => {
    sessionTokenRef.current = null;
    lastFetchedKeyRef.current = null;
    setSuggestions([]);
    setError(null);
    setIsLoading(false);
  }, []);

  return { suggestions, isLoading, error, retry, resetSession };
}

interface StudioMarkerProps {
  seed: StudioSearchSeed;
  resolved: ResolvedStudioLocation | undefined;
  isSelected: boolean;
  onSelect: (brand: BrandId, marker: google.maps.marker.AdvancedMarkerElement) => void;
  registerMarker: (brand: BrandId, marker: google.maps.marker.AdvancedMarkerElement | null) => void;
}

function StudioAdvancedMarker({
  seed,
  resolved,
  isSelected,
  onSelect,
  registerMarker,
}: StudioMarkerProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const profile = BRAND_PROFILES[seed.brand];

  useEffect(() => {
    registerMarker(seed.brand, marker);
  }, [marker, registerMarker, seed.brand]);

  if (!resolved) return null;

  return (
    <AdvancedMarker
      ref={markerRef}
      position={resolved.position}
      title={`${profile.name} — ${profile.location}`}
      zIndex={isSelected ? 1000 : 10}
      onClick={() => {
        if (marker) {
          onSelect(seed.brand, marker);
        }
      }}
    >
      <Pin
        background={seed.pinBackground}
        borderColor={seed.pinBorder}
        glyphColor={seed.pinGlyph}
        scale={isSelected ? 1.25 : 1.05}
      >
        <span className="text-[10px] font-bold tracking-wider">{seed.glyphLabel}</span>
      </Pin>
    </AdvancedMarker>
  );
}

interface RouteOverlayProps {
  origin: google.maps.LatLngLiteral | null;
  destination: google.maps.LatLngLiteral | null;
  travelMode: 'DRIVE' | 'WALK';
  onSummaryChange: (summary: RouteSummary | null, error: string | null, loading: boolean) => void;
}

function RouteOverlay({ origin, destination, travelMode, onSummaryChange }: RouteOverlayProps) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const onSummaryRef = useRef(onSummaryChange);
  const originRef = useRef(origin);
  const destinationRef = useRef(destination);

  useEffect(() => {
    onSummaryRef.current = onSummaryChange;
    originRef.current = origin;
    destinationRef.current = destination;
  });

  const originKey = serializeLatLngVal(origin);
  const destKey = serializeLatLngVal(destination);
  const sdkTravelMode: google.maps.TravelModeString = travelMode === 'WALK' ? 'WALKING' : 'DRIVING';

  useEffect(() => {
    if (!originKey || !destKey) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;
      onSummaryRef.current(null, null, false);
      return;
    }

    if (!routesLib || !map) return;

    const requestKey = `${originKey}->${destKey}:${sdkTravelMode}`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];
    lastFetchedKeyRef.current = requestKey;
    onSummaryRef.current(null, null, true);

    const request: google.maps.routes.ComputeRoutesRequest = {
      origin: originRef.current!,
      destination: destinationRef.current!,
      travelMode: sdkTravelMode,
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    };

    routesLib.Route.computeRoutes(request)
      .then(({ routes }) => {
        if (cancelled) return;
        const primaryRoute = routes?.[0];
        if (!primaryRoute) {
          onSummaryRef.current(null, 'No route found between those points.', false);
          return;
        }

        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#c9a24d',
            strokeWeight: 5,
            strokeOpacity: 0.9,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 60);
        }

        onSummaryRef.current(
          {
            distanceMeters: primaryRoute.distanceMeters ?? 0,
            durationMillis: primaryRoute.durationMillis ?? 0,
          },
          null,
          false
        );
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onSummaryRef.current(
          null,
          err instanceof Error ? err.message : 'Unable to compute route.',
          false
        );
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, originKey, destKey, sdkTravelMode]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
}

function InteractiveStoreLocatorInner() {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const apiStatus = useApiLoadingStatus();

  const [resolvedLocations, setResolvedLocations] = useState<
    Partial<Record<BrandId, ResolvedStudioLocation>>
  >({});
  const [selectedBrand, setSelectedBrand] = useState<BrandId>('hellbound');
  const [infoOpen, setInfoOpen] = useState(true);
  const markerInstancesRef = useRef<Partial<Record<BrandId, google.maps.marker.AdvancedMarkerElement | null>>>({});
  const [activeAnchorMarker, setActiveAnchorMarker] =
    useState<google.maps.marker.AdvancedMarkerElement | null>(null);

  const [originInput, setOriginInput] = useState('');
  const [originPoint, setOriginPoint] = useState<google.maps.LatLngLiteral | null>(null);
  const [originLabel, setOriginLabel] = useState<string>('');
  const [travelMode, setTravelMode] = useState<'DRIVE' | 'WALK'>('DRIVE');
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);

  const studiosLoadedRef = useRef(false);
  const { suggestions, isLoading: acLoading, error: acError, retry, resetSession } =
    useAutocompleteSuggestions(originInput);

  const registerMarker = useCallback(
    (brand: BrandId, marker: google.maps.marker.AdvancedMarkerElement | null) => {
      markerInstancesRef.current[brand] = marker;
      if (brand === selectedBrand && marker) {
        setActiveAnchorMarker(marker);
      }
    },
    [selectedBrand]
  );

  // Resolve the three Kathmandu & Lalitpur district anchors once via Places API (New)
  useEffect(() => {
    if (!placesLib || studiosLoadedRef.current) return;
    studiosLoadedRef.current = true;

    let cancelled = false;

    const resolveStudios = async () => {
      const next: Partial<Record<BrandId, ResolvedStudioLocation>> = {};
      for (const seed of STUDIO_SEEDS) {
        if (cancelled) return;
        try {
          const response = await placesLib.Place.searchByText({
            textQuery: seed.searchQuery,
            fields: ['id', 'displayName', 'formattedAddress', 'location'],
            region: 'NP',
            language: 'en',
            maxResultCount: 1,
          });
          const place = response.places?.[0];
          const loc = place?.location;
          if (loc) {
            next[seed.brand] = {
              brand: seed.brand,
              placeId: place.id ?? seed.brand,
              districtAddress: place.formattedAddress ?? seed.searchQuery,
              position: { lat: loc.lat(), lng: loc.lng() },
            };
          }
        } catch (err: unknown) {
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          console.error(`Places search halted for ${seed.brand}:`, err);
        }
      }
      if (!cancelled) {
        setResolvedLocations(next);
      }
    };

    void resolveStudios();

    return () => {
      cancelled = true;
    };
  }, [placesLib]);

  const handleSelectBrand = useCallback(
    (brand: BrandId, explicitMarker?: google.maps.marker.AdvancedMarkerElement) => {
      setSelectedBrand(brand);
      setInfoOpen(true);
      const targetMarker = explicitMarker ?? markerInstancesRef.current[brand] ?? null;
      if (targetMarker) {
        setActiveAnchorMarker(targetMarker);
      }
      const loc = resolvedLocations[brand];
      if (map && loc) {
        map.panTo(loc.position);
        const currentZoom = map.getZoom() ?? 12;
        if (currentZoom < 13) map.setZoom(14);
      }
    },
    [map, resolvedLocations]
  );

  const handleSelectSuggestion = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      const place = suggestion.placePrediction.toPlace();
      try {
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location'],
        });
        if (place.location) {
          setOriginPoint({ lat: place.location.lat(), lng: place.location.lng() });
          setOriginLabel(place.displayName || place.formattedAddress || 'Selected landmark');
          setOriginInput('');
          setGeoMessage(null);
        }
        resetSession();
      } catch (err: unknown) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setGeoMessage('Unable to fetch coordinates for that landmark.');
      }
    },
    [placesLib, resetSession]
  );

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoMessage('Browser geolocation is unavailable on this device.');
      return;
    }
    setGeoMessage('Locating your position...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setOriginPoint({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setOriginLabel('Your Current Location');
        setGeoMessage(null);
      },
      () => {
        setGeoMessage('Location permission declined. Search a Kathmandu landmark above instead.');
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const handleRouteSummaryChange = useCallback(
    (summary: RouteSummary | null, error: string | null, loading: boolean) => {
      setRouteSummary(summary);
      setRouteError(error);
      setRouteLoading(loading);
    },
    []
  );

  const selectedProfile = BRAND_PROFILES[selectedBrand];
  const selectedSeed = useMemo(
    () => STUDIO_SEEDS.find((s) => s.brand === selectedBrand) ?? STUDIO_SEEDS[0],
    [selectedBrand]
  );
  const selectedResolved = resolvedLocations[selectedBrand];

  const externalDirectionsUrl = selectedResolved
    ? `https://www.google.com/maps/dir/?api=1&destination=${selectedResolved.position.lat},${selectedResolved.position.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedSeed.searchQuery)}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 border border-neutral-800 bg-[#0d0d11]">
      {/* Studio Locator & Route Controls */}
      <div className="lg:col-span-5 p-6 sm:p-7 border-b lg:border-b-0 lg:border-r border-neutral-800 flex flex-col justify-between space-y-6">
        <div className="space-y-5">
          <div className="space-y-1.5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-neutral-400">
              Flagship Studios · Kathmandu Valley
            </p>
            <h2 className="font-luxury text-3xl text-white">
              Visit Our Three Worlds in Person
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
              Select a studio below to inspect its district pin, or enter a Kathmandu/Lalitpur starting landmark for live travel time and route guidance.
            </p>
          </div>

          {/* 3 Brand Studio Selector Cards */}
          <div className="space-y-2.5">
            {STUDIO_SEEDS.map((seed) => {
              const p = BRAND_PROFILES[seed.brand];
              const active = selectedBrand === seed.brand;
              const resolved = resolvedLocations[seed.brand];
              return (
                <button
                  key={seed.brand}
                  type="button"
                  onClick={() => handleSelectBrand(seed.brand)}
                  className={`w-full text-left p-4 border transition-colors ${
                    active
                      ? 'border-white bg-neutral-900/90'
                      : 'border-neutral-800 bg-[#111116] hover:border-neutral-600'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 inline-block shrink-0"
                          style={{ backgroundColor: seed.pinBackground }}
                        />
                        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-white">
                          {p.name}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-300 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                        <span>{p.location}</span>
                      </p>
                      <p className="text-[11px] text-neutral-500">{seed.studioHoursNote}</p>
                      {resolved && (
                        <p className="text-[11px] text-neutral-400 font-mono-num">
                          District: {resolved.districtAddress}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Route Planner via Places Autocomplete (New) + Routes API */}
          <div className="pt-4 border-t border-neutral-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="studio-origin-input"
                className="text-xs uppercase tracking-[0.16em] text-neutral-300 font-medium flex items-center gap-1.5"
              >
                <Navigation className="w-3.5 h-3.5 text-amber-400" />
                <span>Directions to {selectedProfile.shortName}</span>
              </label>

              <button
                type="button"
                onClick={handleUseCurrentLocation}
                className="text-[11px] text-neutral-300 hover:text-white inline-flex items-center gap-1 border border-neutral-700 px-2.5 py-1"
              >
                <LocateFixed className="w-3 h-3" />
                <span>My Location</span>
              </button>
            </div>

            <div className="relative">
              <div className="flex items-center border border-neutral-700 bg-neutral-900">
                <Search className="w-4 h-4 text-neutral-400 ml-3 shrink-0" />
                <input
                  id="studio-origin-input"
                  type="text"
                  value={originInput}
                  onChange={(e) => setOriginInput(e.target.value)}
                  placeholder="Enter starting point (e.g., Thamel, Boudha, Kupondole)"
                  className="w-full px-3 py-2.5 bg-transparent text-xs sm:text-sm text-white placeholder:text-neutral-500 focus:outline-none"
                />
                {acLoading && <RefreshCw className="w-3.5 h-3.5 text-neutral-400 mr-3 animate-spin" />}
              </div>

              {suggestions.length > 0 && (
                <ul className="absolute z-30 left-0 right-0 mt-1 border border-neutral-700 bg-[#141418] shadow-xl max-h-48 overflow-y-auto divide-y divide-neutral-800">
                  {suggestions.map((suggestion) => {
                    const pred = suggestion.placePrediction;
                    if (!pred) return null;
                    return (
                      <li key={pred.placeId || pred.text.text}>
                        <button
                          type="button"
                          onClick={() => void handleSelectSuggestion(suggestion)}
                          className="w-full text-left px-3.5 py-2.5 text-xs text-neutral-200 hover:bg-neutral-800 transition-colors"
                        >
                          {pred.text.text}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {acError && (
              <div className="text-xs text-amber-300 flex items-center justify-between gap-2">
                <span>{acError}</span>
                <button type="button" onClick={retry} className="underline text-white">
                  Retry
                </button>
              </div>
            )}

            {geoMessage && <p className="text-xs text-neutral-400">{geoMessage}</p>}

            {/* Travel mode & Live Route summary */}
            {originPoint && (
              <div className="p-3.5 border border-neutral-800 bg-neutral-900/70 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-neutral-300 truncate">
                    From: <strong className="text-white">{originLabel}</strong>
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setTravelMode('DRIVE')}
                      className={`px-2.5 py-1 text-[11px] border inline-flex items-center gap-1 ${
                        travelMode === 'DRIVE'
                          ? 'bg-white text-black border-white font-semibold'
                          : 'border-neutral-700 text-neutral-300'
                      }`}
                    >
                      <Car className="w-3 h-3" />
                      <span>Drive</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTravelMode('WALK')}
                      className={`px-2.5 py-1 text-[11px] border inline-flex items-center gap-1 ${
                        travelMode === 'WALK'
                          ? 'bg-white text-black border-white font-semibold'
                          : 'border-neutral-700 text-neutral-300'
                      }`}
                    >
                      <Footprints className="w-3 h-3" />
                      <span>Walk</span>
                    </button>
                  </div>
                </div>

                {routeLoading && (
                  <p className="text-xs text-neutral-400">Computing route across Kathmandu Valley...</p>
                )}
                {routeError && <p className="text-xs text-amber-300">{routeError}</p>}
                {routeSummary && !routeLoading && (
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-neutral-800">
                    <span className="text-neutral-400">
                      Distance:{' '}
                      <strong className="text-white font-mono-num">
                        {(routeSummary.distanceMeters / 1000).toFixed(1)} km
                      </strong>
                    </span>
                    <span className="text-neutral-400">
                      Est. Travel:{' '}
                      <strong className="text-amber-300 font-mono-num">
                        {Math.max(1, Math.round(routeSummary.durationMillis / 60000))} min
                      </strong>
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-neutral-800 flex items-center justify-between gap-3">
          <a
            href={externalDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-white hover:text-amber-300 transition-colors"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Open in Google Maps</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <span className="text-[11px] text-neutral-500 font-mono-num">Kathmandu · Lalitpur</span>
        </div>
      </div>

      {/* Interactive Google Map Canvas (CF2 explicit height) */}
      <div className="lg:col-span-7 relative h-[440px] lg:h-[580px] w-full bg-[#121318]">
        {apiStatus === APILoadingStatus.FAILED || apiStatus === APILoadingStatus.AUTH_FAILURE ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-2">
            <MapPin className="w-6 h-6 text-amber-400" />
            <p className="text-sm text-white font-medium">Interactive Map Unavailable</p>
            <p className="text-xs text-neutral-400 max-w-sm">
              Check your Google Maps API key or quota settings, or open studio directions directly in Google Maps.
            </p>
            <a
              href={externalDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 px-4 py-2 border border-neutral-700 text-xs text-white hover:border-white"
            >
              Open Directions in Google Maps
            </a>
          </div>
        ) : (
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={VALLEY_DEFAULT_CENTER}
            defaultZoom={13}
            gestureHandling="greedy"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            {STUDIO_SEEDS.map((seed) => (
              <StudioAdvancedMarker
                key={seed.brand}
                seed={seed}
                resolved={resolvedLocations[seed.brand]}
                isSelected={selectedBrand === seed.brand}
                onSelect={(b, m) => handleSelectBrand(b, m)}
                registerMarker={registerMarker}
              />
            ))}

            {originPoint && (
              <AdvancedMarker position={originPoint} title={originLabel || 'Starting Point'}>
                <Pin background="#ffffff" borderColor="#111111" glyphColor="#111111" scale={0.95} />
              </AdvancedMarker>
            )}

            {infoOpen && activeAnchorMarker && selectedResolved && (
              <InfoWindow
                anchor={activeAnchorMarker}
                pixelOffset={[0, -4]}
                onCloseClick={() => setInfoOpen(false)}
              >
                <div className="p-1 max-w-[230px] text-neutral-900 space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider">
                    {selectedProfile.name}
                  </p>
                  <p className="text-xs text-neutral-700">{selectedProfile.location}</p>
                  <p className="text-[11px] text-neutral-500">{selectedSeed.studioHoursNote}</p>
                  <a
                    href={externalDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block pt-1 text-[11px] font-semibold text-blue-700 underline"
                  >
                    Directions in Google Maps
                  </a>
                </div>
              </InfoWindow>
            )}

            <RouteOverlay
              origin={originPoint}
              destination={selectedResolved?.position ?? null}
              travelMode={travelMode}
              onSummaryChange={handleRouteSummaryChange}
            />
          </GoogleMap>
        )}
      </div>
    </div>
  );
}

export function StoreLocationsMap() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  if (!apiKey) {
    return (
      <div className="border border-neutral-800 bg-[#101014] p-8 text-center space-y-2">
        <p className="text-sm text-white font-medium">Google Maps Studio Locator Pending Key</p>
        <p className="text-xs text-neutral-400">
          Studio locations: Jhamsikhel Garage Loft (Lalitpur) · Durbar Marg Atelier (Kathmandu) · Patan Courtyard Studio (Lalitpur).
        </p>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      language="en"
      region="NP"
      libraries={['marker', 'places', 'routes']}
    >
      <InteractiveStoreLocatorInner />
    </APIProvider>
  );
}
