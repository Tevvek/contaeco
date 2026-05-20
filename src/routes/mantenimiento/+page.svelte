<script lang="ts">
	import logoHorizontal from '$lib/assets/logo-horizontal.svg';
</script>

<svelte:head>
	<title>Estamos preparando algo increíble | CONTA-ECO</title>
	<meta
		name="description"
		content="CONTA-ECO está en mantenimiento mientras preparamos una plataforma para que gestores y autónomos gestionen sus finanzas con Veri*Factu."
	/>
</svelte:head>

<main class="maintenance-shell">
	<div class="ambient ambient-primary" aria-hidden="true"></div>
	<div class="ambient ambient-secondary" aria-hidden="true"></div>
	<div class="ledger-grid" aria-hidden="true"></div>

	<section class="maintenance-stage" aria-labelledby="maintenance-title">
		<header class="brand-bar">
			<a href="/mantenimiento" aria-label="CONTA-ECO" class="brand-mark">
				<img src={logoHorizontal} alt="CONTA-ECO" />
			</a>
			<p class="status-pill"><span></span> Mantenimiento planificado</p>
		</header>

		<div class="hero-copy">
			<p class="eyebrow">Nueva base financiera en construcción</p>
			<h1 id="maintenance-title">Estamos afinando algo increíble para gestores y autónomos.</h1>
			<p class="lead">
				Preparamos CONTA-ECO para que puedas ordenar facturas, obligaciones y decisiones
				financieras con una experiencia clara, segura y lista para el sistema Veri*Factu.
			</p>
		</div>

		<aside class="verifactu-panel" aria-label="Vista previa de la plataforma en construcción">
			<div class="panel-topline">
				<p>CONTA-ECO OS</p>
				<span>preparando</span>
			</div>

			<div class="document-stack" aria-hidden="true">
				<div class="document-sheet sheet-back"></div>
				<div class="document-sheet sheet-front">
					<div class="sheet-header">
						<span></span>
						<span></span>
					</div>
					<div class="invoice-lines">
						<i></i>
						<i></i>
						<i></i>
					</div>
					<div class="seal">VF</div>
				</div>
			</div>

			<div class="build-steps">
				<p><span>01</span> Facturación preparada para Veri*Factu</p>
				<p><span>02</span> Control financiero para autónomos</p>
				<p><span>03</span> Espacios de trabajo para gestorías</p>
			</div>
		</aside>

		<footer class="maintenance-note">
			<p>Volvemos pronto con una plataforma más sólida, más útil y más fácil de usar.</p>
		</footer>
	</section>
</main>

