<template>
	<ErrorSummary
		v-if="addressType === 'anonym'"
		:is-visible="showErrorSummary"
		:items="[
			{
				fieldName: 'amount',
				validity: store.state.payment.validity.amount,
				message: $t( 'error_summary_amount' ),
				focusElement: 'amount-500',
				scrollElement: 'payment-form-amount',
			},
			{
				fieldName: 'type',
				validity: store.state.payment.validity.type,
				message: $t( 'error_summary_payment_type' ),
				focusElement: 'paymentType-0',
				scrollElement: 'payment-form-type',
			},
			{
				fieldName: 'iban',
				validity: store.state.bankdata.validity.iban,
				message: $t( 'donation_form_payment_iban_error' ),
				focusElement: 'iban',
				scrollElement: 'payment-form-iban-calculator',
			},
			{
				fieldName: 'isAnonymous',
				validity: store.state.address.validity.isAnonymous,
				message: $t( 'donation_form_is_anonymous_error' ),
				focusElement: 'isAnonymous-false',
				scrollElement: 'payment-form-is-anonymous',
			},
		]"
	/>
	<ErrorSummary
		v-if="addressType === 'email'"
		:is-visible="showErrorSummary"
		:items="[
			{
				fieldName: 'amount',
				validity: store.state.payment.validity.amount,
				message: $t( 'error_summary_amount' ),
				focusElement: 'amount-500',
				scrollElement: 'payment-form-amount',
			},
			{
				fieldName: 'type',
				validity: store.state.payment.validity.type,
				message: $t( 'error_summary_payment_type' ),
				focusElement: 'paymentType-0',
				scrollElement: 'payment-form-type',
			},
			{
				fieldName: 'iban',
				validity: store.state.bankdata.validity.iban,
				message: $t( 'donation_form_payment_iban_error' ),
				focusElement: 'iban',
				scrollElement: 'payment-form-iban-calculator',
			},
			{
				fieldName: 'isAnonymous',
				validity: store.state.address.validity.isAnonymous,
				message: $t( 'donation_form_is_anonymous_error' ),
				focusElement: 'isAnonymous-false',
				scrollElement: 'payment-form-is-anonymous',
			},
			{
				fieldName: 'salutation',
				validity: store.state.address.validity.salutation,
				message: $t( 'donation_form_salutation_error' ),
				focusElement: 'salutation-0',
				scrollElement: 'address-form-salutation',
			},
			{
				fieldName: 'firstName',
				validity: store.state.address.validity.firstName,
				message: $t( 'donation_form_firstname_error' ),
				focusElement: 'first-name',
				scrollElement: 'address-form-first-name',
			},
			{
				fieldName: 'lastName',
				validity: store.state.address.validity.lastName,
				message: $t( 'donation_form_lastname_error' ),
				focusElement: 'last-name',
				scrollElement: 'address-form-last-name',
			},
			{
				fieldName: 'email',
				validity: store.state.address.validity.email,
				message: $t( 'donation_form_email_error' ),
				focusElement: 'email',
				scrollElement: 'address-form-email',
			},
		]"
	/>
	<ErrorSummary
		v-if="addressType === 'person'"
		:is-visible="showErrorSummary"
		:items="[
			{
				fieldName: 'amount',
				validity: store.state.payment.validity.amount,
				message: $t( 'error_summary_amount' ),
				focusElement: 'amount-500',
				scrollElement: 'payment-form-amount',
			},
			{
				fieldName: 'type',
				validity: store.state.payment.validity.type,
				message: $t( 'error_summary_payment_type' ),
				focusElement: 'paymentType-0',
				scrollElement: 'payment-form-type',
			},
			{
				fieldName: 'iban',
				validity: store.state.bankdata.validity.iban,
				message: $t( 'donation_form_payment_iban_error' ),
				focusElement: 'iban',
				scrollElement: 'payment-form-iban-calculator',
			},
			{
				fieldName: 'isAnonymous',
				validity: store.state.address.validity.isAnonymous,
				message: $t( 'donation_form_is_anonymous_error' ),
				focusElement: 'isAnonymous-false',
				scrollElement: 'payment-form-is-anonymous',
			},
			{
				fieldName: 'salutation',
				validity: store.state.address.validity.salutation,
				message: $t( 'donation_form_salutation_error' ),
				focusElement: 'salutation-0',
				scrollElement: 'address-form-salutation',
			},
			{
				fieldName: 'firstName',
				validity: store.state.address.validity.firstName,
				message: $t( 'donation_form_firstname_error' ),
				focusElement: 'first-name',
				scrollElement: 'address-form-first-name',
			},
			{
				fieldName: 'lastName',
				validity: store.state.address.validity.lastName,
				message: $t( 'donation_form_lastname_error' ),
				focusElement: 'last-name',
				scrollElement: 'address-form-last-name',
			},
			{
				fieldName: 'email',
				validity: store.state.address.validity.email,
				message: $t( 'donation_form_email_error' ),
				focusElement: 'email',
				scrollElement: 'address-form-email',
			},
			{
				fieldName: 'country',
				validity: store.state.address.validity.country,
				message: $t( 'donation_form_country_error' ),
				focusElement: 'country',
				scrollElement: 'address-form-country',
			},
			{
				fieldName: 'postcode',
				validity: store.state.address.validity.postcode,
				message: $t( 'donation_form_zip_error' ),
				focusElement: 'post-code',
				scrollElement: 'address-form-post-code',
			},
			{
				fieldName: 'city',
				validity: store.state.address.validity.city,
				message: $t( 'donation_form_city_error' ),
				focusElement: 'city',
				scrollElement: 'address-form-city',
			},
			{
				fieldName: 'street',
				validity: store.state.address.validity.street,
				message: $t( 'donation_form_street_error' ),
				focusElement: 'street',
				scrollElement: 'address-form-street',
			},
		]"
	/>
	<ErrorSummary
		v-if="addressType === 'company_with_contact'"
		:is-visible="showErrorSummary"
		:items="[
			{
				fieldName: 'amount',
				validity: store.state.payment.validity.amount,
				message: $t( 'error_summary_amount' ),
				focusElement: 'amount-500',
				scrollElement: 'payment-form-amount',
			},
			{
				fieldName: 'type',
				validity: store.state.payment.validity.type,
				message: $t( 'error_summary_payment_type' ),
				focusElement: 'paymentType-0',
				scrollElement: 'payment-form-type',
			},
			{
				fieldName: 'iban',
				validity: store.state.bankdata.validity.iban,
				message: $t( 'donation_form_payment_iban_error' ),
				focusElement: 'iban',
				scrollElement: 'payment-form-iban-calculator',
			},
			{
				fieldName: 'isAnonymous',
				validity: store.state.address.validity.isAnonymous,
				message: $t( 'donation_form_is_anonymous_error' ),
				focusElement: 'isAnonymous-false',
				scrollElement: 'payment-form-is-anonymous',
			},
			{
				fieldName: 'salutation',
				validity: store.state.address.validity.salutation,
				message: $t( 'donation_form_salutation_error' ),
				focusElement: 'salutation-0',
				scrollElement: 'address-form-salutation',
			},
			{
				fieldName: 'firstName',
				validity: store.state.address.validity.firstName,
				message: $t( 'donation_form_firstname_error' ),
				focusElement: 'first-name',
				scrollElement: 'address-form-first-name',
			},
			{
				fieldName: 'lastName',
				validity: store.state.address.validity.lastName,
				message: $t( 'donation_form_lastname_error' ),
				focusElement: 'last-name',
				scrollElement: 'address-form-last-name',
			},
			{
				fieldName: 'email',
				validity: store.state.address.validity.email,
				message: $t( 'donation_form_email_error' ),
				focusElement: 'email',
				scrollElement: 'address-form-email',
			},
			{
				fieldName: 'companyName',
				validity: store.state.address.validity.companyName,
				message: $t( 'donation_form_companyname_error' ),
				focusElement: 'company-name',
				scrollElement: 'address-form-company-name',
			},
			{
				fieldName: 'country',
				validity: store.state.address.validity.country,
				message: $t( 'donation_form_country_error' ),
				focusElement: 'country',
				scrollElement: 'address-form-country',
			},
			{
				fieldName: 'postcode',
				validity: store.state.address.validity.postcode,
				message: $t( 'donation_form_zip_error' ),
				focusElement: 'post-code',
				scrollElement: 'address-form-post-code',
			},
			{
				fieldName: 'city',
				validity: store.state.address.validity.city,
				message: $t( 'donation_form_city_error' ),
				focusElement: 'city',
				scrollElement: 'address-form-city',
			},
			{
				fieldName: 'street',
				validity: store.state.address.validity.street,
				message: $t( 'donation_form_street_error' ),
				focusElement: 'street',
				scrollElement: 'address-form-street',
			},
		]"
	/>
</template>

<script setup lang="ts">

import { useStore } from 'vuex';
import ErrorSummary from '@src/components/shared/ErrorSummary.vue';
import { computed } from 'vue';
import { AddressType } from '@src/store/address/constants';

interface Props {
	showErrorSummary: boolean;
}

defineProps<Props>();
const store = useStore();
const addressType = computed<AddressType>( () => store.getters[ 'address/addressType' ] );

</script>
