import { provideZonelessChangeDetection, isDevMode } from '@angular/core';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { provideAuth, getAuth, connectAuthEmulator } from '@angular/fire/auth';
import {
  provideFirestore,
  getFirestore,
  connectFirestoreEmulator,
} from '@angular/fire/firestore';
import {
  provideStorage,
  getStorage,
  connectStorageEmulator,
} from '@angular/fire/storage';
import { environment } from './environments/environment';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  connectDatabaseEmulator,
  getDatabase,
  provideDatabase,
} from '@angular/fire/database';
import { provideServiceWorker } from '@angular/service-worker';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { defineCustomElements } from '@ionic/core/loader';
import { addIcons } from 'ionicons';
import { personAddOutline, warningOutline, logInOutline } from 'ionicons/icons';

addIcons({
  'person-add-outline': personAddOutline,
  'warning-outline': warningOutline,
  'log-in-outline': logInOutline,
});

async function testEmulatorConnectivity() {
  console.log('🔍 Testing emulator connectivity...');

  const isWebBrowser =
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    !(window as any).Capacitor;

  const testUrls = isWebBrowser
    ? ['http:
    : [
        'http:
        'http:
        'http:
      ];

  console.log(
    '🔍 Platform detected:',
    isWebBrowser ? 'Web Browser' : 'Mobile App',
  );

  for (const url of testUrls) {
    try {
      console.log(`🔍 Testing connection to: ${url}`);
      const response = await fetch(url, {
        method: 'GET',
        mode: 'no-cors',
      });
      console.log(`✅ ${url} - Response status:`, response.status);
    } catch (error) {
      console.error(`❌ ${url} - Connection failed:`, error);
    }
  }
}

if (typeof window !== 'undefined') {
  defineCustomElements(window);

  if (environment.useEmulators) {
    setTimeout(() => {
      testEmulatorConnectivity();
    }, 2000);
  }
}

bootstrapApplication(AppComponent, {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideIonicAngular(),
    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideAuth(() => {
      console.log('🔧 Setting up Firebase Auth...');
      const auth = getAuth();
      console.log('🔧 Auth instance created:', auth);

      if (environment.useEmulators) {
        console.log('🔧 Environment useEmulators:', environment.useEmulators);

        const isWebBrowser =
          typeof window !== 'undefined' &&
          window.location.hostname !== 'localhost' &&
          !(window as any).Capacitor;

        console.log(
          '🔧 Platform detected:',
          isWebBrowser ? 'Web Browser' : 'Mobile App',
        );

        let emulatorHost = 'localhost';
        if (!isWebBrowser) {
          emulatorHost = '10.0.2.2';
        }

        const authUrl = `http:
        console.log('🔧 Connecting to Auth emulator at:', authUrl);

        setTimeout(() => {
          try {
            connectAuthEmulator(auth, authUrl, {
              disableWarnings: true,
            });
            console.log('✅ Auth emulator connected successfully');
          } catch (error) {
            console.error('❌ Failed to connect to Auth emulator:', error);
            console.error('❌ Auth URL attempted:', authUrl);

            if (!isWebBrowser) {
              const fallbackUrls = [
                'http:
                'http:
              ];

              for (const fallbackUrl of fallbackUrls) {
                try {
                  console.log('🔧 Trying fallback URL:', fallbackUrl);
                  connectAuthEmulator(auth, fallbackUrl, {
                    disableWarnings: true,
                  });
                  console.log(
                    '✅ Auth emulator connected via fallback:',
                    fallbackUrl,
                  );
                  break;
                } catch (fallbackError) {
                  console.error(
                    '❌ Fallback failed:',
                    fallbackUrl,
                    fallbackError,
                  );
                }
              }
            }
          }
        }, 1000);
      } else {
        console.log('🔧 Using production Firebase Auth');
      }

      return auth;
    }),
    provideFirestore(() => {
      const db = getFirestore();
      if (environment.useEmulators) {
        const isWebBrowser =
          typeof window !== 'undefined' &&
          window.location.hostname !== 'localhost' &&
          !(window as any).Capacitor;
        const emulatorHost = isWebBrowser ? 'localhost' : '10.0.2.2';
        connectFirestoreEmulator(db, emulatorHost, 8080);
      }
      return db;
    }),
    provideStorage(() => {
      const storage = getStorage();
      if (environment.useEmulators) {
        const isWebBrowser =
          typeof window !== 'undefined' &&
          window.location.hostname !== 'localhost' &&
          !(window as any).Capacitor;
        const emulatorHost = isWebBrowser ? 'localhost' : '10.0.2.2';
        connectStorageEmulator(storage, emulatorHost, 9199);
      }
      return storage;
    }),
    provideDatabase(() => {
      const db = getDatabase();
      if (environment.useEmulators) {
        const isWebBrowser =
          typeof window !== 'undefined' &&
          window.location.hostname !== 'localhost' &&
          !(window as any).Capacitor;
        const emulatorHost = isWebBrowser ? 'localhost' : '10.0.2.2';
        connectDatabaseEmulator(db, emulatorHost, 9000);
      }
      return db;
    }),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
}).catch(console.error);
