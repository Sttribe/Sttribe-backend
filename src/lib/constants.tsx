// Note: This is now replaced by API data from /api/ott-services
// Keeping for backward compatibility but should use API data instead
export const OTT_SERVICES = [
  {
    name: "Netflix India",
    icon: "fab fa-netflix",
    color: "#E50914",
    monthlyPrice: 149, // ₹149 (Mobile plan)
  },
  {
    name: "Amazon Prime Video",
    icon: "fab fa-amazon",
    color: "#00A8E1",
    monthlyPrice: 179, // ₹179
  },
  {
    name: "Disney+ Hotstar",
    icon: "fas fa-star",
    color: "#0F1419",
    monthlyPrice: 299, // ₹299 (Super plan)
  },
  {
    name: "SonyLIV",
    icon: "fas fa-tv",
    color: "#0066CC",
    monthlyPrice: 299, // ₹299
  },
  {
    name: "Zee5",
    icon: "fas fa-play-circle",
    color: "#6A1B9A",
    monthlyPrice: 99, // ₹99
  },
  {
    name: "Voot",
    icon: "fas fa-video",
    color: "#FF6600",
    monthlyPrice: 99, // ₹99
  },
  {
    name: "JioCinema",
    icon: "fas fa-film",
    color: "#1B2951",
    monthlyPrice: 29, // ₹29
  },
  {
    name: "Spotify India",
    icon: "fab fa-spotify",
    color: "#1DB954",
    monthlyPrice: 119, // ₹119
  },
];

export const ACTIVITY_TYPES = {
  PAYMENT_COMPLETED: "payment_completed",
  MEMBER_JOINED: "member_joined",
  SUBSCRIPTION_ADDED: "subscription_added",
  TRIBE_CREATED: "tribe_created",
} as const;
