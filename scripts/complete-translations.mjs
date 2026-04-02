import { readFileSync, writeFileSync } from 'fs';

function extractSection(content, lang) {
  const lines = content.split('\n');
  const keys = {};
  const keyOrder = [];
  let inLang = false, depth = 0, startLine = -1, closingLine = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!inLang) {
      if (line.trimStart().startsWith(lang + ':') && line.includes('{')) {
        inLang = true; depth = 1; startLine = i; continue;
      }
    } else {
      for (const c of line) { if (c === '{') depth++; if (c === '}') depth--; }
      if (depth <= 0) { closingLine = i; break; }
      const m = line.match(/^\s+'([^']+)'\s*:\s*(.+?),?\s*$/);
      if (m) {
        keys[m[1]] = m[2].replace(/^'(.*)'$/, '$1');
        if (!keyOrder.includes(m[1])) keyOrder.push(m[1]);
      }
    }
  }
  return { keys, keyOrder, startLine, closingLine };
}

// Translation maps (EN value -> target language)
const langTranslations = {
  fr: {
    'NexusAI': 'NexusAI', 'v1.0.0': 'v1.0.0',
    'Secure and centralized communication with your AI agents': 'Communication sécurisée et centralisée avec vos agents IA',
    'Home': 'Accueil', 'Chats': 'Chats', 'Conversations': 'Conversations', 'Tasks': 'Tâches',
    'Settings': 'Config', 'Agents': 'Agents', 'Groups': 'Groupes', 'Navigation': 'Navigation',
    'Save': 'Enregistrer', 'Cancel': 'Annuler', 'Delete': 'Supprimer', 'Edit': 'Modifier',
    'Connect': 'Connecter', 'Close': 'Fermer', 'Search': 'Rechercher', 'Filter': 'Filtrer',
    'Sort': 'Trier', 'Clear': 'Effacer', 'Back': 'Retour', 'Next': 'Suivant',
    'Confirm': 'Confirmer', 'Yes': 'Oui', 'No': 'Non', 'Loading...': 'Chargement...',
    'None': 'Aucun', 'All': 'Toutes', 'Required': 'Obligatoire', 'Add': 'Ajouter',
    'Confirm deletion?': 'Confirmer la suppression ?', 'Send': 'Envoyer',
    'Search agents, chats...': 'Rechercher agents, chats...',
    'Chat with': 'Chat avec', 'Write a message...': 'Écrivez un message...',
    'Today': "Aujourd'hui", 'Yesterday': 'Hier',
    'Copy': 'Copier', 'Reply': 'Répondre', 'Forward': 'Transférer', 'Details': 'Détails',
    'online': 'en ligne', 'offline': 'hors ligne', 'busy': 'occupé', 'away': 'absent',
    'typing': 'écrit', 'error': 'erreur',
    'Connect your first agent': 'Connectez votre premier agent',
    'No agents connected': 'Aucun agent connecté',
    'New group': 'Nouveau groupe', 'Connect agent': 'Connecter un agent',
    'Connection': 'Connexion', 'Identity': 'Identité', 'Skills': 'Compétences',
    "Where is your agent?": 'Où est votre agent ?',
    'Agent address': "Adresse de l'agent",
    'Auth token (optional)': "Jeton d'authentification (optionnel)",
    'Token to connect to this agent': 'Jeton pour connecter cet agent',
    'Name': 'Nom', 'Name for your agent...': 'Nom pour votre agent...',
    'Avatar': 'Avatar', 'Description (optional)': 'Description (optionnel)',
    'Describe what this agent does...': 'Décrivez ce que fait cet agent...',
    'Color': 'Couleur', 'Role / Specialty': 'Rôle / Spécialité',
    'Quick Tools': 'Outils rapides',
    'AI Assistant': 'Assistant IA', 'Agent connected via NexusAI': 'Agent connecté via NexusAI',
    'Configuration': 'Configuration', 'Appearance': 'Apparence', 'Language': 'Langue',
    'Notifications': 'Notifications', 'Voice': 'Voix', 'Security': 'Sécurité', 'Help': 'Aide',
    'Disconnected': 'Déconnecté', 'Connected': 'Connecté',
    'Theme': 'Thème', 'Dark': 'Sombre', 'Light': 'Clair', 'OLED': 'OLED',
    'Enabled': 'Activées', 'Disabled': 'Désactivées',
    'TTS and STT': 'TTS et STT',
    'No PIN configured': 'Aucun PIN configuré', 'PIN configured': 'PIN configuré',
    'Chat background': 'Fond du chat', 'Font size': 'Taille de police',
    'Density': 'Densité', 'Compact': 'Compact', 'Comfortable': 'Normal', 'Spacious': 'Spacieux',
    'Typography': 'Typographie', 'Custom colors': 'Couleurs personnalisées', 'Reset': 'Réinitialiser',
    'Accept': 'Accepter', 'Revert': 'Annuler',
    'Gateway URL': 'URL du Gateway', 'Test connection': 'Tester la connexion',
    'Connection successful': 'Connexion réussie', 'Connection error': 'Erreur de connexion',
    'Invalid URL': 'URL invalide', 'Reconnecting...': 'Reconnexion...',
    'Disconnect': 'Déconnecter', 'Testing...': 'Test en cours...',
    'Create your security PIN': 'Créez votre PIN de sécurité',
    'Set up later': 'Configurer plus tard', 'Enter your PIN': 'Entrez votre PIN',
    'Incorrect PIN, try again': 'PIN incorrect, réessayez',
    'Connect your Gateway': 'Connectez votre Gateway',
    'Token': 'Jeton', 'Skip for now': 'Passer pour le moment',
    'Choose your theme': 'Choisissez votre thème', 'Enable voice?': 'Activer la voix ?',
    'Enable microphone': 'Activer le microphone',
    'All set!': 'Tout est prêt !', 'Your agents are waiting for you': 'Vos agents vous attendent',
    'Start chatting': 'Commencer à chatter',
    'Welcome to NexusAI': 'Bienvenue sur NexusAI',
    'Select an agent to start chatting': 'Sélectionnez un agent pour commencer',
    'File received': 'Fichier reçu', 'Press to stop': 'Appuyez pour arrêter',
    'Listening...': 'Écoute...', 'Processing...': 'Traitement...', 'Speaking...': 'Parle...', 'Ready': 'Prêt',
    'Connecting...': 'Connexion...',
    'Clear chat': 'Vider le chat', 'Yes, clear': 'Oui, vider',
    'This will delete all messages': 'Cela supprimera tous les messages',
    'Mute': 'Muet', 'Muted': 'En sourdine', 'Block': 'Bloquer', 'Blocked': 'Bloqué',
    'Predefined avatars': 'Avatars prédéfinis', 'Custom image': 'Image personnalisée',
    'Command palette': 'Palette de commandes', 'Type a command...': 'Tapez une commande...',
    'Go to home': "Aller à l'accueil", 'Go to settings': 'Aller aux paramètres', 'Go to tasks': 'Aller aux tâches',
    'New agent': 'Nouvel agent', 'New chat': 'Nouveau chat', 'Toggle theme': 'Changer de thème',
    'Search in chats': 'Rechercher dans les chats', 'Show shortcuts': 'Afficher les raccourcis',
    'Quick actions': 'Actions rapides', 'Navigate': 'Naviguer',
    'Press': 'Appuyez', 'to open': 'pour ouvrir',
    'Group name': 'Nom du groupe', 'Agents ({0} selected)': 'Agents ({0} sélectionnés)',
    'Create group': 'Créer un groupe', 'Select at least 2 agents': 'Sélectionnez au moins 2 agents',
    'Filter...': 'Filtrer...', 'Add description...': 'Ajouter une description...',
    'Select agent': 'Sélectionner un agent',
    'Voice provider (TTS)': 'Fournisseur de voix (TTS)', 'Speech recognition (STT)': 'Reconnaissance vocale (STT)',
    'Speed': 'Vitesse', 'Pitch': 'Tonalité', 'Low': 'Grave', 'Normal': 'Normal', 'High': 'Aigu',
    'Automatic voice reply': 'Réponse vocale automatique',
    'Test voice': 'Tester la voix', 'Playing...': 'Lecture...',
    'SYSTEM INSTRUCTIONS': 'INSTRUCTIONS SYSTÈME',
    'MEMORY / NOTES': 'MÉMOIRE / NOTES', 'RESPONSE LANGUAGE': 'LANGUE DE RÉPONSE',
    'CONTEXT MESSAGES': 'MESSAGES DE CONTEXTE', 'Auto': 'Auto',
    'ADVANCED': 'AVANCÉ', 'Temperature': 'Température', 'Max tokens': 'Tokens max', 'Model': 'Modèle',
    'Plugins': 'Plugins', 'No plugins installed': 'Aucun plugin installé', 'Install plugin': 'Installer un plugin',
    'Primary color': 'Couleur principale', 'Primary text': 'Texte principal',
    'Secondary text': 'Texte secondaire', 'Primary background': 'Fond principal',
    'Secondary background': 'Fond secondaire', 'User bubble': 'Bulle utilisateur', 'Agent bubble': 'Bulle agent',
    'Start': 'Commencer',
  },
  de: {
    'NexusAI': 'NexusAI', 'v1.0.0': 'v1.0.0',
    'Secure and centralized communication with your AI agents': 'Sichere und zentralisierte Kommunikation mit deinen KI-Agenten',
    'Home': 'Start', 'Chats': 'Chats', 'Conversations': 'Gespräche', 'Tasks': 'Aufgaben',
    'Settings': 'Einstellungen', 'Agents': 'Agenten', 'Groups': 'Gruppen', 'Navigation': 'Navigation',
    'Save': 'Speichern', 'Cancel': 'Abbrechen', 'Delete': 'Löschen', 'Edit': 'Bearbeiten',
    'Connect': 'Verbinden', 'Close': 'Schließen', 'Search': 'Suchen', 'Filter': 'Filtern',
    'Sort': 'Sortieren', 'Clear': 'Leeren', 'Back': 'Zurück', 'Next': 'Weiter',
    'Confirm': 'Bestätigen', 'Yes': 'Ja', 'No': 'Nein', 'Loading...': 'Laden...',
    'None': 'Keine', 'All': 'Alle', 'Required': 'Erforderlich', 'Add': 'Hinzufügen',
    'Confirm deletion?': 'Löschen bestätigen?', 'Send': 'Senden',
    'Search agents, chats...': 'Agenten, Chats suchen...',
    'Chat with': 'Chat mit', 'Write a message...': 'Nachricht schreiben...',
    'Today': 'Heute', 'Yesterday': 'Gestern',
    'Copy': 'Kopieren', 'Reply': 'Antworten', 'Forward': 'Weiterleiten', 'Details': 'Details',
    'online': 'online', 'offline': 'offline', 'busy': 'beschäftigt', 'away': 'abwesend',
    'typing': 'tippt', 'error': 'Fehler',
    'Connect your first agent': 'Verbinde deinen ersten Agenten',
    'No agents connected': 'Keine Agenten verbunden',
    'New group': 'Neue Gruppe', 'Connect agent': 'Agent verbinden',
    'Connection': 'Verbindung', 'Identity': 'Identität', 'Skills': 'Fähigkeiten',
    "Where is your agent?": 'Wo ist dein Agent?',
    'Agent address': 'Agentenadresse', 'Auth token (optional)': 'Auth-Token (optional)',
    'Token to connect to this agent': 'Token zur Verbindung mit diesem Agenten',
    'Name': 'Name', 'Name for your agent...': 'Name für deinen Agenten...',
    'Avatar': 'Avatar', 'Description (optional)': 'Beschreibung (optional)',
    'Describe what this agent does...': 'Beschreibe, was dieser Agent tut...',
    'Color': 'Farbe', 'Role / Specialty': 'Rolle / Spezialgebiet',
    'Quick Tools': 'Schnellwerkzeuge',
    'AI Assistant': 'KI-Assistent', 'Agent connected via NexusAI': 'Agent verbunden über NexusAI',
    'Configuration': 'Konfiguration', 'Appearance': 'Erscheinungsbild', 'Language': 'Sprache',
    'Notifications': 'Benachrichtigungen', 'Voice': 'Stimme', 'Security': 'Sicherheit', 'Help': 'Hilfe',
    'Disconnected': 'Getrennt', 'Connected': 'Verbunden',
    'Theme': 'Design', 'Dark': 'Dunkel', 'Light': 'Hell', 'OLED': 'OLED',
    'Enabled': 'Aktiviert', 'Disabled': 'Deaktiviert', 'TTS and STT': 'TTS und STT',
    'No PIN configured': 'Kein PIN konfiguriert', 'PIN configured': 'PIN konfiguriert',
    'Chat background': 'Chat-Hintergrund', 'Font size': 'Schriftgröße',
    'Density': 'Dichte', 'Compact': 'Kompakt', 'Comfortable': 'Normal', 'Spacious': 'Geräumig',
    'Typography': 'Typografie', 'Custom colors': 'Benutzerdefinierte Farben', 'Reset': 'Zurücksetzen',
    'Accept': 'Akzeptieren', 'Revert': 'Rückgängig',
    'Gateway URL': 'Gateway-URL', 'Test connection': 'Verbindung testen',
    'Connection successful': 'Verbindung erfolgreich', 'Connection error': 'Verbindungsfehler',
    'Invalid URL': 'Ungültige URL', 'Reconnecting...': 'Verbinde erneut...',
    'Disconnect': 'Trennen', 'Testing...': 'Teste...',
    'Create your security PIN': 'Erstelle deine Sicherheits-PIN',
    'Set up later': 'Später einrichten', 'Enter your PIN': 'Gib deine PIN ein',
    'Incorrect PIN, try again': 'Falsche PIN, versuche es erneut',
    'Connect your Gateway': 'Verbinde dein Gateway', 'Token': 'Token', 'Skip for now': 'Vorerst überspringen',
    'Choose your theme': 'Wähle dein Design', 'Enable voice?': 'Stimme aktivieren?',
    'Enable microphone': 'Mikrofon aktivieren',
    'All set!': 'Alles bereit!', 'Your agents are waiting for you': 'Deine Agenten warten auf dich',
    'Start chatting': 'Chat starten', 'Welcome to NexusAI': 'Willkommen bei NexusAI',
    'Select an agent to start chatting': 'Wähle einen Agenten zum Chatten',
    'File received': 'Datei empfangen', 'Press to stop': 'Drücken zum Stoppen',
    'Listening...': 'Höre zu...', 'Processing...': 'Verarbeite...', 'Speaking...': 'Spricht...', 'Ready': 'Bereit',
    'Connecting...': 'Verbinde...',
    'Clear chat': 'Chat leeren', 'Yes, clear': 'Ja, leeren', 'This will delete all messages': 'Alle Nachrichten werden gelöscht',
    'Mute': 'Stumm', 'Muted': 'Stummgeschaltet', 'Block': 'Blockieren', 'Blocked': 'Blockiert',
    'Predefined avatars': 'Vordefinierte Avatare', 'Custom image': 'Eigenes Bild',
    'Command palette': 'Befehlspalette', 'Type a command...': 'Befehl eingeben...',
    'Go to home': 'Zur Startseite', 'Go to settings': 'Zu Einstellungen', 'Go to tasks': 'Zu Aufgaben',
    'New agent': 'Neuer Agent', 'New chat': 'Neuer Chat', 'Toggle theme': 'Design wechseln',
    'Search in chats': 'In Chats suchen', 'Show shortcuts': 'Tastenkürzel anzeigen',
    'Quick actions': 'Schnellaktionen', 'Navigate': 'Navigieren', 'Press': 'Drücke', 'to open': 'zum Öffnen',
    'Group name': 'Gruppenname', 'Agents ({0} selected)': 'Agenten ({0} ausgewählt)',
    'Create group': 'Gruppe erstellen', 'Select at least 2 agents': 'Mindestens 2 Agenten auswählen',
    'Filter...': 'Filtern...', 'Add description...': 'Beschreibung hinzufügen...', 'Select agent': 'Agent auswählen',
    'Voice provider (TTS)': 'Sprachausgabe (TTS)', 'Speech recognition (STT)': 'Spracherkennung (STT)',
    'Speed': 'Geschwindigkeit', 'Pitch': 'Tonhöhe', 'Low': 'Tief', 'Normal': 'Normal', 'High': 'Hoch',
    'Automatic voice reply': 'Automatische Sprachantwort',
    'Test voice': 'Stimme testen', 'Playing...': 'Wiedergabe...',
    'SYSTEM INSTRUCTIONS': 'SYSTEMANWEISUNGEN', 'MEMORY / NOTES': 'SPEICHER / NOTIZEN',
    'RESPONSE LANGUAGE': 'ANTWORTSPRACHE', 'CONTEXT MESSAGES': 'KONTEXTNACHRICHTEN', 'Auto': 'Auto',
    'ADVANCED': 'ERWEITERT', 'Temperature': 'Temperatur', 'Max tokens': 'Max. Tokens', 'Model': 'Modell',
    'Plugins': 'Plugins', 'No plugins installed': 'Keine Plugins installiert', 'Install plugin': 'Plugin installieren',
    'Primary color': 'Hauptfarbe', 'Primary text': 'Haupttext', 'Secondary text': 'Sekundärtext',
    'Primary background': 'Haupthintergrund', 'Secondary background': 'Sekundärhintergrund',
    'User bubble': 'Benutzer-Blase', 'Agent bubble': 'Agenten-Blase',
    'Start': 'Starten',
  },
  pt: {
    'NexusAI': 'NexusAI', 'v1.0.0': 'v1.0.0',
    'Secure and centralized communication with your AI agents': 'Comunicação segura e centralizada com seus agentes de IA',
    'Home': 'Início', 'Chats': 'Chats', 'Conversations': 'Conversas', 'Tasks': 'Tarefas',
    'Settings': 'Config', 'Agents': 'Agentes', 'Groups': 'Grupos', 'Navigation': 'Navegação',
    'Save': 'Salvar', 'Cancel': 'Cancelar', 'Delete': 'Excluir', 'Edit': 'Editar',
    'Connect': 'Conectar', 'Close': 'Fechar', 'Search': 'Buscar', 'Filter': 'Filtrar',
    'Sort': 'Ordenar', 'Clear': 'Limpar', 'Back': 'Voltar', 'Next': 'Próximo',
    'Confirm': 'Confirmar', 'Yes': 'Sim', 'No': 'Não', 'Loading...': 'Carregando...',
    'None': 'Nenhum', 'All': 'Todas', 'Required': 'Obrigatório', 'Add': 'Adicionar',
    'Confirm deletion?': 'Confirmar exclusão?', 'Send': 'Enviar',
    'Search agents, chats...': 'Buscar agentes, chats...',
    'Chat with': 'Chat com', 'Write a message...': 'Escreva uma mensagem...',
    'Today': 'Hoje', 'Yesterday': 'Ontem',
    'Copy': 'Copiar', 'Reply': 'Responder', 'Forward': 'Encaminhar', 'Details': 'Detalhes',
    'online': 'online', 'offline': 'offline', 'busy': 'ocupado', 'away': 'ausente',
    'typing': 'digitando', 'error': 'erro',
    'Connect your first agent': 'Conecte seu primeiro agente', 'No agents connected': 'Nenhum agente conectado',
    'New group': 'Novo grupo', 'Connect agent': 'Conectar agente',
    'Connection': 'Conexão', 'Identity': 'Identidade', 'Skills': 'Habilidades',
    "Where is your agent?": 'Onde está seu agente?',
    'Agent address': 'Endereço do agente', 'Auth token (optional)': 'Token de autenticação (opcional)',
    'Token to connect to this agent': 'Token para conectar a este agente',
    'Name': 'Nome', 'Name for your agent...': 'Nome para seu agente...',
    'Avatar': 'Avatar', 'Description (optional)': 'Descrição (opcional)',
    'Describe what this agent does...': 'Descreva o que este agente faz...',
    'Color': 'Cor', 'Role / Specialty': 'Função / Especialidade',
    'Quick Tools': 'Ferramentas Rápidas',
    'AI Assistant': 'Assistente IA', 'Agent connected via NexusAI': 'Agente conectado via NexusAI',
    'Configuration': 'Configuração', 'Appearance': 'Aparência', 'Language': 'Idioma',
    'Notifications': 'Notificações', 'Voice': 'Voz', 'Security': 'Segurança', 'Help': 'Ajuda',
    'Disconnected': 'Desconectado', 'Connected': 'Conectado',
    'Theme': 'Tema', 'Dark': 'Escuro', 'Light': 'Claro', 'OLED': 'OLED',
    'Enabled': 'Ativadas', 'Disabled': 'Desativadas', 'TTS and STT': 'TTS e STT',
    'No PIN configured': 'Nenhum PIN configurado', 'PIN configured': 'PIN configurado',
    'Chat background': 'Fundo do chat', 'Font size': 'Tamanho da fonte',
    'Density': 'Densidade', 'Compact': 'Compacto', 'Comfortable': 'Normal', 'Spacious': 'Espaçoso',
    'Typography': 'Tipografia', 'Custom colors': 'Cores personalizadas', 'Reset': 'Redefinir',
    'Accept': 'Aceitar', 'Revert': 'Reverter',
    'Gateway URL': 'URL do Gateway', 'Test connection': 'Testar conexão',
    'Connection successful': 'Conexão bem-sucedida', 'Connection error': 'Erro de conexão',
    'Invalid URL': 'URL inválida', 'Reconnecting...': 'Reconectando...',
    'Disconnect': 'Desconectar', 'Testing...': 'Testando...',
    'Create your security PIN': 'Crie seu PIN de segurança',
    'Set up later': 'Configurar depois', 'Enter your PIN': 'Digite seu PIN',
    'Incorrect PIN, try again': 'PIN incorreto, tente novamente',
    'Connect your Gateway': 'Conecte seu Gateway', 'Token': 'Token', 'Skip for now': 'Pular por enquanto',
    'Choose your theme': 'Escolha seu tema', 'Enable voice?': 'Ativar voz?',
    'Enable microphone': 'Ativar microfone',
    'All set!': 'Tudo pronto!', 'Your agents are waiting for you': 'Seus agentes estão esperando',
    'Start chatting': 'Começar a conversar', 'Welcome to NexusAI': 'Bem-vindo ao NexusAI',
    'Select an agent to start chatting': 'Selecione um agente para começar',
    'File received': 'Arquivo recebido', 'Press to stop': 'Pressione para parar',
    'Listening...': 'Ouvindo...', 'Processing...': 'Processando...', 'Speaking...': 'Falando...', 'Ready': 'Pronto',
    'Connecting...': 'Conectando...',
    'Clear chat': 'Limpar chat', 'Yes, clear': 'Sim, limpar', 'This will delete all messages': 'Isso excluirá todas as mensagens',
    'Mute': 'Silenciar', 'Muted': 'Silenciado', 'Block': 'Bloquear', 'Blocked': 'Bloqueado',
    'Predefined avatars': 'Avatares predefinidos', 'Custom image': 'Imagem personalizada',
    'Command palette': 'Paleta de comandos', 'Type a command...': 'Digite um comando...',
    'Go to home': 'Ir para início', 'Go to settings': 'Ir para configurações', 'Go to tasks': 'Ir para tarefas',
    'New agent': 'Novo agente', 'New chat': 'Novo chat', 'Toggle theme': 'Alternar tema',
    'Search in chats': 'Buscar nos chats', 'Show shortcuts': 'Mostrar atalhos',
    'Quick actions': 'Ações rápidas', 'Navigate': 'Navegar', 'Press': 'Pressione', 'to open': 'para abrir',
    'Group name': 'Nome do grupo', 'Agents ({0} selected)': 'Agentes ({0} selecionados)',
    'Create group': 'Criar grupo', 'Select at least 2 agents': 'Selecione pelo menos 2 agentes',
    'Filter...': 'Filtrar...', 'Add description...': 'Adicionar descrição...', 'Select agent': 'Selecionar agente',
    'Voice provider (TTS)': 'Provedor de voz (TTS)', 'Speech recognition (STT)': 'Reconhecimento de voz (STT)',
    'Speed': 'Velocidade', 'Pitch': 'Tom', 'Low': 'Grave', 'Normal': 'Normal', 'High': 'Agudo',
    'Automatic voice reply': 'Resposta de voz automática',
    'Test voice': 'Testar voz', 'Playing...': 'Reproduzindo...',
    'SYSTEM INSTRUCTIONS': 'INSTRUÇÕES DO SISTEMA', 'MEMORY / NOTES': 'MEMÓRIA / NOTAS',
    'RESPONSE LANGUAGE': 'IDIOMA DE RESPOSTA', 'CONTEXT MESSAGES': 'MENSAGENS DE CONTEXTO', 'Auto': 'Auto',
    'ADVANCED': 'AVANÇADO', 'Temperature': 'Temperatura', 'Max tokens': 'Tokens máx.', 'Model': 'Modelo',
    'Plugins': 'Plugins', 'No plugins installed': 'Nenhum plugin instalado', 'Install plugin': 'Instalar plugin',
    'Primary color': 'Cor principal', 'Primary text': 'Texto principal', 'Secondary text': 'Texto secundário',
    'Primary background': 'Fundo principal', 'Secondary background': 'Fundo secundário',
    'User bubble': 'Bolha do usuário', 'Agent bubble': 'Bolha do agente',
    'Start': 'Começar',
  },
  it: {
    'NexusAI': 'NexusAI', 'v1.0.0': 'v1.0.0',
    'Secure and centralized communication with your AI agents': 'Comunicazione sicura e centralizzata con i tuoi agenti IA',
    'Home': 'Home', 'Chats': 'Chat', 'Conversations': 'Conversazioni', 'Tasks': 'Attività',
    'Settings': 'Impostazioni', 'Agents': 'Agenti', 'Groups': 'Gruppi', 'Navigation': 'Navigazione',
    'Save': 'Salva', 'Cancel': 'Annulla', 'Delete': 'Elimina', 'Edit': 'Modifica',
    'Connect': 'Connetti', 'Close': 'Chiudi', 'Search': 'Cerca', 'Filter': 'Filtra',
    'Sort': 'Ordina', 'Clear': 'Pulisci', 'Back': 'Indietro', 'Next': 'Avanti',
    'Confirm': 'Conferma', 'Yes': 'Sì', 'No': 'No', 'Loading...': 'Caricamento...',
    'None': 'Nessuno', 'All': 'Tutte', 'Required': 'Obbligatorio', 'Add': 'Aggiungi',
    'Confirm deletion?': 'Confermare eliminazione?', 'Send': 'Invia',
    'Search agents, chats...': 'Cerca agenti, chat...',
    'Chat with': 'Chat con', 'Write a message...': 'Scrivi un messaggio...',
    'Today': 'Oggi', 'Yesterday': 'Ieri',
    'Copy': 'Copia', 'Reply': 'Rispondi', 'Forward': 'Inoltra', 'Details': 'Dettagli',
    'online': 'online', 'offline': 'offline', 'busy': 'occupato', 'away': 'assente',
    'typing': 'sta scrivendo', 'error': 'errore',
    'Connect your first agent': 'Connetti il tuo primo agente', 'No agents connected': 'Nessun agente connesso',
    'New group': 'Nuovo gruppo', 'Connect agent': 'Connetti agente',
    'Connection': 'Connessione', 'Identity': 'Identità', 'Skills': 'Competenze',
    "Where is your agent?": "Dov'è il tuo agente?",
    'Agent address': "Indirizzo dell'agente", 'Auth token (optional)': 'Token di autenticazione (opzionale)',
    'Token to connect to this agent': 'Token per connettersi a questo agente',
    'Name': 'Nome', 'Name for your agent...': 'Nome per il tuo agente...',
    'Avatar': 'Avatar', 'Description (optional)': 'Descrizione (opzionale)',
    'Describe what this agent does...': 'Descrivi cosa fa questo agente...',
    'Color': 'Colore', 'Role / Specialty': 'Ruolo / Specialità',
    'Quick Tools': 'Strumenti Rapidi',
    'AI Assistant': 'Assistente IA', 'Agent connected via NexusAI': 'Agente connesso via NexusAI',
    'Configuration': 'Configurazione', 'Appearance': 'Aspetto', 'Language': 'Lingua',
    'Notifications': 'Notifiche', 'Voice': 'Voce', 'Security': 'Sicurezza', 'Help': 'Aiuto',
    'Disconnected': 'Disconnesso', 'Connected': 'Connesso',
    'Theme': 'Tema', 'Dark': 'Scuro', 'Light': 'Chiaro', 'OLED': 'OLED',
    'Enabled': 'Attivate', 'Disabled': 'Disattivate', 'TTS and STT': 'TTS e STT',
    'No PIN configured': 'Nessun PIN configurato', 'PIN configured': 'PIN configurato',
    'Chat background': 'Sfondo chat', 'Font size': 'Dimensione carattere',
    'Density': 'Densità', 'Compact': 'Compatto', 'Comfortable': 'Normale', 'Spacious': 'Spazioso',
    'Typography': 'Tipografia', 'Custom colors': 'Colori personalizzati', 'Reset': 'Ripristina',
    'Accept': 'Accetta', 'Revert': 'Annulla',
    'Gateway URL': 'URL del Gateway', 'Test connection': 'Testa connessione',
    'Connection successful': 'Connessione riuscita', 'Connection error': 'Errore di connessione',
    'Invalid URL': 'URL non valido', 'Reconnecting...': 'Riconnessione...',
    'Disconnect': 'Disconnetti', 'Testing...': 'Test in corso...',
    'Create your security PIN': 'Crea il tuo PIN di sicurezza',
    'Set up later': 'Configura dopo', 'Enter your PIN': 'Inserisci il tuo PIN',
    'Incorrect PIN, try again': 'PIN errato, riprova',
    'Connect your Gateway': 'Connetti il tuo Gateway', 'Token': 'Token', 'Skip for now': 'Salta per ora',
    'Choose your theme': 'Scegli il tuo tema', 'Enable voice?': 'Attivare la voce?',
    'Enable microphone': 'Attiva microfono',
    'All set!': 'Tutto pronto!', 'Your agents are waiting for you': 'I tuoi agenti ti aspettano',
    'Start chatting': 'Inizia a chattare', 'Welcome to NexusAI': 'Benvenuto su NexusAI',
    'Select an agent to start chatting': 'Seleziona un agente per iniziare',
    'File received': 'File ricevuto', 'Press to stop': 'Premi per fermare',
    'Listening...': 'Ascolto...', 'Processing...': 'Elaborazione...', 'Speaking...': 'Parla...', 'Ready': 'Pronto',
    'Connecting...': 'Connessione...',
    'Clear chat': 'Svuota chat', 'Yes, clear': 'Sì, svuota', 'This will delete all messages': 'Tutti i messaggi verranno eliminati',
    'Mute': 'Silenzia', 'Muted': 'Silenziato', 'Block': 'Blocca', 'Blocked': 'Bloccato',
    'Predefined avatars': 'Avatar predefiniti', 'Custom image': 'Immagine personalizzata',
    'Command palette': 'Palette comandi', 'Type a command...': 'Digita un comando...',
    'Go to home': 'Vai alla home', 'Go to settings': 'Vai alle impostazioni', 'Go to tasks': 'Vai alle attività',
    'New agent': 'Nuovo agente', 'New chat': 'Nuova chat', 'Toggle theme': 'Cambia tema',
    'Search in chats': 'Cerca nelle chat', 'Show shortcuts': 'Mostra scorciatoie',
    'Quick actions': 'Azioni rapide', 'Navigate': 'Naviga', 'Press': 'Premi', 'to open': 'per aprire',
    'Group name': 'Nome gruppo', 'Agents ({0} selected)': 'Agenti ({0} selezionati)',
    'Create group': 'Crea gruppo', 'Select at least 2 agents': 'Seleziona almeno 2 agenti',
    'Filter...': 'Filtra...', 'Add description...': 'Aggiungi descrizione...', 'Select agent': 'Seleziona agente',
    'Voice provider (TTS)': 'Provider vocale (TTS)', 'Speech recognition (STT)': 'Riconoscimento vocale (STT)',
    'Speed': 'Velocità', 'Pitch': 'Tono', 'Low': 'Basso', 'Normal': 'Normale', 'High': 'Alto',
    'Automatic voice reply': 'Risposta vocale automatica',
    'Test voice': 'Testa voce', 'Playing...': 'Riproduzione...',
    'SYSTEM INSTRUCTIONS': 'ISTRUZIONI DI SISTEMA', 'MEMORY / NOTES': 'MEMORIA / NOTE',
    'RESPONSE LANGUAGE': 'LINGUA DI RISPOSTA', 'CONTEXT MESSAGES': 'MESSAGGI DI CONTESTO', 'Auto': 'Auto',
    'ADVANCED': 'AVANZATO', 'Temperature': 'Temperatura', 'Max tokens': 'Token max', 'Model': 'Modello',
    'Plugins': 'Plugin', 'No plugins installed': 'Nessun plugin installato', 'Install plugin': 'Installa plugin',
    'Primary color': 'Colore principale', 'Primary text': 'Testo principale', 'Secondary text': 'Testo secondario',
    'Primary background': 'Sfondo principale', 'Secondary background': 'Sfondo secondario',
    'User bubble': 'Bolla utente', 'Agent bubble': 'Bolla agente',
    'Start': 'Inizia',
  },
  ja: {
    'NexusAI': 'NexusAI', 'v1.0.0': 'v1.0.0',
    'Secure and centralized communication with your AI agents': 'AIエージェントとの安全で一元化されたコミュニケーション',
    'Home': 'ホーム', 'Chats': 'チャット', 'Conversations': '会話', 'Tasks': 'タスク',
    'Settings': '設定', 'Agents': 'エージェント', 'Groups': 'グループ', 'Navigation': 'ナビゲーション',
    'Save': '保存', 'Cancel': 'キャンセル', 'Delete': '削除', 'Edit': '編集',
    'Connect': '接続', 'Close': '閉じる', 'Search': '検索', 'Filter': 'フィルター',
    'Sort': '並べ替え', 'Clear': 'クリア', 'Back': '戻る', 'Next': '次へ',
    'Confirm': '確認', 'Yes': 'はい', 'No': 'いいえ', 'Loading...': '読み込み中...',
    'None': 'なし', 'All': 'すべて', 'Required': '必須', 'Add': '追加',
    'Confirm deletion?': '削除を確認しますか？', 'Send': '送信',
    'Search agents, chats...': 'エージェント、チャットを検索...',
    'Chat with': 'チャット：', 'Write a message...': 'メッセージを入力...',
    'Today': '今日', 'Yesterday': '昨日',
    'Copy': 'コピー', 'Reply': '返信', 'Forward': '転送', 'Details': '詳細',
    'online': 'オンライン', 'offline': 'オフライン', 'busy': 'ビジー', 'away': '離席中',
    'typing': '入力中', 'error': 'エラー',
    'Connect your first agent': '最初のエージェントを接続', 'No agents connected': '接続されたエージェントはありません',
    'New group': '新しいグループ', 'Connect agent': 'エージェントを接続',
    'Connection': '接続', 'Identity': 'アイデンティティ', 'Skills': 'スキル',
    "Where is your agent?": 'エージェントはどこにありますか？',
    'Agent address': 'エージェントアドレス', 'Auth token (optional)': '認証トークン（任意）',
    'Token to connect to this agent': 'このエージェントへの接続トークン',
    'Name': '名前', 'Name for your agent...': 'エージェントの名前...',
    'Avatar': 'アバター', 'Description (optional)': '説明（任意）',
    'Describe what this agent does...': 'このエージェントの機能を説明...',
    'Color': '色', 'Role / Specialty': '役割 / 専門',
    'Quick Tools': 'クイックツール',
    'AI Assistant': 'AIアシスタント', 'Agent connected via NexusAI': 'NexusAI経由で接続',
    'Configuration': '設定', 'Appearance': '外観', 'Language': '言語',
    'Notifications': '通知', 'Voice': '音声', 'Security': 'セキュリティ', 'Help': 'ヘルプ',
    'Disconnected': '未接続', 'Connected': '接続済み',
    'Theme': 'テーマ', 'Dark': 'ダーク', 'Light': 'ライト', 'OLED': 'OLED',
    'Enabled': '有効', 'Disabled': '無効', 'TTS and STT': 'TTSとSTT',
    'No PIN configured': 'PIN未設定', 'PIN configured': 'PIN設定済み',
    'Chat background': 'チャット背景', 'Font size': 'フォントサイズ',
    'Density': '密度', 'Compact': 'コンパクト', 'Comfortable': '標準', 'Spacious': 'ゆったり',
    'Typography': 'タイポグラフィ', 'Custom colors': 'カスタムカラー', 'Reset': 'リセット',
    'Accept': '適用', 'Revert': '元に戻す',
    'Gateway URL': 'ゲートウェイURL', 'Test connection': '接続テスト',
    'Connection successful': '接続成功', 'Connection error': '接続エラー',
    'Invalid URL': '無効なURL', 'Reconnecting...': '再接続中...',
    'Disconnect': '切断', 'Testing...': 'テスト中...',
    'Create your security PIN': 'セキュリティPINを作成',
    'Set up later': '後で設定', 'Enter your PIN': 'PINを入力',
    'Incorrect PIN, try again': 'PINが違います。もう一度お試しください',
    'Connect your Gateway': 'ゲートウェイに接続', 'Token': 'トークン', 'Skip for now': '今はスキップ',
    'Choose your theme': 'テーマを選択', 'Enable voice?': '音声を有効にしますか？',
    'Enable microphone': 'マイクを有効にする',
    'All set!': '準備完了！', 'Your agents are waiting for you': 'エージェントがお待ちしています',
    'Start chatting': 'チャットを開始', 'Welcome to NexusAI': 'NexusAIへようこそ',
    'Select an agent to start chatting': 'エージェントを選択してチャットを開始',
    'File received': 'ファイル受信', 'Press to stop': '押して停止',
    'Listening...': '聴いています...', 'Processing...': '処理中...', 'Speaking...': '話しています...', 'Ready': '準備完了',
    'Connecting...': '接続中...',
    'Clear chat': 'チャットをクリア', 'Yes, clear': 'はい、クリア', 'This will delete all messages': 'すべてのメッセージが削除されます',
    'Mute': 'ミュート', 'Muted': 'ミュート中', 'Block': 'ブロック', 'Blocked': 'ブロック中',
    'Predefined avatars': '定義済みアバター', 'Custom image': 'カスタム画像',
    'Command palette': 'コマンドパレット', 'Type a command...': 'コマンドを入力...',
    'Go to home': 'ホームへ', 'Go to settings': '設定へ', 'Go to tasks': 'タスクへ',
    'New agent': '新規エージェント', 'New chat': '新規チャット', 'Toggle theme': 'テーマ切替',
    'Search in chats': 'チャット内検索', 'Show shortcuts': 'ショートカット表示',
    'Quick actions': 'クイックアクション', 'Navigate': 'ナビゲート', 'Press': '押す', 'to open': 'で開く',
    'Group name': 'グループ名', 'Agents ({0} selected)': 'エージェント（{0}件選択）',
    'Create group': 'グループ作成', 'Select at least 2 agents': '2つ以上のエージェントを選択',
    'Filter...': 'フィルター...', 'Add description...': '説明を追加...', 'Select agent': 'エージェントを選択',
    'Voice provider (TTS)': '音声プロバイダー（TTS）', 'Speech recognition (STT)': '音声認識（STT）',
    'Speed': '速度', 'Pitch': 'ピッチ', 'Low': '低い', 'Normal': '標準', 'High': '高い',
    'Automatic voice reply': '自動音声返信',
    'Test voice': '音声テスト', 'Playing...': '再生中...',
    'SYSTEM INSTRUCTIONS': 'システム指示', 'MEMORY / NOTES': 'メモリ / ノート',
    'RESPONSE LANGUAGE': '応答言語', 'CONTEXT MESSAGES': 'コンテキストメッセージ', 'Auto': '自動',
    'ADVANCED': '詳細設定', 'Temperature': 'テンペラチャー', 'Max tokens': '最大トークン', 'Model': 'モデル',
    'Plugins': 'プラグイン', 'No plugins installed': 'プラグイン未インストール', 'Install plugin': 'プラグインをインストール',
    'Primary color': 'メインカラー', 'Primary text': 'メインテキスト', 'Secondary text': 'サブテキスト',
    'Primary background': 'メイン背景', 'Secondary background': 'サブ背景',
    'User bubble': 'ユーザーバブル', 'Agent bubble': 'エージェントバブル',
    'Start': '開始',
  },
};

