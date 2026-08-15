import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { ProviderProfileDto, ProviderProfileUpdateDto } from '../../../core/models/provider-profile.model';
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

    protected readonly profile = signal<ProviderProfileDto | null>(null);
    protected readonly loading = signal(false);
    protected readonly saving = signal(false);
    protected readonly editMode = signal(false);
    protected readonly imagePreview = signal<string | null>(null);

    protected readonly profileForm = this.fb.group({
        fullName: ['', [Validators.required]],
        phone: ['', [Validators.required]],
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

    protected loadProfile(): void {
        this.loading.set(true);

        this.providerProfileService.getProfile().subscribe({
            next: (response) => {
                if (response.success) {
                    this.profile.set(response.data);
                    this.patchForm(response.data);
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to load provider profile.'
                );
            },
            complete: () => {
                this.loading.set(false);
            }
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

    protected saveProfile(): void {
        if (this.profileForm.invalid) {
            this.profileForm.markAllAsTouched();
            return;
        }

        const formValue = this.profileForm.getRawValue();
        const payload: ProviderProfileUpdateDto = {
            fullName: formValue.fullName?.trim() ?? '',
            phone: formValue.phone?.trim() ?? '',
            address: formValue.address?.trim() || null,
            experience: formValue.experience,
            description: formValue.description?.trim() || null,
            profileImage: formValue.profileImage || null
        };

        this.saving.set(true);

        this.providerProfileService.updateProfile(payload).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success(response.message);
                    this.editMode.set(false);
                    this.loadProfile();
                    return;
                }

                this.toastService.error(response.message);
            },
            error: (error) => {
                this.toastService.error(
                    error.error?.message || 'Unable to update provider profile.'
                );
            },
            complete: () => {
                this.saving.set(false);
            }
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

        this.profileForm.reset({
            fullName: profile.fullName,
            phone: profile.phone,
            address: profile.address ?? '',
            experience: profile.experience ?? null,
            description: profile.description ?? '',
            profileImage: profile.profileImage ?? null
        });
    }
}
