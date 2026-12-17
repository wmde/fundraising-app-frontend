import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import AnonymousSection from '@src/components/pages/donation_form/AnonymousSection.vue';
import { createStore } from '@src/store/donation_store';

describe( 'AnonymousSection.vue', () => {
	it( 'shows and hides the callout', async () => {
		const wrapper = mount( AnonymousSection, {
			global: {
				plugins: [ createStore() ],
				provide: {
					formTracker: { trackFieldEntered: vi.fn() },
				},
			},
		} );

		expect( wrapper.find( '.callout' ).exists() ).toBeFalsy();

		await wrapper.find( '#isAnonymous-true' ).trigger( 'change' );

		expect( wrapper.find( '.callout' ).exists() ).toBeTruthy();

		await wrapper.find( '#isAnonymous-false' ).trigger( 'change' );

		expect( wrapper.find( '.callout' ).exists() ).toBeFalsy();
	} );
} );
