import { trackEvent } from '@src/util/tracking';

export interface FormTracker {
	trackFieldEntered: ( fieldName: string ) => void;
	trackFieldError: ( fieldName: string ) => void;
	trackFormSubmit: ( formName: string ) => void;
	trackSubmitErrors: ( fields: string[] ) => void;
}

export class MatomoFormTracker implements FormTracker {
	private readonly pageName: string;

	public constructor( pageName: string ) {
		this.pageName = pageName;
	}

	trackFieldEntered( fieldName: string ): void {
		trackEvent( this.pageName, 'field-entered', fieldName );
	}

	trackFieldError( fieldName: string ): void {
		trackEvent( this.pageName, 'field-error', fieldName );
	}

	trackFormSubmit( formName: string ): void {
		trackEvent( this.pageName, 'submit', formName );
	}

	trackSubmitErrors( fields: string[] ): void {
		fields.forEach( field => trackEvent( this.pageName, 'submit-error', field ) );
	}
}
