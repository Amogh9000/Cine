/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#F9F9F9", // Alabaster 
        surface: "#FFFFFF",    // White Cards
        border: "#E5E7EB",     // Very light border
        text: {
          primary: "#1A1A1A",  // Near Black
          muted: "#6B7280",    // Soft Gray
        },
        accent: {
          gold: "#D4AF37",     // Antique Gold Accent
          crimson: "#E85454",  // Alert/Error
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 4px 30px -4px rgba(0, 0, 0, 0.05), 0 2px 10px -1px rgba(0, 0, 0, 0.03)',
        'elevated': '0 20px 40px -10px rgba(0, 0, 0, 0.08)',
        'card-hover': '0 12px 36px -8px rgba(0, 0, 0, 0.12)',
        'gold-glow': '0 0 20px 0 rgba(212, 175, 55, 0.3)',
      }
    },
  },
  plugins: [],
}
