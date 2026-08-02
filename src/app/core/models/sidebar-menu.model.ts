export interface SidebarMenu {

    /**
     * Unique identifier
     */
    id: string;

    /**
     * Menu display text
     */
    title: string;

    /**
     * Bootstrap icon class
     * Example:
     * bi bi-speedometer2
     */
    icon: string;

    /**
     * Angular route
     */
    route: string;

    /**
     * Child menus
     */
    children?: SidebarMenu[];

    /**
     * Notification badge count
     */
    badge?: number;

    /**
     * Visibility flag
     */
    visible?: boolean;
    roles?: string[];

}