#!/usr/bin/env node

import ngrok from '@ngrok/ngrok';

async function startTunnels() {
  try {
    console.log('🚀 Démarrage des tunnels ngrok...');
    
    // Créer un tunnel vers localhost:3000 (frontend)
    const frontendTunnel = await ngrok.forward({ 
      addr: 3000, 
      authtoken: '32hTdGR5F9GejRGxZDxYChYzVPd_bgLdGSqUN6kAjtAHLMY3'
    });
    
    console.log('✅ Tunnel frontend créé avec succès !');
    console.log('🌐 Frontend HTTPS:', frontendTunnel.url());
    
    // Créer un tunnel vers localhost:3001 (backend)
    const backendTunnel = await ngrok.forward({ 
      addr: 3001, 
      authtoken: '32hTdGR5F9GejRGxZDxYChYzVPd_bgLdGSqUN6kAjtAHLMY3'
    });
    
    console.log('✅ Tunnel backend créé avec succès !');
    console.log('🔧 Backend API HTTPS:', backendTunnel.url());
    console.log('\n📱 Utilisez l\'URL frontend sur votre téléphone pour tester la PWA');
    console.log('⚠️  N\'oubliez pas de mettre à jour l\'URL API dans le frontend');
    console.log('\nAppuyez sur Ctrl+C pour arrêter les tunnels...');
    
    // Garder le processus en vie
    process.on('SIGINT', async () => {
      console.log('\n🛑 Arrêt des tunnels...');
      await ngrok.disconnect();
      process.exit(0);
    });
    
    // Maintenir le processus en vie avec un intervalle
    setInterval(() => {
      // Console heartbeat pour montrer que les tunnels sont actifs
      console.log(`🔗 Frontend: ${frontendTunnel.url()}`);
      console.log(`🔗 Backend: ${backendTunnel.url()}`);
    }, 30000); // Toutes les 30 secondes
    
  } catch (error) {
    console.error('❌ Erreur lors de la création des tunnels:', error.message);
    
    if (error.message.includes('authtoken')) {
      console.log('\n💡 Vous devez créer un compte ngrok gratuit:');
      console.log('1. Allez sur https://ngrok.com/signup');
      console.log('2. Copiez votre authtoken');
      console.log('3. Exécutez: npx ngrok authtoken VOTRE_TOKEN');
      console.log('4. Relancez ce script');
    }
  }
}

startTunnels();