import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, VueWrapper } from '@vue/test-utils';
import { nextTick } from 'vue';
import CountryAutocompleteField from '@src/components/shared/form_fields/CountryAutocompleteField.vue';
import countries from '@test/data/countries';
import { FormTracker } from '@src/util/FormTracker';

describe( 'CountryAutocompleteField.vue', () => {
	let scrollElement: { scrollIntoView: () => void };
	let formTracker: FormTracker;

	beforeEach( () => {
		formTracker = { trackFieldEntered: vi.fn(), trackFieldError: undefined, trackFormSubmit: undefined, trackSubmitErrors: undefined };
	} );

	const getWrapper = ( modelValue: string = '', wasRestored: boolean = false ): VueWrapper<any> => {
		const currentElement = { clientHeight: 0, offsetTop: 0 };
		Object.defineProperty( document, 'querySelector', { writable: true, configurable: true, value: () => currentElement } );

		scrollElement = { scrollIntoView: vi.fn() };
		Object.defineProperty( document, 'getElementById', { writable: true, configurable: true, value: () => scrollElement } );

		return mount( CountryAutocompleteField, {
			props: {
				modelValue,
				countries,
				label: '',
				inputId: 'country',
				scrollTargetId: 'scroll',
				placeholder: '',
				showError: false,
				errorMessage: 'I haz error',
				wasRestored,
			},
			global: {
				provide: {
					formTracker,
				},
			},
		} );
	};

	beforeEach( () => {
		vi.useFakeTimers();
	} );

	afterEach( () => {
		vi.clearAllMocks();
	} );

	describe( 'functionality tests', () => {
		it( 'sets country on mount', async () => {
			const wrapper = getWrapper( countries[ 1 ].countryCode );
			const field = wrapper.find<HTMLInputElement>( '#country' );
			await nextTick();

			expect( field.element.value ).toBe( countries[ 1 ].countryFullName );
		} );

		it( 'emits empty string when the inputted name does not exist', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.setValue( 'NOT A COUNTRY' );

			expect( wrapper.emitted( 'update:modelValue' )[ 0 ][ 0 ] ).toStrictEqual( '' );
		} );

		it( 'emits country when the inputted name exists', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.setValue( 'Ireland' );

			expect( wrapper.emitted( 'update:modelValue' )[ 0 ][ 0 ] ).toStrictEqual( countries[ 2 ].countryCode );
		} );

		it( 'shows the autocomplete when the input field is focused', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.trigger( 'focus' );

			expect( wrapper.find( '[role="listbox"]' ).isVisible() ).toBeTruthy();
		} );

		it( 'hides the autocomplete when the input field is blurred', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.trigger( 'focus' );
			await field.trigger( 'blur' );

			await vi.runAllTimersAsync();

			expect( wrapper.find( '[role="listbox"]' ).isVisible() ).toBeFalsy();
		} );

		it( 'emits the field changed event when the input field is blurred', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.trigger( 'blur' );

			await vi.runAllTimersAsync();

			expect( wrapper.emitted( 'field-changed' ).length ).toBe( 1 );
		} );

		it( 'clears the input value on focus when initialised with the default country', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.trigger( 'focus' );

			expect( field.element.value ).toBe( '' );
		} );

		it( 'selects the input text on focus when initialised with country code', async () => {
			const wrapper = getWrapper( 'IE', true );
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.trigger( 'focus' );

			expect( field.element.value ).toBe( countries[ 2 ].countryFullName );
			expect( field.element.selectionEnd ).toBe( 7 );
		} );

		it( 'set the input value when an autocomplete item is clicked', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.trigger( 'focus' );
			await wrapper.find( '[role="listbox"] button:nth-of-type(3)' ).trigger( 'click' );

			expect( field.element.value ).toBe( countries[ 2 ].countryFullName );
		} );

		it( 'emits single field changed event when an autocomplete item is clicked', async () => {
			vi.useFakeTimers();

			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.trigger( 'focus' );
			await wrapper.find( '[role="listbox"] button:nth-of-type(3)' ).trigger( 'click' );

			await vi.runAllTimersAsync();

			expect( wrapper.emitted( 'field-changed' ).length ).toStrictEqual( 1 );

			vi.clearAllMocks();
		} );

		it( 'emits field changed event when field is blurred', async () => {
			vi.useFakeTimers();

			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.trigger( 'focus' );
			await field.trigger( 'blur' );

			await vi.runAllTimersAsync();

			expect( wrapper.emitted( 'field-changed' ).length ).toStrictEqual( 1 );

			vi.clearAllMocks();
		} );

		it( 'selects the input text on second focus when initialised with default', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.trigger( 'focus' );
			await wrapper.find( '[role="listbox"] button:nth-of-type(3)' ).trigger( 'click' );
			await field.trigger( 'blur' );
			await field.trigger( 'focus' );

			expect( field.element.selectionEnd ).toBe( 7 );
		} );

		it( 'sets the list divider at the correct place', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.trigger( 'focus' );

			expect( wrapper.find( '[role="listbox"] > *:nth-child(3)' ).element.nodeName ).toStrictEqual( 'HR' );

			await field.setValue( 'Aus' );

			expect( wrapper.find( '[role="listbox"] > *:nth-child(2)' ).element.nodeName ).toStrictEqual( 'HR' );
		} );

		it( 'hides the list divider when there are only frequent countries in the list', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.setValue( 'Austria' );

			expect( wrapper.find( '[role="listbox"] > hr' ).exists() ).toBeFalsy();
		} );

		it( 'hides the list divider when there are only infrequent countries in the list', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.setValue( 'Ireland' );

			expect( wrapper.find( '[role="listbox"] > hr' ).exists() ).toBeFalsy();
		} );

		it( 'highlights countries on the list on keyboard up and down', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.trigger( 'focus' );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );

			expect( wrapper.find( '[role="listbox"] > *:nth-child(1)' ).attributes( 'aria-selected' ) ).toBeTruthy();
			expect( wrapper.find( 'input' ).attributes( 'aria-activedescendant' ) ).toStrictEqual( 'country-DE' );

			await field.trigger( 'keydown', { key: 'ArrowUp' } );

			expect( wrapper.find( '[role="listbox"] > *:nth-child(1)' ).attributes( 'aria-selected' ) ).toBeTruthy();
			expect( wrapper.find( 'input' ).attributes( 'aria-activedescendant' ) ).toStrictEqual( 'country-DE' );

			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );

			expect( wrapper.find( '[role="listbox"] > *:nth-child(5)' ).attributes( 'aria-selected' ) ).toBeTruthy();
			expect( wrapper.find( 'input' ).attributes( 'aria-activedescendant' ) ).toStrictEqual( 'country-AUS' );

			await field.trigger( 'keydown', { key: 'ArrowDown' } );

			expect( wrapper.find( '[role="listbox"] > *:nth-child(5)' ).attributes( 'aria-selected' ) ).toBeTruthy();
			expect( wrapper.find( 'input' ).attributes( 'aria-activedescendant' ) ).toStrictEqual( 'country-AUS' );
		} );

		it( 'sets the field value when the donor presses submit while navigating the list', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.trigger( 'focus' );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'Enter' } );

			expect( field.element.value ).toStrictEqual( 'Austria' );
		} );

		it( 'sets the field when the donor presses tab while navigating the list', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.trigger( 'focus' );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'Tab' } );

			expect( field.element.value ).toStrictEqual( 'Austria' );
		} );

		it( 'does not set the field value when the donor presses submit while navigating the list', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.trigger( 'focus' );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'u' } );
			await field.trigger( 'keydown', { key: 'Enter' } );

			expect( field.element.value ).toStrictEqual( '' );
		} );

		it( 'does not set the field value when the donor presses tab while navigating the list', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			await field.trigger( 'focus' );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'u' } );
			await field.trigger( 'keydown', { key: 'Tab' } );

			expect( field.element.value ).toStrictEqual( '' );
		} );

		it( 'scrolls field into view on small size when focused', async () => {
			const wrapper = getWrapper();
			Object.defineProperty( window, 'innerWidth', { writable: true, configurable: true, value: 769 } );

			await wrapper.find<HTMLInputElement>( '#country' ).trigger( 'focus' );

			expect( scrollElement.scrollIntoView ).toHaveBeenCalled();
		} );

		it( 'does not scroll field into view on large size when focused', async () => {
			const wrapper = getWrapper();
			Object.defineProperty( window, 'innerWidth', { writable: true, configurable: true, value: 770 } );

			await wrapper.find<HTMLInputElement>( '#country' ).trigger( 'focus' );

			expect( scrollElement.scrollIntoView ).not.toHaveBeenCalled();
		} );

		it( 'revalidates on input when invalid', async () => {
			const wrapper = getWrapper();

			await wrapper.find( '#country' ).trigger( 'input' );

			expect( wrapper.emitted( 'field-changed' ) ).toBeUndefined();

			await wrapper.setProps( { showError: true } );
			await wrapper.find( '#country' ).trigger( 'input' );

			expect( wrapper.emitted( 'field-changed' ).length ).toStrictEqual( 1 );
		} );

		it( 'tracks focus events', async () => {
			const wrapper = getWrapper();

			await wrapper.find<HTMLInputElement>( '#country' ).trigger( 'focus' );

			expect( formTracker.trackFieldEntered ).toHaveBeenCalledWith( 'country' );
		} );
	} );

	describe( 'accessibility tests', () => {
		it( 'sets aria-describedby', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#country' );

			expect( wrapper.find( '[aria-describedby]' ).exists() ).toBeFalsy();

			await wrapper.setProps( { showError: true } );

			expect( field.attributes( 'aria-describedby' ) ).toStrictEqual( 'country-error' );

			await wrapper.setProps( { ariaDescribedby: 'extra-label' } );

			expect( field.attributes( 'aria-describedby' ) ).toStrictEqual( 'country-error extra-label' );
		} );

		it( 'sets aria-activedescendant', async () => {
			const wrapper = getWrapper( '12345' );
			const field = wrapper.find<HTMLInputElement>( '#country' );

			expect( wrapper.find( '[aria-activedescendant]' ).exists() ).toBeFalsy();

			await field.trigger( 'focus' );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );

			expect( field.attributes( 'aria-activedescendant' ) ).toStrictEqual( 'country-DE' );

			await field.trigger( 'keydown', { key: 'ArrowDown' } );

			expect( field.attributes( 'aria-activedescendant' ) ).toStrictEqual( 'country-AU' );
		} );
	} );
} );
