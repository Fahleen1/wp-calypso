import { isEnabled } from '@automattic/calypso-config';
import { formatCurrency } from '@automattic/number-formatters';
import { useTranslate } from 'i18n-calypso';
import { useContext, useMemo } from 'react';
import useProductsQuery from 'calypso/a8c-for-agencies/data/marketplace/use-products-query';
import useWPCOMOwnedSites from 'calypso/a8c-for-agencies/hooks/use-wpcom-owned-sites';
import wpcomBulkOptions from 'calypso/a8c-for-agencies/sections/marketplace/lib/wpcom-bulk-options';
import { calculateTier } from 'calypso/a8c-for-agencies/sections/marketplace/lib/wpcom-bulk-values-utils';
import { MarketplaceTypeContext } from '../context';
import { TermPricingType } from '../types';
import type {
	APIProductFamily,
	APIProductFamilyProduct,
	SelectedLicenseProp,
} from 'calypso/a8c-for-agencies/types/products';

const isTermPricingEnabled = isEnabled( 'a4a-bd-term-pricing' ) && isEnabled( 'a4a-bd-checkout' );

export const useGetProductPricingInfo = ( termPricing?: TermPricingType, currency?: string ) => {
	const translate = useTranslate();
	const { data } = useProductsQuery( true );
	const wpcomProducts = data?.find(
		( product ) => product.slug === 'wpcom-hosting'
	) as unknown as APIProductFamily;
	const options = useMemo(
		() => wpcomBulkOptions( wpcomProducts?.discounts?.tiers ),
		[ wpcomProducts?.discounts?.tiers ]
	);
	const { count } = useWPCOMOwnedSites();
	const { marketplaceType } = useContext( MarketplaceTypeContext );
	const ownedPlans = useMemo( () => {
		// We don't count ownded plans when referring products
		if ( marketplaceType === 'referral' ) {
			return 0;
		}

		return count;
	}, [ count, marketplaceType ] );

	const getProductPricingInfo = (
		product: SelectedLicenseProp | APIProductFamilyProduct,
		quantity: number
	) => {
		const productPrice =
			isTermPricingEnabled && termPricing === 'yearly'
				? product.yearly_price
				: product.monthly_price;

		const termPricingText =
			isTermPricingEnabled && termPricing === 'yearly' ? translate( '/yr' ) : translate( '/mo' );

		const productBundlePrice = productPrice * quantity;

		if ( product.family_slug === 'wpcom-hosting' ) {
			const tier = calculateTier( options, quantity + ownedPlans );
			const discountedCost = productBundlePrice * ( 1 - tier.discount );
			return {
				actualCost: productBundlePrice,
				discountedCost,
				discountPercentage: tier.discount,
				showActualCost: productBundlePrice > discountedCost,
				termPricingText,
				discountedCostFormatted: formatCurrency( discountedCost, currency ?? 'USD' ),
				actualCostFormatted: formatCurrency( productBundlePrice, currency ?? 'USD' ),
				isFree: productBundlePrice === 0,
			};
		}

		const bundle = product?.supported_bundles?.find( ( bundle ) => bundle.quantity === quantity );
		const bundleAmount = bundle && bundle.amount ? bundle.amount.replace( ',', '' ) : '';

		const isDailyPricing = product.price_interval === 'day';

		const actualCost = isDailyPricing ? productBundlePrice / 365 : productBundlePrice;
		const discountedCost = bundle ? parseFloat( bundleAmount ) : productPrice || 0;

		const discountPercentage = discountedCost
			? Math.round( ( ( actualCost - discountedCost ) / actualCost ) * 100 )
			: 100;

		return {
			actualCost,
			discountedCost,
			discountPercentage,
			discountedCostFormatted: formatCurrency( discountedCost, currency ?? 'USD' ),
			actualCostFormatted: formatCurrency( actualCost, currency ?? 'USD' ),
			showActualCost: actualCost > discountedCost,
			termPricingText,
			isFree: actualCost === 0,
		};
	};
	return { getProductPricingInfo };
};

export const useTotalInvoiceValue = ( termPricing?: TermPricingType, currency?: string ) => {
	const translate = useTranslate();

	const { getProductPricingInfo } = useGetProductPricingInfo( termPricing, currency );

	const getTotalInvoiceValue = ( selectedLicenses: SelectedLicenseProp[] ) => {
		// Use the reduce function to calculate the total invoice value
		const totalInvoiceValue = selectedLicenses.reduce(
			( acc, license ) => {
				// Get the pricing information for the current license
				const { actualCost, discountedCost, discountPercentage } = getProductPricingInfo(
					license,
					license.quantity
				);

				// Add the actual cost, discounted cost, and discount percentage to the accumulator
				acc.actualCost += actualCost;
				acc.discountedCost += discountedCost;
				acc.discountPercentage += discountPercentage;
				return acc;
			},
			{
				actualCost: 0,
				discountedCost: 0,
				discountPercentage: 0,
			}
		);

		const totalDiscountedCostFormatted =
			isTermPricingEnabled && termPricing === 'yearly'
				? translate( '%(total)s/yr', {
						args: {
							total: formatCurrency( totalInvoiceValue.discountedCost, currency ?? 'USD' ),
						},
				  } )
				: translate( '%(total)s/mo', {
						args: {
							total: formatCurrency( totalInvoiceValue.discountedCost, currency ?? 'USD' ),
						},
				  } );

		return {
			...totalInvoiceValue,
			totalDiscountedCostFormatted,
		};
	};

	return { getTotalInvoiceValue };
};
