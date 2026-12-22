import { MutationPayload, Store } from 'vuex';
import { Validity } from '@src/view_models/Validity';
import { FormTracker } from '@src/util/FormTracker';

export const trackFormErrorPlugin = ( store: Store<any>, storeName: string, formTracker: FormTracker ) => {
	const trackedErrors = [];

	store.subscribe( ( mutation: MutationPayload, mutatedState: any ) => {

		if ( mutation.type !== ( storeName + '/VALIDATE_INPUT' ) ) {
			return;
		}

		// We don't track when the field is empty because this happens when
		// a donor focuses then blurs a field without entering any data
		if ( mutation.payload.value === '' ) {
			return;
		}

		const currentFormFieldName = mutation.payload.name;

		// We only track an error once
		if ( trackedErrors.includes( currentFormFieldName ) ) {
			return;
		}

		if ( mutatedState[ storeName ].validity[ currentFormFieldName ] === Validity.INVALID ) {
			formTracker.trackFieldError( currentFormFieldName );
			trackedErrors.push( currentFormFieldName );
		}
	} );
};

export function createTrackFormErrorsPlugin( storeName: string, formTracker: FormTracker ) {
	return ( store: Store<any> ) => {
		return trackFormErrorPlugin( store, storeName, formTracker );
	};
}
