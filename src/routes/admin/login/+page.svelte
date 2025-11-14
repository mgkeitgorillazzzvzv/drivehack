<script lang="ts">
  export let form: { error?: string } | undefined;
</script>

<section class="p-default py-20 max-w-xl">
  <h1 class="text-header-large font-bold mb-6">Вход в админку</h1>
  {#if form?.error}
    <p class="text-red-400 mb-4">{form.error}</p>
  {/if}
  <form method="POST" class="space-y-4">
    <div>
      <label for="token" class="block mb-1 text-sm text-gray-300">Пароль</label>
      <input
        id="token"
        name="token"
        type="password"
        required
        class="w-full rounded bg-white/5 border border-white/10 px-3 py-2 outline-none focus:ring-2 focus:ring-secondary"
        placeholder="Введите пароль"
      />
    </div>
    <button
      type="submit"
      class="px-5 py-2 rounded bg-secondary text-black font-medium hover:opacity-90"
    >
      Войти
    </button>
  </form>
</section>

