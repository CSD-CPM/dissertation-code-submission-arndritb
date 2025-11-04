import { Injectable, inject } from '@angular/core';
import {
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  user,
} from '@angular/fire/auth';
import {
  Firestore,
  doc,
  setDoc,
  serverTimestamp,
} from '@angular/fire/firestore';
import { map } from 'rxjs';
import { AppAuthService } from '../auth/auth.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  private fs = inject(Firestore);
  private appAuth = inject(AppAuthService);

  user$ = user(this.auth);
  isLoggedIn$ = this.user$.pipe(map((u) => !!u));

  async register(email: string, password: string) {
    console.log('🔐 AuthService.register() called');
    console.log('📧 Email:', email);
    console.log('🔗 Auth emulator config:', this.auth.config);
    console.log('🌐 Auth app:', this.auth.app);

    const normalizedEmail = email.trim();
    console.log('📧 Normalized email:', normalizedEmail);

    let cred;
    try {
      console.log('🚀 Attempting createUserWithEmailAndPassword...');
      cred = await createUserWithEmailAndPassword(
        this.auth,
        normalizedEmail,
        password,
      );
      console.log('✅ User creation successful:', cred.user.uid);
    } catch (error: any) {
      console.error('❌ createUserWithEmailAndPassword failed:');
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('Full error:', error);
      throw error;
    }

    try {
      console.log('📝 Creating user profile in Firestore...');
      await Promise.race([
        setDoc(doc(this.fs, `users/${cred.user.uid}`), {
          email: normalizedEmail,
          createdAt: serverTimestamp(),
          displayName: cred.user.displayName ?? null,
          photoURL: cred.user.photoURL ?? null,

          newThing: 'new',
          xp: 0,
          badges: [],

          role: 'user',
          preferences: {
            theme: 'dark',
            language: 'en',
          },
          lastLogin: null,
        }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Firestore timeout')), 10000),
        ),
      ]);
      console.log('✅ User profile created successfully');
    } catch (error) {
      console.error('❌ Failed to create user profile:', error);
    }

    try {
      console.log('📧 Sending verification email...');
      await this.appAuth.sendVerification(cred.user);
      console.log('✅ Verification email sent');
    } catch (error) {
      console.error('❌ Failed to send verification email:', error);
    }

    return cred.user;
  }

  login(email: string, password: string) {
    return signInWithEmailAndPassword(this.auth, email, password);
  }

  logout() {
    return signOut(this.auth);
  }
}
