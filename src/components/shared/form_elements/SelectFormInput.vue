<template>
	<select
		v-model="inputModel"
		:name="name"
		:id="selectId"
		:disabled="disabled"
		:class="{ 'is-danger': hasError }"
		:aria-invalid="hasError"
		:aria-describedby="ariaDescribedby"
		@focus="formTracker.trackFieldEntered( name )"
	>
		<slot/>
	</select>
</template>

<script setup lang="ts">

import { useInputModel } from '@src/components/shared/form_elements/useInputModel';
import { inject } from 'vue';
import { FormTracker } from '@src/util/FormTracker';

interface Props {
	modelValue: string | number;
	name: string;
	selectId: string;
	hasError?: boolean;
	disabled?: boolean;
	required?: boolean;
	ariaDescribedby?: string | undefined;
}

const props = withDefaults( defineProps<Props>(), {
	hasError: false,
	disabled: false,
	required: false,
} );
const emit = defineEmits( [ 'update:modelValue', 'focus', 'blur' ] );

const inputModel = useInputModel<string | number>( () => props.modelValue, props.modelValue, emit );
const formTracker = inject<FormTracker>( 'formTracker' );

</script>
