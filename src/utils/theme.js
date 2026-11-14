// Samrudhi ("prosperity") brand palette: deep emerald green of Kerala's
// paddy fields paired with harvest gold, matching the kalasham logo.
// `primary` is the interactive colour (buttons, links, icons); `brand*` are
// the darker hero surfaces.
export const colors = {
  primary: "#0E7A50",
  primaryDark: "#0A5E3D",
  primarySoft: "#E7F5EE",
  primaryTint: "rgba(255,255,255,0.14)",

  gold: "#B8860B",
  goldWash: "#FDF6E3",
  goldSoft: "#FDF3DC",
  goldBorder: "#E8D08A",
  goldText: "#8A6205",

  red: "#D9342B",
  redDark: "#B02820",
  redSoft: "#FBEAE8",

  success: "#1E8E4E",
  successSoft: "#E6F4EC",

  bg: "#F2F6F3",
  card: "#FFFFFF",
  cardAlt: "#F7FAF8",
  line: "#E1EAE4",
  chip: "#EEF4F0",

  text: "#12221A",
  muted: "#64776C",
  placeholder: "#AFC0B6",
  white: "#FFFFFF",
  overlay: "rgba(4,24,16,0.5)",

  // premium hero palette (live result card, header)
  brand: "#0C6B46",
  brandDeep: "#06402B",
  brandInk: "#031F15",
  goldBright: "#F5C542",
  goldLight: "#FFE8A3",
  goldDeep: "#C8961E",
  live: "#FF3B30",
  liveSoft: "rgba(255,59,48,0.16)",
  glass: "rgba(255,255,255,0.10)",
  glassBorder: "rgba(255,255,255,0.18)",
};

// Gradients use RN's new-architecture CSS background images; each style
// also sets a solid backgroundColor so it still looks right without them.
export const gradients = {
  hero: "linear-gradient(145deg, #13925F 0%, #06402B 70%, #031F15 100%)",
  header: "linear-gradient(120deg, #13925F 0%, #08533A 100%)",
  gold: "linear-gradient(135deg, #FFE8A3 0%, #F5C542 45%, #C8961E 100%)",
  live: "linear-gradient(135deg, #FF5A4E 0%, #D62C22 100%)",
};

export const shadow = {
  card: "0px 6px 18px rgba(8, 52, 34, 0.08)",
  hero: "0px 14px 30px rgba(6, 64, 43, 0.35)",
  gold: "0px 0px 18px rgba(245, 197, 66, 0.75)",
};

export const font = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
  extrabold: "Inter_800ExtraBold",
};

// digits line up in columns
export const nums = { fontVariant: ["tabular-nums"] };

export const space = { xs: 4, sm: 8, md: 12, lg: 14, xl: 16, xxl: 22 };
export const radius = { sm: 8, md: 11, lg: 14, xl: 20, pill: 999 };
