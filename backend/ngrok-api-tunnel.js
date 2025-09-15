#!/usr/bin/env node

import ngrok from '@ngrok/ngrok';

async function startTunnel() {
  try {
    console.log('🚀 Démarrage du tunnel ngrok pour l\'API...');
    
    // Créer un tunnel vers localhost:3001 (backend)
    const tunnel = await ngrok.forward({ 
      addr: 3001, 
      authtoken: '32hTdGR5F9GejRGxZDxYChYzVPd_bgLdGSqUN6kAjtAHLMY3'
    });
    
    console.log('✅ Tunnel ngrok API créé avec succès !');
    console.log('🌐 URL HTTPS API:', tunnel.url());
    console.log('⚠️  N\'oubliez pas de démarrer le backend sur le port 3001');
    console.log('\nAppuyez sur Ctrl+C pour arrêter le tunnel...');
    
    // Garder le processus en vie
    process.on('SIGINT', async () => {
      console.log('\n🛑 Arrêt du tunnel API...');
      await ngrok.disconnect();
      process.exit(0);
    });
    
    // Maintenir le processus en vie avec un intervalle
    setInterval(() => {
      // Console heartbeat pour montrer que le tunnel est actif
      console.log(`🔗 Tunnel API actif: ${tunnel.url()}`);
    }, 30000); // Toutes les 30 secondes
    
  } catch (error) {
    console.error('❌ Erreur lors de la création du tunnel API:', error.message);
  }
}

startTunnel();