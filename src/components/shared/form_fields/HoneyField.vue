<template>
	<div class="field-container form_hPassword" aria-hidden="true">
		<label for="hPassword">Password</label>
		<input type="text" name="hPassword" id="password" tabindex="-1" autocomplete="off"/>
	</div>
</template>

<script setup lang="ts">

</script>

<style lang="scss">
	.form_hPassword {
		position: absolute;
		left: -9999px;
		width: 1px;
		height: 1px;
		overflow: hidden;
	}
</style>
