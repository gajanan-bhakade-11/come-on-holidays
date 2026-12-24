import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { SiteSettings, Destination, TourPackage } from "@shared/types";
import { api } from "@/lib/api";

interface EnquiryModalState {
  open: boolean;
  destination: string;
  tourId?: number | null;
  tourTitle?: string;
}

interface SiteContextValue {
  settings: SiteSettings;
  destinations: Destination[];
  tours: TourPackage[];
  loading: boolean;
  refreshPublicData: () => Promise<void>;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  enquiryModal: EnquiryModalState;
  openEnquiryModal: (opts?: { destination?: string; tourId?: number | null; tourTitle?: string }) => void;
  closeEnquiryModal: () => void;
}

const DEFAULT_SETTINGS: SiteSettings = {
  brand_name: "COME ON HOLIDAYS",
  tagline: "Trusted Domestic & International Travel Partner",
  hero_headline: "THE WORLD IS YOURS TO EXPLORE.",
  hero_subheadline:
    "Discover extraordinary places, experience unforgettable moments and let us craft a journey that is uniquely yours.",
  hero_image_url: "/images/hero-switzerland.jpg",
  phone: "+91 9970349995",
  whatsapp_number: "919970349995",
  email: "",
  address:
    "Municipal Complex, Shop No. 7, Mini Market Road, Behind Tata Gold Showroom, Signal, Latur, Maharashtra 413512",
  city: "Latur, Maharashtra",
  google_maps_url:
    "https://www.google.com/maps/search/?api=1&query=Google&query_place_id=ChIJZaJkOJWDzzsROTp5kNTarcE",
  google_reviews_url:
    "https://www.google.com/maps/search/?api=1&query=Google&query_place_id=ChIJZaJkOJWDzzsROTp5kNTarcE",
  google_rating: "4.7",
  google_review_count: "158",
  years_experience: "13",
  business_hours: "Monday – Sunday: Open 24 hours",
  instagram_url: "",
  facebook_url: "",
  youtube_url: "",
};

const SiteContext = createContext<SiteContextValue>({
  settings: DEFAULT_SETTINGS,
  destinations: [],
  tours: [],
  loading: true,
  refreshPublicData: async () => {},
  searchOpen: false,
  setSearchOpen: () => {},
  enquiryModal: { open: false, destination: "" },
  openEnquiryModal: () => {},
  closeEnquiryModal: () => {},
});

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [tours, setTours] = useState<TourPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [enquiryModal, setEnquiryModal] = useState<EnquiryModalState>({ open: false, destination: "" });

  const refreshPublicData = useCallback(async () => {
    try {
      const [s, d, t] = await Promise.all([api.getSettings(), api.getDestinations(), api.getTours()]);
      setSettings((prev) => ({ ...prev, ...s }));
      setDestinations(d);
      setTours(t);
    } catch (err) {
      console.error("Failed loading site data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

  const openEnquiryModal = useCallback(
    (opts?: { destination?: string; tourId?: number | null; tourTitle?: string }) => {
      setEnquiryModal({
        open: true,
        destination: opts?.destination || "",
        tourId: opts?.tourId ?? null,
        tourTitle: opts?.tourTitle,
      });
    },
    []
  );

  const closeEnquiryModal = useCallback(() => {
    setEnquiryModal((prev) => ({ ...prev, open: false }));
  }, []);

  return (
    <SiteContext.Provider
      value={{
        settings,
        destinations,
        tours,
        loading,
        refreshPublicData,
        searchOpen,
        setSearchOpen,
        enquiryModal,
        openEnquiryModal,
        closeEnquiryModal,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}
