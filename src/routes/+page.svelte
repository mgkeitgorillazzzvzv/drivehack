<script lang="ts">
    import hero from "$lib/assets/hero.svg";
    import tram from "$lib/assets/tram.svg";
    import bus from "$lib/assets/bus.svg";
    import connections from "$lib/assets/connections.svg";
    import train from "$lib/assets/train.svg";
    import qr from "$lib/assets/qrcode.svg";
    import hero_mobile from "$lib/assets/hero_mobile.svg";
    import mgkeit_arvtr from "$lib/assets/mgkeit_arvtr.svg";
    import Toast from "$lib/components/Toast.svelte";
    import mt from "$lib/assets/mt.png";
    import mosobr from "$lib/assets/mosobr_footer.png";
    import bestrans from "$lib/assets/bestrans.png";
    import metro from "$lib/assets/metro.svg";
    import codd from "$lib/assets/codd.png";
    import { enhance } from '$app/forms';
    import type { ActionData, PageData } from './$types';

    let { form: actionResult, data } = $props<{ form: ActionData, data: PageData }>();

    let form = $state({
        leaderFio: "",
        phone: "",
        email: "",
        teamName: "",
        membersFio: "",
        organization: "",
    });

    let touched = $state({} as Record<string, boolean>);
    let submitted = $state(false);
    let consent = $state(false);

    // Состояние тоста
    let toastMessage = $state('');
    let toastType: 'success' | 'error' | 'warning' = $state('success');
    let showToast = $state(false);

    // Для отслеживания позиции формы
    let formElement = $state<HTMLFormElement>();

    function errorFor(key: keyof typeof form): string | null {
        const v = form[key];
        switch (key) {
            case "leaderFio":
                return v.trim() ? null : "Укажи ФИО представителя";
            case "phone": {
                const digits = v.replace(/\D/g, "");
                return digits.length >= 11
                    ? null
                    : "Укажи телефон в формате +7 (XXX) XXX-XX-XX";
            }
            case "email":
                return /.+@.+\..+/.test(v.trim()) ? null : "Неверный E‑mail";
            case "teamName":
                return v.trim()
                    ? null
                    : "Укажи название команды или «самостоятельно»";
            case "membersFio": {
                if (!v.trim()) return "Перечисли участников через запятую";

                const members = v.split(',').map(name => name.trim()).filter(name => name.length > 0);
                if (members.length < 3) return "В команде должно быть минимум 3 участника";
                if (members.length > 5) return "В команде должно быть максимум 5 участников";

                // Проверяем, если остается мало мест
                if (data?.remainingSlots !== undefined) {
                    if (data.remainingSlots < 3) {
                        return `Осталось ${data.remainingSlots} мест, что недостаточно для формирования команды`;
                    }
                    if (data.remainingSlots < 5 && members.length !== data.remainingSlots) {
                        return `Осталось ${data.remainingSlots} мест. Команда должна содержать ровно ${data.remainingSlots} участников`;
                    }
                }

                return null;
            }
            case "organization":
                return v.trim() ? null : "Укажи учебное заведение";
            default:
                return null;
        }
    }

    const isValid = $derived(
        data?.registrationAllow &&
        !errorFor("leaderFio") &&
            !errorFor("phone") &&
            !errorFor("email") &&
            !errorFor("teamName") &&
            !errorFor("membersFio") &&
            !errorFor("organization") &&
            consent,
    );

    function formatRuPhone(v: string): string {
        const d = v.replace(/\D/g, "");
        let s = d;
        if (s.startsWith("8")) s = "7" + s.slice(1);
        if (!s.startsWith("7")) s = "7" + s;
        const p1 = s.slice(1, 4);
        const p2 = s.slice(4, 7);
        const p3 = s.slice(7, 9);
        const p4 = s.slice(9, 11);
        let out = "+7";
        if (p1) out += ` (${p1}` + (p1.length === 3 ? ") " : "");
        if (p2) out += p1.length === 3 ? `${p2}` : "";
        if (p3) out += `-${p3}`;
        if (p4) out += `-${p4}`;
        return out;
    }

    function onPhoneInput(e: Event): void {
        const target = e.target as HTMLInputElement;
        form.phone = formatRuPhone(target.value);
    }
    const availableParticipantsText = $derived.by(() => {
        if (data?.remainingSlots === undefined) return '';
        if (data.remainingSlots >= 5) return '3-5 человек';
        if (data.remainingSlots >= 3) return `${data.remainingSlots} человека`;
        return `${data.remainingSlots} человек (регистрация закрыта)`;
    });
    function showToastMessage(message: string, type: 'success' | 'error' | 'warning') {
        toastMessage = message;
        toastType = type;
        showToast = true;
    }

    function closeToast() {
        showToast = false;
    }

    // Обрабатываем результат отправки формы
    $effect(() => {
        if (actionResult?.success) {
            // Очищаем форму после успешной отправки
            form = {
                leaderFio: "",
                phone: "",
                email: "",
                teamName: "",
                membersFio: "",
                organization: "",
            };
            consent = false;
            touched = {};
            submitted = false;

            // Показываем тост об успехе
            showToastMessage('Заявка успешно отправлена!', 'success');
        } else if (actionResult?.error) {
            // Показываем тост с ошибкой
            showToastMessage(actionResult.error, 'error');

            if (actionResult.leaderFio !== undefined) {
                // Восстанавливаем значения формы после ошибки
                form = {
                    leaderFio: actionResult.leaderFio || "",
                    phone: actionResult.phone || "",
                    email: actionResult.email || "",
                    teamName: actionResult.teamName || "",
                    membersFio: actionResult.membersFio || "",
                    organization: actionResult.organization || "",
                };
            }
        }
    });
