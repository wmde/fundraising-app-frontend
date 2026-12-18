import { MutationPayload, Store } from 'vuex';
import { trackFormValidationErrors } from '@src/util/tracking';
import { Validity } from '@src/view_models/Validity';

export const trackFormErrorPlugin = ( store: Store<any>, formName: string ) => {

	const formNameToStoreNameLookUp: { [key: string]: string } = {
		'donation_form': 'address',
		'membership_application': 'membership_address',
	};
	const storeName = formNameToStoreNameLookUp[ formName ];

	const trackedErrors = [];

	store.subscribe( ( mutation: MutationPayload, mutatedState: any ) => {

		if ( mutation.type !== ( storeName + '/VALIDATE_INPUT' ) ) {
			return;
		}

		// We don't track when the field is empty because this happens when
		// a donor focuses then blurs a field without entering any data
		if ( mutation.payload?.value === '' ) {
			return;
		}

		const currentFormFieldName = mutation.payload.name;

		// We only track an error once
		if ( trackedErrors.includes( currentFormFieldName ) ) {
			return;
		}

		if ( mutatedState[ storeName ].validity[ currentFormFieldName ] === Validity.INVALID ) {
			trackFormValidationErrors( formName, currentFormFieldName );
			trackedErrors.push( currentFormFieldName );
		}
	} );
};

export function createTrackFormErrorsPlugin( formName: string ) {
	return ( store: Store<any> ) => {
		return trackFormErrorPlugin( store, formName );
	};
}
