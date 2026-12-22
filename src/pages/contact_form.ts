import 'core-js/stable';
import { createVueApp } from '@src/createVueApp';
import PageDataInitializer from '@src/util/page_data_initializer';
import type { ContactFormValidation } from '@src/view_models/Validation';
import App from '@src/components/App.vue';
import Contact from '@src/components/pages/Contact.vue';
import { createFeatureFetcher } from '@src/util/FeatureFetcher';
import { bucketIdToCssClass } from '@src/util/bucket_id_to_css_class';
import type { ContactInitialFormData } from '@src/components/pages/contact/ContactInitialFormData';
import { MatomoFormTracker } from '@src/util/FormTracker';

interface ContactFormModel {
	message: string;
	contactFormValidationPatterns: ContactFormValidation;
	submitted_form_data: ContactInitialFormData;
	contact_categories: Record<string, string>;
	cancellation_reasons: Record<string, string>;
	errors: string[];
	contact_email: string;
	contact_enabled: boolean;
}

const PAGE_IDENTIFIER = 'contact-form';
const pageData = new PageDataInitializer<ContactFormModel>( '#appdata' );
const featureFetcher = createFeatureFetcher( pageData.selectedBuckets, pageData.activeFeatures );

const app = createVueApp(
	App,
	pageData.messages,
	pageData.allowedCampaignParameters,
	featureFetcher,
	{
		assetsPath: pageData.assetsPath,
		bucketClasses: bucketIdToCssClass( pageData.selectedBuckets ),
		pageIdentifier: PAGE_IDENTIFIER,
		page: Contact,
		pageTitle: 'contact_form_page_title',
		pageProps: {
			contactCategories: pageData.applicationVars.contact_categories,
			cancellationReasons: pageData.applicationVars.cancellation_reasons,
			errors: pageData.applicationVars.errors,
			initialFormData: pageData.applicationVars.submitted_form_data,
			validationPatterns: pageData.applicationVars.contactFormValidationPatterns,
			contactEmail: pageData.applicationVars.contact_email,
			contactEnabled: pageData.applicationVars.contact_enabled,
		},
	}
);

app.provide( 'formTracker', new MatomoFormTracker( 'contact page' ) );
app.mount( '#app' );
