import { Component } from "@angular/core";
import { NgxSpinnerModule } from "ngx-spinner";
@Component({
    selector: 'app-loader',
    standalone: true,
    imports: [NgxSpinnerModule],
    templateUrl: './loader.component.html',
    styleUrl: './loader.component.scss'
})
export class LoaderComponent {

}