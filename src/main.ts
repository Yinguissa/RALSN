import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .then(() => (window as { __hideSplash?: () => void }).__hideSplash?.())
  .catch((err) => {
    console.error(err);
    (window as { __hideSplash?: () => void }).__hideSplash?.();
  });
