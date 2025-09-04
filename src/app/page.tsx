'use client';

import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/store/auth';
import { ShieldCheck, Wallet, Filter, FileDown, BarChart2, Globe } from 'lucide-react';

export default function HomePage() {
  const { t } = useI18n();
  const { token } = useAuth();

  const features = [
    { icon: ShieldCheck, title: 'JWT Auth', desc: 'Registro, login y rutas seguras con tokens.' },
    { icon: Wallet,      title: 'Deudas',   desc: 'Crear, listar, pagar y eliminar deudas.' },
    { icon: Filter,      title: 'Filtros',  desc: 'Búsqueda, estado, rango de montos y orden.' },
    { icon: FileDown,    title: 'Exportar', desc: 'Descarga en CSV o JSON desde la API.' },
    { icon: BarChart2,   title: 'Gráficas', desc: 'Resumen pagadas vs. pendientes.' },
    { icon: Globe,       title: 'i18n & Tema', desc: 'ES/EN, modo claro/oscuro y neumorfismo.' },
  ];

  return (
    <div className="home">
      {/* HERO */}
      <section className="hero neo">
        <div className="container">
          <div className="hero-badge">Double V Parnets • Prueba técnica</div>
          <h1 className="hero-title">DebtSoft</h1>
          <p className="hero-subtitle">
            API de autenticación + gestión de deudas y un frontend moderno estilo neumorfismo.
            Explora filtros, exportación CSV, gráficos, i18n y tema oscuro.
          </p>
          <div className="hero-cta">
            <Link href={token ? '/debts' : '/login'} className="btn btn-primary btn-lg">
              {token ? 'Ir a mis deudas' : 'Ingresar / Registrarme'}
            </Link>
            <a href="/debts" className="btn btn-ghost btn-lg">Ver listado</a>
          </div>

          {/* mock de “screenshot” */}
          <div className="screenshot neo">
            <div className="screen-bar">
              <span className="dot red" />
              <span className="dot yellow" />
              <span className="dot green" />
              <span className="screen-title">Demo UI</span>
            </div>
            <div className="screen-body">
              <div className="screen-card neo" />
              <div className="screen-card neo" />
              <div className="screen-card neo" />
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">¿Qué puedes hacer?</h2>
          <p className="section-subtitle">
            Estas son las capacidades principales que se evaluaron en la prueba:
          </p>

          <div className="feature-grid">
            {features.map(({ icon: Icon, title, desc }) => (
              <article key={title} className="feature-card neo">
                <div className="feature-icon">
                  <Icon size={22} />
                </div>
                <h3 className="feature-title">{title}</h3>
                <p className="feature-desc">{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PASOS */}
      <section className="section alt">
        <div className="container">
          <h2 className="section-title">Cómo funciona</h2>
          <ol className="steps">
            <li className="step neo">
              <div className="step-num">1</div>
              <div>
                <div className="step-title">Autentícate</div>
                <div className="step-desc">Regístrate o inicia sesión para obtener tu JWT.</div>
              </div>
            </li>
            <li className="step neo">
              <div className="step-num">2</div>
              <div>
                <div className="step-title">Gestiona tus deudas</div>
                <div className="step-desc">Crea, filtra, ordena, paga o elimina deudas.</div>
              </div>
            </li>
            <li className="step neo">
              <div className="step-num">3</div>
              <div>
                <div className="step-title">Exporta y analiza</div>
                <div className="step-desc">Descarga CSV y revisa el resumen gráfico.</div>
              </div>
            </li>
          </ol>

          <div className="center">
            <Link href={token ? '/debts' : '/login'} className="btn btn-primary btn-lg">
              {token ? 'Ir a mis deudas' : 'Comenzar ahora'}
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="muted">© {new Date().getFullYear()} Double V Parnets</div>
            <div className="footer-links">
              <a href="http://localhost:5001/swagger/index.html" className="muted">Swagger Debts</a>
              <a href="http://localhost:5001/swagger/index.html" className="muted">Swagger Auth</a>
              <a href="https://github.com/leobr95/DebtsDocumental/wiki#postman-collection" className="muted">Wiki</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
