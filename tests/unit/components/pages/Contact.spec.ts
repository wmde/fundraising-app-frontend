import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, VueWrapper } from '@vue/test-utils';
import Contact from '@src/components/pages/Contact.vue';
import type { ContactInitialFormData } from '@src/components/pages/contact/ContactInitialFormData';
import { contactFormValidationPatterns } from '@test/data/validation';
import { errorSummaryItemIsFunctional } from '@test/unit/utils/errorSummaryItemIsFunctional';
import { FormTracker } from '@src/util/FormTracker';

// This is so the error summary scrollIntoView doesn't throw errors
const errorSummaryScrollElement = { scrollIntoView: () => {} };
Object.defineProperty( document, 'getElementById', { writable: true, configurable: true, value: () => errorSummaryScrollElement } );

describe( 'Contact.vue', () => {
	let formTracker: FormTracker;

	beforeEach( () => {
		formTracker = { trackFieldEntered: vi.fn(), trackFieldError: undefined, trackFormSubmit: vi.fn(), trackSubmitErrors: vi.fn() };
	} );

	const getWrapper = ( initialFormData: ContactInitialFormData = null, errors: Record<string, string> = null ): VueWrapper<any> => {

		return mount( Contact, {
			props: {
				contactCategories: {
					'category_1': 'category_1',
					'category_2': 'category_2',
					'contact_topic_3': 'contact_topic_3',
				},
				cancellationReasons: {
					'contact_reason_1': 'contact_reason_1',
					'contact_reason_2': 'contact_reason_2',
				},
				initialFormData,
				validationPatterns: contactFormValidationPatterns,
				errors,
				contactEmail: 'spenden@wikimedia.de.test',
			},
			global: {
				provide: {
					formTracker,
				},
			},
			attachTo: document.body,
		} );
	};

	it( 'Fills fields with contact data', () => {
		const contactData: ContactInitialFormData = {
			category: 'category_1',
			donationNumber: '12345',
			email: 'joe@dolan.com',
			firstname: 'Joe',
			lastname: 'Dolan',
			messageBody: 'Oh me oh my you make me sigh',
			subject: 'Oh me oh my you make me sigh',
		};
		const wrapper = getWrapper( contactData );

		expect( wrapper.find<HTMLInputElement>( '#topic' ).element.value ).toStrictEqual( contactData.category );
		expect( wrapper.find<HTMLInputElement>( '#donationNumber' ).element.value ).toStrictEqual( contactData.donationNumber );
		expect( wrapper.find<HTMLInputElement>( '#email' ).element.value ).toStrictEqual( contactData.email );
		expect( wrapper.find<HTMLInputElement>( '#firstname' ).element.value ).toStrictEqual( contactData.firstname );
		expect( wrapper.find<HTMLInputElement>( '#lastname' ).element.value ).toStrictEqual( contactData.lastname );
		expect( wrapper.find<HTMLInputElement>( '#messageBody' ).element.value ).toStrictEqual( contactData.messageBody );
		expect( wrapper.find<HTMLInputElement>( '#subject' ).element.value ).toStrictEqual( contactData.subject );
	} );

	it( 'Shows and hides field errors', async () => {
		const wrapper = getWrapper();

		const donationNumber = wrapper.find( '#donationNumber' );
		const email = wrapper.find( '#email' );
		const topic = wrapper.find( '#topic' );
		const subject = wrapper.find( '#subject' );
		const messageBody = wrapper.find( '#messageBody' );

		await donationNumber.setValue( 'This field is supposed to only contain numbers' );
		await wrapper.find( '#laika-contact' ).trigger( 'submit' );

		expect( donationNumber.attributes( 'aria-invalid' ) ).toStrictEqual( 'true' );
		expect( email.attributes( 'aria-invalid' ) ).toStrictEqual( 'true' );
		expect( topic.attributes( 'aria-invalid' ) ).toStrictEqual( 'true' );
		expect( subject.attributes( 'aria-invalid' ) ).toStrictEqual( 'true' );
		expect( messageBody.attributes( 'aria-invalid' ) ).toStrictEqual( 'true' );
		expect( wrapper.find( '.error-summary' ).exists() ).toBeTruthy();

		await donationNumber.setValue( '424242' );
		await donationNumber.trigger( 'blur' );
		await email.setValue( 'joe@dolan.com' );
		await email.trigger( 'blur' );
		await topic.setValue( 'category_1' );
		await topic.trigger( 'blur' );
		await subject.setValue( 'Oh me oh my you make me sigh' );
		await subject.trigger( 'blur' );
		await messageBody.setValue( 'Oh me oh my you make me sigh' );
		await messageBody.trigger( 'blur' );

		expect( donationNumber.attributes( 'aria-invalid' ) ).toStrictEqual( 'false' );
		expect( email.attributes( 'aria-invalid' ) ).toStrictEqual( 'false' );
		expect( topic.attributes( 'aria-invalid' ) ).toStrictEqual( 'false' );
		expect( subject.attributes( 'aria-invalid' ) ).toStrictEqual( 'false' );
		expect( messageBody.attributes( 'aria-invalid' ) ).toStrictEqual( 'false' );
		expect( wrapper.find( '.error-summary' ).exists() ).toBeFalsy();
	} );

	it( 'has a functional error summary', async () => {
		const wrapper = getWrapper();
		await wrapper.find( '#laika-contact' ).trigger( 'submit' );

		expect( wrapper.find( '.error-summary' ).exists() ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'email', 'address-form-email' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'topic', 'contact-form-topic' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'subject', 'contact-form-subject' ) ).toBeTruthy();
		expect( errorSummaryItemIsFunctional( wrapper, 'messageBody', 'contact-form-messageBody' ) ).toBeTruthy();
	} );

	it( 'excludes honeypot fields from error summary', async () => {
		const wrapper = getWrapper();
		await wrapper.find( '#laika-contact' ).trigger( 'submit' );

		const errorSummary = wrapper.find( '.error-summary' );
		expect( errorSummary.exists() ).toBeTruthy();

		expect( errorSummary.html() ).not.toContain( 'password' );
	} );

	it( 'Shows and hides field errors when initialised with them', async () => {
		const wrapper = getWrapper( null, {
			donationNumber: 'field_numeric',
			subject: 'field_required',
			category: 'field_required',
			messageBody: 'field_required',
			email: 'email_address_wrong_format',
		} );

		const donationNumber = wrapper.find( '#donationNumber' );
		const email = wrapper.find( '#email' );
		const topic = wrapper.find( '#topic' );
		const subject = wrapper.find( '#subject' );
		const messageBody = wrapper.find( '#messageBody' );

		expect( donationNumber.attributes( 'aria-invalid' ) ).toStrictEqual( 'true' );
		expect( email.attributes( 'aria-invalid' ) ).toStrictEqual( 'true' );
		expect( topic.attributes( 'aria-invalid' ) ).toStrictEqual( 'true' );
		expect( subject.attributes( 'aria-invalid' ) ).toStrictEqual( 'true' );
		expect( messageBody.attributes( 'aria-invalid' ) ).toStrictEqual( 'true' );
		expect( wrapper.find( '#server-error-summary' ).exists() ).toBeTruthy();

		await donationNumber.setValue( '424242' );
		await donationNumber.trigger( 'blur' );
		await email.setValue( 'joe@dolan.com' );
		await email.trigger( 'blur' );
		await topic.setValue( 'category_1' );
		await topic.trigger( 'blur' );
		await subject.setValue( 'Oh me oh my you make me sigh' );
		await subject.trigger( 'blur' );
		await messageBody.setValue( 'Oh me oh my you make me sigh' );
		await messageBody.trigger( 'blur' );

		expect( donationNumber.attributes( 'aria-invalid' ) ).toStrictEqual( 'false' );
		expect( email.attributes( 'aria-invalid' ) ).toStrictEqual( 'false' );
		expect( topic.attributes( 'aria-invalid' ) ).toStrictEqual( 'false' );
		expect( subject.attributes( 'aria-invalid' ) ).toStrictEqual( 'false' );
		expect( messageBody.attributes( 'aria-invalid' ) ).toStrictEqual( 'false' );
		expect( wrapper.find( '#server-error-summary' ).exists() ).toBeFalsy();

		await messageBody.setValue( '' );
		await messageBody.trigger( 'blur' );

		await wrapper.find( '#laika-contact' ).trigger( 'submit' );

		expect( wrapper.find( '#server-error-summary' ).exists() ).toBeFalsy();
	} );

	it( 'Shows message with email address if disabled', async () => {
		const translateMock = vi.fn( ( key ) => key );
		const contactEmail = 'spenden@wikimedia.de.test';
		const wrapper = mount( Contact, {
			props: {
				contactCategories: {},
				cancellationReasons: {},
				initialFormData: null,
				validationPatterns: contactFormValidationPatterns,
				errors: null,
				contactEmail,
				contactEnabled: false,
			},
			global: {
				mocks: {
					$t: translateMock,
				},
				provide: {
					formTracker,
				},
			},
			attachTo: document.body,
		} );

		expect( wrapper.find( 'form' ).exists() ).toBe( false );
		expect( wrapper.find( 'p' ).text() ).toBe( 'contact_form_disabled' );
		expect( wrapper.find( 'h1' ).text() ).toBe( 'contact_form_title' );
		expect( translateMock ).toHaveBeenCalledWith( 'contact_form_disabled', { contactEmail } );
	} );

	it( 'Tracks the form submission', async () => {
		const wrapper = getWrapper();

		const form = wrapper.find<HTMLFormElement>( '#laika-contact' );
		form.element.submit = vi.fn();

		await wrapper.find( '#donationNumber' ).setValue( '424242' );
		await wrapper.find( '#email' ).setValue( 'joe@dolan.com' );
		await wrapper.find( '#topic' ).setValue( 'category_1' );
		await wrapper.find( '#subject' ).setValue( 'Oh me oh my you make me sigh' );
		await wrapper.find( '#messageBody' ).setValue( 'Oh me oh my you make me sigh' );

		await form.trigger( 'submit' );

		expect( formTracker.trackFormSubmit ).toHaveBeenCalledExactlyOnceWith( 'contact form' );
	} );
} );
