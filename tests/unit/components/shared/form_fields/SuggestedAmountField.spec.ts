import { describe, expect, it, vi } from 'vitest';
import { mount, VueWrapper } from '@vue/test-utils';
import SuggestedAmountField from '@src/components/shared/form_fields/SuggestedAmountField.vue';

const suggestedAmountInCents = 1600;

describe( 'SuggestedAmountField.vue', () => {
	const getWrapper = (): VueWrapper<any> => {
		return mount( SuggestedAmountField, {
			props: {
				modelValue: suggestedAmountInCents,
				isValid: true,
				suggestedAmountInCents,
				suggestedAmountLabel: 'suggestedAmountLabel',
				customAmountLabel: 'customAmountLabel',
				customAmountPlaceholder: 'customAmountPlaceholder',
				errorMessage: 'errorMessage',
			},
			global: {
				mocks: {
					$n: ( n: number, format: string ) => `${n}-${format}`,
				},
				provide: {
					formTracker: { trackFieldEntered: vi.fn() },
				},
			},
		} );
	};

	describe( 'functionality tests', () => {
		it( 'suggested amount is preselected', () => {
			const wrapper = getWrapper();

			expect( wrapper.find<HTMLInputElement>( '#suggested-amount' ).element.checked ).toBeTruthy();
		} );

		it( 'clicking into custom amount input field does not select the radio field', () => {
			const wrapper = getWrapper();

			wrapper.find<HTMLInputElement>( '#custom-amount' ).trigger( 'click' );

			expect( wrapper.find<HTMLInputElement>( '#suggested-amount' ).element.checked ).toBeTruthy();
			expect( wrapper.find( '.text-radio__radio' ).classes() ).not.toContain( 'text-radio__radio--checked' );
		} );

		it( 'entering valid custom amounts deselects suggested amount', async () => {
			const wrapper = getWrapper();

			await wrapper.find<HTMLInputElement>( '#custom-amount' ).trigger( 'click' );
			await wrapper.find<HTMLInputElement>( '#custom-amount' ).setValue( '5500' );

			expect( wrapper.find<HTMLInputElement>( '#suggested-amount' ).element.checked ).toBeFalsy();
			expect( wrapper.find( '.text-radio__radio' ).classes() ).toContain( 'text-radio__radio--checked' );
		} );

		it( 're-selecting custom amount deselects suggested amount', async () => {
			const wrapper = getWrapper();

			await wrapper.find<HTMLInputElement>( '#custom-amount' ).trigger( 'click' );
			await wrapper.find<HTMLInputElement>( '#custom-amount' ).setValue( '5500' );

			expect( wrapper.find<HTMLInputElement>( '#suggested-amount' ).element.checked ).toBeFalsy();
			expect( wrapper.find( '.text-radio__radio' ).classes() ).toContain( 'text-radio__radio--checked' );

			await wrapper.find<HTMLInputElement>( '#suggested-amount' ).setValue( true );

			expect( wrapper.find<HTMLInputElement>( '#suggested-amount' ).element.checked ).toBeTruthy();
			expect( wrapper.find( '.text-radio__radio' ).classes() ).not.toContain( 'text-radio__radio--checked' );
		} );

		it( 'custom amount gets cleared when suggested amount is re-selected', async () => {
			const wrapper = getWrapper();

			await wrapper.find<HTMLInputElement>( '#custom-amount' ).trigger( 'click' );
			await wrapper.find<HTMLInputElement>( '#custom-amount' ).setValue( '5500' );

			expect( wrapper.find<HTMLInputElement>( '#custom-amount' ).element.value ).toEqual( '5500' );

			await wrapper.find<HTMLInputElement>( '#suggested-amount' ).setValue( true );

			expect( wrapper.find<HTMLInputElement>( '#custom-amount' ).element.value ).toEqual( '' );
		} );

		it( 'Formats the amount to decimal when custom amount field is blurred', async () => {
			const wrapper = getWrapper();

			// We have to manually set the model value to the integer we expect because we can't do the round trip
			await wrapper.setProps( { modelValue: 2342 } );
			await wrapper.find<HTMLInputElement>( '#custom-amount' ).setValue( '23,42' );
			await wrapper.find<HTMLInputElement>( '#custom-amount' ).trigger( 'blur' );

			expect( wrapper.find<HTMLInputElement>( '#custom-amount' ).element.value ).toEqual( '23.42-decimal' );
		} );
	} );

	describe( 'accessibility tests', () => {
		it( 'sets aria-describedby', async () => {
			const wrapper = getWrapper();

			expect( wrapper.findAll( '[aria-describedby]' ).length ).toStrictEqual( 0 );

			await wrapper.setProps( { isValid: false } );

			expect( wrapper.findAll( '[aria-describedby]' ).length ).toStrictEqual( 2 );
			expect( wrapper.find( '#custom-amount' ).attributes( 'aria-describedby' ) ).toStrictEqual( 'suggested-amount-error' );

			await wrapper.setProps( { ariaDescribedby: 'extra-label' } );

			expect( wrapper.findAll( '[aria-describedby]' ).length ).toStrictEqual( 2 );
			expect( wrapper.find( '#custom-amount' ).attributes( 'aria-describedby' ) ).toStrictEqual( 'suggested-amount-error extra-label' );
		} );
	} );
} );
