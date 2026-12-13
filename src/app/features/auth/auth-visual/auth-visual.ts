import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-auth-visual',
  imports: [RouterLink],
  templateUrl: './auth-visual.html',
  styleUrl: './auth-visual.scss'
})
export class AuthVisual {
  @Input() eyebrow = '';
  @Input() heading = '';
  @Input() highlight = '';
  @Input() description = '';
}
