import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-group-section-nav',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <div class="nav-scroll">
      <button
        type="button"
        [routerLink]="['/', 'p', 'g', groupId]"
        routerLinkActive="bg-indigo-600 text-white border-indigo-600 hover:text-white"
        [routerLinkActiveOptions]="{ exact: true }"
        class="group-nav-button"
      >
        Chat
      </button>
      <button
        type="button"
        [routerLink]="['/', 'p', 'g', groupId, 'tasks']"
        routerLinkActive="bg-indigo-600 text-white border-indigo-600 hover:text-white"
        class="group-nav-button"
      >
        Tasks
      </button>
      <button
        type="button"
        [routerLink]="['/', 'p', 'g', groupId, 'members']"
        routerLinkActive="bg-indigo-600 text-white border-indigo-600 hover:text-white"
        class="group-nav-button"
      >
        Members
      </button>
      <button
        type="button"
        [routerLink]="['/', 'p', 'g', groupId, 'files']"
        routerLinkActive="bg-indigo-600 text-white border-indigo-600 hover:text-white"
        class="group-nav-button"
      >
        Files
      </button>
      <button
        type="button"
        [routerLink]="['/', 'p', 'g', groupId, 'notes']"
        routerLinkActive="bg-indigo-600 text-white border-indigo-600 hover:text-white"
        class="group-nav-button"
      >
        Notes
      </button>
      <button
        type="button"
        [routerLink]="['/', 'p', 'g', groupId, 'search']"
        routerLinkActive="bg-indigo-600 text-white border-indigo-600 hover:text-white"
        class="group-nav-button"
      >
        Search
      </button>
      <button
        type="button"
        [routerLink]="['/', 'p', 'g', groupId, 'leaderboard']"
        routerLinkActive="bg-indigo-600 text-white border-indigo-600 hover:text-white"
        class="group-nav-button"
      >
        Leaderboard
      </button>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .nav-scroll {
        display: flex;
        gap: 0.5rem;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
        padding: 0.25rem 0.25rem;
        margin: 0 -0.25rem;
        white-space: nowrap;
      }
      .nav-scroll::-webkit-scrollbar {
        display: none;
      }
      .group-nav-button {
        display: inline-flex;
        flex: 0 0 auto;
        align-items: center;
        gap: 0.5rem;
        border-radius: 0.75rem;
        border: 1px solid rgb(226 232 240);
        background: #fff;
        padding: 0.5rem 0.75rem;
        font-size: 0.875rem;
        font-weight: 500;
        color: rgb(71 85 105);
        transition: all 0.2s ease;
        cursor: pointer;
        text-decoration: none;
      }

      .group-nav-button:hover:not(.bg-indigo-600) {
        border-color: rgb(129 140 248);
        color: rgb(79 70 229);
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }

      .group-nav-button.bg-indigo-600 {
        background: linear-gradient(
          135deg,
          rgb(79 70 229),
          rgb(99 102 241)
        ) !important;
        border-color: rgb(79 70 229) !important;
        color: white !important;
        box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
        transform: translateY(-1px);
      }

      .group-nav-button.bg-indigo-600:hover {
        background: linear-gradient(
          135deg,
          rgb(67 56 202),
          rgb(79 70 229)
        ) !important;
        border-color: rgb(67 56 202) !important;
        color: white !important;
        transform: translateY(-2px);
        box-shadow: 0 6px 16px rgba(79, 70, 229, 0.4);
      }
    `,
  ],
})
export class GroupSectionNavComponent {
  @Input({ required: true }) groupId!: string;
}
