import { SVG, Path, Rect } from '@wordpress/components';

type Props = {
	isActive?: boolean;
};

export default function DeveloperModeIllustration( { isActive = false }: Props ) {
	if ( isActive ) {
		// Active state: vibrant blue terminal with code
		return (
			<SVG
				width="24"
				height="24"
				viewBox="0 0 24 24"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
				aria-hidden="true"
			>
				{ /* Terminal background */ }
				<Rect x="2" y="4" width="20" height="16" rx="2" fill="#3858E9" />
				{ /* Terminal dots */ }
				<circle cx="5.5" cy="7" r="1" fill="rgba(255, 255, 255, 0.6)" />
				<circle cx="8.5" cy="7" r="1" fill="rgba(255, 255, 255, 0.6)" />
				<circle cx="11.5" cy="7" r="1" fill="rgba(255, 255, 255, 0.6)" />
				{ /* Code brackets </> */ }
				<Path
					d="M7 14L5 12L7 10"
					stroke="white"
					strokeWidth="1.5"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<Path
					d="M17 10L19 12L17 14"
					stroke="white"
					strokeWidth="1.5"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<Path d="M10.5 15L13.5 9" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
			</SVG>
		);
	}

	// Inactive state: muted gray terminal
	return (
		<SVG
			width="24"
			height="24"
			viewBox="0 0 24 24"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			aria-hidden="true"
		>
			{ /* Terminal background */ }
			<Rect
				x="2"
				y="4"
				width="20"
				height="16"
				rx="2"
				fill="none"
				stroke="#949494"
				strokeWidth="1.5"
			/>
			{ /* Terminal dots */ }
			<circle cx="5.5" cy="7" r="1" fill="#949494" />
			<circle cx="8.5" cy="7" r="1" fill="#949494" />
			<circle cx="11.5" cy="7" r="1" fill="#949494" />
			{ /* Code brackets </> */ }
			<Path
				d="M7 14L5 12L7 10"
				stroke="#949494"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<Path
				d="M17 10L19 12L17 14"
				stroke="#949494"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<Path d="M10.5 15L13.5 9" stroke="#949494" strokeWidth="1.5" strokeLinecap="round" />
		</SVG>
	);
}
