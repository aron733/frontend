import { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config';

export default function ConsoleLogin({ onLogin }: { onLogin: (token: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErreur('');
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/connexion/`, { email, password });
      if (res.data.access_token) {
        if (res.data.refresh_token) {
          localStorage.setItem('console_refresh', res.data.refresh_token);
        }
        onLogin(res.data.access_token);
      } else {
        setErreur('Email ou mot de passe incorrect.');
      }
    } catch {
      setErreur('Erreur de connexion. Réessaie.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <style>{`
      .csl * { box-sizing: border-box; }
      .csl a { text-decoration: none; }
      .csl { min-height: 100dvh; background: #0a0a0f; color: #e8e8f0; }
      .csl nav { position: fixed; top: 0; left: 0; right: 0; z-index: 100; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; background: rgba(10,10,15,0.85); backdrop-filter: blur(12px); border-bottom: 1px solid #1e1e30; }
      .csl nav .logo { font-weight: 800; letter-spacing: 3px; font-size: 15px; color: #fff; }
      .csl nav .logo span { background: linear-gradient(135deg, #667eea, #764ba2); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
      .csl nav .links { display: flex; gap: 24px; font-size: 14px; color: #8a8a9e; }
      .csl nav .links a { text-decoration: none; }
      .csl nav .links a:hover { color: #fff; }
      .csl nav .cta { padding: 8px 20px; background: linear-gradient(90deg, #667eea, #764ba2); border-radius: 8px; font-weight: 700; font-size: 14px; color: #fff; border: none; cursor: pointer; }
      @media (max-width: 768px) { .csl nav .links { display: none; } }
      .csl-hero { position: relative; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 120px 24px 80px; text-align: center; overflow: hidden; }
      .csl-hero::before { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 0%, rgba(102,126,234,0.18), transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(118,75,162,0.12), transparent 50%); pointer-events: none; }
      .csl-hero > * { position: relative; }
      .csl-badge { display: inline-block; padding: 6px 14px; background: rgba(38,166,154,0.12); border: 1px solid rgba(38,166,154,0.4); border-radius: 999px; font-size: 12px; color: #26a69a; font-weight: 600; margin-bottom: 24px; }
      .csl-hero h1 { font-size: clamp(36px, 6vw, 68px); line-height: 1.08; font-weight: 800; max-width: 900px; background: linear-gradient(180deg, #fff 40%, #8b9eff); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin-bottom: 24px; }
      .csl-hero p { font-size: clamp(16px, 2vw, 20px); color: #8a8a9e; max-width: 620px; margin: 0 auto 40px; }
      .csl-hero .actions { display: flex; gap: 14px; flex-wrap: wrap; justify-content: center; }
      .csl-btn-primary { padding: 16px 36px; background: linear-gradient(90deg, #667eea, #764ba2); border-radius: 12px; font-weight: 700; font-size: 16px; color: #fff; border: none; cursor: pointer; transition: transform .15s, box-shadow .15s; display: inline-block; }
      .csl-btn-primary:hover { transform: translateY(-2px); box-shadow: 0 16px 40px rgba(102,126,234,0.4); }
      .csl-btn-secondary { padding: 16px 36px; background: transparent; border: 1px solid #1e1e30; border-radius: 12px; font-weight: 600; font-size: 16px; color: #e8e8f0; cursor: pointer; transition: background .15s; }
      .csl-btn-secondary:hover { background: #111120; }
      .csl-mockup { margin: 64px auto 0; max-width: 900px; width: 100%; border-radius: 16px; border: 1px solid #1e1e30; background: #111120; overflow: hidden; box-shadow: 0 30px 80px rgba(0,0,0,0.6); text-align: left; }
      .csl-mockup-bar { display: flex; align-items: center; gap: 8px; padding: 10px 16px; background: #0d0d17; border-bottom: 1px solid #1e1e30; }
      .csl-dot { width: 10px; height: 10px; border-radius: 50%; }
      .csl-code { padding: 20px; font-family: monospace; font-size: 13px; line-height: 1.8; color: #ccc; overflow-x: auto; }
      .csl-code .k { color: #c084fc; }
      .csl-code .s { color: #26a69a; }
      .csl-code .c { color: #555; }
      .csl-section { padding: 100px 24px; max-width: 1100px; margin: 0 auto; }
      .csl-section h2 { font-size: clamp(28px, 4vw, 44px); font-weight: 800; text-align: center; margin-bottom: 16px; }
      .csl-section .sub { text-align: center; color: #8a8a9e; max-width: 600px; margin: 0 auto 56px; font-size: 17px; }
      .csl-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; }
      .csl-card { background: #111120; border: 1px solid #1e1e30; border-radius: 16px; padding: 28px; transition: transform .2s, border-color .2s; }
      .csl-card:hover { transform: translateY(-4px); border-color: #667eea; }
      .csl-card .icon { width: 44px; height: 44px; border-radius: 10px; background: rgba(102,126,234,0.15); display: flex; align-items: center; justify-content: center; font-size: 22px; margin-bottom: 16px; }
      .csl-card h3 { font-size: 18px; font-weight: 700; margin-bottom: 8px; }
      .csl-card p { color: #8a8a9e; font-size: 14px; }
      .csl-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 20px; text-align: center; margin-top: 40px; }
      .csl-stat .num { font-size: 40px; font-weight: 800; background: linear-gradient(90deg, #fff, #8b9eff); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
      .csl-stat .lbl { color: #8a8a9e; font-size: 14px; margin-top: 4px; }
      .csl-steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 30px; }
      .csl-step { text-align: center; }
      .csl-step .num { width: 60px; height: 60px; border-radius: 50%; background: linear-gradient(135deg, #667eea, #764ba2); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; font-size: 24px; font-weight: 800; color: #fff; }
      .csl-step h3 { color: #fff; font-size: 20px; margin-bottom: 10px; }
      .csl-step p { color: #8a8a9e; font-size: 15px; }
      .csl-login { max-width: 460px; margin: 0 auto; background: #111120; border: 1px solid #1e1e30; border-radius: 16px; padding: 32px; }
      .csl-login h3 { color: #fff; font-size: 22px; margin-bottom: 8px; }
      .csl-login .hint { color: #8a8a9e; font-size: 14px; margin-bottom: 6px; }
      .csl-login .signup { color: #8a8a9e; font-size: 13px; margin-bottom: 22px; }
      .csl-login .signup a { color: #667eea; text-decoration: none; }
      .csl-login input { width: 100%; padding: 14px 16px; border-radius: 12px; border: 1px solid #2a2a3e; background: rgba(0,0,0,0.3); color: #fff; margin-bottom: 14px; outline: none; font-size: 15px; }
      .csl-login input:focus { border-color: #667eea; }
      .csl-login button { width: 100%; padding: 15px; border-radius: 12px; background: linear-gradient(135deg, #667eea, #764ba2); color: #fff; font-weight: 700; font-size: 16px; border: none; cursor: pointer; }
      .csl-login button:disabled { opacity: 0.7; cursor: wait; }
      .csl-err { color: #dc3545; text-align: center; margin-top: 14px; font-size: 14px; background: rgba(220,53,69,0.1); padding: 10px; border-radius: 8px; }
      .csl-cta-final { text-align: center; padding: 100px 24px; background: radial-gradient(ellipse at 50% 50%, rgba(102,126,234,0.12), transparent 60%); }
      .csl-cta-final h2 { font-size: clamp(28px, 4vw, 44px); font-weight: 800; margin-bottom: 16px; }
      .csl-cta-final p { color: #8a8a9e; max-width: 520px; margin: 0 auto 32px; font-size: 17px; }
      .csl-footer { border-top: 1px solid #1e1e30; padding: 40px 24px; text-align: center; color: #8a8a9e; font-size: 13px; }
      .csl-footer a { color: #667eea; text-decoration: none; }
      @media (max-width: 600px) {
        .csl-hero { padding: 100px 16px 60px; }
        .csl-section { padding: 60px 16px; }
        .csl-cta-final { padding: 60px 16px; }
        .csl-login { padding: 24px; }
      }

      .csl-login a { text-decoration: none; }
      .csl-footer a { text-decoration: none; }
      .csl-nav .links a { text-decoration: none; }
      .csl-input-wrap { position: relative; margin-bottom: 14px; }
      .csl-input-wrap input { padding-left: 42px; margin-bottom: 0; }
      .csl-input-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #667eea; pointer-events: none; display: flex; }
    `}</style>
    <div className="csl">
      <nav>
        <div className="logo">VOKYVO <span>API</span></div>
        <div className="links">
          <a href="#fonctionnalites">Fonctionnalités</a>
          <a href="#comment">Comment ça marche</a>
          <a href="#exemples">Exemples</a>
          <a href="https://vokyvo.com">VOKYVO.com</a>
        </div>
        <button className="cta" onClick={() => {
          document.getElementById('csl-connexion')?.scrollIntoView({ behavior: 'smooth' });
        }}>Se connecter</button>
      </nav>

      <section className="csl-hero">
        <span className="csl-badge">● API gratuite · Compte VOKYVO</span>
        <h1>Construisez avec<br />l'API VOKYVO</h1>
        <p>Connectez vos bots, vos journaux ou vos outils. Publiez automatiquement sur le fil VOKYVO Social, appelez VOKYVO AI et consommez les données du Terminal (COT, Retail, Fear &amp; Greed, candles, quotes) en quelques lignes de code.</p>
        <div className="actions">
          <button className="csl-btn-primary" onClick={() => {
            document.getElementById('csl-connexion')?.scrollIntoView({ behavior: 'smooth' });
          }}>Se connecter</button>
          <a className="csl-btn-secondary" href="https://vokyvo.com">Créer un compte</a>
        </div>

        <div className="csl-mockup">
          <div className="csl-mockup-bar">
            <span className="csl-dot" style={{ background: '#ef5350' }}></span>
            <span className="csl-dot" style={{ background: '#ffd700' }}></span>
            <span className="csl-dot" style={{ background: '#26a69a' }}></span>
            <span style={{ marginLeft: '12px', color: '#8a8a9e', fontSize: '12px' }}>api.vokyvo.com</span>
          </div>
          <pre className="csl-code">{`<span class="c"># Publier un post</span>
<span class="k">curl</span> -X POST https://api.vokyvo.com/api/social/publier/ \\
  -H <span class="s">"Authorization: Bearer vky_..."</span> \\
  -d <span class="s">'{"texte": "Mon post automatique !"}'</span>

<span class="c"># Appeler VOKYVO AI</span>
<span class="k">curl</span> -X POST https://api.vokyvo.com/api/ia/chat/ \\
  -H <span class="s">"Authorization: Bearer vok_..."</span> \\
  -d <span class="s">'{"message": "Bonjour !"}'</span>`}</pre>
        </div>
      </section>

      <section className="csl-section" id="fonctionnalites">
        <h2>Tout ce que vous pouvez faire</h2>
        <p className="sub">Une API simple pour automatiser vos flux, alimenter vos outils et exploiter la donnée.</p>
        <div className="csl-grid">
          <div className="csl-card">
            <div className="icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#667eea" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg></div>
            <h3>VOKYVO Social</h3>
            <p>Publiez automatiquement sur le fil VOKYVO Social depuis vos bots, journaux ou outils.</p>
          </div>
          <div className="csl-card">
            <div className="icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#667eea" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><line x1="12" y1="7" x2="12" y2="11"/><line x1="8" y1="16" x2="8.01" y2="16"/><line x1="16" y1="16" x2="16.01" y2="16"/></svg></div>
            <h3>VOKYVO AI</h3>
            <p>Appelez l'assistant IA et recevez ses réponses directement dans vos applications.</p>
          </div>
          <div className="csl-card">
            <div className="icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#667eea" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></div>
            <h3>Données Terminal</h3>
            <p>COT, Retail, Fear &amp; Greed, candles, quotes — consommez les données du terminal en JSON.</p>
          </div>
          <div className="csl-card">
            <div className="icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#667eea" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg></div>
            <h3>Clés révocables</h3>
            <p>Générez des clés par usage (social, ia, data). Révoquez-les à tout moment.</p>
          </div>
          <div className="csl-card">
            <div className="icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#667eea" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div>
            <h3>Rate limit clair</h3>
            <p>Des quotas par heure et par jour, affichés dans la console. Pas de surprise.</p>
          </div>
          <div className="csl-card">
            <div className="icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#667eea" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></div>
            <h3>Exemples cURL</h3>
            <p>Des exemples prêts à copier pour chaque API. Rien de plus à installer.</p>
          </div>
        </div>
      </section>

      <section className="csl-section" id="comment">
        <h2>Comment ça marche</h2>
        <p className="sub">Trois étapes pour publier automatiquement.</p>
        <div className="csl-steps">
          <div className="csl-step">
            <div className="num">1</div>
            <h3>Créez une clé</h3>
            <p>Connectez-vous et générez une clé API depuis votre console.</p>
          </div>
          <div className="csl-step">
            <div className="num">2</div>
            <h3>Envoyez une requête</h3>
            <p>Utilisez cURL, Python ou n'importe quel langage pour publier.</p>
          </div>
          <div className="csl-step">
            <div className="num">3</div>
            <h3>C'est publié</h3>
            <p>Votre post apparaît instantanément sur le fil VOKYVO Social, ou votre requête IA reçoit sa réponse.</p>
          </div>
        </div>
      </section>

      <section className="csl-section" id="exemples" style={{ maxWidth: 900 }}>
        <h2>Simple comme une requête</h2>
        <p className="sub">Publiez un post, appelez VOKYVO AI ou consommez les données Terminal en une seule requête HTTP.</p>

        <pre className="csl-code" style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid #2a2a3e', borderRadius: '16px', padding: '30px', fontSize: '15px', marginBottom: '16px' }}>{`# API Social
curl -X POST https://api.vokyvo.com/api/social/publier/ \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer vky_votre_cle_social" \\
  -d '{"texte": "Mon post automatique !"}'`}</pre>

        <pre className="csl-code" style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid #2a2a3e', borderRadius: '16px', padding: '30px', fontSize: '15px', marginBottom: '16px' }}>{`# API IA (VOKYVO AI)
curl -X POST https://api.vokyvo.com/api/ia/chat/ \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer vok_votre_cle_ia" \\
  -d '{"message": "Bonjour VOKYVO AI !"}'`}</pre>

        <pre className="csl-code" style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid #2a2a3e', borderRadius: '16px', padding: '30px', fontSize: '15px' }}>{`# API Terminal (Data)
curl https://api.vokyvo.com/api/terminal/cot \\
  -H "Authorization: Bearer vkd_votre_cle_data"`}</pre>
      </section>

      <section className="csl-section" id="csl-connexion" style={{ maxWidth: 460 }}>
        <h2>Rejoindre la console</h2>
        <p className="sub">Connectez-vous avec votre compte VOKYVO pour accéder à vos clés API.</p>

        <div className="csl-login">
          <h3>Se connecter avec VOKYVO</h3>
          <p className="hint">Utilisez votre compte VOKYVO pour accéder à la console.</p>
          <p className="signup">Pas encore de compte ? <a href="https://vokyvo.com" style={{ color: '#667eea', textDecoration: 'none' }}>Créez-le sur vokyvo.com</a></p>

          <form onSubmit={handleSubmit}>
            <div className="csl-input-wrap">
              <span className="csl-input-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </span>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="csl-input-wrap">
              <span className="csl-input-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </span>
              <input
                type="password"
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" disabled={loading}>
              {loading ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                    <circle cx="12" cy="12" r="10" strokeOpacity="0.3"/>
                    <path d="M12 2a10 10 0 0 1 10 10" style={{ animation: 'spin 0.8s linear infinite', transformOrigin: 'center' }}/>
                  </svg>
                  Connexion...
                </span>
              ) : 'Se connecter avec VOKYVO'}
            </button>
            {erreur && <p className="csl-err">{erreur}</p>}
          </form>
          <div style={{ textAlign: 'center', marginTop: '16px' }}>
            <a href="https://vokyvo.com/help" style={{ color: '#667eea', fontSize: '13px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
              Besoin d'aide ?
            </a>
          </div>
        </div>
      </section>

      <section className="csl-cta-final">
        <h2>Prêt à automatiser ?</h2>
        <p>Créez votre compte sur vokyvo.com, connectez-vous à la console et générez votre première clé API.</p>
        <a className="csl-btn-primary" href="https://vokyvo.com">Créer mon compte</a>
      </section>

      <footer className="csl-footer">
        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap', marginBottom: '14px' }}>
          <a href="https://vokyvo.com/a-propos">À propos</a>
          <a href="https://vokyvo.com/blog">Blog</a>
          <a href="https://vokyvo.com/confidentialite">Confidentialité</a>
          <a href="https://vokyvo.com/cgu">CGU</a>
          <a href="https://vokyvo.com/aron-vokouma">Fondateur</a>
          <a href="https://vokyvo.com/help">Aide</a>
          <a href="https://tv.vokyvo.com">TV</a>
          <a href="https://terminal.vokyvo.com">Terminal</a>
          <a href="https://vokyvo.com">VOKYVO</a>
        </div>
        <div style={{ marginBottom: '10px' }}>
          <a href="https://stats.uptimerobot.com/0DXeqdPiLO" target="_blank" rel="noopener noreferrer"
            style={{ color: '#28a745', fontSize: '12px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="#28a745"><circle cx="12" cy="12" r="10"/></svg>
            Status
          </a>
        </div>
        <div>Built in Ouagadougou for everyone everywhere · © 2027 VOKYVO LABS · <a href="https://vokyvo.com">vokyvo.com</a></div>
      </footer>
    </div>
    </>
  );
}
