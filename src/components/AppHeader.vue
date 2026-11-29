<template>
  <header class="head">
    <div class="brand">
      <img class="logo" :src="'/assets/icons/app.png'" alt="">
      <div class="titles">
        <div class="h1-row">
          <h1>局域网互传</h1>
          <span class="live" :class="{ off: !connected }"><i></i>{{ connected ? '已连接' : '连接中…' }}</span>
        </div>
        <button class="addr" type="button" title="点击复制局域网地址" @click="emit('copy', address)">
          {{ displayAddress }}
        </button>
      </div>
    </div>

    <el-input
      id="q"
      class="search"
      :model-value="query"
      placeholder="搜索消息或文件"
      clearable
      @input="onInput"
    >
      <template #prefix>
        <img class="search-ico" :src="'/assets/icons/ui-search.png'" alt="">
      </template>
    </el-input>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  connected: boolean;
  address: string;
  query: string;
}>();

const emit = defineEmits<{
  (e: 'update:query', value: string): void;
  (e: 'copy', value: string): void;
}>();

const displayAddress = computed(() => props.address.replace(/^https?:\/\//, '') || '正在获取局域网地址…');

function onInput(value: string) {
  emit('update:query', value ?? '');
}
</script>
