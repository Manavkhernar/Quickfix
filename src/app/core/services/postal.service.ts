import { HttpBackend, HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface PostOffice {
    Name: string;
    Description?: string | null;
    BranchType?: string;
    DeliveryStatus?: string;
    Circle?: string;
    District: string;
    Division?: string;
    Region?: string;
    Block?: string;
    State: string;
    Country: string;
    Pincode: string;
}

export interface PostalApiResponse {
    Message: string;
    Status: string;
    PostOffice: PostOffice[] | null;
}

@Injectable({
    providedIn: 'root'
})
export class PostalService {
    private readonly http: HttpClient;
    private readonly baseUrl = 'https://api.postalpincode.in/pincode';

    constructor(handler: HttpBackend) {
        this.http = new HttpClient(handler);
    }

    lookupPincode(pincode: string | number): Observable<PostalApiResponse[]> {
        return this.http.get<PostalApiResponse[]>(`${this.baseUrl}/${pincode}`);
    }
}
