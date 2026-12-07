<script setup>
import { computed } from 'vue'

const props = defineProps({ r: Object, kindLabel: String, clockLabel: String, done: Boolean, readOnly: Boolean, nextLabel: String, urgent: Boolean })
defineEmits(['change'])
const month = computed(() => props.r.due.toLocaleDateString('en-GB', { month: 'short', timeZone: 'Asia/Kolkata' }))
const weekday = computed(() => props.r.due.toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'Asia/Kolkata' }))
</script>

<template>
  <article class="card" :class="['k-' + r.kind, { done }]">
    <time class="date" :datetime="r.date" :aria-label="r.date">
      <span>{{ month }}</span><b>{{ r.date.slice(-2) }}</b><span>{{ weekday }}</span>
    </time>
    <div class="card-body">
      <div class="meta"><span class="kind">{{ kindLabel }}</span><strong v-if="nextLabel" :class="{ urgent }">{{ nextLabel }}</strong></div>
      <h3><a v-if="r.url" :href="r.url" target="_blank" rel="noopener">{{ r.title }}</a><template v-else>{{ r.title }}</template></h3>
      <p v-if="r.part" class="part">{{ r.part }}</p>
      <p v-if="r.note" class="note">{{ r.note }}</p>
      <p v-if="r.marks" class="note">{{ r.marks }} {{ r.marks == 1 ? 'mark' : 'marks' }}</p>
      <div class="card-foot">
        <time :datetime="r.due.toISOString()">{{ clockLabel }}</time>
        <button v-if="!readOnly" type="button" :aria-label="(done ? 'Undo completion of ' : 'Mark done: ') + r.title + ' ' + r.part" @click="$emit('change')">
          <span aria-hidden="true">{{ done ? '↶' : '✓' }}</span> {{ done ? 'Undo' : 'Mark done' }}
        </button>
      </div>
    </div>
  </article>
</template>