</script>

<!-- Main content container with p-default for text content -->
<div class="p-default">
    <!-- Header section -->
    <div class="font-extrabold text-2xl mb-8 text-center md:text-left">DriveHack 4.0</div>

    <div class="mb-12">
        <img
            src={hero}
            alt="DriveHack 4.0"
            class="w-full **:h-auto hidden md:block"
        />
        <img
            src={hero_mobile}
            alt="DriveHack 4.0"
            class="w-full h-auto md:hidden"
        />
    </div>

   <div class="flex md:flex-row flex-col gap-8 relative">
        <div class="flex flex-col flex-1 relative">
            <div class="text-secondary font-bold text-3xl mb-8 relative z-10">
                DriveHack - хакатон про перспективные ИТ-разработки для
                Московскго транспорта.
            </div>

            <div class="relative mb-8">
                <img src={tram} alt="Трамвай" class="img-overflow-tram" />
            </div>
        </div>

        <div class="flex flex-col-reverse md:flex-col flex-1 relative">
            <div class="relative mb-8">
                <img src={bus} alt="Автобус" class="img-overflow-bus" />
            </div>

            <div class="relative">
                <img
                    src={connections}
                    alt=""
                    class="img-overflow-connections"
                />

                <div class="flex flex-col gap-3 relative z-10 max-w-[25rem]">
                    <div class="font-bold text-3xl">
                        Стань тем, кто создает новую реальность
                    </div>
                    <div>
                        Если ты из Москвы или Подмосковья и тебе от 14 до 18
                        лет, то мы очень ждем тебя! Неважно, новичок ты или уже
                        опытный разработчик – главное, твое желание творить и
                        учиться.
                    </div>
                    <div>
                        Не упусти свой шанс стать частью чего-то большого!
                    </div>
                    <div>
                        Участников ждут памятные подарки, а лучшие три команды получат особые награды!
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

    <div class="p-default my-12 md:hidden">
        <img src={mgkeit_arvtr} alt="МГКЭИТ АРВТР" class="w-full h-auto" />
    </div>

