import { trackEvent } from '@src/util/tracking';

export interface FormTracker {
	trackFieldEntered: ( fieldName: string ) => void;
	trackFormSubmit: () => void;
	trackSubmitErrors: ( fields: string[] ) => void;
}

export class MatomoFormTracker implements FormTracker {
	private readonly formName: string;

	public constructor( formName: string ) {
		this.formName = formName;
	}

	trackFieldEntered( fieldName: string ): void {
		trackEvent( this.formName, 'field-entered', fieldName );
	}

	trackFormSubmit(): void {
		trackEvent( this.formName, 'submit' );
	}

	trackSubmitErrors( fields: string[] ): void {
		fields.forEach( field => trackEvent( this.formName, 'submit-error', field ) );
	}
}
