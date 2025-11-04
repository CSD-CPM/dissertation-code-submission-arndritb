import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal } from '@angular/core';
import { AuthService } from '../../../authentication/auth.service';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NavigationCommands } from '../../../authentication/constants/navigation';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonItem,
  IonInput,
  IonLabel,
  IonList,
  IonRow,
  IonSpinner,
  IonText
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonSpinner,
    IonText,
    FormsModule,
    RouterLink
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './registration.html',
  styleUrl: './registration.css'
})
export class Registration {
  #auth = inject(AuthService);
  #router = inject(Router);
  email = '';
  password = '';
  err = '';
  loading = signal(false);

  async submit() {
    console.log('🎯 Registration form submitted');
    console.log('📧 Email:', this.email);
    console.log('🔒 Password length:', this.password.length);
    
    if (this.loading()) {
      console.log('⏳ Already loading, skipping...');
      return;
    }
    
    this.err = '';
    this.loading.set(true);
    
    try {
      const email = this.email.trim();
      console.log('🚀 Calling AuthService.register...');
      
      await this.#auth.register(email, this.password);
      console.log('✅ Registration successful, navigating...');
      
      await this.#router.navigate(NavigationCommands.verify as any, {
        queryParams: { from: 'signup', email: email || undefined },
      });
      console.log('✅ Navigation completed');
      
    } catch (e: any) {
      console.error('❌ Registration failed:');
      console.error('Error:', e);
      console.error('Error code:', e?.code);
      console.error('Error message:', e?.message);
      
      this.err = e?.message ?? String(e);
      console.log('📝 Error message set to:', this.err);
    } finally {
      this.loading.set(false);
      console.log('🏁 Registration process completed');
    }
  }
}
