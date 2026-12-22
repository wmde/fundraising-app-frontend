import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, VueWrapper } from '@vue/test-utils';
import { createStore } from '@src/store/donor_update_store';
import AddressUpdateForm from '@src/components/pages/donation_confirmation/AddressUpdateForm.vue';
import { action } from '@src/store/util';
import { addressValidationPatterns } from '@test/data/validation';
import { bankTransferConfirmationData } from '@test/data/confirmationData';
import type { Address } from '@src/view_models/Address';
import { Validity } from '@src/view_models/Validity';
import { Store } from 'vuex';
import type { DonorResource } from '@src/api/DonorResource';
import { errorSummaryItemIsFunctional } from '@test/unit/utils/errorSummaryItemIsFunctional';
import { nextTick } from 'vue';
import { FormTracker } from '@src/util/FormTracker';

const anonAddress = {
	addressType: 'anonym',
	salutation: '',
	title: '',
	firstName: '',
	lastName: '',
	fullName: '',
	companyName: '',
	street: '',
	postcode: '',
	city: '',
	country: 'DE',
	email: '',
};

const validAddress = {
	addressType: 'person',
	salutation: 'Herr',
	title: '',
	firstName: 'Johnny',
	lastName: 'Lawrence',
	fullName: 'Johnny Lawrence',
	companyName: 'Eagle Fang Karate',
	street: 'Sesame',
	postcode: '12345',
	city: 'Berlin',
	country: 'DE',
	email: 'not.a.real.email@domainlalalaxoxoxo.de',
};

const inValidAddress = {
	addressType: 'person',
	salutation: '',
	title: '',
	firstName: '',
	lastName: '',
	fullName: '',
	companyName: '',
	street: '',
	postcode: '',
	city: '',
	country: '',
	email: 'not.a.real.email@domainlalalaxoxoxo.de',
};

const emptyAddress = {
	addressType: '',
	salutation: '',
	title: '',
	firstName: '',
	lastName: '',
	fullName: '',
	companyName: '',
	street: '',
	postcode: '',
	city: '',
	country: '',
	email: '',
};

const addressData = ( address: Address, addressType: string ) => {
	return {
		addressType,
		newsletter: true,
		fields: [
			{ name: 'salutation', value: address.salutation, validity: Validity.INCOMPLETE },
			{ name: 'title', value: address.title, validity: Validity.INCOMPLETE },
			{ name: 'firstName', value: address.firstName, validity: Validity.INCOMPLETE },
			{ name: 'lastName', value: address.lastName, validity: Validity.INCOMPLETE },
			{ name: 'companyName', value: address.companyName, validity: Validity.INCOMPLETE },
			{ name: 'street', value: address.street, validity: Validity.INCOMPLETE },
			{ name: 'postcode', value: address.postcode, validity: Validity.INCOMPLETE },
			{ name: 'city', value: address.city, validity: Validity.INCOMPLETE },
			{ name: 'country', value: address.country, validity: Validity.INCOMPLETE },
			{ name: 'email', value: address.email, validity: Validity.INCOMPLETE },
		],
	};
};

const defaultDonorResource: DonorResource = {
	put(): Promise<Address> {
		return Promise.resolve( undefined );
	},
};

// This is so the error summary scrollIntoView doesn't throw errors
const errorSummaryScrollElement = { scrollIntoView: () => {} };
Object.defineProperty( document, 'getElementById', { writable: true, configurable: true, value: () => errorSummaryScrollElement } );

