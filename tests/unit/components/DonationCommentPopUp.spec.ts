import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, VueWrapper } from '@vue/test-utils';
import DonationCommentPopUp from '@src/components/pages/donation_confirmation/DonationCommentPopUp.vue';
import { failureMessage, FakeFailingCommentResource, FakeSucceedingCommentResource, successMessage } from '@test/unit/TestDoubles/FakeCommentResource';
import { CommentResource } from '@src/api/CommentResource';
import { FormTracker } from '@src/util/FormTracker';

// This is so the error summary scrollIntoView doesn't throw errors
const errorSummaryScrollElement = { scrollIntoView: () => {} };
Object.defineProperty( document, 'getElementById', { writable: true, configurable: true, value: () => errorSummaryScrollElement } );

describe( 'DonationCommentPopUp.vue', () => {
	let formTracker: FormTracker;

	beforeEach( () => {
		formTracker = { trackFieldEntered: vi.fn(), trackFieldError: undefined, trackFormSubmit: vi.fn(), trackSubmitErrors: vi.fn() };
	} );

	const getWrapper = ( isAnonymous: boolean, commentResource: CommentResource | null = null ): VueWrapper<any> => {
		return mount( DonationCommentPopUp, {
			props: {
				donation: {
					accessToken: 'a839bc8045aba4c8b600bc0477dbbf10',
					amount: 12.35,
					bankTransferCode: 'XW-XLK-M3F-Z',
					id: 1,
					interval: 0,
					receipt: true,
					newsletter: false,
					paymentType: 'UEB',
					updateToken: 'd387cebd6cc05efbd117545492cb0e99',
					cookieDuration: '',
					creationDate: '',
					status: '',
					isExported: false,
				},
				addressType: isAnonymous ? 'anonym' : 'person',
				postCommentUrl: '',
			},
			global: {
				provide: {
					commentResource: commentResource ?? new FakeSucceedingCommentResource(),
					formTracker,
				},
			},
		} );
	};

	it( 'displays anyonmous comment toggle for private / company donations', () => {
		const wrapper = getWrapper( false );

		expect( wrapper.find( '#withName' ).exists() ).toBeTruthy();
	} );

	it( 'hides anyonmous comment toggle for anonymous donations', () => {
		const wrapper = getWrapper( true );

		expect( wrapper.find( '#withName' ).exists() ).toBeFalsy();
	} );

	it( 'shows error when comment is empty', async () => {
		const wrapper = getWrapper( true );

		await wrapper.trigger( 'submit' );

		expect( wrapper.find( '#comment-error' ).exists() ).toBeTruthy();
		expect( wrapper.find( '.error-summary' ).exists() ).toBeTruthy();
		expect( wrapper.find( '#comment-error' ).text() ).toStrictEqual( 'donation_comment_popup_empty_error' );
	} );

	it( 'resets error when comment text is entered', async () => {
		const wrapper = getWrapper( true );

		await wrapper.trigger( 'submit' );

		expect( wrapper.find( '.field-container:has(#comment)' ).attributes( 'data-error' ) ).toBeTruthy();
		expect( wrapper.find( '.error-summary' ).exists() ).toBeTruthy();

		await wrapper.find( '#comment' ).setValue( 'My super great comment' );

		expect( wrapper.find( '.field-container:has(#comment)' ).attributes( 'data-error' ) ).toBeFalsy();
		expect( wrapper.find( '.error-summary' ).exists() ).toBeFalsy();
	} );

	it( 'shows error when API response is rejected', async () => {
		const wrapper = getWrapper( true, new FakeFailingCommentResource() );

		await wrapper.find( '#comment' ).setValue( 'My super great comment' );
		await wrapper.trigger( 'submit' );

		expect( wrapper.find( '#comment-error' ).exists() ).toBeTruthy();
		expect( wrapper.find( '.error-summary' ).exists() ).toBeTruthy();
		expect( wrapper.find( '#comment-error' ).text() ).toStrictEqual( failureMessage );
	} );

	it( 'shows message returned from API', async () => {
		const wrapper = getWrapper( true );

		await wrapper.find( '#comment' ).setValue( 'My super great comment' );
		await wrapper.trigger( 'submit' );

		expect( wrapper.find( '.donation-comment-server-response' ).text() ).toStrictEqual( successMessage );
		expect( wrapper.find( '.donation-comment-return-button' ).exists() ).toBeTruthy();
	} );

	it( 'Tracks the form submit', async () => {
		const wrapper = getWrapper( true );

		await wrapper.find( '#comment' ).setValue( 'My super great comment' );
		await wrapper.trigger( 'submit' );

		expect( formTracker.trackFormSubmit ).toHaveBeenCalledExactlyOnceWith( 'donation comment form' );
	} );
} );