<div class="parallelogram-block">
    <div class="parallelogram-bg">
        <svg
            class="parallelogram-svg"
            width="1440"
            height="1045"
            viewBox="0 0 1440 1045"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="none"
        >
            <path
                d="M-141 240.91L1591 0.114746V799.5L-141 1044.61V240.91Z"
                fill="#E30617"
            />
        </svg>
    </div>

    <div class="parallelogram-content">
        <div class="train-illustration">
            <img src={train} alt="Поезд" class="train-svg hidden md:block" />
        </div>
        <div class="registration-form">
            {#if data?.registrationAllow}
                <div
                    class="border-0 md:border-2 md:border-[#FF6870] rounded-2xl p-3 bg-transparent md:bg-white/5"
                >
                    <h2
                        class="text-xl md:text-2xl font-bold mb-4 text-right md:text-left text-white"
                    >
                        Форма участника
                    </h2>
                    <form
                        bind:this={formElement}
                        class="flex flex-col gap-3 items-start"
                        method="POST"
                        use:enhance={() => {
                            submitted = true;

                            return async ({ result, update }) => {
                                // Не перематываем страницу и не делаем полное обновление
                                await update({ reset: false });
                                submitted = false;
                            };
                        }}
                    >
                        <input
                            type="text"
                            name="leaderFio"
                            placeholder="ФИО представителя команды"
                            class="form-input-base {errorFor('leaderFio')
                                ? 'form-input-error'
                                : ''}"
                            bind:value={form.leaderFio}
                            onblur={() => (touched.leaderFio = true)}
                        />

                        <input
                            type="tel"
                            name="phone"
                            placeholder="+7 (___) _ - _ _ - _ _"
                            class="form-input-base {errorFor('phone')
                                ? 'form-input-error'
                                : ''}"
                            value={form.phone}
                            oninput={onPhoneInput}
                            onblur={() => (touched.phone = true)}
                        />

                        <input
                            type="email"
                            name="email"
                            placeholder="Почта"
                            class="form-input-base {errorFor('email')
                                ? 'form-input-error'
                                : ''}"
                            bind:value={form.email}
                            onblur={() => (touched.email = true)}
                        />

                        <input
                            type="text"
                            name="teamName"
                            placeholder="Название команды"
                            class="form-input-base {errorFor('teamName')
                                ? 'form-input-error'
                                : ''}"
                            bind:value={form.teamName}
                            onblur={() => (touched.teamName = true)}
                        />

                        <textarea
                            name="membersFio"
                            placeholder="ФИО участников команды (через запятую, {availableParticipantsText})"
                            rows="3"
                            class="form-input-base {errorFor('membersFio')
                                ? 'form-input-error'
                                : ''}"
                            bind:value={form.membersFio}
                            onblur={() => (touched.membersFio = true)}
                        ></textarea>

                        <input
                            type="text"
                            name="organization"
                            placeholder="Учебное заведение"
                            class="form-input-base {errorFor('organization')
                                ? 'form-input-error'
                                : ''}"
                            bind:value={form.organization}
                            onblur={() => (touched.organization = true)}
                        />

                        <div class="mt-3 flex flex-col gap-1">
                            <label
                                class="flex items-start gap-2 cursor-pointer select-none"
                            >
                                <input
                                    type="checkbox"
                                    bind:checked={consent}
                                    class="w-4 h-4 border-2 border-[#3DD5AF] rounded bg-transparent mt-0.5 cursor-pointer accent-[#3DD5AF]"
                                />
                                <span class="text-white text-xs leading-tight"
                                    >Даю согласие на обработку персональных данных</span
                                >
                            </label>
                        </div>

                        <button
                            type="submit"
                            class="border-none bg-none p-0 cursor-pointer transition-all duration-300 self-start hover:not-disabled:-translate-y-0.5 hover:not-disabled:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:filter-none"
                            disabled={!isValid || submitted}
                        >
                            <svg
                                class="btn-svg"
                                width="240"
                                height="115"
                                viewBox="0 0 302 144"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    d="M300.742 48.9839L49.7443 21.2429L11.4266 94.9802L290.548 105.151L300.742 48.9839Z"
                                    fill="#3DD5AF"
                                />
                                <path
                                    fill-rule="evenodd"
                                    clip-rule="evenodd"
                                    d="M0.881348 42.4764L277.19 35.2843V82.248L0.881348 92.821V83.8873V82.248V78.6417V71.5872V42.4764Z"
                                    fill="white"
                                />
                                <text
                                    x="139"
                                    y="68"
                                    text-anchor="middle"
                                    fill="#E4000D"
                                    font-family="Montserrat"
                                    font-weight="bold"
                                    font-size="16"
                                    transform="rotate(-4 139 68)">{submitted ? 'Отправка...' : 'Отправить'}</text
                                >
                            </svg>
                        </button>
                    </form>
                </div>
            {:else}
                <div class="text-white text-3xl font-bold">
                    Регистрация закрыта
                </div>
            {/if}


            <a href="Положение_о_проведении_Хакатона_DriveHack_4_0.pdf" download
                class="bg-transparent border-2 border-white rounded-full px-4 py-2 text-white text-base font-bold cursor-pointer transition-all duration-300 self-start hover:bg-white hover:text-[#E30617] hover:-translate-y-0.5"
                >ПОЛОЖЕНИЕ О ХАКАТОНЕ</a
            >
        </div>
    </div>
