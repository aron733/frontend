import { useState, useEffect } from 'react';
import axios from 'axios';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

function Landing({ onLogin }: { onLogin: (data: any) => void }) {
  const [mode, setMode] = useState<'inscription' | 'connexion'>('connexion');
  const [form, setForm] = useState({
    email: '',
    password: '',
    prenom: '',
    nom: '',
    age: '',
    sexe: 'M',
    numero: '',
    pays: 'Burkina Faso'
  });
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');
  const [ecranSucces, setEcranSucces] = useState<{type: 'inscription' | 'connexion', prenom?: string, userData?: any} | null>(null);
  const [otpRequis, setOtpRequis] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpEmail, setOtpEmail] = useState('');
  const [tempsRestant, setTempsRestant] = useState(300);
  const [renvoiEnCours, setRenvoiEnCours] = useState(false);
  const [modeForgot, setModeForgot] = useState<null | 'email' | 'otp' | 'nouveau_mdp' | 'succes'>(null);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotCode, setForgotCode] = useState('');
  const [forgotNouveauMdp, setForgotNouveauMdp] = useState('');
  const [forgotConfirmMdp, setForgotConfirmMdp] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [indicatif, setIndicatif] = useState('+226');
  const [cookiesAcceptes, setCookiesAcceptes] = useState(localStorage.getItem('cookies_acceptes') === 'true');
  const [modalRefus, setModalRefus] = useState(false);
  const [banRaison, setBanRaison] = useState<string | null>(() => {
    const r = localStorage.getItem('ban_raison');
    if (r) {
      localStorage.removeItem('ban_raison');
      return r;
    }
    return null;
  });
  const [banType, setBanType] = useState<string | null>(() => {
    const t = localStorage.getItem('ban_type');
    if (t) {
      localStorage.removeItem('ban_type');
      return t;
    }
    return null;
  });

  // Lit les erreurs OAuth (maintenance / banni) passées en query params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const error = params.get('error');
    const raison = params.get('raison') || '';
    if (error === 'maintenance') {
      setBanType('global_banned');
      setBanRaison(raison || 'Maintenance en cours');
      window.history.replaceState({}, '', '/');
    } else if (error === 'banned') {
      setBanType('user_banned');
      setBanRaison(raison || 'Compte banni');
      window.history.replaceState({}, '', '/');
    }
  }, []);

  const [approuveLecture, setApprouveLecture] = useState(false);

  const indicatifs = [
    // Afrique de l'Ouest
    { code: '+226', pays: 'Burkina Faso', drapeau: '🇧🇫' },
    { code: '+223', pays: 'Mali', drapeau: '🇲🇱' },
    { code: '+227', pays: 'Niger', drapeau: '🇳🇪' },
    { code: '+225', pays: "Côte d'Ivoire", drapeau: '🇨🇮' },
    { code: '+221', pays: 'Sénégal', drapeau: '🇸🇳' },
    { code: '+229', pays: 'Bénin', drapeau: '🇧🇯' },
    { code: '+228', pays: 'Togo', drapeau: '🇹🇬' },
    { code: '+224', pays: 'Guinée', drapeau: '🇬🇳' },
    { code: '+245', pays: 'Guinée-Bissau', drapeau: '🇬🇼' },
    { code: '+220', pays: 'Gambie', drapeau: '🇬🇲' },
    { code: '+222', pays: 'Mauritanie', drapeau: '🇲🇷' },
    { code: '+231', pays: 'Liberia', drapeau: '🇱🇷' },
    { code: '+232', pays: 'Sierra Leone', drapeau: '🇸🇱' },
    { code: '+233', pays: 'Ghana', drapeau: '🇬🇭' },
    { code: '+234', pays: 'Nigeria', drapeau: '🇳🇬' },
    { code: '+235', pays: 'Tchad', drapeau: '🇹🇩' },
    { code: '+236', pays: 'Centrafrique', drapeau: '🇨🇫' },
    { code: '+237', pays: 'Cameroun', drapeau: '🇨🇲' },
    { code: '+240', pays: 'Guinée équatoriale', drapeau: '🇬🇶' },
    { code: '+241', pays: 'Gabon', drapeau: '🇬🇦' },
    { code: '+242', pays: 'Congo', drapeau: '🇨🇬' },
    { code: '+243', pays: 'RD Congo', drapeau: '🇨🇩' },
    { code: '+244', pays: 'Angola', drapeau: '🇦🇴' },
    // Afrique du Nord
    { code: '+212', pays: 'Maroc', drapeau: '🇲🇦' },
    { code: '+213', pays: 'Algérie', drapeau: '🇩🇿' },
    { code: '+216', pays: 'Tunisie', drapeau: '🇹🇳' },
    { code: '+218', pays: 'Libye', drapeau: '🇱🇾' },
    { code: '+20', pays: 'Égypte', drapeau: '🇪🇬' },
    { code: '+249', pays: 'Soudan', drapeau: '🇸🇩' },
    { code: '+211', pays: 'Soudan du Sud', drapeau: '🇸🇸' },
    { code: '+251', pays: 'Éthiopie', drapeau: '🇪🇹' },
    { code: '+252', pays: 'Somalie', drapeau: '🇸🇴' },
    { code: '+253', pays: 'Djibouti', drapeau: '🇩🇯' },
    { code: '+254', pays: 'Kenya', drapeau: '🇰🇪' },
    { code: '+255', pays: 'Tanzanie', drapeau: '🇹🇿' },
    { code: '+256', pays: 'Ouganda', drapeau: '🇺🇬' },
    { code: '+250', pays: 'Rwanda', drapeau: '🇷🇼' },
    { code: '+257', pays: 'Burundi', drapeau: '🇧🇮' },
    { code: '+258', pays: 'Mozambique', drapeau: '🇲🇿' },
    { code: '+260', pays: 'Zambie', drapeau: '🇿🇲' },
    { code: '+261', pays: 'Madagascar', drapeau: '🇲🇬' },
    { code: '+263', pays: 'Zimbabwe', drapeau: '🇿🇼' },
    { code: '+264', pays: 'Namibie', drapeau: '🇳🇦' },
    { code: '+265', pays: 'Malawi', drapeau: '🇲🇼' },
    { code: '+266', pays: 'Lesotho', drapeau: '🇱🇸' },
    { code: '+267', pays: 'Botswana', drapeau: '🇧🇼' },
    { code: '+268', pays: 'Eswatini', drapeau: '🇸🇿' },
    { code: '+27', pays: 'Afrique du Sud', drapeau: '🇿🇦' },
    // Europe
    { code: '+33', pays: 'France', drapeau: '🇫🇷' },
    { code: '+32', pays: 'Belgique', drapeau: '🇧🇪' },
    { code: '+41', pays: 'Suisse', drapeau: '🇨🇭' },
    { code: '+49', pays: 'Allemagne', drapeau: '🇩🇪' },
    { code: '+39', pays: 'Italie', drapeau: '🇮🇹' },
    { code: '+34', pays: 'Espagne', drapeau: '🇪🇸' },
    { code: '+351', pays: 'Portugal', drapeau: '🇵🇹' },
    { code: '+44', pays: 'Royaume-Uni', drapeau: '🇬🇧' },
    { code: '+31', pays: 'Pays-Bas', drapeau: '🇳🇱' },
    { code: '+48', pays: 'Pologne', drapeau: '🇵🇱' },
    { code: '+7', pays: 'Russie', drapeau: '🇷🇺' },
    // Amériques
    { code: '+1', pays: 'USA', drapeau: '🇺🇸' },
    { code: '+1', pays: 'Canada', drapeau: '🇨🇦' },
    { code: '+52', pays: 'Mexique', drapeau: '🇲🇽' },
    { code: '+55', pays: 'Brésil', drapeau: '🇧🇷' },
    { code: '+54', pays: 'Argentine', drapeau: '🇦🇷' },
    { code: '+56', pays: 'Chili', drapeau: '🇨🇱' },
    { code: '+57', pays: 'Colombie', drapeau: '🇨🇴' },
    // Asie & Moyen-Orient
    { code: '+86', pays: 'Chine', drapeau: '🇨🇳' },
    { code: '+91', pays: 'Inde', drapeau: '🇮🇳' },
    { code: '+81', pays: 'Japon', drapeau: '🇯🇵' },
    { code: '+82', pays: 'Corée du Sud', drapeau: '🇰🇷' },
    { code: '+971', pays: 'Émirats arabes unis', drapeau: '🇦🇪' },
    { code: '+966', pays: 'Arabie saoudite', drapeau: '🇸🇦' },
    { code: '+90', pays: 'Turquie', drapeau: '🇹🇷' },
    // Océanie
    { code: '+61', pays: 'Australie', drapeau: '🇦🇺' },
    { code: '+64', pays: 'Nouvelle-Zélande', drapeau: '🇳🇿' },
  ];

  const changerIndicatif = (code: string, pays: string) => {
    setIndicatif(code);
    
    setForm(prev => ({ ...prev, pays }));
  };

  const longueurParIndicatif = (code: string): number => {
    const longueurs: Record<string, number> = {
      '+226': 8, '+223': 8, '+227': 8, '+225': 10, '+221': 9,
      '+229': 8, '+228': 8, '+224': 9, '+245': 9, '+220': 7,
      '+222': 8, '+231': 8, '+232': 8, '+233': 9, '+234': 10,
      '+235': 8, '+236': 8, '+237': 9, '+240': 9, '+241': 8,
      '+242': 9, '+243': 9, '+244': 9,
      '+212': 9, '+213': 9, '+216': 8, '+218': 9, '+20': 10,
      '+249': 9, '+211': 9, '+251': 9, '+252': 8, '+253': 8,
      '+254': 9, '+255': 9, '+256': 9, '+250': 9, '+257': 8,
      '+258': 9, '+260': 9, '+261': 9, '+263': 9, '+264': 9,
      '+265': 9, '+266': 8, '+267': 8, '+268': 8, '+27': 9,
      '+33': 9, '+32': 9, '+41': 9, '+49': 11, '+39': 10,
      '+34': 9, '+351': 9, '+44': 10, '+31': 9, '+48': 9, '+7': 10,
      '+1': 10, '+52': 10, '+55': 11, '+54': 10, '+56': 9, '+57': 10,
      '+86': 11, '+91': 10, '+81': 10, '+82': 10,
      '+971': 9, '+966': 9, '+90': 10,
      '+61': 9, '+64': 9,
    };
    return longueurs[code] || 15;
  };

  const formaterNumero = (valeur: string, code: string) => {
    const max = longueurParIndicatif(code);
    const chiffres = valeur.replace(/\D/g, '').slice(0, max);
    return chiffres.replace(/(\d{2})(?=\d)/g, '$1 ');
  };

  const genererPlaceholder = (code: string): string => {
    const max = longueurParIndicatif(code);
    const blocs: string[] = [];
    let reste = max;
    while (reste > 0) {
      blocs.push('XX');
      reste -= 2;
    }
    return blocs.join(' ');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleInscription = async () => {
    setLoading(true);
    setErreur('');
    setMessage('');
    try {
      const res = await axios.post(`${API_URL}/inscription/`, form);
      setOtpEmail(res.data.email || form.email);
      setOtpRequis(true);
      setForm({ ...form, password: '' });
    } catch (err: any) {
      setErreur(err.response?.data?.raison || err.response?.data?.erreur || 'Erreur inscription');
    } finally {
      setLoading(false);
    }
  };

  // Compte a rebours OTP (5 min) - base sur localStorage pour survivre au demontage
  useEffect(() => {
    if (!otpRequis) return;

    // Lit la deadline existante ou en cree une nouvelle (5 min)
    let deadline = parseInt(localStorage.getItem('otp_deadline') || '0', 10);
    if (!deadline || deadline < Date.now()) {
      deadline = Date.now() + 300 * 1000;
      localStorage.setItem('otp_deadline', String(deadline));
    }

    const updateTemps = () => {
      const restant = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
      setTempsRestant(restant);
      return restant;
    };

    updateTemps();
    const interval = setInterval(() => {
      const r = updateTemps();
      if (r <= 0) clearInterval(interval);
    }, 1000);

    return () => clearInterval(interval);
  }, [otpRequis]);

  const handleRenvoyerOtp = async () => {
    setRenvoiEnCours(true);
    setErreur('');
    try {
      await axios.post(`${API_URL}/envoyer-otp/`, { email: otpEmail });
      setOtpCode('');
      const nouvelleDeadline = Date.now() + 300 * 1000;
      localStorage.setItem('otp_deadline', String(nouvelleDeadline));
      setTempsRestant(300);
    } catch (err: any) {
      setErreur(err.response?.data?.erreur || 'Erreur renvoi');
    } finally {
      setRenvoiEnCours(false);
    }
  };

  const handleValiderOtp = async () => {
    setLoading(true);
    setErreur('');
    try {
      const response = await axios.post(`${API_URL}/verifier-otp/`, {
        email: otpEmail,
        code: otpCode,
      });
      localStorage.setItem('access_token', response.data.access_token);
        document.cookie = `vokyvo_token=${response.data.access_token}; path=/; domain=.vokyvo.com; secure; samesite=lax`;
      localStorage.setItem('refresh_token', response.data.refresh_token);
      localStorage.setItem('user', JSON.stringify(response.data));
      setOtpRequis(false);
      setEcranSucces({ type: 'connexion', prenom: response.data.prenom, userData: response.data });
    } catch (err: any) {
      setErreur(err.response?.data?.erreur || 'Code invalide');
    } finally {
      setLoading(false);
    }
  };

  const handleConnexion = async () => {
    setLoading(true);
    setErreur('');
    try {
      const response = await axios.post(`${API_URL}/connexion/`, {
        email: form.email,
        password: form.password
      });
      localStorage.setItem('access_token', response.data.access_token);
      localStorage.setItem('refresh_token', response.data.refresh_token);
      localStorage.setItem('user', JSON.stringify(response.data));
      setEcranSucces({ type: 'connexion', prenom: response.data.prenom || response.data.username, userData: response.data });
    } catch (err: any) {
      const status = err.response?.status;
      const raison = err.response?.data?.raison || '';
      const erreurMsg = err.response?.data?.erreur || '';

      // 403 = banni ou maintenance → on déclenche le modal
      if (status === 403) {
        if (raison.toLowerCase().includes('maintenance') || erreurMsg.toLowerCase().includes('maintenance')) {
          setBanType('global_banned');
          setBanRaison(raison || 'Maintenance en cours');
        } else {
          setBanType('user_banned');
          setBanRaison(raison || 'Compte banni');
        }
      } else {
        setErreur(raison || erreurMsg || 'Erreur de connexion');
      }
    } finally {
      setLoading(false);
    }
  };

  const accepterCookies = () => {
    localStorage.setItem('cookies_acceptes', 'true');
    setCookiesAcceptes(true);
  };

  const refuserCookies = () => {
    setModalRefus(true);
  };

  const confirmerRefus = async () => {
    setModalRefus(false);
    try {
      if (Capacitor.isNativePlatform()) {
        const { App: CapApp } = await import('@capacitor/app');
        await CapApp.exitApp();
      } else {
        window.location.href = 'about:blank';
      }
    } catch (e) {
      window.location.href = 'about:blank';
    }
  };

  const handleMotDePasseOublie = async () => {
    setLoading(true); setErreur(''); setMessage('');
    try {
      await axios.post(`${API_URL}/mot-de-passe-oublie/`, { email: forgotEmail });
      setModeForgot('otp');
      setMessage('Code envoye par email');
    } catch (err: any) {
      setErreur(err.response?.data?.erreur || 'Erreur');
    } finally { setLoading(false); }
  };

  const handleVerifierCodeReset = async () => {
    setLoading(true); setErreur('');
    try {
      await axios.post(`${API_URL}/verifier-code-reset/`, {
        email: forgotEmail, code: forgotCode,
      });
      setModeForgot('nouveau_mdp');
    } catch (err: any) {
      setErreur(err.response?.data?.erreur || 'Code invalide ou expiré');
    } finally { setLoading(false); }
  };

  const handleReinitialiserMdp = async () => {
    setLoading(true); setErreur(''); setMessage('');
    try {
      await axios.post(`${API_URL}/reinitialiser-mdp/`, {
        email: forgotEmail, code: forgotCode, nouveau_mdp: forgotNouveauMdp,
      });
      setModeForgot('succes');
      setMessage('');
    } catch (err: any) {
      setErreur(err.response?.data?.erreur || 'Code invalide ou mot de passe trop faible');
    } finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'connexion') {
      await handleConnexion();
    } else {
      await handleInscription();
    }
  };

  // ===== MOT DE PASSE OUBLIE =====
  if (modeForgot === 'email') {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h1 style={styles.logo}>VOKYVO</h1>
          <p style={styles.subtitle}>Mot de passe oublié</p>
          <div style={styles.successBox}>
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="url(#forgotGrad)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '15px' }}>
              <defs>
                <linearGradient id="forgotGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#667eea" />
                  <stop offset="100%" stopColor="#764ba2" />
                </linearGradient>
              </defs>
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <h2 style={styles.successTitle}>Réinitialisation</h2>
            <p style={styles.successText}>
              Saisis ton email pour recevoir un code de vérification.
            </p>
            <input
              type="email"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="ton@email.com"
              style={styles.input}
              autoFocus
            />
            {erreur && <p style={{ color: '#dc3545', fontSize: '13px', marginBottom: '10px' }}>{erreur}</p>}
            <button
              onClick={handleMotDePasseOublie}
              disabled={loading || !forgotEmail}
              style={{ ...styles.successBtn, opacity: loading || !forgotEmail ? 0.5 : 1, marginTop: '15px' }}
            >
              {loading ? 'Envoi...' : 'Envoyer le code'}
            </button>
            <button
              onClick={() => { setModeForgot(null); setErreur(''); }}
              style={{ background: 'transparent', border: 'none', color: '#888', fontSize: '13px', marginTop: '15px', cursor: 'pointer' }}
            >
              Annuler
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (modeForgot === 'otp') {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h1 style={styles.logo}>VOKYVO</h1>
          <p style={styles.subtitle}>Vérification</p>
          <div style={styles.successBox}>
            <h2 style={styles.successTitle}>Vérification</h2>
            <p style={styles.successText}>
              Saisis le code envoyé à <strong>{forgotEmail}</strong>
            </p>
            <input
              type="text"
              value={forgotCode}
              onChange={(e) => setForgotCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
              placeholder="000000"
              inputMode="numeric"
              maxLength={6}
              style={{ width: '100%', padding: '15px', fontSize: '24px', letterSpacing: '8px', textAlign: 'center', background: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: '12px', color: 'white', marginTop: '15px', marginBottom: '15px', fontFamily: 'monospace' }}
              autoFocus
            />
            {erreur && <p style={{ color: '#dc3545', fontSize: '13px', marginBottom: '10px' }}>{erreur}</p>}
            <button
              onClick={handleVerifierCodeReset}
              disabled={loading || forgotCode.length !== 6}
              style={{ ...styles.successBtn, opacity: loading || forgotCode.length !== 6 ? 0.5 : 1 }}
            >
              {loading ? 'Vérification...' : 'Vérifier'}
            </button>
            <button
              onClick={() => { setModeForgot(null); setForgotCode(''); setErreur(''); }}
              style={{ background: 'transparent', border: 'none', color: '#888', fontSize: '13px', marginTop: '15px', cursor: 'pointer' }}
            >
              Annuler
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (modeForgot === 'nouveau_mdp') {
    const mdpMatch = forgotNouveauMdp === forgotConfirmMdp && forgotNouveauMdp.length >= 6;
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h1 style={styles.logo}>VOKYVO</h1>
          <p style={styles.subtitle}>Nouveau mot de passe</p>
          <div style={styles.successBox}>
            <h2 style={styles.successTitle}>Nouveau mot de passe</h2>
            <p style={styles.successText}>
              Choisis un mot de passe sécurisé (min. 6 caractères).
            </p>
            <input
              type="password"
              value={forgotNouveauMdp}
              onChange={(e) => setForgotNouveauMdp(e.target.value)}
              placeholder="Nouveau mot de passe"
              style={{ width: '100%', padding: '14px 16px', fontSize: '15px', background: '#0a0a0f', border: '1px solid #2a2a3e', borderRadius: '12px', color: 'white', marginTop: '15px', marginBottom: '10px' }}
              autoFocus
            />
            <input
              type="password"
              value={forgotConfirmMdp}
              onChange={(e) => setForgotConfirmMdp(e.target.value)}
              placeholder="Confirme le mot de passe"
              style={{ width: '100%', padding: '14px 16px', fontSize: '15px', background: '#0a0a0f', border: forgotConfirmMdp && forgotNouveauMdp !== forgotConfirmMdp ? '1px solid #dc3545' : '1px solid #2a2a3e', borderRadius: '12px', color: 'white', marginBottom: '10px' }}
            />
            {forgotConfirmMdp && forgotNouveauMdp !== forgotConfirmMdp && (
              <p style={{ color: '#dc3545', fontSize: '13px', marginBottom: '10px' }}>Les mots de passe ne correspondent pas</p>
            )}
            {erreur && <p style={{ color: '#dc3545', fontSize: '13px', marginBottom: '10px' }}>{erreur}</p>}
            <button
              onClick={handleReinitialiserMdp}
              disabled={loading || !mdpMatch}
              style={{ ...styles.successBtn, opacity: loading || !mdpMatch ? 0.5 : 1 }}
            >
              {loading ? 'Réinitialisation...' : 'Réinitialiser le mot de passe'}
            </button>
            <button
              onClick={() => { setModeForgot('otp'); setErreur(''); setForgotNouveauMdp(''); setForgotConfirmMdp(''); }}
              style={{ background: 'transparent', border: 'none', color: '#888', fontSize: '13px', marginTop: '15px', cursor: 'pointer' }}
            >
              Retour
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (modeForgot === 'succes') {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h1 style={styles.logo}>VOKYVO</h1>
          <p style={styles.subtitle}>Mot de passe réinitialisé</p>
          <div style={styles.successBox}>
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="url(#succesGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '20px' }}>
              <defs>
                <linearGradient id="succesGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#667eea" />
                  <stop offset="100%" stopColor="#764ba2" />
                </linearGradient>
              </defs>
              <circle cx="12" cy="12" r="10" />
              <polyline points="8 12 11 15 16 9" />
            </svg>
            <h2 style={styles.successTitle}>Mot de passe modifié</h2>
            <p style={styles.successText}>
              Ton mot de passe a été réinitialisé avec succès.
            </p>
            <button
              onClick={() => {
                setModeForgot(null);
                setMode('connexion');
                setForgotEmail(''); setForgotCode(''); setForgotNouveauMdp('');
              }}
              style={styles.successBtn}
            >
              Se connecter
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Ecran OTP (apres inscription)
  if (otpRequis) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h1 style={styles.logo}>VOKYVO</h1>
          <p style={styles.subtitle}>Verification email</p>

          <div style={styles.successBox}>
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="url(#otpGrad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '15px' }}>
              <defs>
                <linearGradient id="otpGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#667eea" />
                  <stop offset="100%" stopColor="#764ba2" />
                </linearGradient>
              </defs>
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <polyline points="3 7 12 13 21 7" />
            </svg>

            <h2 style={styles.successTitle}>Code envoyé</h2>
            <p style={styles.successText}>
              Saisis le code à 6 chiffres envoyé à <strong>{otpEmail}</strong>
            </p>

            <p style={{ color: tempsRestant > 0 ? '#888' : '#dc3545', fontSize: '14px', marginTop: '5px', marginBottom: '10px' }}>
              {tempsRestant > 0
                ? `Code valide encore ${Math.floor(tempsRestant / 60)}:${String(tempsRestant % 60).padStart(2, '0')}`
                : 'Code expiré'}
            </p>

            <input
              type="text"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
              placeholder="000000"
              inputMode="numeric"
              maxLength={6}
              style={{
                width: '100%',
                padding: '15px',
                fontSize: '24px',
                letterSpacing: '8px',
                textAlign: 'center',
                background: '#0a0a0f',
                border: '1px solid #2a2a3e',
                borderRadius: '12px',
                color: 'white',
                marginTop: '15px',
                marginBottom: '15px',
                fontFamily: 'monospace',
              }}
              autoFocus
            />

            {erreur && <p style={{ color: '#dc3545', fontSize: '13px', marginBottom: '10px' }}>{erreur}</p>}

            <button
              onClick={handleValiderOtp}
              disabled={loading || otpCode.length !== 6}
              style={{
                ...styles.successBtn,
                opacity: loading || otpCode.length !== 6 ? 0.5 : 1,
                cursor: loading || otpCode.length !== 6 ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Verification...' : 'Valider'}
            </button>

            {tempsRestant === 0 && (
              <button
                onClick={handleRenvoyerOtp}
                disabled={renvoiEnCours}
                style={{
                  background: 'transparent',
                  border: '1px solid #667eea',
                  color: '#667eea',
                  fontSize: '14px',
                  marginTop: '15px',
                  padding: '10px 20px',
                  borderRadius: '10px',
                  cursor: renvoiEnCours ? 'wait' : 'pointer',
                  width: '100%',
                  fontWeight: 600,
                }}
              >
                {renvoiEnCours ? 'Envoi...' : 'Renvoyer le code'}
              </button>
            )}

            <button
              onClick={() => { setOtpRequis(false); setOtpCode(''); setErreur(''); localStorage.removeItem('otp_deadline'); }}
              style={{ background: 'transparent', border: 'none', color: '#888', fontSize: '13px', marginTop: '15px', cursor: 'pointer' }}
            >
              Annuler
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Ecran de succes (inscription ou connexion)
  if (ecranSucces) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h1 style={styles.logo}>VOKYVO</h1>
          <p style={styles.subtitle}>Built in Ouagadougou for everyone everywhere.</p>

          <div style={styles.successBox}>
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="url(#successGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '20px' }}>
              <defs>
                <linearGradient id="successGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#667eea" />
                  <stop offset="100%" stopColor="#764ba2" />
                </linearGradient>
              </defs>
              <circle cx="12" cy="12" r="10" />
              <polyline points="8 12 11 15 16 9" />
            </svg>

            {ecranSucces.type === 'inscription' ? (
              <>
                <h2 style={styles.successTitle}>Compte créé !</h2>
                <p style={styles.successText}>
                  Bienvenue {ecranSucces.prenom || ''} sur VOKYVO.
                </p>
                <button
                  onClick={() => {
                    setEcranSucces(null);
                    setMode('connexion');
                  }}
                  style={styles.successBtn}
                >
                  Se connecter
                </button>
              </>
            ) : (
              <>
                <h2 style={styles.successTitle}>Connexion réussie !</h2>
                <p style={styles.successText}>
                  Bienvenue {ecranSucces.prenom || ''} sur VOKYVO.
                </p>
                <button
                  onClick={() => onLogin(ecranSucces.userData)}
                  style={styles.successBtn}
                >
                  Voir mon profil
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Overlay de ban (prioritaire)
  // Overlay MAINTENANCE (bleu)
  if (banRaison && banType === 'global_banned') {
    return (
      <div style={styles.banOverlay}>
        <div style={{ ...styles.banCard, boxShadow: '0 20px 60px rgba(102, 126, 234, 0.3)' }}>
          <div style={styles.banIcon}>
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#667eea" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          </div>
          <h2 style={{ ...styles.banTitle, color: '#667eea' }}>Maintenance en cours</h2>
          <p style={styles.banText}>
            VOKYVO est temporairement en maintenance. Merci de revenir dans quelques minutes.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{ ...styles.banBtn, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
          >
            Compris
          </button>
        </div>
      </div>
    );
  }

  // Overlay BAN (rouge)
  if (banRaison) {
    return (
      <div style={styles.banOverlay}>
        <div style={styles.banCard}>
          <div style={styles.banIcon}>
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#dc3545" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
            </svg>
          </div>
          <h2 style={styles.banTitle}>Compte banni</h2>
          <p style={styles.banText}>
            Ton compte a été banni de VOKYVO.
          </p>
          <div style={styles.banRaisonBox}>
            <p style={styles.banRaisonLabel}>Raison :</p>
            <p style={styles.banRaisonText}>{banRaison}</p>
          </div>
          <p style={styles.banContact}>
            Pour contester, contacte le support :{' '}
            <a href="mailto:support@vokyvo.com" style={{ color: '#dc3545', textDecoration: 'underline' }}>
              support@vokyvo.com
            </a>
          </p>
          <button
            onClick={() => { setBanRaison(null); setBanType(null); }}
            style={styles.banBtn}
          >
            Compris
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
    <style>{`
      .vk-landing * { box-sizing: border-box; }
      .vk-landing { min-height: 100dvh; background: #0a0a0f; color: #e8e8f0; }
      .vk-landing nav { position: fixed; top: 0; left: 0; right: 0; z-index: 100; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; background: rgba(10,10,15,0.85); backdrop-filter: blur(12px); border-bottom: 1px solid #1e1e30; }
      .vk-landing nav .logo { font-weight: 800; letter-spacing: 3px; font-size: 15px; color: #fff; }
      .vk-landing nav .links a { text-decoration: none; }
      .vk-landing nav .links { display: flex; gap: 24px; font-size: 14px; color: #8a8a9e; }
      .vk-landing nav .links a:hover { color: #fff; }
      .vk-landing nav .cta { padding: 8px 20px; background: linear-gradient(90deg, #667eea, #764ba2); border-radius: 8px; font-weight: 700; font-size: 14px; color: #fff; border: none; cursor: pointer; }
      @media (max-width: 768px) { .vk-landing nav .links { display: none; } }
      .vk-hero { position: relative; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 120px 24px 80px; text-align: center; overflow: hidden; }
      .vk-hero::before { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 0%, rgba(102,126,234,0.18), transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(118,75,162,0.12), transparent 50%); pointer-events: none; }
      .vk-hero > * { position: relative; }
      .vk-badge { display: inline-block; padding: 6px 14px; background: rgba(38,166,154,0.12); border: 1px solid rgba(38,166,154,0.4); border-radius: 999px; font-size: 12px; color: #26a69a; font-weight: 600; margin-bottom: 24px; }
      .vk-hero h1 { font-size: clamp(36px, 6vw, 68px); line-height: 1.08; font-weight: 800; max-width: 900px; background: linear-gradient(180deg, #fff 40%, #8b9eff); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin-bottom: 24px; }
      .vk-hero p { font-size: clamp(16px, 2vw, 20px); color: #8a8a9e; max-width: 620px; margin: 0 auto 40px; }
      .vk-hero .actions { display: flex; gap: 14px; flex-wrap: wrap; justify-content: center; }
      .vk-btn-primary { padding: 16px 36px; background: linear-gradient(90deg, #667eea, #764ba2); border-radius: 12px; font-weight: 700; font-size: 16px; color: #fff; border: none; cursor: pointer; transition: transform .15s, box-shadow .15s; display: inline-block; }
      .vk-btn-primary:hover { transform: translateY(-2px); box-shadow: 0 16px 40px rgba(102,126,234,0.4); }
      .vk-btn-secondary { padding: 16px 36px; background: transparent; border: 1px solid #1e1e30; border-radius: 12px; font-weight: 600; font-size: 16px; color: #e8e8f0; cursor: pointer; transition: background .15s; }
      .vk-btn-secondary:hover { background: #111120; }
      .vk-mockup { margin: 64px auto 0; max-width: 900px; width: 100%; border-radius: 16px; border: 1px solid #1e1e30; background: #111120; overflow: hidden; box-shadow: 0 30px 80px rgba(0,0,0,0.6); }
      .vk-mockup-bar { display: flex; align-items: center; gap: 8px; padding: 10px 16px; background: #0d0d17; border-bottom: 1px solid #1e1e30; }
      .vk-dot { width: 10px; height: 10px; border-radius: 50%; }
      .vk-mockup-body { display: grid; grid-template-columns: 1fr 260px; min-height: 320px; }
      .vk-chat { padding: 20px; display: flex; flex-direction: column; gap: 10px; }
      .vk-bubble { padding: 10px 14px; border-radius: 14px; max-width: 78%; font-size: 13px; line-height: 1.5; }
      .vk-bubble.them { background: #1a1a2e; color: #e8e8f0; align-self: flex-start; border-bottom-left-radius: 4px; }
      .vk-bubble.me { background: linear-gradient(135deg, #667eea, #764ba2); color: #fff; align-self: flex-end; border-bottom-right-radius: 4px; }
      .vk-side { border-left: 1px solid #1e1e30; padding: 16px; font-size: 12px; }
      .vk-side h4 { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #8a8a9e; margin-bottom: 10px; }
      .vk-side-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #1e1e30; }
      .vk-side-row:last-child { border-bottom: none; }
      @media (max-width: 768px) { .vk-mockup-body { grid-template-columns: 1fr; } .vk-side { display: none; } }
      .vk-section { padding: 100px 24px; max-width: 1100px; margin: 0 auto; }
      .vk-section h2 { font-size: clamp(28px, 4vw, 44px); font-weight: 800; text-align: center; margin-bottom: 16px; }
      .vk-section .sub { text-align: center; color: #8a8a9e; max-width: 600px; margin: 0 auto 56px; font-size: 17px; }
      .vk-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; }
      .vk-card { background: #111120; border: 1px solid #1e1e30; border-radius: 16px; padding: 28px; transition: transform .2s, border-color .2s; }
      .vk-card:hover { transform: translateY(-4px); border-color: #667eea; }
      .vk-card .icon { width: 44px; height: 44px; border-radius: 10px; background: rgba(102,126,234,0.15); display: flex; align-items: center; justify-content: center; font-size: 22px; margin-bottom: 16px; }
      .vk-card h3 { font-size: 18px; font-weight: 700; margin-bottom: 8px; }
      .vk-card p { color: #8a8a9e; font-size: 14px; }
      .vk-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 20px; text-align: center; margin-top: 40px; }
      .vk-stat .num { font-size: 40px; font-weight: 800; background: linear-gradient(90deg, #fff, #8b9eff); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
      .vk-stat .lbl { color: #8a8a9e; font-size: 14px; margin-top: 4px; }
      .vk-cta-final { text-align: center; padding: 100px 24px; background: radial-gradient(ellipse at 50% 50%, rgba(102,126,234,0.12), transparent 60%); }
      .vk-cta-final h2 { font-size: clamp(28px, 4vw, 44px); font-weight: 800; margin-bottom: 16px; }
      .vk-cta-final p { color: #8a8a9e; max-width: 520px; margin: 0 auto 32px; font-size: 17px; }
      .vk-footer { border-top: 1px solid #1e1e30; padding: 40px 24px; text-align: center; color: #8a8a9e; font-size: 13px; }
      .vk-footer a { color: #667eea; text-decoration: none; }
      @media (max-width: 600px) {
        .vk-hero { padding: 100px 16px 60px; }
        .vk-section { padding: 60px 16px; }
        .vk-cta-final { padding: 60px 16px; }
      }
    `}</style>
    <div className="vk-landing">
      <nav>
        <div className="logo">VOKYVO</div>
        <div className="links">
          <a href="#features">Fonctionnalités</a>
          <a href="#stats">Chiffres</a>
          <a href="https://vokyvo.com/a-propos">À propos</a>
        </div>
        <button className="cta" onClick={() => {
          setMode('connexion'); setErreur(''); setMessage('');
          document.getElementById('vk-connexion')?.scrollIntoView({ behavior: 'smooth' });
        }}>Se connecter</button>
      </nav>

      <section className="vk-hero">
        <span className="vk-badge">● Gratuit · Pensé pour l'Afrique de l'Ouest</span>
        <h1>La communication<br />intelligente, enfin pour nous</h1>
        <p>Messagerie temps réel, visioconférence, assistant IA, cours intelligents et actualités — réunis dans une seule super-app. Née à Ouagadougou, pensée pour l'Afrique de l'Ouest.</p>
        <div className="actions">
          <button className="vk-btn-primary" onClick={() => {
            setMode('inscription'); setErreur(''); setMessage('');
            document.getElementById('vk-connexion')?.scrollIntoView({ behavior: 'smooth' });
          }}>Créer mon compte</button>
          <button className="vk-btn-secondary" onClick={() => {
            setMode('connexion'); setErreur(''); setMessage('');
            document.getElementById('vk-connexion')?.scrollIntoView({ behavior: 'smooth' });
          }}>J'ai déjà un compte</button>
        </div>

        <div className="vk-mockup">
          <div className="vk-mockup-bar">
            <span className="vk-dot" style={{ background: '#ef5350' }}></span>
            <span className="vk-dot" style={{ background: '#ffd700' }}></span>
            <span className="vk-dot" style={{ background: '#26a69a' }}></span>
            <span style={{ marginLeft: '12px', color: '#8a8a9e', fontSize: '12px' }}>vokyvo.com</span>
          </div>
          <div className="vk-mockup-body">
            <div className="vk-chat">
              <div className="vk-bubble them">Salut ! Tu as vu le dernier cours sur l'IA ?</div>
              <div className="vk-bubble me">Oui, je l'ai suivi avec VOKYVO AI, c'était clair 🙌</div>
              <div className="vk-bubble them">On se fait un appel visio ce soir ?</div>
              <div className="vk-bubble me">Ça marche, je crée le groupe 🎥</div>
            </div>
            <div className="vk-side">
              <h4>VOKYVO AI</h4>
              <div className="vk-side-row"><span>Questions</span><span style={{ color: '#26a69a' }}>+12</span></div>
              <div className="vk-side-row"><span>Cours</span><span>3</span></div>
              <div className="vk-side-row"><span>News</span><span>5</span></div>
              <h4 style={{ marginTop: '14px' }}>Groupes</h4>
              <div className="vk-side-row"><span>Famille</span><span>8</span></div>
              <div className="vk-side-row"><span>Classe</span><span>24</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="vk-section" id="features">
        <h2>Tout dans une seule app</h2>
        <p className="sub">Ce que vous faites habituellement dans cinq applications, VOKYVO le réunit dans une seule — gratuite, sécurisée et pensée pour l'Afrique de l'Ouest.</p>
        <div className="vk-grid">
          <div className="vk-card">
            <div className="icon">💬</div>
            <h3>Messagerie temps réel</h3>
            <p>Discutez avec vos proches, créez des groupes, partagez photos et vocaux — instantanément.</p>
          </div>
          <div className="vk-card">
            <div className="icon">🎥</div>
            <h3>Appels vidéo</h3>
            <p>Visioconférences et appels audio, seule ou en groupe, directement depuis l'application.</p>
          </div>
          <div className="vk-card">
            <div className="icon">🤖</div>
            <h3>VOKYVO AI</h3>
            <p>Posez vos questions à une intelligence artificielle, générez du contenu, apprenez plus vite.</p>
          </div>
          <div className="vk-card">
            <div className="icon">📚</div>
            <h3>Cours intelligents</h3>
            <p>Révisez vos cours, suivez votre progression et accédez à des contenus adaptés à votre niveau.</p>
          </div>
          <div className="vk-card">
            <div className="icon">📰</div>
            <h3>Actualités</h3>
            <p>Restez informé : news locales, régionales et internationales, dans une seule section.</p>
          </div>
          <div className="vk-card">
            <div className="icon">🔒</div>
            <h3>Sécurité & confidentialité</h3>
            <p>Vos données sont chiffrées. Pas de revente, pas de pistage publicitaire. Vous décidez.</p>
          </div>
        </div>
      </section>

      <section className="vk-section" id="stats">
        <h2>Des chiffres simples</h2>
        <p className="sub">Pas de blabla. Voilà ce que VOKYVO fait, concrètement.</p>
        <div className="vk-stats">
          <div className="vk-stat"><div className="num">1</div><div className="lbl">application</div></div>
          <div className="vk-stat"><div className="num">100%</div><div className="lbl">gratuite</div></div>
          <div className="vk-stat"><div className="num">24/7</div><div className="lbl">temps réel</div></div>
          <div className="vk-stat"><div className="num">BF</div><div className="lbl">née à Ouagadougou</div></div>
        </div>
      </section>

      <section className="vk-section" id="vk-connexion" style={{ maxWidth: 460 }}>
        <h2>Rejoindre VOKYVO</h2>
        <p className="sub">Connectez-vous ou créez votre compte en quelques secondes.</p>

        <div style={{ ...styles.card, margin: '0 auto', maxWidth: '100%' }}>
          <div style={styles.switchContainer}>
            <button
              onClick={() => { setMode('connexion'); setErreur(''); setMessage(''); }}
              style={{ ...styles.switchButton, background: mode === 'connexion' ? '#667eea' : 'transparent', color: mode === 'connexion' ? 'white' : '#aaa' }}
            >
              Connexion
            </button>
            <button
              onClick={() => { setMode('inscription'); setErreur(''); setMessage(''); }}
              style={{ ...styles.switchButton, background: mode === 'inscription' ? '#667eea' : 'transparent', color: mode === 'inscription' ? 'white' : '#aaa' }}
            >
              Inscription
            </button>
          </div>

          <button
            onClick={async () => {
              if (googleLoading) return;
              setGoogleLoading(true);
              const url = 'https://api.vokyvo.com/oauth/google/';
              if (Capacitor.isNativePlatform()) {
                await Browser.open({ url });
              } else {
                window.location.href = url;
              }
            }}
            disabled={googleLoading}
            style={{ ...styles.googleBtn, opacity: googleLoading ? 0.6 : 1, cursor: googleLoading ? 'wait' : 'pointer' }}
          >
            {googleLoading ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2.5" strokeLinecap="round">
                  <circle cx="12" cy="12" r="10" strokeOpacity="0.3"/>
                  <path d="M12 2a10 10 0 0 1 10 10" style={{ animation: 'spin 0.8s linear infinite', transformOrigin: 'center' }}/>
                </svg>
                Connexion...
              </span>
            ) : (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                {mode === 'inscription' ? "S'inscrire avec Google" : 'Continuer avec Google'}
              </>
            )}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '15px 0' }}>
            <div style={{ flex: 1, height: '1px', background: '#2a2a3e' }} />
            <span style={{ color: '#666', fontSize: '12px' }}>ou</span>
            <div style={{ flex: 1, height: '1px', background: '#2a2a3e' }} />
          </div>

          <form onSubmit={handleSubmit} style={styles.form}>
            {mode === 'inscription' ? (
              <>
                <input type="text" name="nom" placeholder="Nom" onChange={handleChange} required style={styles.input} />
                <input type="text" name="prenom" placeholder="Prénom" onChange={handleChange} required style={styles.input} />
                <input type="number" name="age" placeholder="Âge" onChange={handleChange} required style={styles.input} />
                <select name="sexe" onChange={handleChange} required style={styles.input}>
                  <option value="M">Masculin</option>
                  <option value="F">Féminin</option>
                  <option value="A">Autre</option>
                </select>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <select
                    value={indicatif}
                    onChange={(e) => {
                      const paysTrouve = indicatifs.find(i => i.code === e.target.value);
                      changerIndicatif(e.target.value, paysTrouve?.pays || '');
                    }}
                    style={{ ...styles.input, width: '110px', flexShrink: 0 }}
                  >
                    {indicatifs.map((ind) => (
                      <option key={ind.code + ind.pays} value={ind.code}>{ind.drapeau} {ind.code}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    name="numero"
                    placeholder={genererPlaceholder(indicatif)}
                    value={form.numero}
                    onChange={(e) => setForm({ ...form, numero: formaterNumero(e.target.value, indicatif) })}
                    required
                    style={styles.input}
                  />
                </div>
                <input type="email" name="email" placeholder="Email" onChange={handleChange} required style={styles.input} />
                <input type="password" name="password" placeholder="Mot de passe" onChange={handleChange} required style={styles.input} />
                <button type="submit" disabled={loading} style={styles.submitButton}>
                  {loading ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                        <circle cx="12" cy="12" r="10" strokeOpacity="0.3"/>
                        <path d="M12 2a10 10 0 0 1 10 10" style={{ animation: 'spin 0.8s linear infinite', transformOrigin: 'center' }}/>
                      </svg>
                      Inscription...
                    </span>
                  ) : "S'inscrire"}
                </button>
              </>
            ) : (
              <>
                <input type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} required style={styles.input} />
                <input type="password" name="password" placeholder="Mot de passe" value={form.password} onChange={handleChange} required style={styles.input} />
                <button type="submit" disabled={loading} style={styles.submitButton}>
                  {loading ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                        <circle cx="12" cy="12" r="10" strokeOpacity="0.3"/>
                        <path d="M12 2a10 10 0 0 1 10 10" style={{ animation: 'spin 0.8s linear infinite', transformOrigin: 'center' }}/>
                      </svg>
                      Connexion...
                    </span>
                  ) : 'Se connecter'}
                </button>
                <a
                  href="#"
                  onClick={(e) => { e.preventDefault(); setModeForgot('email'); setForgotEmail(form.email); setErreur(''); setMessage(''); }}
                  style={{ color: '#667eea', fontSize: '13px', textAlign: 'center', marginTop: '12px', textDecoration: 'none', display: 'block' }}
                >
                  Mot de passe oublié ?
                </a>
              </>
            )}
          </form>

          {message && <p style={styles.success}>{message}</p>}
          {erreur && <p style={styles.error}>{erreur}</p>}
        </div>
      </section>

      <section className="vk-cta-final">
        <h2>Prêt à rejoindre VOKYVO ?</h2>
        <p>Créez votre compte gratuitement et retrouvez vos conversations, vos cours et votre assistant IA sur tous vos appareils.</p>
        <button className="vk-btn-primary" onClick={() => {
          setMode('inscription'); setErreur(''); setMessage('');
          document.getElementById('vk-connexion')?.scrollIntoView({ behavior: 'smooth' });
        }}>Créer mon compte</button>
      </section>

      <footer className="vk-footer">
        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap', marginBottom: '14px' }}>
          <a href="https://vokyvo.com/a-propos" style={{ color: '#667eea', fontSize: '12px', textDecoration: 'none' }}>À propos</a>
          <a href="https://vokyvo.com/blog" style={{ color: '#667eea', fontSize: '12px', textDecoration: 'none' }}>Blog</a>
          <a href="https://vokyvo.com/confidentialite" style={{ color: '#667eea', fontSize: '12px', textDecoration: 'none' }}>Confidentialité</a>
          <a href="https://vokyvo.com/cgu" style={{ color: '#667eea', fontSize: '12px', textDecoration: 'none' }}>CGU</a>
          <a href="https://vokyvo.com/aron-vokouma" style={{ color: '#667eea', fontSize: '12px', textDecoration: 'none' }}>Fondateur</a>
          <a href="https://tv.vokyvo.com" style={{ color: '#667eea', fontSize: '12px', textDecoration: 'none' }}>TV</a>
          <a href="https://terminal.vokyvo.com" style={{ color: '#667eea', fontSize: '12px', textDecoration: 'none' }}>Terminal</a>
          <a href="https://console.vokyvo.com" style={{ color: '#667eea', fontSize: '12px', textDecoration: 'none' }}>Console</a>
        </div>
        <div style={{ marginBottom: '10px' }}>
          <a href="https://stats.uptimerobot.com/0DXeqdPiLO" target="_blank" rel="noopener noreferrer"
            style={{ color: '#28a745', fontSize: '12px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="#28a745"><circle cx="12" cy="12" r="10"/></svg>
            Status
          </a>
        </div>
        <a href="mailto:support@vokyvo.com" style={{ color: '#667eea', fontSize: '12px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px', marginBottom: '10px' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
            <polyline points="22,6 12,13 2,6"/>
          </svg>
          support@vokyvo.com
        </a>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', marginBottom: '14px' }}>
          <a href="https://t.me/vokyvo_app" target="_blank" aria-label="Telegram" style={{ color: '#555' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
          </a>
          <a href="https://wa.me/22606965441" target="_blank" aria-label="WhatsApp" style={{ color: '#555' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          </a>
          <a href="https://www.facebook.com/profile.php?id=61594855372644" target="_blank" aria-label="Facebook" style={{ color: '#555' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
          </a>
          <a href="https://x.com/vokyvo" target="_blank" aria-label="X" style={{ color: '#555' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
          </a>
          <a href="https://github.com/aron733" target="_blank" aria-label="GitHub" style={{ color: '#555' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>
          </a>
          <a href="https://apkpure.com/p/com.vokyvo.labs" target="_blank" aria-label="APKPure" style={{ color: '#555' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M11.6 0.5L1 21h4.5L12 8.2 18.5 21H23L12.4 0.5h-.8zm-2 9.7l1.6 3.2h-3.2l1.6-3.2z"/></svg>
          </a>
        </div>
        Built in Ouagadougou for everyone everywhere · © 2027 VOKYVO LABS · <a href="https://vokyvo.com">vokyvo.com</a>
      </footer>

      {/* Bandeau cookies RGPD */}
      {!cookiesAcceptes && (
        <div style={styles.cookieOverlay}>
          <div style={styles.cookieBanner}>
            <p style={styles.cookieText}>
              VOKYVO utilise des cookies essentiels au fonctionnement du service.<br />
              L'utilisation de VOKYVO est réservée aux personnes de <strong>16 ans ou plus</strong>. Entre 16 et 18 ans, l'autorisation d'un parent ou tuteur légal est obligatoire.<br />
              <a onClick={async (e) => { e.preventDefault(); e.stopPropagation(); const url = 'https://vokyvo.com/confidentialite'; if (Capacitor.isNativePlatform()) await Browser.open({ url }); else window.location.href = url; }} style={styles.cookieLink}>Politique de confidentialité</a>
              {' · '}
              <a onClick={async (e) => { e.preventDefault(); e.stopPropagation(); const url = 'https://vokyvo.com/cgu'; if (Capacitor.isNativePlatform()) await Browser.open({ url }); else window.location.href = url; }} style={styles.cookieLink}>Conditions d'utilisation</a>
            </p>
            <div style={{ marginTop: '10px' }}>
              <label style={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={approuveLecture}
                  onChange={(e) => setApprouveLecture(e.target.checked)}
                  style={styles.checkbox}
                />
                Je certifie avoir 16 ans ou plus (autorisation parentale si 16-18 ans) et j'accepte la politique et les conditions
              </label>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button
                  onClick={accepterCookies}
                  style={{ ...(approuveLecture ? styles.cookieBtn : styles.cookieBtnDisabled), flex: 1 }}
                  disabled={!approuveLecture}
                >
                  Accepter
                </button>
                <button
                  onClick={refuserCookies}
                  style={{ ...styles.cookieBtn, flex: 1, background: 'transparent', border: '1px solid #444', color: '#888' }}
                >
                  Refuser
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {modalRefus && (
        <div style={styles.cookieOverlay} onClick={() => setModalRefus(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#1a1a2e', border: '1px solid #2a2a3e', borderRadius: '16px', padding: '24px', maxWidth: '400px', width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.6)', margin: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(220,53,69,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#dc3545" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </div>
            </div>
            <h2 style={{ color: '#fff', fontSize: '18px', fontWeight: 700, textAlign: 'center', margin: '0 0 12px 0' }}>
              VOKYVO ne peut pas fonctionner
            </h2>
            <p style={{ color: '#a8a8c0', fontSize: '14px', lineHeight: 1.6, textAlign: 'center', margin: '0 0 8px 0' }}>
              Les cookies essentiels permettent de vous garder connecté, de sécuriser votre compte et d'assurer le bon fonctionnement de la messagerie.
            </p>
            <p style={{ color: '#a8a8c0', fontSize: '14px', lineHeight: 1.6, textAlign: 'center', margin: '0 0 20px 0' }}>
              Sans eux, VOKYVO ne peut pas s'ouvrir.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button onClick={() => setModalRefus(false)} style={{ padding: '13px', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: '#fff', fontSize: '15px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                J'accepte les cookies
              </button>
              <button onClick={confirmerRefus} style={{ padding: '13px', borderRadius: '12px', border: '1px solid #2a2a3e', background: 'transparent', color: '#888', fontSize: '14px', cursor: 'pointer', fontFamily: 'inherit' }}>
                Je refuse quand même
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

    </>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column' as const,
    justifyContent: 'flex-start',
    alignItems: 'center',
    minHeight: '100dvh',
    overflow: 'auto',
    background: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #16213e 100%)',
    padding: '40px 0px',
    gap: '15px',
  },
  successBox: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    padding: '30px 20px',
    textAlign: 'center' as const,
    marginTop: '80px',
  },
  successTitle: {
    fontSize: '26px',
    fontWeight: 'bold' as const,
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    margin: '0 0 10px 0',
  },
  successText: {
    fontSize: '15px',
    color: '#aaa',
    margin: '0 0 30px 0',
    lineHeight: '1.5',
  },
  successBtn: {
    padding: '14px 30px',
    borderRadius: '12px',
    border: 'none',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    fontSize: '16px',
    fontWeight: 'bold' as const,
    cursor: 'pointer',
    outline: 'none',
    transition: 'opacity 0.2s',
    width: '100%',
    maxWidth: '280px',
    boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
  },
  banOverlay: {
    position: 'fixed' as const,
    top: 0, left: 0, right: 0, bottom: 0,
    background: '#0a0a0f',
    zIndex: 9999,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
  },
  banCard: {
    background: '#111120',
    borderRadius: '20px',
    padding: '30px 25px',
    maxWidth: '400px',
    width: '100%',
    textAlign: 'center' as const,
    border: '1px solid #2a2a3e',
    boxShadow: '0 20px 60px rgba(220, 53, 69, 0.3)',
  },
  banIcon: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '20px',
  },
  banTitle: {
    color: '#dc3545',
    fontSize: '24px',
    fontWeight: 'bold' as const,
    margin: '0 0 10px 0',
  },
  banText: {
    color: '#ccc',
    fontSize: '15px',
    margin: '0 0 20px 0',
    lineHeight: '1.5',
  },
  banRaisonBox: {
    background: 'rgba(220, 53, 69, 0.1)',
    border: '1px solid rgba(220, 53, 69, 0.3)',
    borderRadius: '12px',
    padding: '15px',
    marginBottom: '20px',
  },
  banRaisonLabel: {
    color: '#dc3545',
    fontSize: '12px',
    fontWeight: 'bold' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: '1px',
    margin: '0 0 5px 0',
  },
  banRaisonText: {
    color: 'white',
    fontSize: '15px',
    margin: 0,
    fontWeight: 'bold' as const,
  },
  banContact: {
    color: '#888',
    fontSize: '13px',
    margin: '0 0 25px 0',
    lineHeight: '1.4',
  },
  banBtn: {
    padding: '14px 30px',
    borderRadius: '12px',
    border: 'none',
    background: '#dc3545',
    color: 'white',
    fontSize: '15px',
    fontWeight: 'bold' as const,
    cursor: 'pointer',
    width: '100%',
    maxWidth: '200px',
  },
  card: {
    padding: '25px 0px',
    maxWidth: '400px',
    width: '100%',
    display: 'flex',
    flexDirection: 'column' as const,
    justifyContent: 'center',
  },
  logo: {
    textAlign: 'center' as const,
    fontSize: '56px',
    marginBottom: '8px',
    fontWeight: 900 as const,
    letterSpacing: '4px',
    background: 'linear-gradient(90deg, #667eea, #764ba2, #667eea)',
    backgroundSize: '200% 100%',
    WebkitBackgroundClip: 'text' as const,
    WebkitTextFillColor: 'transparent' as const,
    backgroundClip: 'text' as const,
    animation: 'gradientShift 3s ease-in-out infinite',
  },
  subtitle: {
    textAlign: 'center' as const,
    color: '#aaa',
    fontSize: '15px',
    letterSpacing: '1px',
    marginBottom: '35px',
  },
  googleBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    padding: '12px',
    borderRadius: '12px',
    border: '1px solid #2a2a3e',
    background: 'white',
    color: '#333',
    fontSize: '14px',
    fontWeight: 600 as const,
    cursor: 'pointer',
    marginBottom: '5px',
  },
  switchContainer: { display: 'flex', gap: '10px', marginBottom: '30px', background: 'rgba(0,0,0,0.3)', borderRadius: '15px', padding: '5px' },
  switchButton: { flex: 1, padding: '12px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontSize: '15px', fontWeight: 'bold', transition: 'all 0.3s' },
  form: { display: 'flex', flexDirection: 'column' as const, gap: '12px' },
  input: {
    padding: '14px 16px',
    borderRadius: '12px',
    border: '1px solid rgba(255,255,255,0.2)',
    background: 'rgba(255,255,255,0.1)',
    color: 'white',
    fontSize: '15px',
    outline: 'none',
    boxSizing: 'border-box' as const,
    transition: 'all 0.2s ease',
    width: '100%',
  },
  submitButton: { padding: '14px', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' },
  success: { color: '#28a745', textAlign: 'center' as const, marginTop: '15px' },
  cookieOverlay: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.7)',
    zIndex: 9998,
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    padding: '15px',
  },
  cookieBanner: {
    position: 'fixed' as const,
    bottom: '70px',
    left: '12px',
    right: '12px',
    background: '#1a1a2e',
    border: '1px solid #2a2a3e',
    borderRadius: '16px',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '14px',
    zIndex: 1000,
    boxShadow: '0 10px 40px rgba(0,0,0,0.6)',
    maxWidth: '500px',
    margin: '0 auto',
  },
  cookieText: { color: '#c8c8d8', fontSize: '13px', margin: 0, lineHeight: 1.6, textAlign: 'left' as const },
  cookieLink: { color: '#667eea', textDecoration: 'none' },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    color: '#c8c8d8',
    fontSize: '13px',
    margin: 0,
    cursor: 'pointer',
    lineHeight: 1.5,
    textAlign: 'left' as const,
  },
  checkbox: {
    width: '20px',
    height: '20px',
    cursor: 'pointer',
    accentColor: '#667eea',
    marginTop: '2px',
    flexShrink: 0,
  },
  cookieBtnDisabled: {
    padding: '13px 20px',
    borderRadius: '12px',
    border: 'none',
    background: '#2a2a3e',
    color: '#666',
    fontWeight: 600,
    fontSize: '14px',
    cursor: 'not-allowed',
    whiteSpace: 'nowrap' as const,
    opacity: 0.6,
  },
  cookieBtn: {
    padding: '13px 20px',
    borderRadius: '12px',
    border: 'none',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    fontWeight: 600,
    fontSize: '14px',
    cursor: 'pointer',
    whiteSpace: 'nowrap' as const,
  },
  seoSection: {
    maxWidth: '700px',
    margin: '40px auto 20px',
    padding: '0 20px',
    textAlign: 'left' as const,
  },
  seoTitle: {
    color: '#fff',
    fontSize: '18px',
    fontWeight: 700,
    marginBottom: '14px',
    textAlign: 'center' as const,
  },
  seoSubtitle: {
    color: '#667eea',
    fontSize: '14px',
    fontWeight: 600,
    marginTop: '18px',
    marginBottom: '6px',
  },
  seoText: {
    color: '#888',
    fontSize: '12px',
    lineHeight: 1.7,
    margin: '0 0 8px 0',
  },
  footer: {
    padding: '10px',
    textAlign: 'center' as const,
    borderTop: '1px solid #1a1a2a',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '5px',
    flexShrink: 0,
  },
  footerText: { color: '#555', fontSize: '10px', margin: 0 },
  apkBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    padding: '14px 25px',
    borderRadius: '15px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    textDecoration: 'none',
    fontSize: '15px',
    fontWeight: 700,
    letterSpacing: '0.5px',
    marginBottom: '15px',
    width: '100%',
    maxWidth: '320px',
    marginLeft: 'auto',
    marginRight: 'auto',
    boxShadow: '0 10px 30px rgba(102,126,234,0.3)',
    transition: 'all 0.3s',
    border: '1px solid rgba(255,255,255,0.15)',
  },
  footerLinks: { display: 'flex', justifyContent: 'center', gap: '20px' },
  footerLink: { cursor: 'pointer' as const, color: '#667eea', fontSize: '10px', textDecoration: 'none' },
  supportLink: {
    color: '#667eea',
    fontSize: '11px',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    justifyContent: 'center',
    marginTop: '5px',
  },
  uptime: {
    color: '#28a745',
    fontSize: '11px',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    justifyContent: 'center',
  },
  overlay: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.8)',
    zIndex: 2000,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '10px',
  },
  error: { color: '#dc3545', textAlign: 'center' as const, marginTop: '15px', fontSize: '14px', fontWeight: 600 as const, background: 'rgba(220,53,69,0.15)', padding: '12px', borderRadius: '10px', border: '1px solid #dc3545' },
};

export default Landing;