<style>
	:global(body) {
		background: oklch(0.985 0.008 68);
	}

	.maintenance-shell {
		position: relative;
		isolation: isolate;
		min-height: 100svh;
		overflow: hidden;
		padding: clamp(1.25rem, 2vw, 2rem);
		background:
			linear-gradient(135deg, oklch(0.985 0.008 68) 0%, oklch(0.965 0.017 74) 52%, oklch(0.94 0.025 195) 100%);
		color: oklch(0.22 0.025 265);
	}

	.ambient {
		position: absolute;
		z-index: -3;
		border-radius: 999px;
		filter: blur(18px);
		opacity: 0.68;
	}

	.ambient-primary {
		right: -8rem;
		top: -10rem;
		width: min(42vw, 34rem);
		height: min(42vw, 34rem);
		background: oklch(0.78 0.115 54 / 0.55);
	}

	.ambient-secondary {
		bottom: -12rem;
		left: -10rem;
		width: min(50vw, 40rem);
		height: min(50vw, 40rem);
		background: oklch(0.68 0.065 196 / 0.42);
	}

	.ledger-grid {
		position: absolute;
		inset: 0;
		z-index: -2;
		background-image:
			linear-gradient(oklch(0.54 0.04 196 / 0.11) 1px, transparent 1px),
			linear-gradient(90deg, oklch(0.54 0.04 196 / 0.11) 1px, transparent 1px);
		background-size: 4.25rem 4.25rem;
		mask-image: radial-gradient(circle at 45% 42%, black 0%, transparent 68%);
	}

	.maintenance-stage {
		display: grid;
		grid-template-columns: minmax(0, 1.08fr) minmax(19rem, 0.72fr);
		grid-template-rows: auto 1fr auto;
		min-height: calc(100svh - clamp(2.5rem, 4vw, 4rem));
		gap: clamp(2rem, 5vw, 5rem);
		max-width: 78rem;
		margin: 0 auto;
		padding: clamp(1.25rem, 2.8vw, 2.75rem);
		border: 1px solid oklch(0.82 0.018 75);
		border-radius: clamp(1.5rem, 3vw, 3rem);
		background: oklch(0.992 0.006 76 / 0.86);
		box-shadow: 0 1.5rem 5rem oklch(0.31 0.035 70 / 0.12);
	}

	.brand-bar {
		grid-column: 1 / -1;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.brand-mark {
		display: inline-flex;
		align-items: center;
		padding: 0.7rem 0;
	}

	.brand-mark img {
		width: clamp(12rem, 22vw, 18rem);
		height: auto;
	}

	.status-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.65rem;
		margin: 0;
		padding: 0.7rem 1rem;
		border: 1px solid oklch(0.72 0.08 54 / 0.35);
		border-radius: 999px;
		background: oklch(0.97 0.026 65);
		color: oklch(0.42 0.075 52);
		font-size: 0.82rem;
		font-weight: 750;
	}

	.status-pill span {
		width: 0.58rem;
		height: 0.58rem;
		border-radius: 999px;
		background: oklch(0.72 0.134 50);
		box-shadow: 0 0 0 0.35rem oklch(0.72 0.134 50 / 0.16);
	}

	.hero-copy {
		align-self: center;
		max-width: 44rem;
		padding-bottom: clamp(1rem, 6vh, 4rem);
	}

	.eyebrow {
		margin: 0 0 1.1rem;
		color: oklch(0.47 0.056 196);
		font-size: clamp(0.9rem, 1.6vw, 1rem);
		font-weight: 800;
		letter-spacing: -0.01em;
	}

	h1 {
		max-width: 12ch;
		margin: 0;
		font-size: clamp(3.4rem, 9.5vw, 7.8rem);
		font-weight: 900;
		line-height: 0.88;
		letter-spacing: -0.085em;
		text-wrap: balance;
	}

	.lead {
		max-width: 62ch;
		margin: clamp(1.4rem, 3vw, 2.25rem) 0 0;
		color: oklch(0.38 0.028 265);
		font-size: clamp(1.05rem, 2vw, 1.35rem);
		line-height: 1.72;
	}

	.verifactu-panel {
		position: relative;
		align-self: center;
		display: grid;
		gap: clamp(1.25rem, 3vw, 2rem);
		padding: clamp(1.25rem, 3vw, 2rem);
		border: 1px solid oklch(0.61 0.045 196 / 0.3);
		border-radius: 2rem;
		background: oklch(0.27 0.028 210);
		color: oklch(0.96 0.012 76);
		box-shadow: 0 2rem 4rem oklch(0.22 0.028 210 / 0.24);
	}

	.verifactu-panel::before {
		content: '';
		position: absolute;
		inset: 1rem;
		z-index: -1;
		border-radius: inherit;
		background: oklch(0.72 0.134 50 / 0.22);
		transform: rotate(-3deg) translate(-0.7rem, 0.45rem);
	}

	.panel-topline {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.panel-topline p,
	.panel-topline span {
		margin: 0;
		font-size: 0.78rem;
		font-weight: 800;
		letter-spacing: 0.02em;
	}

	.panel-topline span {
		color: oklch(0.83 0.105 58);
	}

	.document-stack {
		position: relative;
		min-height: 20rem;
		perspective: 900px;
	}

	.document-sheet {
		position: absolute;
		inset: 1rem 0.25rem auto;
		height: 17rem;
		border-radius: 1.35rem;
		background: oklch(0.965 0.014 76);
		box-shadow: 0 1rem 2rem oklch(0.12 0.02 210 / 0.28);
	}

	.sheet-back {
		background: oklch(0.62 0.055 196);
		transform: rotate(7deg) translate(1.5rem, 0.55rem);
		opacity: 0.72;
	}

	.sheet-front {
		padding: 1.35rem;
		color: oklch(0.23 0.025 265);
		transform: rotate(-4deg);
		animation: float-sheet 7s cubic-bezier(0.22, 1, 0.36, 1) infinite;
	}

	.sheet-header {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}

	.sheet-header span:first-child {
		display: block;
		width: 6.5rem;
		height: 1rem;
		border-radius: 999px;
		background: oklch(0.72 0.134 50);
	}

	.sheet-header span:last-child {
		display: block;
		width: 3rem;
		height: 3rem;
		border-radius: 0.9rem;
		background: oklch(0.89 0.048 74);
	}

	.invoice-lines {
		display: grid;
		gap: 0.85rem;
		margin-top: 3rem;
	}

	.invoice-lines i {
		display: block;
		height: 0.72rem;
		border-radius: 999px;
		background: oklch(0.81 0.016 265);
	}

	.invoice-lines i:nth-child(2) {
		width: 72%;
	}

	.invoice-lines i:nth-child(3) {
		width: 88%;
	}

	.seal {
		position: absolute;
		right: 1.2rem;
		bottom: 1.2rem;
		display: grid;
		place-items: center;
		width: 4.4rem;
		height: 4.4rem;
		border: 0.18rem solid oklch(0.56 0.055 196);
		border-radius: 999px;
		color: oklch(0.45 0.062 196);
		font-size: 1.2rem;
		font-weight: 900;
		transform: rotate(10deg);
	}

	.build-steps {
		display: grid;
		gap: 0.7rem;
	}

	.build-steps p {
		display: flex;
		align-items: baseline;
		gap: 0.9rem;
		margin: 0;
		padding: 0.85rem 0;
		border-top: 1px solid oklch(0.96 0.012 76 / 0.14);
		color: oklch(0.91 0.012 76);
		font-size: 0.95rem;
		line-height: 1.4;
	}

	.build-steps span {
		color: oklch(0.83 0.105 58);
		font-weight: 900;
	}

	.maintenance-note {
		grid-column: 1 / -1;
		max-width: 37rem;
		align-self: end;
	}

	.maintenance-note p {
		margin: 0;
		color: oklch(0.48 0.026 265);
		font-size: 0.98rem;
		line-height: 1.65;
	}

	@keyframes float-sheet {
		0%,
		100% {
			transform: rotate(-4deg) translateY(0);
		}
		50% {
			transform: rotate(-2.5deg) translateY(-0.6rem);
		}
	}

	@media (max-width: 900px) {
		.maintenance-stage {
			grid-template-columns: 1fr;
		}

		h1 {
			max-width: 11ch;
		}

		.hero-copy {
			padding-bottom: 0;
		}

		.verifactu-panel {
			max-width: 32rem;
		}
	}

	@media (max-width: 620px) {
		.maintenance-shell {
			padding: 0.75rem;
		}

		.maintenance-stage {
			gap: 2.25rem;
			padding: 1rem;
			border-radius: 1.55rem;
		}

		.brand-bar {
			align-items: flex-start;
			flex-direction: column;
		}

		.status-pill {
			font-size: 0.76rem;
		}

		h1 {
			font-size: clamp(3rem, 18vw, 4.2rem);
			letter-spacing: -0.075em;
		}

		.lead {
			font-size: 1rem;
		}

		.document-stack {
			min-height: 17rem;
		}

		.document-sheet {
			height: 14.5rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.sheet-front {
			animation: none;
		}
	}
</style>
