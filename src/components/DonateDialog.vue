<template>
  <el-dialog
    v-model="visible"
    class="donate-dialog"
    modal-class="donate-modal"
    width="min(660px, calc(100vw - 24px))"
    align-center
    append-to-body
    destroy-on-close
  >
    <template #header>
      <div class="donate-head">
        <span class="donate-mark"><el-icon :size="21"><Coffee /></el-icon></span>
        <div class="donate-head-text">
          <h2>赞赏我</h2>
          <p>如果这个小工具帮到了你，欢迎请我喝杯咖啡</p>
        </div>
      </div>
    </template>

    <div class="donate-grid">
      <section class="donate-card donate-card--wechat">
        <div class="donate-card-head">
          <span class="platform platform--wechat">微信</span>
          <strong>微信赞赏</strong>
          <span class="scan-tip">扫一扫</span>
        </div>
        <div class="qr-frame">
          <el-image
            class="donate-qr"
            :src="wechatQr"
            alt="微信赞赏码"
            fit="contain"
            :preview-src-list="[wechatQr]"
            preview-teleported
            hide-on-click-modal
          />
        </div>
        <p class="donate-card-note">微信扫一扫，请我喝杯咖啡</p>
      </section>

      <section class="donate-card donate-card--alipay">
        <div class="donate-card-head">
          <span class="platform platform--alipay">支付宝</span>
          <strong>支付宝赞赏</strong>
          <span class="scan-tip">扫一扫</span>
        </div>
        <div class="qr-frame">
          <el-image
            class="donate-qr"
            :src="alipayQr"
            alt="支付宝收款码"
            fit="contain"
            :preview-src-list="[alipayQr]"
            preview-teleported
            hide-on-click-modal
          />
        </div>
        <p class="donate-card-note">支付宝扫一扫，支持信用卡 / 花呗</p>
      </section>
    </div>

    <div class="donate-foot">
      <span class="donate-heart">♥</span>
      感谢每一份支持，金额随意，心意最珍贵
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Coffee } from '@element-plus/icons-vue';

const props = defineProps<{ modelValue: boolean }>();
const emit = defineEmits<{ (e: 'update:modelValue', value: boolean): void }>();

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
});

const wechatQr = '/assets/donate/wechat-appreciation.png';
const alipayQr = '/assets/donate/alipay-qr.png';
</script>

<style scoped>
.donate-dialog :deep(.el-dialog__header) {
  padding: 22px 24px 6px;
  margin-right: 8px;
}

.donate-dialog :deep(.el-dialog__body) {
  padding: 14px 24px 10px;
}

.donate-dialog :deep(.el-dialog__footer) {
  display: none;
}

.donate-head {
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
}

.donate-mark {
  width: 42px;
  height: 42px;
  flex: none;
  border-radius: 14px;
  display: grid;
  place-items: center;
  color: #9a6726;
  background: linear-gradient(145deg, #fff4d8, #f4d99b);
  border: 1px solid rgba(201, 150, 58, 0.32);
  box-shadow: 0 6px 18px rgba(190, 139, 42, 0.18);
}

.dark .donate-mark {
  color: #f1c877;
  background: linear-gradient(145deg, #3a2b17, #241a0d);
  border-color: rgba(241, 200, 119, 0.22);
}

.donate-head-text h2 {
  margin: 0;
  font-size: 18px;
  line-height: 1.25;
  font-weight: 700;
  color: var(--text);
}

.donate-head-text p {
  margin: 3px 0 0;
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--sub);
}

.donate-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.donate-card {
  min-width: 0;
  padding: 13px;
  border-radius: 16px;
  border: 1px solid var(--line);
  background: var(--bg);
}

.donate-card--wechat {
  border-color: rgba(7, 193, 96, 0.2);
}

.donate-card--alipay {
  border-color: rgba(22, 119, 255, 0.2);
}

.donate-card-head {
  display: flex;
  align-items: center;
  gap: 7px;
  min-height: 22px;
  margin-bottom: 10px;
}

.donate-card-head strong {
  font-size: 13px;
  font-weight: 650;
  color: var(--text);
  white-space: nowrap;
}

.platform {
  flex: none;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  line-height: 16px;
  color: #fff;
}

.platform--wechat { background: #07c160; }
.platform--alipay { background: #1677ff; }

.scan-tip {
  margin-left: auto;
  font-size: 10.5px;
  color: var(--sub);
}

.qr-frame {
  height: 286px;
  padding: 9px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid rgba(20, 35, 52, 0.08);
  box-shadow: 0 8px 22px rgba(20, 35, 52, 0.08);
  display: grid;
  place-items: center;
  overflow: hidden;
}

.donate-qr {
  width: 100%;
  height: 100%;
  cursor: zoom-in;
}

.donate-qr :deep(img) {
  object-fit: contain !important;
}

.donate-card-note {
  margin: 10px 2px 0;
  font-size: 11px;
  line-height: 1.45;
  text-align: center;
  color: var(--sub);
}

.donate-foot {
  margin-top: 15px;
  padding: 10px 12px;
  border-radius: 11px;
  text-align: center;
  font-size: 11.5px;
  color: #8b6429;
  background: rgba(201, 150, 58, 0.09);
}

.dark .donate-foot {
  color: #dfb56b;
  background: rgba(201, 150, 58, 0.12);
}

.donate-heart {
  margin-right: 5px;
  color: #d38d2f;
}

@media (max-width: 560px) {
  .donate-dialog :deep(.el-dialog__header) {
    padding: 18px 16px 4px;
  }

  .donate-dialog :deep(.el-dialog__body) {
    padding: 12px 16px 8px;
    max-height: 72vh;
    overflow-y: auto;
  }

  .donate-grid {
    grid-template-columns: 1fr;
    gap: 11px;
  }

  .qr-frame { height: 300px; }

  .donate-head-text p { font-size: 11.5px; }
}
</style>
