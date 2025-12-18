# Atmosphere Weather 🌦️

**Atmosphere** is a next-generation weather application that combines professional meteorological data with immersive, high-fidelity 3D visuals. Built with **Next.js 15**, **React 19**, and **Three.js**, it bridges the gap between utility and art.

## ✨ Key Features

### 1. Immersive 3D Environment
- **Dynamic Skybox**: Reacts to real-time weather conditions (Storms, Snow, Clear Sky) and time of day (Sun/Moon cycle).
- **Volumetric Clouds**: "Fluffy" 3D clouds that drift with the wind speed.
- **Physical Precipitation**: Physics-based rain streaks and tumbling snow that respond to wind direction.
- **Procedural Audio**: Real-time ambient sound synthesis (Wind/Rain) using Web Audio API. 
- **Cinema-Grade Lighting**: Enhanced lighting model with soft shadows, rim lighting, and atmospheric fog.

### 2. High-Fidelity "Glass" UI
- **Skeuomorphic Widgets**: Detailed metallic compass, glass-covered UV gauges, and 3D moisture drops.
- **Glassmorphism**: Frosted glass panels (`backdrop-blur`) with subtle transparency and depth gradients.
- **Fluid Animations**: Smooth transitions for all state changes and interactions.

### 3. Commercial-Grade Architecture
- **PWA Ready**: fully installable on mobile and desktop with offline support.
- **Internationalization (i18n)**: Native support for multiple languages via `next-intl`.
- **State Management**: Robust global state persisted via `zustand` (saves location, settings, and units).
- **Accessibility**: First-class ARIA support for screen readers, including live weather announcements.

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **3D Engine**: [Three.js](https://threejs.org/) & [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
- **State**: [Zustand](https://github.com/pmndrs/zustand)
- **Data**: [OpenWeatherMap API](https://openweathermap.org/api)

## 🚀 Getting Started

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/atmosphere-weather.git
   cd atmosphere-weather
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up Environment Variables**:
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_OPENWEATHER_API_KEY=your_api_key_here
   ```

4. **Run the Development Server**:
   ```bash
   npm run dev
   ```

5. **Build for Production**:
   ```bash
   npm run build
   npm start
   ```

## 🧪 Testing

Run the full test suite (Unit + Component):
```bash
npm test
```

## 📄 License

MIT License. Free to use and modify.
