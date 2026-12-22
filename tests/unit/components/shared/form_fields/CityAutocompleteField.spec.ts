import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { mount, VueWrapper } from '@vue/test-utils';
import CityAutocompleteField from '@src/components/shared/form_fields/CityAutocompleteField.vue';
import { FakeCityAutocompleteResource } from '@test/unit/TestDoubles/FakeCityAutocompleteResource';
import { Mock } from '@vitest/spy';
import { FormTracker } from '@src/util/FormTracker';

const cityAutocompleteResource = new FakeCityAutocompleteResource();
const placeholderKey = 'form_for_example';
const placeholderKeyWhenSuggestionsExist = 'form_autocomplete_prompt';

describe( 'CityAutocompleteField.vue', () => {
	let scrollElement: { scrollIntoView: Mock<any> };
	let formTracker: FormTracker;

	beforeEach( () => {
		formTracker = { trackFieldEntered: vi.fn(), trackFieldError: undefined, trackFormSubmit: undefined, trackSubmitErrors: undefined };
	} );

	const getWrapper = ( postcode: string = '' ): VueWrapper<any> => {
		const currentElement = { clientHeight: 0, offsetTop: 0 };
		Object.defineProperty( document, 'querySelector', { writable: true, configurable: true, value: () => currentElement } );

		scrollElement = { scrollIntoView: vi.fn() };
		Object.defineProperty( document, 'getElementById', { writable: true, configurable: true, value: () => scrollElement } );

		return mount( CityAutocompleteField, {
			props: {
				modelValue: '',
				label: '',
				inputId: 'city',
				scrollTargetId: 'scroll',
				examplePlaceholder: '',
				showError: false,
				errorMessage: 'I haz error',
				postcode,
			},
			global: {
				provide: {
					cityAutocompleteResource,
					formTracker,
				},
			},
		} );
	};

	describe( 'functionality tests', () => {
		it( 'searches for cities on mount', async () => {
			const wrapper = getWrapper( '12345' );

			await nextTick();

			expect( ( wrapper.vm as any ).cities.length ).toBeGreaterThan( 0 );
		} );

		it( 'searches for cities when postcode prop changes', async () => {
			const wrapper = getWrapper();

			await nextTick();
			expect( ( wrapper.vm as any ).cities.length ).toBe( 0 );

			await wrapper.setProps( { postcode: '12345' } );
			expect( ( wrapper.vm as any ).cities.length ).toBeGreaterThan( 0 );
		} );

		it( 'only searches for cities when given a valid German postcode', async () => {
			const wrapper = getWrapper( '1234' );

			await nextTick();
			expect( ( wrapper.vm as any ).cities.length ).toBe( 0 );

			await wrapper.setProps( { postcode: '12345' } );
			expect( ( wrapper.vm as any ).cities.length ).toBeGreaterThan( 0 );

			await wrapper.setProps( { postcode: 'This is not a valid postcode' } );
			expect( ( wrapper.vm as any ).cities.length ).toBe( 0 );
		} );

		it( 'sets correct placeholder when suggestions are available', async () => {
			const wrapper = getWrapper();

			await nextTick();
			expect( ( wrapper.vm as any ).placeholder ).toBe( placeholderKey );

			await wrapper.setProps( { postcode: '12345' } );
			expect( ( wrapper.vm as any ).placeholder ).toBe( placeholderKeyWhenSuggestionsExist );
		} );

		it( 'emits input event when text input value changes', async () => {
			const wrapper = getWrapper();
			const field = wrapper.find<HTMLInputElement>( '#city' );

			await field.setValue( 'Berlin' );

			expect( wrapper.emitted( 'update:modelValue' )[ 0 ][ 0 ] ).toBe( 'Berlin' );
		} );

		it( 'emits input event when an autocomplete item is selected', async () => {
			vi.useFakeTimers();

			const wrapper = getWrapper( '12345' );
			await nextTick();
			await nextTick();

			await wrapper.find( '[role="listbox"] :nth-child( 6 )' ).trigger( 'click' );
			await vi.runAllTimersAsync();

			expect( wrapper.emitted( 'update:modelValue' )[ 0 ][ 0 ] ).toBe( 'Satan City' );
			expect( wrapper.emitted( 'field-changed' ).length ).toBe( 1 );

			vi.clearAllMocks();
		} );

		it( 'emits field changed event when text input is blurred', async () => {
			vi.useFakeTimers();

			const wrapper = getWrapper();

			await wrapper.find<HTMLInputElement>( '#city' ).trigger( 'blur' );
			await vi.runAllTimersAsync();

			expect( wrapper.emitted( 'field-changed' ).length ).toBe( 1 );
			vi.clearAllMocks();
		} );

		it( 'emits field changed event when an autocomplete item is selected', async () => {
			const wrapper = getWrapper( '12345' );
			await nextTick();
			await nextTick();

			await wrapper.find( '[role="listbox"] :nth-child( 1 )' ).trigger( 'click' );

			expect( wrapper.emitted( 'field-changed' ).length ).toBe( 1 );
		} );

		it( 'shows error', async () => {
			const wrapper = getWrapper();

			await wrapper.setProps( { showError: true } );

			expect( wrapper.attributes( 'data-error' ) ).toBeTruthy();
			expect( wrapper.find( '.field-container__error-text' ).text() ).toStrictEqual( 'I haz error' );
		} );

		it( 'highlights cities on the list on keyboard up and down', async () => {
			const wrapper = getWrapper( '12345' );

			const field = wrapper.find<HTMLInputElement>( '#city' );

			await field.trigger( 'focus' );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );

			expect( wrapper.find( '[role="listbox"] > *:nth-child(1)' ).attributes( 'aria-selected' ) ).toBeTruthy();
			expect( wrapper.find( 'input' ).attributes( 'aria-activedescendant' ) ).toStrictEqual( 'city-0' );

			await field.trigger( 'keydown', { key: 'ArrowUp' } );

			expect( wrapper.find( '[role="listbox"] > *:nth-child(1)' ).attributes( 'aria-selected' ) ).toBeTruthy();
			expect( wrapper.find( 'input' ).attributes( 'aria-activedescendant' ) ).toStrictEqual( 'city-0' );

			// Go to the bottom of the list
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );

			expect( wrapper.find( '[role="listbox"] > *:nth-child(9)' ).attributes( 'aria-selected' ) ).toBeTruthy();
			expect( wrapper.find( 'input' ).attributes( 'aria-activedescendant' ) ).toStrictEqual( 'city-8' );

			await field.trigger( 'keydown', { key: 'ArrowDown' } );

			expect( wrapper.find( '[role="listbox"] > *:nth-child(9)' ).attributes( 'aria-selected' ) ).toBeTruthy();
			expect( wrapper.find( 'input' ).attributes( 'aria-activedescendant' ) ).toStrictEqual( 'city-8' );
		} );

		it( 'sets the field value when the donor presses submit while navigating the list', async () => {
			const wrapper = getWrapper( '12345' );
			const field = wrapper.find<HTMLInputElement>( '#city' );

			await field.trigger( 'focus' );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'Enter' } );

			expect( field.element.value ).toStrictEqual( 'Mushroom Kingdom City' );
		} );

		it( 'sets the field when the donor presses tab while navigating the list', async () => {
			const wrapper = getWrapper( '12345' );
			const field = wrapper.find<HTMLInputElement>( '#city' );

			await field.trigger( 'focus' );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'Tab' } );

			expect( field.element.value ).toStrictEqual( 'Mushroom Kingdom City' );
		} );

		it( 'does not set the field value when the donor presses submit while navigating the list', async () => {
			const wrapper = getWrapper( '12345' );
			const field = wrapper.find<HTMLInputElement>( '#city' );

			await field.trigger( 'focus' );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );
			await field.trigger( 'keydown', { key: 'u' } );
			await field.trigger( 'keydown', { key: 'Enter' } );

			expect( field.element.value ).toStrictEqual( '' );
		} );

		it( 'does not set the field value when the donor presses tab while navigating the list', async () => {
			const wrapper = getWrapper( '12345' );
			const field = wrapper.find<HTMLInputElement>( '#city' );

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

			await wrapper.find<HTMLInputElement>( '#city' ).trigger( 'focus' );

			expect( scrollElement.scrollIntoView ).toHaveBeenCalled();
		} );

		it( 'does not scroll field into view on large size when focused', async () => {
			const wrapper = getWrapper();
			Object.defineProperty( window, 'innerWidth', { writable: true, configurable: true, value: 770 } );

			await wrapper.find<HTMLInputElement>( '#city' ).trigger( 'focus' );

			expect( scrollElement.scrollIntoView ).not.toHaveBeenCalled();
		} );

		it( 'revalidates on input when invalid', async () => {
			const wrapper = getWrapper();

			await wrapper.find( '#city' ).trigger( 'input' );

			expect( wrapper.emitted( 'field-changed' ) ).toBeUndefined();

			await wrapper.setProps( { showError: true } );
			await wrapper.find( '#city' ).trigger( 'input' );

			expect( wrapper.emitted( 'field-changed' ).length ).toStrictEqual( 1 );
		} );

		it( 'updates value on model change', async () => {
			const wrapper = getWrapper();

			expect( wrapper.find<HTMLInputElement>( '#city' ).element.value ).toBe( '' );

			await wrapper.setProps( { modelValue: 'Berlin' } );

			expect( wrapper.find<HTMLInputElement>( '#city' ).element.value ).toBe( 'Berlin' );
		} );

		it( 'tracks focus events', async () => {
			const wrapper = getWrapper();

			await wrapper.find<HTMLInputElement>( '#city' ).trigger( 'focus' );

			expect( formTracker.trackFieldEntered ).toHaveBeenCalledWith( 'city' );
		} );
	} );

	describe( 'accessibility tests', () => {
		it( 'sets aria-describedby', async () => {
			const wrapper = getWrapper( '12345' );
			const field = wrapper.find<HTMLInputElement>( '#city' );

			expect( wrapper.find( '[aria-describedby]' ).exists() ).toBeFalsy();

			await wrapper.setProps( { modelValue: '{"key":"donation_form_city_placeholder"}' } );

			expect( field.attributes( 'aria-describedby' ) ).toStrictEqual( 'city-message' );

			await wrapper.setProps( { showError: true } );

			expect( field.attributes( 'aria-describedby' ) ).toStrictEqual( 'city-error' );

			await wrapper.setProps( { ariaDescribedby: 'extra-label' } );

			expect( field.attributes( 'aria-describedby' ) ).toStrictEqual( 'city-error extra-label' );
		} );

		it( 'sets aria-activedescendant', async () => {
			const wrapper = getWrapper( '12345' );
			const field = wrapper.find<HTMLInputElement>( '#city' );

			expect( wrapper.find( '[aria-activedescendant]' ).exists() ).toBeFalsy();

			await field.trigger( 'focus' );
			await field.trigger( 'keydown', { key: 'ArrowDown' } );

			expect( field.attributes( 'aria-activedescendant' ) ).toStrictEqual( 'city-0' );

			await field.trigger( 'keydown', { key: 'ArrowDown' } );

			expect( field.attributes( 'aria-activedescendant' ) ).toStrictEqual( 'city-1' );
		} );
	} );

} );
