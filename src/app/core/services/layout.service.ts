import { computed, Injectable, Signal, signal } from "@angular/core";
@Injectable({
    providedIn: 'root'
})
export class LayoutService {

    /**
     * Private writable signal
     */
    private readonly _sidebarCollapsed = signal(false);

    /**
     * Public readonly signal
     */
    readonly sidebarCollapsed: Signal<boolean> = this._sidebarCollapsed.asReadonly();
    readonly isSidebarExpanded = computed(() => !this.sidebarCollapsed());
    /**
     * Toggle Sidebar
     */
    toggleSidebar(): void {
        this._sidebarCollapsed.update(value => !value);
    }

    /**
     * Collapse Sidebar
     */
    collapseSidebar(): void {
        this._sidebarCollapsed.set(true);
    }

    /**
     * Expand Sidebar
     */
    expandSidebar(): void {
        this._sidebarCollapsed.set(false);
    }

}