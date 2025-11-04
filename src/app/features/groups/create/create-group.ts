import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { GroupService } from '../../../data/group.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NavigationCommands } from '../../../authentication/constants/navigation';
import { LoadingService } from '../../../ui/loading.service';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-create-group',
  standalone: true,
  imports: [IonicModule, FormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './create-group.html',
  styleUrl: './create-group.css',
})
export class CreateGroup {
  private gs = inject(GroupService);
  private router = inject(Router);
  private L = inject(LoadingService);

  name = '';

  async submit() {
    const name = this.name.trim();
    if (!name) {
      return;
    }

    console.log('🚀 Creating group with name:', name);
    this.L.show();
    try {
      const id = await this.gs.createGroup(name);
      console.log('✅ Group created successfully with ID:', id);
      await this.router.navigate(NavigationCommands.group(id) as any);
    } catch (error) {
      console.error('❌ Error creating group:', error);
      alert('Failed to create group: ' + (error as Error).message);
    } finally {
      this.L.hide();
    }
  }
}
