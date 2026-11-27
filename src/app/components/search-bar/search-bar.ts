import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="search-bar-container">
      <span class="search-icon">🔍</span>
      <input
        type="text"
        [placeholder]="placeholder()"
        [ngModel]="query()"
        (ngModelChange)="onQueryChange($event)"
        class="search-input"
      />
      @if (query()) {
        <button type="button" class="clear-btn" (click)="clear()" title="Effacer">✕</button>
      }
    </div>
  `,
  styleUrl: './search-bar.css'
})
export class SearchBarComponent {
  readonly query = input<string>('');
  readonly placeholder = input<string>('Rechercher...');
  readonly searchChange = output<string>();

  onQueryChange(val: string): void {
    this.searchChange.emit(val);
  }

  clear(): void {
    this.searchChange.emit('');
  }
}
