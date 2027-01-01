<script setup>
/** Everything a person can do with a record: favourite, status, rating, note, lists. */
import { ref, computed, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useCollectionStore } from '@/stores/collection'
import { useLocalized } from '@/composables/useLocalized'
const props = defineProps({ refKey: { type: String, required: true }, watchable: Boolean })
const { t } = useLocalized()
const $q = useQuasar()
const lib = useCollectionStore()
const it = computed(() => lib.get(props.refKey))
const note = ref(it.value.note)
watch(() => props.refKey, () => { note.value = it.value.note })
const fav = () => { const on = !it.value.fav; lib.patch(props.refKey, { fav: on }); $q.notify({ message: t(on ? 'notify.saved' : 'notify.removed') }) }
const setStatus = (s) => lib.patch(props.refKey, { status: it.value.status === s ? '' : s })
const saveNote = () => { lib.patch(props.refKey, { note: note.value.trim() }); $q.notify({ type: 'positive', message: t('notify.noteSaved') }) }
const newList = () => $q.dialog({ title: t('save.newList'), prompt: { model: '', isValid: (v) => v.trim().length > 1, label: t('save.listName') }, cancel: t('common.cancel'), ok: t('common.create') }).onOk((n) => { lib.addList(n.trim()); lib.toggleInList(lib.lists.at(-1).id, props.refKey) })
</script>

<template>
  <section class="save" :aria-label="t('save.title')">
    <div class="row-wrap">
      <q-btn no-caps unelevated class="btn-main" :icon="it.fav ? 'favorite' : 'favorite_border'" :label="t(it.fav ? 'save.faved' : 'save.fav')" :aria-pressed="it.fav" @click="fav" />
      <q-btn no-caps flat class="btn-line" icon="playlist_add" :label="t('save.lists')">
        <q-menu><q-list style="min-width:240px">
          <q-item v-for="l in lib.lists" :key="l.id" clickable @click="lib.toggleInList(l.id, refKey)"><q-item-section avatar><q-icon :name="l.keys.includes(refKey) ? 'check_box' : 'check_box_outline_blank'" /></q-item-section><q-item-section>{{ l.name }}</q-item-section></q-item>
          <q-item v-close-popup clickable @click="newList"><q-item-section avatar><q-icon name="add" /></q-item-section><q-item-section>{{ t('save.newList') }}</q-item-section></q-item>
        </q-list></q-menu>
      </q-btn>
    </div>
    <div v-if="watchable" class="row-wrap" role="group" :aria-label="t('save.status')"><button v-for="s in ['want', 'watching', 'seen']" :key="s" type="button" class="chip" :aria-pressed="it.status === s" @click="setStatus(s)">{{ t(`status.${s}`) }}</button></div>
    <div class="row-wrap"><span class="muted">{{ t('save.rating') }}</span><q-rating :model-value="it.rating" size="28px" color="amber-7" icon="star_border" icon-selected="star" :max="5" @update:model-value="(v) => lib.patch(refKey, { rating: v })" /></div>
    <q-input v-model="note" outlined autogrow type="textarea" :label="t('save.note')" maxlength="1200" />
    <q-btn v-if="note.trim() !== it.note" no-caps flat class="btn-line" :label="t('save.saveNote')" @click="saveNote" />
  </section>
</template>

<style scoped>.save{display:grid;gap:14px;justify-items:start}.save .q-input{width:100%}</style>
