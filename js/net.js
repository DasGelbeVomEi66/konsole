// Netzwerk-Einstellungen für die Verbindung Handy <-> Konsole (WebRTC über PeerJS).
// STUN reicht im selben WLAN meistens. Manche Netze (mobile Daten, Gäste-WLAN, manche Router und Android-Geräte)
// blockieren die direkte Verbindung; dann hilft nur ein TURN-Server, der die Daten weiterleitet.
// TURN einrichten: kostenloses Konto bei metered.ca anlegen, unter "TURN Server" die Adresse
// "https://NAME.metered.live/api/v1/turn/credentials?apiKey=..." kopieren und unten bei turnUrl eintragen.
window.KK_NET = {
  turnUrl: '',
  stun: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }],
  async ice() {
    const url = this.turnUrl || localStorage.getItem('kk-turn') || '';
    if (!url) return this.stun;
    try { const r = await fetch(url); const list = await r.json(); if (Array.isArray(list) && list.length) return this.stun.concat(list); } catch (e) {}
    return this.stun;
  },
  hasTurn() { return !!(this.turnUrl || localStorage.getItem('kk-turn')); },
};
