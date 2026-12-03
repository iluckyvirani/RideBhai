export type UserRole = 'rider' | 'driver' | 'agency' | 'partner' | 'admin';

export type DriverStatus = 'unverified' | 'pending_verification' | 'verified' | 'rejected' | 'blocked';

export type AgencyStatus = 'unverified' | 'pending_verification' | 'verified' | 'rejected';

export type FuelType = 'electric' | 'petrol' | 'diesel' | 'cng' | 'hybrid';

export interface Vehicle {
  id?: string;
  displayId?: string;
  make: string;
  model: string;
  year: number;
  color: string;
  plate: string;
  seats: number;
  fuelType?: FuelType;
  rcNumber?: string;
  rcDocument?: string;
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
  insuranceExpiryDate?: string;
  insuranceDocument?: string;
  pucCertificateNumber?: string;
  pucExpiryDate?: string;
  pucDocument?: string;
  ownerAadhaarFront?: string;
  ownerAadhaarBack?: string;
  ownerContactNumber?: string;
  image?: string;
  isPrimary?: boolean;
  currentCity?: string;
  availability?: 'citywide' | 'route';
  toCity?: string;
  verificationStatus?: 'pending_verification' | 'verified' | 'rejected';
  rejectionReason?: string;
}

export interface DesiredCar {
  name: string;
  specs: string[]; // 2–3 main specs
}

export type CarAvailability = 'citywide' | 'route';

export interface CarListing {
  id: string;
  displayId?: string;
  partnerId: string;
  partnerName: string;
  partnerPhone: string;
  partnerWhatsapp: string;
  contactPhone?: string;
  whatsappNumber?: string;
  isOwnerPlanActive?: boolean;
  partnerCity: string;
  partnerPersonName?: string;
  partnerSelfie?: string;
  partnerRating: number;
  partnerRatingCount?: number;
  carId: string;
  carName: string;
  carImage?: string;
  make?: string;
  model?: string;
  year?: number;
  color?: string;
  plate?: string;
  seats: number;
  fuelType?: FuelType;
  fullCarPrice: number;
  availability: CarAvailability;
  currentCity: string;
  toCity?: string;
  postedDate?: string; // YYYY-MM-DD — when listing was posted (admin only)
  postedTime?: string;
  bookingDate?: string; // YYYY-MM-DD — available from
  bookingTime?: string;
  availableTillDate?: string; // YYYY-MM-DD — available to
  availableTillTime?: string;
  notes?: string;
  driverId?: string;
  driverName?: string;
  driverExperienceYears?: number;
  driverExperienceNote?: string;
  status: 'available' | 'inactive';
  createdAt: string;
}

export interface Inquiry {
  id: string;
  listingType: 'car' | 'tour';
  listingId: string;
  riderId: string;
  riderName: string;
  inquirerRole?: 'customer' | 'partner';
  inquirerPhone?: string;
  partnerId: string;
  partnerName: string;
  channel: 'call' | 'whatsapp' | 'ridebhai';
  createdAt: string;
  title: string;
  price: number;
  fromCity?: string;
  toCity?: string;
}

export interface DriverPreferences {
  ac: boolean;
  smoking: boolean;
  pets: boolean;
  music: boolean;
  luggage: 'small' | 'medium' | 'large';
  maxTwoInBack: boolean;
}

export interface DriverDocuments {
  aadhaarNumber?: string;
  aadhaarFrontDoc?: string;
  aadhaarBackDoc?: string;
  panNumber?: string;
  panDoc?: string;
  drivingLicenseNumber?: string;
  drivingLicenseExpiry?: string;
  drivingLicenseDoc?: string;
  licenseUrl?: string;
  rcUrl?: string;
  aadhaarUrl?: string;
  submittedAt?: string;
  verificationNotes?: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatar: string;
  rating: number;
  totalReviews: number;
  totalRides: number;
  bio: string;
  city: string;
  memberSince: string;
  status: DriverStatus;
  rejectionReason?: string;
  idVerified: boolean;
  vehicle: Vehicle;
  vehicles?: Vehicle[];
  documents?: DriverDocuments;
  onboardingStep?: number;
}

// --- Travel Agency Partner Types ---
export interface AgencyDocuments {
  gstNumber?: string;
  gstDoc?: string;
  panNumber?: string;
  panDoc?: string;
  tradeLicenseNumber?: string;
  tradeLicenseDoc?: string;
  ownerAadhaarNumber?: string;
  ownerAadhaarDoc?: string;
  officeAddressProofDoc?: string;
  submittedAt?: string;
  verificationNotes?: string;
}

