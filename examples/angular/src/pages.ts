import { Component, signal } from '@angular/core';
import { ProductCard } from './product-card';

@Component({
  selector: 'app-shop', standalone: true, imports: [ProductCard],
  template: `
    <h1>Shop</h1>
    <button id="toggle-card" (click)="showCard.set(!showCard())">Show or hide card</button>
    @if (showCard()) { <app-product-card /> }
  `,
})
export class ShopPage { readonly showCard = signal(true); }

@Component({ selector: 'app-about', standalone: true, template: '<h1>About this demo</h1><p>The event log persists across route changes.</p>' })
export class AboutPage {}
