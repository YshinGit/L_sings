// src/components/LandingPage.jsx
import "./styles/LandingPage.css";

function LandingPage() {
  return (
    <div className="landing-container">
      {/* ===== HEADER ===== */}
      <header className="landing-header">
        <img src="/logo.png" alt="Logo" className="landing-logo" />
        <h1 className="landing-title">🌐 Manos que Hablan</h1>
        <p className="landing-subtitle">
          Proyecto de Lenguaje de Señas con Inteligencia Artificial
        </p>
      </header>

      {/* ===== MAIN ===== */}
      <main className="landing-main">
        {/* INTRO */}
        <section className="landing-intro">
          <h2>🤝 Conectando con Inclusión</h2>
          <p>
            Nuestra plataforma permite reconocer el lenguaje de señas en tiempo
            real, facilitando la comunicación y promoviendo la inclusión social.
          </p>
        </section>

        {/* FEATURES */}
        <section className="landing-features">
          <div className="feature-card">
            <h3>📊 Estado del Sistema</h3>
            <p>Monitorea y administra el rendimiento del modelo en producción.</p>
          </div>
          <div className="feature-card">
            <h3>🎥 Captura de Señales</h3>
            <p>
              Registra nuevas señas para mejorar la precisión y entrenar el
              sistema.
            </p>
          </div>
          <div className="feature-card">
            <h3>🧠 IA Entrenada</h3>
            <p>
              Nuestro modelo de Machine Learning está optimizado para brindar
              predicciones rápidas y precisas.
            </p>
          </div>
        </section>

        {/* VIDEOS DE YOUTUBE */}
        <section className="landing-videos">
          <h2>🎬 Recomendaciones y Tutoriales</h2>
          <div className="video-grid">
            <iframe
              src="https://www.youtube.com/embed/HD13eq_Pmp8"
              title="Tutorial 1"
              frameBorder="0"
              allowFullScreen
            ></iframe>
            <iframe
              src="https://www.youtube.com/embed/dQw4w9WgXcQ"
              title="Tutorial 2"
              frameBorder="0"
              allowFullScreen
            ></iframe>
            <iframe
              src="https://www.youtube.com/embed/tgbNymZ7vqY"
              title="Tutorial 3"
              frameBorder="0"
              allowFullScreen
            ></iframe>
          </div>
        </section>

        {/* CTA */}
        <div className="landing-cta">
          <a href="/login" className="cta-button">
            🚀 Comenzar Ahora
          </a>
        </div>
      </main>

      {/* ===== FOOTER ===== */}
      <footer className="landing-footer">
        <p>
          © {new Date().getFullYear()} Manos que Hablan | Todos los derechos
          reservados.
        </p>
      </footer>
    </div>
  );
}

export default LandingPage;