export interface TravelAgency {
  id: string;
  agencyName: string;
  ownerName: string;
  phone: string;
  whatsappPhone?: string;
  email: string;
  city: string;
  address: string;
  logo?: string;
  rating: number;
  totalReviews: number;
  totalToursPosted: number;
  joinedAt: string;
  status: AgencyStatus;
  rejectionReason?: string;
  idVerified: boolean;
  documents?: AgencyDocuments;
  activePackageId?: string;
}

export interface AgencyPackage {
  id: string;
  name: string;
  price: number;
  durationDays: number;
  postLimit: number; // e.g. 10 or 9999 for unlimited
  badgeText: string;
  benefitsDescription: string[];
  isActive: boolean;
  popular?: boolean;
}

export interface AgencyActiveSubscription {
  id: string;
  agencyId: string;
  packageId: string;
  purchasedAt: number; // timestamp ms
  expiresAt: number; // timestamp ms
  postsRemaining: number;
}

export type AgencyTripStatus = 'active' | 'claimed' | 'completed' | 'cancelled' | 'closed';

export type TourTripSide = 'one_side' | 'two_side';

export interface AgencyTripPost {
  id: string;
  displayId?: string;
  agencyId: string;
  agencyName: string;
  agencyPhone: string;
  whatsappNumber: string;
  agencyCity: string;
  posterName?: string;
  posterSelfie?: string;
  agencyRating: number;
  agencyRatingCount?: number;
  fromCity: string;
  toCity: string;
  tripSide?: TourTripSide;
  postedDate?: string; // YYYY-MM-DD — when listing was posted
  postedTime?: string; // HH:mm
  bookingDate?: string; // YYYY-MM-DD — actual booking / travel date
  bookingTime?: string; // HH:mm
  passengers: number; // e.g. 4 member
  duration: string; // e.g. "3 Days 1 Night"
  startDate: string; // YYYY-MM-DD
  endDate?: string;
  pickupTime?: string;
  pickupLocation: string;
  dropLocation: string;
  requiredVehicleType: string; // e.g. "Sedan (Dzire/Etios)", "SUV (Ertiga/Innova)"
  desiredCar?: DesiredCar;
  totalCustomerPrice: number; // e.g. ₹1000
  agencyCommission: number; // e.g. ₹200
  driverNetPayout: number; // e.g. ₹800 (totalCustomerPrice - agencyCommission)
  tripDetails: string; // Full itinerary, inclusions & requirements
  status: AgencyTripStatus;
  createdAt: string;
  claimedByDriverId?: string;
  claimedByDriverName?: string;
  claimedByDriverPhone?: string;
  claimedAt?: string;
}

