<template>
	<label>
		<slot/>
		<input
			v-model="inputModel"
			:value="inputModel"
			type="checkbox"
			class="toggle"
			:name="name"
			:id="inputId"
			:disabled="disabled"
			:aria-describedby="ariaDescribedby"
			@focus="formTracker.trackFieldEntered( name )"
		/>
	</label>
</template>

<script setup lang="ts">
import { useInputModel } from '@src/components/shared/form_elements/useInputModel';
import { inject } from 'vue';
import { FormTracker } from '@src/util/FormTracker';

interface Props {
	modelValue: boolean | null;
	name: string;
	inputId: string;
	disabled?: boolean;
	required?: boolean;
	ariaDescribedby?: string | undefined;
}

const props = withDefaults( defineProps<Props>(), {
	disabled: false,
	required: false,
} );
const emit = defineEmits( [ 'update:modelValue' ] );

const inputModel = useInputModel<boolean>( () => props.modelValue, props.modelValue, emit );
const formTracker = inject<FormTracker>( 'formTracker' );

</script>
