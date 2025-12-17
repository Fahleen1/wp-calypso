import config from '@automattic/calypso-config';
import { useAppContext } from '../app/context';
import { isDashboardBackport } from './is-dashboard-backport';

/**
 * Dashboard type identifier used in redirect parameters.
 */
export type DashboardType = 'v2' | 'ciab';

/**
 * This function returns all the origins for the dashboard.
 */
export function dashboardOrigins(): string[] {
	return [ 'http://my.localhost:3000', 'https://my.wordpress.com' ];
}

/**
 * This function essentially returns `https://wordpress.com${ path }`.
 *
 * However, the hostname is configurable in the `wpcom_url` key, so that
 * we can point to different hostname in different environments.
 *
 * For example, the value is set to `calypso.localhost:3000` in `config/dashboard-development.json`,
 * so that the link points to the local Calypso dev server.
 */
export function wpcomLink( path: string ) {
	return new URL( path, config( 'wpcom_url' ) ).href;
}

/**
 * This function returns the link to the dashboard.
 */
export function dashboardLink( path: string = '' ) {
	if ( config( 'env' ) === 'development' ) {
		return new URL( path, 'http://my.localhost:3000' ).href;
	}

	return new URL( path, 'https://my.wordpress.com' ).href;
}

/**
 * This function returns the link to the dashboard, with backport support.
 */
export function dashboardLinkWithBackport( path: string = '' ) {
	if ( isDashboardBackport() ) {
		return path;
	}

	return dashboardLink( path );
}

/**
 * This function returns the redirect link back to the dashboard.
 */
export function redirectToDashboardLink( {
	supportBackport,
}: {
	supportBackport?: boolean;
} = {} ) {
	const url = window.location.href.replace( window.location.origin, '' );
	return supportBackport ? dashboardLinkWithBackport( url ) : dashboardLink( url );
}

/**
 * This function returns the link to the reauth page.
 *
 * Currently, the dashboard run in either Calypso or Dashboard environment. When it comes to the redirect URL:
 * - For Calypso, the reauth page is hosted on the same origin so we use window.location.pathname.
 * - For Dashboard, the reauth page isn't hosted on the same origin so we use window.location.href.
 */
export function reauthRequiredLink() {
	const wpcomUrl = String( config( 'wpcom_url' ) ?? '' );
	const isSameOrigin = wpcomUrl.startsWith( window.location.origin );
	const currentPath = isSameOrigin ? window.location.pathname : window.location.href;

	return `${ wpcomUrl }/me/reauth-required?redirect_to=${ encodeURIComponent( currentPath ) }`;
}

/**
 * Returns the current dashboard type based on the URL path.
 */
export function getDashboardType(): DashboardType {
	const pathname = window?.location?.pathname ?? '';
	if ( pathname.startsWith( '/ciab' ) ) {
		return 'ciab';
	}
	return 'v2';
}

/**
 * Returns the current path without the dashboard basePath prefix.
 */
function getCurrentPathWithoutBasePath(): string {
	const fullPath = window.location.pathname + window.location.search + window.location.hash;
	const dashboardType = getDashboardType();
	const basePath = dashboardType === 'ciab' ? '/ciab' : '/v2';

	if ( fullPath.startsWith( basePath ) ) {
		return fullPath.slice( basePath.length ) || '/sites';
	}
	return fullPath;
}

/**
 * Creates redirect query parameters that properly encode the dashboard type
 * and path for use in external flows (checkout, stepper, etc.).
 * @param path    - The path within the dashboard (e.g., '/sites/example.com/domains').
 *                  If not provided, uses current path without the basePath prefix.
 * @param options - Options object.
 * @param options.supportBackport - If true, returns path as-is in backport mode.
 * @returns Object with dashboard and redirect_to params, or just redirect_to in backport mode.
 */
export function createDashboardRedirectParams(
	path?: string,
	options: { supportBackport?: boolean } = {}
): { dashboard?: DashboardType; redirect_to: string } {
	// In backport mode, return path as-is for backwards compatibility
	if ( options.supportBackport && isDashboardBackport() ) {
		const currentPath = path ?? window.location.href.replace( window.location.origin, '' );
		return { redirect_to: currentPath };
	}

	// Determine dashboard type from current basePath
	const dashboardType = getDashboardType();

	// Get path portion (strip basePath prefix if present)
	const pathWithoutBase = path ?? getCurrentPathWithoutBasePath();

	return {
		dashboard: dashboardType,
		redirect_to: pathWithoutBase,
	};
}

/**
 * Builds a full dashboard redirect URL from the dashboard and redirect_to query params.
 * Used by external flows (checkout, stepper) to redirect back to the correct dashboard.
 *
 * This function handles backwards compatibility:
 * - If `dashboard` param is present, uses it to determine the base path.
 * - If `dashboard` param is missing, uses redirect_to as-is (legacy behavior).
 * @param params              - Object containing dashboard and redirect_to from URL query.
 * @param params.dashboard    - The dashboard type ('v2' or 'ciab').
 * @param params.redirect_to  - The path to redirect to within the dashboard.
 * @returns Full redirect URL.
 */
export function buildDashboardRedirectUrl( params: {
	dashboard?: string;
	redirect_to?: string;
} ): string {
	const { dashboard, redirect_to } = params;

	// Backwards compatibility: if no dashboard param, use redirect_to as-is
	if ( ! dashboard && redirect_to ) {
		return redirect_to;
	}

	// If no redirect_to, default to /sites
	const path = redirect_to || '/sites';

	// Build base URL based on dashboard type.
	// For v2 dashboard in development, don't add /v2 prefix because
	// my.localhost uses '/' as basePath (see app-dotcom/index.tsx).
	// In production, my.wordpress.com also uses '/' as basePath.
	const basePath = dashboard === 'ciab' ? '/ciab' : '';

	// Return the full URL with origin
	return dashboardLink( `${ basePath }${ path }` );
}

/**
 * Hook that creates redirect parameters using the current app context.
 * Preferred over createDashboardRedirectParams() when used within dashboard components.
 * @param path - Optional path override. If not provided, uses current location path.
 * @returns Object with dashboard and redirect_to params.
 */
export function useDashboardRedirectParams( path?: string ): {
	dashboard: DashboardType;
	redirect_to: string;
} {
	const { basePath } = useAppContext();

	const dashboardType: DashboardType = basePath === '/ciab' ? 'ciab' : 'v2';

	const pathWithoutBase =
		path ??
		( () => {
			const fullPath = window.location.pathname + window.location.search + window.location.hash;
			if ( fullPath.startsWith( basePath ) ) {
				return fullPath.slice( basePath.length ) || '/sites';
			}
			return fullPath;
		} )();

	return {
		dashboard: dashboardType,
		redirect_to: pathWithoutBase,
	};
}
