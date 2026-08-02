import { Component, Input, input } from "@angular/core";
import { CommonModule } from "@angular/common";
@Component({
    selector: 'app-rating',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './rating.component.html',
    styleUrl: './rating.component.scss'
})
export class RatingComponent {
    @Input() rating = 0;
    @Input() maxStars = 5;
    @Input() showValue = true;
    get stars(): boolean[] {

        return Array.from(
            { length: this.maxStars },
            (_, index) => index < Math.round(this.rating)
        );

    }
}