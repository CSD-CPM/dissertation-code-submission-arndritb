import {Component} from '@angular/core';
import {CommonModule, DatePipe} from '@angular/common';

@Component({
  selector: 'app-note-component',
  imports: [
    CommonModule,
    DatePipe
  ],
  templateUrl: './note-component.html',
  styleUrl: './note-component.css'
})
export class NoteComponent {
}
