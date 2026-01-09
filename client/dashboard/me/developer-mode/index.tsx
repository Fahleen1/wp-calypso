import { userSettingsMutation, userSettingsQuery } from '@automattic/api-queries';
import { useMutation, useSuspenseQuery } from '@tanstack/react-query';
import {
	__experimentalVStack as VStack,
	__experimentalHStack as HStack,
	__experimentalText as Text,
	FormToggle,
	VisuallyHidden,
} from '@wordpress/components';
import { useDispatch } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { store as noticesStore } from '@wordpress/notices';
import { Card, CardBody } from '../../components/card';
import DeveloperModeIllustration from './illustration';

import './style.scss';

export default function DeveloperModeSection() {
	const { data: userSettings } = useSuspenseQuery( userSettingsQuery() );
	const mutation = useMutation( userSettingsMutation() );
	const { createSuccessNotice, createErrorNotice } = useDispatch( noticesStore );

	const isDevAccount = userSettings?.is_dev_account ?? false;

	const handleToggle = () => {
		const newValue = ! isDevAccount;
		mutation.mutate(
			{ is_dev_account: newValue },
			{
				onSuccess: () => {
					createSuccessNotice(
						newValue ? __( 'Developer mode enabled.' ) : __( 'Developer mode disabled.' ),
						{ type: 'snackbar' }
					);
				},
				onError: ( error: Error ) => {
					createErrorNotice(
						error.message ||
							( newValue
								? __( 'Failed to enable developer mode.' )
								: __( 'Failed to disable developer mode.' ) ),
						{ type: 'snackbar' }
					);
				},
			}
		);
	};

	const toggleId = 'developer-mode-toggle';

	return (
		<Card className="developer-mode-section">
			<CardBody>
				<HStack alignment="center" spacing={ 4 } justify="flex-start">
					<span className="developer-mode-section__decoration">
						<DeveloperModeIllustration isActive={ isDevAccount } />
					</span>
					<VStack spacing={ 1 } className="developer-mode-section__content">
						<Text as="label" htmlFor={ toggleId } weight={ 500 } lineHeight="20px">
							{ __( 'Developer mode' ) }
						</Text>
						<Text variant="muted" lineHeight="20px">
							{ __( 'Opt in to previews of new developer-focused features and tools.' ) }
						</Text>
					</VStack>
					<span className="developer-mode-section__toggle">
						<VisuallyHidden as="label" htmlFor={ toggleId }>
							{ __( 'Toggle developer mode' ) }
						</VisuallyHidden>
						<FormToggle
							id={ toggleId }
							checked={ isDevAccount }
							onChange={ handleToggle }
							disabled={ mutation.isPending }
						/>
					</span>
				</HStack>
			</CardBody>
		</Card>
	);
}
