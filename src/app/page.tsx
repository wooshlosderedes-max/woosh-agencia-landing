import styles from "./page.module.css";

// TODO: reemplazar por el número real de WhatsApp de la agencia (formato: 549xxxxxxxxxx)
const WHATSAPP_NUMBER = "5493755000000";
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hola! Vi la web de Woosh y quiero contarles sobre mi negocio."
)}`;
const INSTAGRAM_LINK = "https://www.instagram.com/studio.woosh";

const SERVICIOS = [
  { nombre: "Producción y edición de video", clase: "bgYellow" },
  { nombre: "Fotografía comercial y de producto", clase: "bgCyan" },
  { nombre: "Fotografía gastronómica", clase: "bgPink" },
  { nombre: "Reels y contenido para redes", clase: "bgGreen" },
  { nombre: "Diseño gráfico e identidad visual", clase: "bgOrange" },
  { nombre: "Gestión estratégica de redes", clase: "bgBlue" },
  { nombre: "Branding", clase: "bgYellow" },
  { nombre: "Drone", clase: "bgCyan" },
] as const;

const NICHOS = [
  "Gastronomía",
  "Comercios",
  "Turismo y hotelería",
  "Emprendedores",
  "Inmobiliario",
  "Salones de eventos",
  "Estética y belleza",
  "Peluquería",
];

const PROCESO = [
  { paso: "01", titulo: "Consulta inicial", detalle: "Nos escribís por DM o WhatsApp y nos contás qué necesita tu negocio." },
  { paso: "02", titulo: "Reunión de brief", detalle: "Nos sentamos a entender tu marca, tu momento y tu objetivo real." },
  { paso: "03", titulo: "Propuesta", detalle: "Te armamos un plan concreto: qué hacemos, cuándo y qué esperar." },
  { paso: "04", titulo: "Producción", detalle: "Grabamos, fotografiamos, diseñamos. Producción real, no plantillas." },
  { paso: "05", titulo: "Entrega y ajustes", detalle: "Te entregamos, revisamos juntos y afinamos lo que haga falta." },
];

export default function Home() {
  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.logo}>
          <span className={styles.logoMark}>WOOSH!</span>
          <span className={styles.logoName}>AGENCIA</span>
        </div>
        <nav className={styles.nav} aria-label="Navegación principal">
          <a href="#servicios">Servicios</a>
          <a href="#nosotros">Nosotros</a>
          <a href="#proceso">Cómo trabajamos</a>
        </nav>
        <a className={styles.navCta} href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">
          Hablemos →
        </a>
      </header>

      <main>
        {/* HERO */}
        <section className={styles.hero} aria-labelledby="hero-heading">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>Oberá · Misiones · NEA</p>
            <h1 id="hero-heading" className={styles.heroHeading}>
              <span className={styles.tag}>TU NEGOCIO MERECE</span>
              <br />
              VERSE TAN BIEN
              <br />
              COMO LOS QUE
              <br />
              <span className={styles.tagAlt}>VENDEN 10 VECES MÁS.</span>
            </h1>
            <p className={styles.heroSub}>
              Somos Woosh! Agencia: producción de video, fotografía, redes y branding para pymes
              del interior. Sin plantillas, sin genérico — con criterio propio y cara visible.
            </p>
            <div className={styles.heroActions}>
              <a className={styles.cta} href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">
                HABLEMOS HOY →
              </a>
              <a className={styles.ctaGhost} href="#servicios">
                Ver qué hacemos
              </a>
            </div>
          </div>
          <div className={styles.heroVisual} aria-hidden="true">
            <span className={styles.statBig}>24.32%</span>
            <span className={styles.statLabel}>ENGAGEMENT RATE PROMEDIO</span>
            <span className={`${styles.sticker} ${styles.s1}`}>⚡</span>
            <span className={`${styles.sticker} ${styles.s2}`}>✈️</span>
            <span className={`${styles.sticker} ${styles.s3}`}>★</span>
          </div>
        </section>

        {/* PRUEBA SOCIAL */}
        <section className={styles.proof} aria-labelledby="proof-heading">
          <h2 id="proof-heading" className={styles.proofHeading}>
            Este resultado lo hizo un equipo de Oberá.
            <br />
            Sin agencias de capital.
          </h2>
          <div className={styles.proofGrid}>
            <div className={`${styles.proofCard} ${styles.bgYellow}`}>
              <span className={styles.proofNum}>24.32%</span>
              <span className={styles.proofLabel}>ER Woosh! Agencia</span>
            </div>
            <div className={`${styles.proofCard} ${styles.bgCream}`}>
              <span className={styles.proofNum}>3.3%</span>
              <span className={styles.proofLabel}>ER promedio del mercado</span>
            </div>
            <div className={`${styles.proofCard} ${styles.bgPink}`}>
              <span className={styles.proofNum}>82%</span>
              <span className={styles.proofLabel}>del contenido es video</span>
            </div>
          </div>
          <p className={styles.proofNote}>
            La mayoría de los negocios de Misiones tienen buen producto y mal contenido. Nosotros
            resolvemos esa parte.
          </p>
        </section>

        {/* SERVICIOS */}
        <section id="servicios" className={styles.servicios} aria-labelledby="servicios-heading">
          <h2 id="servicios-heading" className={styles.sectionHeading}>
            <span className={styles.tag}>LO QUE</span> HACEMOS
          </h2>
          <ul className={styles.serviciosGrid}>
            {SERVICIOS.map((s) => (
              <li key={s.nombre} className={`${styles.servicioCard} ${styles[s.clase]}`}>
                {s.nombre}
              </li>
            ))}
          </ul>
        </section>

        {/* NICHOS */}
        <section className={styles.nichos} aria-labelledby="nichos-heading">
          <h2 id="nichos-heading" className={styles.sectionHeading}>
            <span className={styles.tag}>PARA QUÉ</span> RUBROS TRABAJAMOS
          </h2>
          <ul className={styles.nichosPills}>
            {NICHOS.map((n) => (
              <li key={n} className={styles.pill}>
                {n}
              </li>
            ))}
          </ul>
        </section>

        {/* PROCESO */}
        <section id="proceso" className={styles.proceso} aria-labelledby="proceso-heading">
          <h2 id="proceso-heading" className={styles.sectionHeading}>
            <span className={styles.tag}>CÓMO</span> TRABAJAMOS
          </h2>
          <ol className={styles.procesoList}>
            {PROCESO.map((p) => (
              <li key={p.paso} className={styles.procesoItem}>
                <span className={styles.procesoNum}>{p.paso}</span>
                <div>
                  <h3 className={styles.procesoTitulo}>{p.titulo}</h3>
                  <p className={styles.procesoDetalle}>{p.detalle}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* EQUIPO */}
        <section id="nosotros" className={styles.equipo} aria-labelledby="equipo-heading">
          <h2 id="equipo-heading" className={styles.sectionHeading}>
            <span className={styles.tag}>QUIÉNES</span> SOMOS
          </h2>
          <p className={styles.equipoIntro}>
            Rodrigo y Micaela tienen cara y nombre. No somos una agencia porteña con sucursal en
            Misiones — construimos Woosh en Oberá porque la calidad no es exclusiva de las
            ciudades grandes.
          </p>
          <div className={styles.equipoGrid}>
            <div className={`${styles.equipoCard} ${styles.bgBlue}`}>
              <h3 className={styles.equipoNombre}>Rodrigo Fischer</h3>
              <p className={styles.equipoRol}>
                Dirección creativa, edición de video, diseño, animación y producción.
              </p>
            </div>
            <div className={`${styles.equipoCard} ${styles.bgOrange}`}>
              <h3 className={styles.equipoNombre}>Micaela Areso</h3>
              <p className={styles.equipoRol}>
                Dirección creativa, fotografía comercial, gastronómica, de producto y de eventos.
              </p>
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className={styles.ctaFinal} aria-labelledby="cta-final-heading">
          <h2 id="cta-final-heading" className={styles.ctaFinalHeading}>
            Si tu negocio todavía no tiene contenido que venda, hablemos hoy.
          </h2>
          <div className={styles.heroActions}>
            <a className={styles.cta} href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">
              ESCRIBINOS POR WHATSAPP →
            </a>
            <a className={styles.ctaGhost} href={INSTAGRAM_LINK} target="_blank" rel="noopener noreferrer">
              @studio.woosh en Instagram
            </a>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>WOOSH! AGENCIA — Oberá, Misiones, Argentina</p>
        <p>
          <a href={INSTAGRAM_LINK} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>{" "}
          · © {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}