</div>

<div class="p-default grid grid-cols-1 md:grid-cols-3 gap-4">
    <div class="flex flex-col gap-3">
        <div class="text-3xl font-bold">Контакты</div>
        <div class="font-2xl">+7 (916) 367-06-90</div>
            <div class="flex flex-col gap-1">
        <div class="text-2xl font-semibold">Организационные вопросы</div>
        <div class="font-2xl">drivehack@arvtr.ru</div>
    </div>
    </div>

    <div class="flex flex-col gap-3">
        <div class="text-3xl font-bold">График работы</div>
        <div class="font-2xl">пн-пт<br />08:00-17:00</div>
    </div>
    <img src={qr} alt="" />
</div>
<div class="p-default">
    <div class="flex md:flex-wrap md:justify-center gap-8 items-center overflow-x-auto md:overflow-visible scale-80 ">
        <div class="flex-shrink-0 flex justify-center items-center w-[200px] h-[200px]">
            <img src={mosobr} alt="Московское образование" class="max-w-[150px] max-h-[150px] object-contain transition-transform duration-300 hover:scale-110 filter invert brightness-0 saturate-0" />
        </div>
        <div class="flex-shrink-0 flex justify-center items-center w-[200px] h-[200px]">
            <img src={mt} alt="Московский транспорт" class="max-w-[180px] max-h-[180px] object-contain transition-transform duration-300 hover:scale-110 filter invert brightness-0 saturate-0" />
        </div>
        <div class="flex-shrink-0 flex justify-center items-center w-[200px] h-[200px]">
            <img src={metro} alt="Московский метрополитен" class="max-w-[180px] max-h-[180px] object-contain transition-transform duration-300 hover:scale-110 filter invert brightness-0 saturate-0" />
        </div>
        <div class="flex-shrink-0 flex justify-center items-center w-[200px] h-[200px]">
            <img src={bestrans} alt="ИЦ Безопасный транспорт" class="max-w-[160px] max-h-[170px] object-contain transition-transform duration-300 hover:scale-110 filter invert brightness-0 saturate-0" />
        </div>
        <div class="flex-shrink-0 flex justify-center items-center w-[200px] h-[200px]">
            <img src={codd} alt="ЦОДД" class="max-w-[150px] max-h-[150px] object-contain transition-transform duration-300 hover:scale-110 ml-[-2rem] filter invert brightness-0 saturate-0" />
        </div>
    </div>
</div>

<Toast
    message={toastMessage}
    type={toastType}
    bind:show={showToast}
    onClose={closeToast}
/>
