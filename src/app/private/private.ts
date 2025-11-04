import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  selector: 'app-private',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './private.html',
  styleUrl: './private.css'
})
export class Private {}
