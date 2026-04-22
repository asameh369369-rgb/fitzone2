import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

// Register Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('✅ SW registered:', registration.scope);
        
        // Check for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'activated') {
                // New version available - could show a notification
                console.log('🔄 New version activated');
              }
            });
          }
        });
      })
      .catch((err) => {
        console.log('❌ SW registration failed:', err);
      });
  });
}

// Remove splash screen when app is ready
const removeSplash = () => {
  const splash = document.getElementById('splash-screen');
  if (splash) {
    splash.classList.add('fade-out');
    setTimeout(() => splash.remove(), 500);
  }
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App onReady={removeSplash} />
  </StrictMode>
);