describe( 'AddressUpdateForm.vue', () => {
	let formTracker: FormTracker;

	beforeEach( () => {
		formTracker = { trackFieldEntered: vi.fn(), trackFieldError: undefined, trackFormSubmit: vi.fn(), trackSubmitErrors: vi.fn() };
	} );

	const getWrapper = ( store: Store<any>, confirmationData: any, donorResource: DonorResource = defaultDonorResource ): VueWrapper<any> => {
		return mount( AddressUpdateForm, {
			props: {
				addressValidationPatterns,
				donation: {},
				donorResource,
				validateEmailUrl: '',
				validateAddressUrl: '',
				...confirmationData,
			},
			global: {
				plugins: [ store ],
				provide: {
					formTracker,
				},
			},
		} );
	};

	it( 'prefills address data if it exists', async () => {
		const store = createStore();
		await store.dispatch(
			action( 'address', 'initializeAddress' ),
			addressData( validAddress, 'person' )
		);

		const wrapper = getWrapper( store, bankTransferConfirmationData );

		expect( wrapper.find<HTMLInputElement>( '[name="salutation"]' ).element.value ).toBe( validAddress.salutation );
		expect( wrapper.find<HTMLInputElement>( '#title' ).element.value ).toBe( validAddress.title );
		expect( wrapper.find<HTMLInputElement>( '#first-name' ).element.value ).toBe( validAddress.firstName );
		expect( wrapper.find<HTMLInputElement>( '#last-name' ).element.value ).toBe( validAddress.lastName );
		expect( wrapper.find<HTMLInputElement>( '#street' ).element.value ).toBe( validAddress.street );
		expect( wrapper.find<HTMLInputElement>( '#post-code' ).element.value ).toBe( validAddress.postcode );
		expect( wrapper.find<HTMLInputElement>( '#city' ).element.value ).toBe( validAddress.city );
		expect( wrapper.find<HTMLInputElement>( '#country' ).element.value ).toBe( 'Deutschland' );
		expect( wrapper.find<HTMLInputElement>( '#email' ).element.value ).toBe( validAddress.email );
		expect( wrapper.find<HTMLInputElement>( '#newsletter' ).element.checked ).toBe( true );
	} );

	it( 'sets is anonymous false when mounted', async () => {
		const store = createStore();
		await store.dispatch( action( 'address', 'setIsAnonymous' ), null );

		getWrapper( store, bankTransferConfirmationData );

		expect( store.state.address.isAnonymous ).toBeFalsy();
	} );

	it( 'sets receipt true when mounted', async () => {
		const store = createStore();
		await store.dispatch( action( 'address', 'setReceiptChoice' ), null );

		getWrapper( store, bankTransferConfirmationData );

		expect( store.state.address.receipt ).toBeTruthy();
	} );

	it( 'marks empty address fields invalid', async () => {
		const store = createStore();
		await store.dispatch(
			action( 'address', 'initializeAddress' ),
			addressData( anonAddress, 'anonym' )
		);

		const wrapper = getWrapper( store, bankTransferConfirmationData );

		await wrapper.find( '#address-update-form' ).trigger( 'submit' );

		await nextTick();

		expect( wrapper.find( '#address-form-first-name' ).attributes( 'data-error' ) ).toBeTruthy();
		expect( wrapper.find( '#address-form-last-name' ).attributes( 'data-error' ) ).toBeTruthy();
		expect( wrapper.find( '#address-form-street' ).attributes( 'data-error' ) ).toBeTruthy();
		expect( wrapper.find( '#address-form-post-code' ).attributes( 'data-error' ) ).toBeTruthy();
		expect( wrapper.find( '#address-form-city' ).attributes( 'data-error' ) ).toBeTruthy();
		expect( wrapper.find( '#address-form-email' ).attributes( 'data-error' ) ).toBeTruthy();
	} );

	it( 'shows error summary when there are validation errors', async () => {
		const store = createStore();
		await store.dispatch(
			action( 'address', 'initializeAddress' ),
			addressData( inValidAddress, 'anonym' )
		);

		const wrapper = getWrapper( store, bankTransferConfirmationData );

		await wrapper.find( '#address-update-form' ).trigger( 'submit' );
		await flushPromises();

		expect( wrapper.find( '.error-summary' ).exists() ).toBeTruthy();
	} );

	it( 'shows and hides the error summary', async () => {
		vi.useFakeTimers();

		const store = createStore();
		await store.dispatch(
			action( 'address', 'initializeAddress' ),
			addressData( inValidAddress, 'anonym' )
		);

		const wrapper = getWrapper( store, bankTransferConfirmationData );

		await wrapper.find( '#address-update-form' ).trigger( 'submit' );
		await flushPromises();

		expect( wrapper.find( '.error-summary' ).exists() ).toBeTruthy();

		await wrapper.find( '#salutation-0' ).trigger( 'change' );

		await wrapper.find( '#first-name' ).setValue( 'first-name' );
		await wrapper.find( '#first-name' ).trigger( 'blur' );

		await wrapper.find( '#last-name' ).setValue( 'last-name' );
		await wrapper.find( '#last-name' ).trigger( 'blur' );

		await wrapper.find( '#street' ).setValue( 'street' );
		await wrapper.find( '#street' ).trigger( 'blur' );

		await wrapper.find( '#post-code' ).setValue( '14059' );
		await wrapper.find( '#post-code' ).trigger( 'blur' );

		await wrapper.find( '#city' ).setValue( 'city' );
		await wrapper.find( '#city' ).trigger( 'blur' );

		await wrapper.find( '#country' ).setValue( 'Deutschland' );
		await wrapper.find( '#country' ).trigger( 'blur' );

		await vi.runAllTimersAsync();

		await wrapper.find( '#email' ).setValue( 'joe@dolan.com' );
		await wrapper.find( '#email' ).trigger( 'blur' );

		expect( wrapper.find( '.error-summary' ).exists() ).toBeFalsy();

		vi.restoreAllMocks();
	} );

	it( 'has a functional person error summary', async () => {
		const store = createStore();
		await store.dispatch(
			action( 'address', 'initializeAddress' ),
			addressData( emptyAddress, 'anonym' )
		);
		const wrapper = getWrapper( store, bankTransferConfirmationData );
		await wrapper.find( '#address-update-form' ).trigger( 'submit' );
		await flushPromises();

		expect( wrapper.find( '.error-summary' ).exists() ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'salutation-0', 'address-form-salutation' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'first-name', 'address-form-first-name' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'last-name', 'address-form-last-name' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'email', 'address-form-email' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'country', 'address-form-country' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'post-code', 'address-form-post-code' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'city', 'address-form-city' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'street', 'address-form-street' ) ).toBeTruthy();
	} );

	it( 'has a functional company error summary', async () => {
		const store = createStore();
		await store.dispatch(
			action( 'address', 'initializeAddress' ),
			addressData( emptyAddress, 'firma' )
		);
		const wrapper = getWrapper( store, bankTransferConfirmationData );
		await wrapper.find( '#address-update-form' ).trigger( 'submit' );
		await flushPromises();

		expect( wrapper.find( '.error-summary' ).exists() ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'salutation-0', 'address-form-salutation' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'first-name', 'address-form-first-name' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'last-name', 'address-form-last-name' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'email', 'address-form-email' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'company-name', 'address-form-company-name' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'country', 'address-form-country' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'post-code', 'address-form-post-code' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'city', 'address-form-city' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'street', 'address-form-street' ) ).toBeTruthy();
	} );

	it( 'displays an error if one is returned from the server', async () => {
		const store = createStore();
		store.dispatch = vi.fn().mockResolvedValue( { status: 'OK', messages: {} } );

		const error = 'Get outta that garden!';
		const donorResource = {
			put: vi.fn().mockRejectedValue( error ),
		};

		const wrapper = getWrapper( store, bankTransferConfirmationData, donorResource );

		await wrapper.find( '#address-update-form' ).trigger( 'submit' );
		await flushPromises();

		expect( wrapper.find( '.server-message' ).exists() ).toBe( true );
		expect( wrapper.find( '.server-message' ).text() ).toStrictEqual( error );
	} );

	it.each( [
		[ 'person' ],
		[ 'email' ],
		[ 'anonym' ],
	] )( 'shows and validates as person when initial address type is %s', async ( addressType: string ) => {
		const store = createStore();
		await store.dispatch(
			action( 'address', 'initializeAddress' ),
			addressData( emptyAddress, addressType )
		);

		const wrapper = getWrapper( store, bankTransferConfirmationData );

		expect( wrapper.find( '#salutation-0' ).exists() ).toBeTruthy();
		expect( wrapper.find( '#title' ).exists() ).toBeTruthy();
		expect( wrapper.find( '#first-name' ).exists() ).toBeTruthy();
		expect( wrapper.find( '#last-name' ).exists() ).toBeTruthy();
		expect( wrapper.find( '#street' ).exists() ).toBeTruthy();
		expect( wrapper.find( '#post-code' ).exists() ).toBeTruthy();
		expect( wrapper.find( '#city' ).exists() ).toBeTruthy();
		expect( wrapper.find( '#country' ).exists() ).toBeTruthy();
		expect( wrapper.find( '#email' ).exists() ).toBeTruthy();

		await wrapper.find( '#address-update-form' ).trigger( 'submit' );
		await flushPromises();

		expect( wrapper.find( '.error-summary' ).exists() ).toBeTruthy();
		expect( wrapper.find( '[href="#salutation-0"]' ).exists() ).toBeTruthy();
		expect( wrapper.find( '[href="#first-name"]' ).exists() ).toBeTruthy();
		expect( wrapper.find( '[href="#last-name"]' ).exists() ).toBeTruthy();
		expect( wrapper.find( '[href="#street"]' ).exists() ).toBeTruthy();
		expect( wrapper.find( '[href="#post-code"]' ).exists() ).toBeTruthy();
		expect( wrapper.find( '[href="#city"]' ).exists() ).toBeTruthy();
		expect( wrapper.find( '[href="#country"]' ).exists() ).toBeTruthy();
		expect( wrapper.find( '[href="#email"]' ).exists() ).toBeTruthy();
	} );

	it( 'shows and validates as company when address type is company', async () => {
		const store = createStore();
		emptyAddress.addressType = 'firma';
		await store.dispatch(
			action( 'address', 'initializeAddress' ),
			addressData( emptyAddress, 'firma' )
		);

		const wrapper = getWrapper( store, bankTransferConfirmationData );

		expect( wrapper.find( '#company-name' ).exists() ).toBeTruthy();
		expect( wrapper.find( '#street' ).exists() ).toBeTruthy();
		expect( wrapper.find( '#city' ).exists() ).toBeTruthy();
		expect( wrapper.find( '#country' ).exists() ).toBeTruthy();
		expect( wrapper.find( '#email' ).exists() ).toBeTruthy();

		await wrapper.find( '#address-update-form' ).trigger( 'submit' );
		await flushPromises();

		expect( wrapper.find( '.error-summary' ).exists() ).toBeTruthy();
		expect( wrapper.find( '[href="#company-name"]' ).exists() ).toBeTruthy();
		expect( wrapper.find( '[href="#street"]' ).exists() ).toBeTruthy();
		expect( wrapper.find( '[href="#city"]' ).exists() ).toBeTruthy();
		expect( wrapper.find( '[href="#country"]' ).exists() ).toBeTruthy();
		expect( wrapper.find( '[href="#email"]' ).exists() ).toBeTruthy();
	} );

	// TODO: Remove axios from the store
	it.skip( 'tracks the form submit', async () => {
		const store = createStore();
		await store.dispatch(
			action( 'address', 'initializeAddress' ),
			addressData( validAddress, 'person' )
		);

		const wrapper = getWrapper( store, bankTransferConfirmationData );

		await wrapper.find( '#address-update-form' ).trigger( 'submit' );

		expect( formTracker.trackFormSubmit ).toHaveBeenCalledExactlyOnceWith( 'donation address update' );
	} );
} );
