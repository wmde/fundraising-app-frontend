<template>
	<ErrorSummary
		v-if="addressType === AddressTypeModel.PERSON"
		:is-visible="showErrorSummary"
		:items="[
			{
				fieldName: 'addressType',
				validity: store.state.address.validity.addressType,
				message: $t( 'membership_form_section_address_error' ),
				focusElement: 'addressType-0',
				scrollElement: 'address-form-type',
			},
			{
				fieldName: 'salutation',
				validity: store.state.address.validity.salutation,
				message: $t( 'membership_form_salutation_error' ),
				focusElement: 'salutation-0',
				scrollElement: 'address-form-salutation',
			},
			{
				fieldName: 'firstName',
				validity: store.state.address.validity.firstName,
				message: $t( 'membership_form_firstname_error' ),
				focusElement: 'first-name',
				scrollElement: 'address-form-first-name',
			},
			{
				fieldName: 'lastName',
				validity: store.state.address.validity.lastName,
				message: $t( 'membership_form_lastname_error' ),
				focusElement: 'last-name',
				scrollElement: 'address-form-last-name',
			},
			{
				fieldName: 'street',
				validity: store.state.address.validity.street,
				message: $t( 'membership_form_street_error' ),
				focusElement: 'street',
				scrollElement: 'address-form-street',
			},
			{
				fieldName: 'postcode',
				validity: store.state.address.validity.postcode,
				message: $t( 'membership_form_zip_error' ),
				focusElement: 'post-code',
				scrollElement: 'address-form-post-code',
			},
			{
				fieldName: 'city',
				validity: store.state.address.validity.city,
				message: $t( 'membership_form_city_error' ),
				focusElement: 'city',
				scrollElement: 'address-form-city',
			},
			{
				fieldName: 'country',
				validity: store.state.address.validity.country,
				message: $t( 'membership_form_country_error' ),
				focusElement: 'country',
				scrollElement: 'address-form-country',
			},
			{
				fieldName: 'email',
				validity: store.state.address.validity.email,
				message: $t( 'membership_form_email_error' ),
				focusElement: 'email',
				scrollElement: 'address-form-email',
			},
		]"
	/>
	<ErrorSummary
		v-if="addressType === AddressTypeModel.COMPANY"
		:is-visible="showErrorSummary"
		:items="[
			{
				fieldName: 'companyName',
				validity: store.state.address.validity.companyName,
				message: $t( 'membership_form_companyname_error' ),
				focusElement: 'company-name',
				scrollElement: 'address-form-company-name',
			},
			{
				fieldName: 'street',
				validity: store.state.address.validity.street,
				message: $t( 'membership_form_street_error' ),
				focusElement: 'street',
				scrollElement: 'address-form-street',
			},
			{
				fieldName: 'postcode',
				validity: store.state.address.validity.postcode,
				message: $t( 'membership_form_zip_error' ),
				focusElement: 'post-code',
				scrollElement: 'address-form-post-code',
			},
			{
				fieldName: 'city',
				validity: store.state.address.validity.city,
				message: $t( 'membership_form_city_error' ),
				focusElement: 'city',
				scrollElement: 'address-form-city',
			},
			{
				fieldName: 'country',
				validity: store.state.address.validity.country,
				message: $t( 'membership_form_country_error' ),
				focusElement: 'country',
				scrollElement: 'address-form-country',
			},
			{
				fieldName: 'email',
				validity: store.state.address.validity.email,
				message: $t( 'membership_form_email_error' ),
				focusElement: 'email',
				scrollElement: 'address-form-email',
			},
		]"
	/>
</template>

<script setup lang="ts">

import ErrorSummary from '@src/components/shared/ErrorSummary.vue';
import { useStore } from 'vuex';
import { AddressTypeModel } from '@src/view_models/AddressTypeModel';

interface Props {
	showErrorSummary: boolean;
	addressType: AddressTypeModel;
}

defineProps<Props>();
const store = useStore();

</script>
