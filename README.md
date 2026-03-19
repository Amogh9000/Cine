# CinePulse South — Alabaster Kinetic Experience

An immersive, profile-driven web application for discovering South Indian Cinema. Built exclusively as a full-screen, layer-based kinetic canvas using extremely smooth GSAP Observer scroll mechanics, Framer Motion for buttery 3D interactions, and Zustand for robust state management.

## 🌟 Key Features
- **The Profile Ritual**: A 5-step GSAP animated Cold-Start Onboarding wizard to calculate your 'Taste DNA' based on Directors, Actors, and Genres.
- **Weighted Photoyoshi Scroll**: Instead of native scrolling, the vertical mouse/trackpad wheel translates seamlessly into heavy, buttery horizontal gallery inertia using `gsap.to` and GSAP's `Observer` plugin.
- **Ponpon Magic & Flip-and-Fly Cards**: Cards visually react to the cursor with 3D tilting springs. Once interacting (clicking "Seen It" or "Next"), cards fly completely off the canvas while Zustand dynamically restocks the deck.
- **Enthusiast Mode & Zero-Gravity Graph**: A toggle that completely restyles the track, mapping movies as nodes linked by glowing `<svg>` bezier curves powered by overlapping 'DNA' resonance traits.
- **Immersive Insight Expansion**: Click a card to trigger an expansive `layoutId` transition revealing comprehensive metadata, IMDb ratings, and mathematically-scored Peer Resonance Quotes.

---

## 🚀 Installation & Setup

1. **Prerequisites**
   Ensure you have [Node.js](https://nodejs.org/) installed (v18 or higher recommended).

2. **Clone the Repository** (If applicable)
   ```bash
   git clone <repository-url>
   cd cine
   ```

3. **Install Dependencies**
   Run the following to install all necessary packages (React, Framer Motion, GSAP, Tailwind, Zustand, Lucide Icons, etc.):
   ```bash
   npm install
   ```

4. **Start the Development Server**
   Start the Vite server to run the application locally.
   ```bash
   npm run dev
   ```

5. **View the Application**
   Open your browser and navigate to:
   [http://localhost:5173/](http://localhost:5173/)

## 🛠️ Technology Stack
- **Frontend Framework**: [React](https://react.dev/) + [Vite](https://vitejs.dev/)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animation Ecosystem**:
  - [GSAP](https://gsap.com/) (Observer plugin, Ticker) for complex cinematic physics and scroll translation.
  - [Framer Motion](https://www.framer.com/motion/) for React component lifecycle layouts and `layoutId` modal expansions.
- **Icons**: [Lucide React](https://lucide.dev/)
