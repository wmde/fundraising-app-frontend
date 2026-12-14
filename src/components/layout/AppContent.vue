<template>
	<div :class="[ 'main-content', { 'sidebar': $slots.sidebar } ]" :data-direction="$slots.sidebar ? 'rtl' : null" data-nowrap>
		<main id="content" class="stretch-single-content-card flow">
			<slot name="content"/>
		</main>
		<aside v-if="$slots.sidebar">
			<slot name="sidebar"/>
		</aside>
	</div>
</template>
