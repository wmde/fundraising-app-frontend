import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import PostalAddressFields from '@src/components/shared/PostalAddressFields.vue';
import countries from '@test/data/countries';
import { addressValidationPatterns } from '@test/data/validation';
import { nextTick } from 'vue';

function newTestProperties( overrides: Object ) {
	return Object.assign(
		{
			showError: {
				salutation: false,
				companyName: false,
				firstName: false,
				lastName: false,
				street: false,
				city: false,
				postcode: false,
				country: false,
			},
			formData: {
				salutation: {
					name: 'salutation',
					value: '',
					pattern: '^(Herr|Frau)$',
					optionalField: false,
				},
				title: {
					name: 'title',
					value: '',
					pattern: '',
					optionalField: true,
				},
				companyName: {
					name: 'companyName',
					value: '',
					pattern: '^.+$',
					optionalField: true,
				},
				firstName: {
					name: 'firstName',
					value: '',
					pattern: '^.+$',
					optionalField: false,
				},
				lastName: {
					name: 'lastName',
					value: '',
					pattern: '^.+$',
					optionalField: false,
				},
				street: {
					name: 'street',
					value: 'Testenhofen Ufer',
					pattern: '^.+$',
					optionalField: false,
				},
				city: {
					name: 'city',
					value: '',
					pattern: '^.+$',
					optionalField: false,
				},
				postcode: {
					name: 'postcode',
					value: '',
					pattern: '^.+$',
					optionalField: false,
				},
				country: {
					name: 'country',
					value: 'DE',
					pattern: '',
					optionalField: false,
				},
			},
			countries: countries,
			postCodeValidation: addressValidationPatterns.postcode,
			countryWasRestored: false,
		},
		overrides
	);
}

describe( 'PostalAddressFields.vue', () => {
	it( 'shows street number warning if street field does not contain numbers', async () => {
		const wrapper = mount( PostalAddressFields, {
			props: newTestProperties( {} ),
			global: {
				provide: {
					formTracker: { trackFieldEntered: vi.fn() },
				},
			},
		} );

		const street = wrapper.find( '#street' );
		await street.setValue( '' );
		await street.trigger( 'blur' );

		expect( wrapper.find( '#street-message' ).exists() ).toBeFalsy();

		await street.setValue( 'Testenhofen Ufer 42' );
		await street.trigger( 'blur' );

		expect( wrapper.find( '#street-message' ).exists() ).toBeFalsy();

		await street.setValue( 'Testenhofen Ufer' );
		await street.trigger( 'blur' );
		await nextTick();

		expect( wrapper.find( '#street-message' ).exists() ).toBeTruthy();
	} );

	it( 'emits field changed event on blur', () => {
		const wrapper = mount( PostalAddressFields, {
				props: newTestProperties( {} ),
				global: {
					provide: {
						formTracker: { trackFieldEntered: vi.fn() },
					},
				},
			} ),
			field = wrapper.find( '#post-code' );

		field.trigger( 'blur' );

		expect( wrapper.emitted( 'field-changed' )[ 0 ] ).toEqual( [ 'postcode' ] );
	} );

	it( 'sets the correct postcode regex on country change', async () => {
		vi.useFakeTimers();
		const props = newTestProperties( {} );
		const wrapper = mount( PostalAddressFields, {
			props,
			global: {
				provide: {
					formTracker: { trackFieldEntered: vi.fn() },
				},
			},
		} );

		await wrapper.find( '#country' ).setValue( countries[ 1 ].countryFullName );
		await wrapper.find( '#country' ).trigger( 'blur' );
		await vi.runAllTimersAsync();

		expect( props.formData.postcode.pattern ).toEqual( countries[ 1 ].postCodeValidation );

		await wrapper.find( '#country' ).setValue( '' );
		await wrapper.find( '#country' ).trigger( 'blur' );
		await vi.runAllTimersAsync();

		expect( props.formData.postcode.pattern ).toEqual( addressValidationPatterns.postcode );

		vi.clearAllMocks();
	} );
} );
