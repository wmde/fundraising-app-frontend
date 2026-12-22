import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, VueWrapper } from '@vue/test-utils';
import SelectFormInput from '@src/components/shared/form_elements/SelectFormInput.vue';
import { FormTracker } from '@src/util/FormTracker';

describe( 'SelectFormInput.vue', () => {
	let formTracker: FormTracker;

	beforeEach( () => {
		formTracker = { trackFieldEntered: vi.fn(), trackFieldError: undefined, trackFormSubmit: undefined, trackSubmitErrors: undefined };
	} );

	const getWrapper = (): VueWrapper<any> => {
		return mount( SelectFormInput, {
			props: {
				name: 'select',
				modelValue: 'rolly',
				selectId: 'select',
				disabled: false,
				required: false,
			},
			slots: {
				default: `<option value="bingo">Bingo</option><option value="rolly">Rolly</option>`,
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
			const wrapper = getWrapper();

			expect( wrapper.find( 'select' ).attributes( 'disabled' ) ).toBeUndefined();

			await wrapper.setProps( { disabled: true } );

			expect( wrapper.find( 'select' ).attributes( 'disabled' ) ).toBeDefined();
		} );

		it( 'emits events', async () => {
			const wrapper = getWrapper();

			await wrapper.find( 'select' ).setValue( 'bingo' );

			expect( wrapper.emitted( 'update:modelValue' ).length ).toStrictEqual( 1 );
			expect( wrapper.emitted( 'update:modelValue' )[ 0 ][ 0 ] ).toStrictEqual( 'bingo' );
		} );

		it( 'updates value on model change', async () => {
			const wrapper = getWrapper();
			const select = wrapper.find<HTMLSelectElement>( 'select' );

			expect( select.element.value ).toStrictEqual( 'rolly' );

			await wrapper.setProps( { modelValue: 'bingo' } );

			expect( select.element.value ).toStrictEqual( 'bingo' );
		} );

		it( 'tracks focus events', async () => {
			const wrapper = getWrapper();

			await wrapper.find<HTMLSelectElement>( 'select' ).trigger( 'focus' );

			expect( formTracker.trackFieldEntered ).toHaveBeenCalledWith( 'select' );
		} );
	} );

	describe( 'accessibility tests', () => {
		it( 'sets aria-describedby', async () => {
			const wrapper = getWrapper();

			await wrapper.setProps( { ariaDescribedby: 'describedby-label' } );

			expect( wrapper.find( 'select' ).attributes( 'aria-describedby' ) ).toStrictEqual( 'describedby-label' );
		} );
	} );
} );
