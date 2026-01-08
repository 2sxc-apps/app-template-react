// main.tsx
import { StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import App from "./App";
import "./index.css";

const winAny = window as any;

if (!winAny.reactAppRegistry) {
  const registeredApps = new Map<string, any>();
  const activeRoots = new Map<string, Root>();

  winAny.reactAppRegistry = {
    register({ appName }: { appName:  string }) {
      if (registeredApps. has(appName)) {
        console.warn(`App "${appName}" is already registered`);
        return registeredApps.get(appName);
      }

      console.log(`Registering app: ${appName}`);

      const app = {
        init: ({ moduleId }: { moduleId: number }) => {
          const rootKey = `${appName}-${moduleId}`;
          
          if (activeRoots.has(rootKey)) {
            console.warn(`App "${appName}" with moduleId ${moduleId} already initialized`);
            return;
          }

          console.log(`${appName} initialized with moduleId: ${moduleId}`);
          const rootEl = document.getElementById(`root-${moduleId}`);
          
          if (!rootEl) {
            console.error(`No root element found for moduleId ${moduleId}`);
            return;
          }
          
          const root = createRoot(rootEl);
          activeRoots.set(rootKey, root);
          
          root.render(
            <StrictMode>
              <App moduleId={moduleId} />
            </StrictMode>
          );
        },
        
        destroy: ({ moduleId }: { moduleId:  number }) => {
          const rootKey = `${appName}-${moduleId}`;
          const root = activeRoots.get(rootKey);
          
          if (root) {
            root.unmount();
            activeRoots.delete(rootKey);
            console.log(`${appName} with moduleId ${moduleId} destroyed`);
          }
        }
      };

      registeredApps.set(appName, app);
      winAny[appName] = app;
      
      return app;
    },
    
    getRegisteredApps: () => Array.from(registeredApps.keys()),
    getActiveRoots: () => Array.from(activeRoots.keys())
  };
} else {
  console.warn('reactAppRegistry already exists - script may be loaded multiple times');
}