/**
 * Strategy: For each target language, rebuild the section from scratch.
 * - Use existing (deduplicated) translations as base
 * - Fill missing keys using the translation map (EN value -> target lang)
 * - Fall back to EN value if no translation available
 * - Follow ES key order for consistency
 */
for (const lang of ['fr', 'de', 'pt', 'it', 'ja']) {
  const content = readFileSync('src/config/i18n.ts', 'utf8');
  const lines = content.split('\n');

  const es = extractSection(content, 'es');
  const en = extractSection(content, 'en');
  const existing = extractSection(content, lang);

  if (existing.startLine === -1) {
    console.log(`${lang}: section not found, skipping`);
    continue;
  }

  const translationMap = langTranslations[lang] || {};

  // Build reverse map: EN key -> translated value (from translation map)
  const enToTranslated = {};
  for (const [enVal, translated] of Object.entries(translationMap)) {
    enToTranslated[enVal] = translated;
  }

  // FR is corrupted from a buggy first run — don't trust existing values
  const trustExisting = lang !== 'fr';

  // Build the new section content following ES key order
  const newEntries = [];
  for (const key of es.keyOrder) {
    let value;
    const enValue = en.keys[key];
    const mappedValue = enValue && enToTranslated[enValue];

    if (mappedValue) {
      // Always prefer translation map if available
      value = mappedValue;
    } else if (trustExisting && existing.keys[key]) {
      value = existing.keys[key];
    } else if (enValue) {
      value = enValue; // fallback to EN
    } else {
      value = es.keys[key]; // fallback to ES
    }
    // Escape single quotes in value (but don't double-escape)
    const escaped = value.replace(/\\'/g, "'").replace(/'/g, "\\'");
    newEntries.push(`    '${key}': '${escaped}',`);
  }

  // Replace the section in-place
  const sectionContent = newEntries.join('\n');
  const before = lines.slice(0, existing.startLine + 1).join('\n'); // includes "  lang: {"
  const after = lines.slice(existing.closingLine).join('\n');        // includes "  },"
  const newContent = before + '\n' + sectionContent + '\n' + after;

  writeFileSync('src/config/i18n.ts', newContent);
  console.log(`${lang}: rebuilt with ${newEntries.length} keys (was ${Object.keys(existing.keys).length} unique)`);
}

// Final verification
const finalContent = readFileSync('src/config/i18n.ts', 'utf8');
for (const lang of ['es', 'en', 'fr', 'de', 'pt', 'it', 'ja', 'zh', 'ko']) {
  const sect = extractSection(finalContent, lang);
  console.log(`${lang}: ${sect.keyOrder.length} keys`);
}

console.log('Done!');