export interface HotelListing {
  id: string;
  title: string;
  description?: string;
  phone: string;
  whatsappNumber: string;
  address?: string;
  city: string;
  state: string;
  priceLow: number;
  priceHigh: number;
  rating: number;
  ratingCount: number;
  starCategory?: number;
  nearbyPlaces: { name: string; distance: string }[];
  mapUrl?: string;
  images: string[];
  videoUrl?: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface Rider {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatar: string;
  gender: 'male' | 'female' | 'other';
  city: string;
  idVerified: boolean;
  emergencyContact?: string;
  rating: number;
  totalRides: number;
  memberSince: string;
}

export interface RidePreferences {
  ac: boolean;
  smoking: boolean;
  pets: boolean;
  music: boolean;
  luggage: 'small' | 'medium' | 'large';
  maxTwoInBack: boolean;
  womenOnly?: boolean;
}

export interface Stopover {
  city: string;
  point: string;
  timeOffsetMinutes: number;
  pricePerSeat: number;
}

export interface Ride {
  id: string;
  driverId: string;
  fromCity: string;
  toCity: string;
  pickupPoint: string;
  dropPoint: string;
  date: string; // YYYY-MM-DD
  departureTime: string; // HH:MM AM/PM
  estimatedDuration: string; // e.g. "4h 30m"
  distanceKm: number;
  availableSeats: number;
  totalSeats: number;
  pricePerSeat: number;
  instantBooking: boolean;
  preferences: RidePreferences;
  stopovers?: Stopover[];
  recurring?: boolean;
  notes?: string;
  createdAt: string;
}

// Decorated ride object passed to UI with computed driver & boost info
export interface EnrichedRide extends Ride {
  driver: {
    id: string;
    name: string;
    avatar: string;
    rating: number;
    totalReviews: number;
    totalRides: number;
    vehicle: Vehicle;
    idVerified: boolean;
    phone?: string; // Strictly omitted for regular (unboosted) rides in search selector
  };
  isFeatured: boolean;
  packageName?: string;
}

export interface Package {
  id: string;
  name: string;
  price: number;
  durationDays: number;
  badgeText: string;
  benefitsDescription: string[];
  isActive: boolean;
  popular?: boolean;
}

export interface DriverPackage {
  id: string;
  driverId: string;
  packageId: string;
  purchasedAt: number; // timestamp ms
  expiresAt: number; // timestamp ms
}

export type BookingStatus = 'pending' | 'confirmed' | 'started' | 'completed' | 'cancelled' | 'rejected';

export interface BookingReview {
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  rideId: string;
  riderId: string;
  driverId: string;
  seatsBooked: number;
  totalPrice: number;
  status: BookingStatus;
  pickupOtp: string;
  paymentMethod: 'upi' | 'card' | 'wallet';
  bookedAt: string;
  startedAt?: string;
  completedAt?: string;
  review?: BookingReview;
}

export interface ChatMessage {
  id: string;
  bookingId?: string;
  rideId?: string;
  senderId: string;
  senderRole: 'rider' | 'driver' | 'agency';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  userRole: UserRole;
  title: string;
  message: string;
  type: 'booking' | 'payment' | 'boost' | 'verification' | 'system' | 'agency';
  time: string;
  read: boolean;
}

export interface DisputeItem {
  id: string;
  bookingId: string;
  riderName: string;
  driverName: string;
  route: string;
  amount: number;
  reason: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type TicketPriority = 'normal' | 'high' | 'urgent';
export type TicketCategory = 'booking' | 'payment' | 'kyc' | 'listing' | 'account' | 'general';

export interface SupportTicket {
  id: string;
  user_id: string;
  ticket_number: string;
  category: TicketCategory;
  subject: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  admin_notes?: string;
  resolution_notes?: string;
  attachment_url?: string;
  created_at: string;
  updated_at: string;
}

export interface CityLocation {
  name: string;
  state: string;
  popularPoints: string[];
}

export type UserProfileStatus = 'incomplete' | 'pending_verification' | 'verified' | 'rejected';

export interface DriverProfile {
  id?: string;
  displayId?: string;
  name: string;
  email: string;
  phone: string;
  aadhaarDoc?: string;
  aadhaarDocBack?: string;
  selfieDoc?: string;
  dlNumber?: string;
  dlDoc?: string;
  dlDocBack?: string;
  experienceYears: number;
  experienceNote?: string;
  completed: boolean;
  verificationStatus?: 'pending_verification' | 'verified' | 'rejected' | 'blocked';
  rejectionReason?: string;
}

export interface BankDetails {
  accountHolderName: string;
  accountNumber: string;
  ifsc: string;
  bankName: string;
  branchName?: string;
  accountType: 'savings' | 'current';
  upiId?: string;
  completed: boolean;
}

export interface AppUser {
  id: string;
  displayId?: string;
  phone: string;
  name: string;
  email: string;
  agencyName?: string;
  gstNumber?: string;
  aadhaarDoc?: string;
  aadhaarDocBack?: string;
  aadhaarName?: string;
  selfieDoc?: string;
  selfieName?: string;
  city?: string;
  profileStatus: UserProfileStatus;
  profileCompleted: boolean;
  createdAt: string;
  rejectionReason?: string;
  isBlocked?: boolean;
  blockedReason?: string;
  vehicles?: Vehicle[];
  driverProfile?: DriverProfile;
  driverProfiles?: DriverProfile[];
  bankDetails?: BankDetails;
}

export type AppViewMode = 'landing' | 'rider-app' | 'driver-app' | 'agency-app' | 'partner-app' | 'admin-portal';

export interface AuthState {
  isRiderLoggedIn: boolean;
  isDriverLoggedIn: boolean;
  isAgencyLoggedIn?: boolean;
  riderPhone?: string;
  driverPhone?: string;
  agencyPhone?: string;
}

