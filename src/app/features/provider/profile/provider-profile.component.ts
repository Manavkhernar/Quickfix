import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';

import { ProviderProfileDto, ProviderProfileUpdateDto } from '../../../core/models/provider-profile.model';
import { PostalService } from '../../../core/services/postal.service';
import { ProviderProfileService } from '../../../core/services/provider-profile.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
    selector: 'app-provider-profile',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule
    ],
    templateUrl: './provider-profile.component.html',
    styleUrl: './provider-profile.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProviderProfileComponent implements OnInit {

    private readonly fb = inject(FormBuilder);
    private readonly postalService = inject(PostalService);

    protected readonly profile = signal<ProviderProfileDto | null>(null);
    protected readonly loading = signal(false);
    protected readonly saving = signal(false);
    protected readonly editMode = signal(false);
    protected readonly imagePreview = signal<string | null>(null);
    protected readonly areas = signal<string[]>([]);
    protected readonly isLoadingPincode = signal(false);

    protected readonly profileForm = this.fb.group({
        fullName: ['', [Validators.required]],
        phone: ['', [Validators.required]],
        pincode: [null as number | null, [Validators.pattern('^[1-9][0-9]{5}$')]],
        area: [''],
        city: [''],
        state: [''],
        country: [''],
        address: [''],
        experience: [null as number | null, [Validators.min(0)]],
        description: ['', [Validators.maxLength(500)]],
        profileImage: [null as string | null]
    });

    constructor(
        private readonly providerProfileService: ProviderProfileService,
        private readonly toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.loadProfile();
    }

    protected loadProfile(forceRefresh = false): void {
        this.loading.set(true);

        this.providerProfileService.getProfile({ forceRefresh }).pipe(
            finalize(() => this.loading.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.profile.set(response.data);
                    this.patchForm(response.data);
                    this.providerProfileService.notifyProfileUpdated(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
        });
    }

    protected startEdit(): void {
        const currentProfile = this.profile();

        if (!currentProfile) {
            return;
        }

        this.patchForm(currentProfile);
        this.editMode.set(true);
    }

    protected cancelEdit(): void {
        const currentProfile = this.profile();

        if (currentProfile) {
            this.patchForm(currentProfile);
        }

        this.editMode.set(false);
    }

    protected onPincodeInput(event: Event): void {
        const input = event.target as HTMLInputElement;
        const rawValue = input.value?.trim() ?? '';

        if (rawValue.length === 6 && /^[1-9][0-9]{5}$/.test(rawValue)) {
            this.isLoadingPincode.set(true);
            this.postalService.lookupPincode(rawValue).subscribe({
                next: (responses) => {
                    const result = responses?.[0];
                    if (result && result.Status === 'Success' && result.PostOffice && result.PostOffice.length > 0) {
                        const uniqueAreas = Array.from(
                            new Set(result.PostOffice.map(po => po.Name).filter((name): name is string => Boolean(name)))
                        ).sort();

                        this.areas.set(uniqueAreas);
                        const firstPo = result.PostOffice[0];

                        this.profileForm.patchValue({
                            city: firstPo.District || '',
                            state: firstPo.State || '',
                            country: firstPo.Country || 'India',
                            area: uniqueAreas.length === 1 ? uniqueAreas[0] : (this.profileForm.controls.area.value || '')
                        });

                        this.toastService.success('PIN code details fetched successfully.');
                    } else {
                        this.areas.set([]);
                        this.profileForm.patchValue({
                            area: '',
                            city: '',
                            state: '',
                            country: ''
                        });
                        this.toastService.error(result?.Message || 'Invalid PIN code or no records found.');
                    }
                },
                error: () => {
                    this.areas.set([]);
                    this.profileForm.patchValue({
                        area: '',
                        city: '',
                        state: '',
                        country: ''
                    });
                    this.toastService.error('Failed to lookup PIN code details.');
                    this.isLoadingPincode.set(false);
                },
                complete: () => {
                    this.isLoadingPincode.set(false);
                }
            });
        } else if (rawValue.length < 6) {
            this.areas.set([]);
            this.profileForm.patchValue({
                area: '',
                city: '',
                state: '',
                country: ''
            });
        }
    }

    protected saveProfile(): void {
        if (this.profileForm.invalid) {
            this.profileForm.markAllAsTouched();
            return;
        }

        const formValue = this.profileForm.getRawValue();
        const payload: ProviderProfileUpdateDto = {
            fullName: formValue.fullName?.trim() ?? '',
            phone: formValue.phone?.trim() ?? '',
            pincode: formValue.pincode ? Number(formValue.pincode) : null,
            area: formValue.area?.trim() || null,
            city: formValue.city?.trim() || null,
            state: formValue.state?.trim() || null,
            country: formValue.country?.trim() || null,
            address: formValue.address?.trim() || null,
            experience: formValue.experience,
            description: formValue.description?.trim() || null,
            profileImage: formValue.profileImage || null
        };

        this.saving.set(true);

        this.providerProfileService.updateProfile(payload).pipe(
            finalize(() => this.saving.set(false))
        ).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    this.editMode.set(false);
                    this.loadProfile(true);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: () => { }
        });
    }

    protected onImageSelected(event: Event): void {
        if (!this.editMode()) {
            return;
        }

        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];

        if (!file) {
            return;
        }

        if (!file.type.startsWith('image/')) {
            this.toastService.warning('Please select a valid image file.');
            input.value = '';
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            const result = reader.result;

            if (typeof result === 'string') {
                this.imagePreview.set(result);
                this.profileForm.controls.profileImage.setValue(result);
            }
        };

        reader.readAsDataURL(file);
        input.value = '';
    }

    protected removeImage(): void {
        if (!this.editMode()) {
            return;
        }

        this.imagePreview.set(null);
        this.profileForm.controls.profileImage.setValue(null);
    }

    protected initials(): string {
        const name = this.profile()?.fullName || this.profileForm.controls.fullName.value || 'Provider';

        return name
            .split(' ')
            .filter(Boolean)
            .map(part => part.charAt(0))
            .join('')
            .slice(0, 2)
            .toUpperCase();
    }

    protected verificationBadgeClass(value: boolean): string {
        return value ? 'bg-success' : 'bg-warning text-dark';
    }

    protected activeBadgeClass(value: boolean): string {
        return value ? 'bg-success' : 'bg-danger';
    }

    private patchForm(profile: ProviderProfileDto): void {
        this.imagePreview.set(profile.profileImage ?? null);
        if (profile.area) {
            this.areas.set([profile.area]);
        } else {
            this.areas.set([]);
        }

        this.profileForm.reset({
            fullName: profile.fullName,
            phone: profile.phone,
            pincode: profile.pincode ?? null,
            area: profile.area ?? '',
            city: profile.city ?? '',
            state: profile.state ?? '',
            country: profile.country ?? '',
            address: profile.address ?? '',
            experience: profile.experience ?? null,
            description: profile.description ?? '',
            profileImage: profile.profileImage ?? null
        });
    }
}
