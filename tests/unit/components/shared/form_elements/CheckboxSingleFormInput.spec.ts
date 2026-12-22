import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, VueWrapper } from '@vue/test-utils';
import CheckboxSingleFormInput from '@src/components/shared/form_elements/CheckboxSingleFormInput.vue';
import { FormTracker } from '@src/util/FormTracker';

describe( 'CheckboxSingleFormInput.vue', () => {
	let formTracker: FormTracker;

	beforeEach( () => {
		formTracker = { trackFieldEntered: vi.fn(), trackFieldError: undefined, trackFormSubmit: undefined, trackSubmitErrors: undefined };
	} );

	const getWrapper = ( modelValue: boolean ): VueWrapper<any> => {
		return mount( CheckboxSingleFormInput, {
			props: {
				modelValue,
				name: '',
				inputId: '',
				disabled: false,
				required: false,
			},
			global: {
				provide: {
					formTracker,
				},
			},
		} );
	};

	describe( 'functionality tests', () => {
		it( 'sets disabled', async () => {
			const wrapper = getWrapper( false );

			expect( wrapper.find<HTMLInputElement>( 'input' ).attributes( 'disabled' ) ).toBeUndefined();

			await wrapper.setProps( { disabled: true } );

			expect( wrapper.find<HTMLInputElement>( 'input' ).attributes( 'disabled' ) ).toBeDefined();
		} );

		it( 'emits on value change', async () => {
			const wrapper = getWrapper( true );

			await wrapper.find( 'input' ).trigger( 'change' );

			expect( wrapper.emitted( 'update:modelValue' ).length ).toStrictEqual( 1 );
			expect( wrapper.emitted( 'update:modelValue' )[ 0 ][ 0 ] ).toStrictEqual( true );
		} );

		it( 'updates value on model change', async () => {
			const wrapper = getWrapper( true );
			const radio = wrapper.find<HTMLInputElement>( 'input' );

			expect( radio.element.checked ).toBeTruthy();

			await wrapper.setProps( { modelValue: false } );

			expect( radio.element.checked ).toBeFalsy();
		} );

		it( 'tracks focus events', async () => {
			const wrapper = getWrapper( true );

			await wrapper.setProps( { name: 'wonderpets' } );
			await wrapper.find<HTMLInputElement>( 'input' ).trigger( 'focus' );

			expect( formTracker.trackFieldEntered ).toHaveBeenCalledWith( 'wonderpets' );
		} );
	} );

	describe( 'accessibility tests', () => {
		it( 'sets aria-describedby', async () => {
			const wrapper = getWrapper( false );

			await wrapper.setProps( { ariaDescribedby: 'describedby-label' } );

			expect( wrapper.find( 'input' ).attributes( 'aria-describedby' ) ).toStrictEqual( 'describedby-label' );
		} );
	} );
} );
