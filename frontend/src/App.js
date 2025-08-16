import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import './App.css';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './components/ui/dialog';
import { Progress } from './components/ui/progress';
import { Coins, Heart, Shield, Zap, Crown, Flame, Rainbow, Code, Trophy, Users, Play, ShoppingCart, Info, Rocket, Asterisk, Star, Download, Newspaper, AlertTriangle, CheckCircle, ArrowRight } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Game States
const GAME_STATES = {
  REGISTRATION: 'registration',
  MAIN_MENU: 'main_menu',
  LEVEL_SELECT: 'level_select',
  PHISHING_INTRO: 'phishing_intro',
  PHISHING_TUTORIAL: 'phishing_tutorial',
  PHISHING_GAME: 'phishing_game',
  PHISHING_RESULTS: 'phishing_results',
  CYBERBULLYING_INTRO: 'cyberbullying_intro',
  CYBERBULLYING_TUTORIAL: 'cyberbullying_tutorial',
  CYBERBULLYING_GAME: 'cyberbullying_game',
  CYBERBULLYING_RESULTS: 'cyberbullying_results',
  FAKENEWS_INTRO: 'fakenews_intro',
  FAKENEWS_TUTORIAL: 'fakenews_tutorial',
  FAKENEWS_GAME: 'fakenews_game',
  FAKENEWS_RESULTS: 'fakenews_results',
  CERTIFICATE: 'certificate',
  STORE: 'store',
  CREDITS: 'credits'
};

// Skin configurations
const SKIN_CONFIGS = {
  default: { color: '#3B82F6', icon: Rocket },
  cyber_knight: { color: '#8B5CF6', icon: Crown },
  code_ninja: { color: '#10B981', icon: Code },
  rainbow_guardian: { color: '#F59E0B', icon: Rainbow },
  fire_protector: { color: '#EF4444', icon: Flame }
};

function App() {
  // Main game state
  const [gameState, setGameState] = useState(GAME_STATES.REGISTRATION);
  const [player, setPlayer] = useState(null);
  const [gameStats, setGameStats] = useState({ total_players: 0 });
  const [isLoading, setIsLoading] = useState(false);

  // Game content
  const [phishingMessages, setPhishingMessages] = useState({ good: [], bad: [] });
  const [cyberbullyingMessages, setCyberbullyingMessages] = useState({ normal: [], bullying: [] });
  const [fakeNewsMessages, setFakeNewsMessages] = useState({ real: [], fake: [] });

  // Game mechanics state
  const [gameScore, setGameScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [currentMessages, setCurrentMessages] = useState([]);
  const [playerPosition, setPlayerPosition] = useState({ x: 50, y: 85 });
  const [currentMessage, setCurrentMessage] = useState(null);
  const [messageIndex, setMessageIndex] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [explanationText, setExplanationText] = useState('');

  // Fake News Runner state
  const [runnerPosition, setRunnerPosition] = useState({ x: 10, y: 70 });
  const [isJumping, setIsJumping] = useState(false);
  const [obstacles, setObstacles] = useState([]);
  const [runnerSpeed, setRunnerSpeed] = useState(1.5); // Reduced from 2 to 1.5
  const [distance, setDistance] = useState(0);

  // Store state
  const [storeSkins, setStoreSkins] = useState([]);
  const [selectedSkin, setSelectedSkin] = useState('default');

  // Game refs
  const gameAreaRef = useRef(null);
  const animationRef = useRef(null);

  // Load game stats
  useEffect(() => {
    loadGameStats();
    loadGameContent();
  }, []);

  const loadGameStats = async () => {
    try {
      const response = await axios.get(`${API}/stats`);
      setGameStats(response.data);
    } catch (error) {
      console.error('Error loading game stats:', error);
    }
  };

  const loadGameContent = async () => {
    try {
      const [phishingRes, cyberbullyingRes, fakeNewsRes, storeRes] = await Promise.all([
        axios.get(`${API}/phishing-messages`),
        axios.get(`${API}/cyberbullying-messages`),
        axios.get(`${API}/fake-news-messages`),
        axios.get(`${API}/store/skins`)
      ]);
      
      setPhishingMessages(phishingRes.data);
      setCyberbullyingMessages(cyberbullyingRes.data);
      setFakeNewsMessages(fakeNewsRes.data);
      setStoreSkins(storeRes.data.skins);
    } catch (error) {
      console.error('Error loading game content:', error);
    }
  };

  // Registration Component - Enhanced and more appealing
  const RegistrationScreen = () => {
    const [name, setName] = useState('');

    const handleRegister = async () => {
      if (!name.trim()) return;
      
      setIsLoading(true);
      try {
        const response = await axios.post(`${API}/players`, { name: name.trim() });
        setPlayer(response.data);
        setGameState(GAME_STATES.MAIN_MENU);
        await loadGameStats();
      } catch (error) {
        console.error('Error registering player:', error);
      }
      setIsLoading(false);
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center p-4 animated-bg">
        <div className="absolute inset-0 bg-pattern opacity-10"></div>
        <Card className="w-full max-w-lg bg-white/95 backdrop-blur-sm shadow-2xl border-0 animated-card">
          <CardHeader className="text-center pb-6">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <Shield className="w-20 h-20 text-blue-600 animate-pulse-slow" />
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
              </div>
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Guardianes de la CiberPaz
            </CardTitle>
            <div className="mt-3 space-y-2">
              <p className="text-lg font-semibold text-gray-700">¡Conviértete en un héroe digital!</p>
              <p className="text-sm text-gray-600">Aprende ciberseguridad jugando y protege el mundo digital</p>
            </div>
            <div className="flex justify-center gap-2 mt-4">
              <Badge className="bg-green-100 text-green-800 border-green-300">🚀 Nivel 1: Anti-Phishing</Badge>
              <Badge className="bg-orange-100 text-orange-800 border-orange-300">💜 Nivel 2: Anti-Ciberacoso</Badge>
              <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">📰 Nivel 3: Fake News</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <label className="block text-lg font-semibold text-gray-800">
                Tu nombre completo:
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ingresa tu nombre completo"
                onKeyPress={(e) => e.key === 'Enter' && handleRegister()}
                className="text-lg py-3 px-4 border-2 border-blue-300 focus:border-blue-500 rounded-xl text-gray-800"
              />
            </div>
            
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-200">
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-gray-700">Únete a la comunidad</span>
              </div>
              <p className="text-sm text-gray-600">
                Ya somos <strong className="text-blue-600">{gameStats.total_players}</strong> guardianes protegiendo el mundo digital
              </p>
            </div>
            
            <Button 
              onClick={handleRegister} 
              disabled={!name.trim() || isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-xl py-4 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Registrando...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Rocket className="w-6 h-6" />
                  ¡Comenzar Aventura!
                </div>
              )}
            </Button>
            
            <div className="text-center text-sm text-gray-500">
              ¡Gratis para siempre! • Sin anuncios • Educación de calidad
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  // Main Menu Component
  const MainMenu = () => {
    const SkinIcon = SKIN_CONFIGS[player?.current_skin || 'default']?.icon || Rocket;
    
    // Check if player qualifies for certificate (now requires all 3 levels)
    const qualifiesForCertificate = player?.level1_score >= 10 && player?.level2_score >= 5 && player?.level3_score >= 50;
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-2 text-white drop-shadow-lg">Guardianes de la CiberPaz</h1>
            <p className="text-lg text-gray-100">¡Protege el mundo digital!</p>
          </div>

          {/* Player Info */}
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-2">
              <SkinIcon className="w-8 h-8 text-white" />
              <span className="text-xl font-semibold text-white">¡Hola, {player?.name}!</span>
            </div>
            <div className="flex items-center gap-4">
              <Badge className="flex items-center gap-1 bg-yellow-600 text-white border-yellow-500 text-base px-3 py-1">
                <Coins className="w-4 h-4" />
                {player?.coins || 0}
              </Badge>
              <Badge className="flex items-center gap-1 bg-blue-600 text-white border-blue-400 text-base px-3 py-1">
                <Users className="w-4 h-4" />
                {gameStats.total_players} jugadores
              </Badge>
            </div>
          </div>

          {/* Certificate notification */}
          {qualifiesForCertificate && (
            <div className="mb-6 p-4 bg-gradient-to-r from-yellow-600 to-yellow-500 rounded-lg text-center shadow-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Trophy className="w-6 h-6 text-white" />
                <span className="text-xl font-bold text-white">¡Felicitaciones!</span>
              </div>
              <p className="text-white mb-3 font-medium">Has completado todos los niveles. ¡Mereces un certificado!</p>
              <Button
                onClick={() => setGameState(GAME_STATES.CERTIFICATE)}
                className="bg-white text-yellow-600 hover:bg-gray-100 font-bold px-6 py-2"
              >
                <Trophy className="w-4 h-4 mr-2" />
                Ver mi Certificado
              </Button>
            </div>
          )}

          {/* Menu Options */}
          <div className="grid gap-6 max-w-2xl mx-auto">
            <Button
              onClick={() => setGameState(GAME_STATES.LEVEL_SELECT)}
              className="h-20 text-xl bg-green-600 hover:bg-green-700 flex items-center gap-3 text-white font-bold shadow-lg"
            >
              <Play className="w-8 h-8" />
              Jugar
            </Button>
            
            <Button
              onClick={() => setGameState(GAME_STATES.STORE)}
              className="h-16 text-lg flex items-center gap-3 bg-purple-600 text-white hover:bg-purple-700 font-bold shadow-lg"
            >
              <ShoppingCart className="w-6 h-6" />
              Tienda de Skins
            </Button>
            
            <Button
              onClick={() => setGameState(GAME_STATES.CREDITS)}
              className="h-16 text-lg flex items-center gap-3 bg-indigo-600 text-white hover:bg-indigo-700 font-bold shadow-lg"
            >
              <Info className="w-6 h-6" />
              Créditos
            </Button>
          </div>
        </div>
      </div>
    );
  };

  // Level Select Component - Updated Level 1 name
  const LevelSelect = () => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 text-white p-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-8">
            <Button 
              onClick={() => setGameState(GAME_STATES.MAIN_MENU)}
              className="mb-4 bg-gray-600 text-white hover:bg-gray-700 font-medium"
            >
              ← Volver
            </Button>
            <h1 className="text-3xl font-bold text-white">Selecciona tu Misión</h1>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Level 1 - Anti-Phishing (Changed name) */}
            <Card className="bg-gray-800 border-green-500 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-300">
                  <Shield className="w-6 h-6" />
                  Nivel 1: Cazador de Phishing
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-green-100 font-medium">
                  Identifica y evita mensajes maliciosos que intentan robar tu información personal.
                </p>
                <div className="text-sm text-green-200">
                  <div className="font-medium">Mejor puntaje: {player?.level1_score || 0}</div>
                  <div>Mecánica: Movimiento libre espacial</div>
                </div>
                <Button 
                  onClick={() => setGameState(GAME_STATES.PHISHING_INTRO)}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-bold"
                >
                  Comenzar Misión
                </Button>
              </CardContent>
            </Card>

            {/* Level 2 - Cyberbullying */}
            <Card className={`${player?.level2_unlocked ? 'bg-gray-800 border-orange-500' : 'bg-gray-700 border-gray-500'} shadow-lg`}>
              <CardHeader>
                <CardTitle className={`flex items-center gap-2 ${player?.level2_unlocked ? 'text-orange-300' : 'text-gray-400'}`}>
                  <Heart className="w-6 h-6" />
                  Nivel 2: Anti-Ciberacoso
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className={player?.level2_unlocked ? 'text-orange-100 font-medium' : 'text-gray-400'}>
                  Aprende a reconocer y combatir el ciberacoso en línea.
                </p>
                <div className={`text-sm ${player?.level2_unlocked ? 'text-orange-200' : 'text-gray-500'}`}>
                  <div className="font-medium">Mejor puntaje: {player?.level2_score || 0}</div>
                  <div>Mecánica: Clasificación rápida (8 preguntas)</div>
                </div>
                {player?.level2_unlocked ? (
                  <Button 
                    onClick={() => setGameState(GAME_STATES.CYBERBULLYING_INTRO)}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold"
                  >
                    Comenzar Misión
                  </Button>
                ) : (
                  <div className="text-center">
                    <p className="text-gray-300 text-sm mb-2 font-medium">
                      Desbloquea con 10+ puntos en Nivel 1
                    </p>
                    <Button disabled className="w-full bg-gray-600 text-gray-400">
                      Bloqueado
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Level 3 - Fake News */}
            <Card className={`${player?.level3_unlocked ? 'bg-gray-800 border-yellow-500' : 'bg-gray-700 border-gray-500'} shadow-lg`}>
              <CardHeader>
                <CardTitle className={`flex items-center gap-2 ${player?.level3_unlocked ? 'text-yellow-300' : 'text-gray-400'}`}>
                  <Newspaper className="w-6 h-6" />
                  Nivel 3: Detector de Noticias Falsas
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className={player?.level3_unlocked ? 'text-yellow-100 font-medium' : 'text-gray-400'}>
                  Corre y esquiva las noticias falsas mientras recolectas información confiable.
                </p>
                <div className={`text-sm ${player?.level3_unlocked ? 'text-yellow-200' : 'text-gray-500'}`}>
                  <div className="font-medium">Mejor puntaje: {player?.level3_score || 0}</div>
                  <div>Mecánica: Endless runner</div>
                </div>
                {player?.level3_unlocked ? (
                  <Button 
                    onClick={() => setGameState(GAME_STATES.FAKENEWS_INTRO)}
                    className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-bold"
                  >
                    Comenzar Misión
                  </Button>
                ) : (
                  <div className="text-center">
                    <p className="text-gray-300 text-sm mb-2 font-medium">
                      Desbloquea con 5+ puntos en Nivel 2
                    </p>
                    <Button disabled className="w-full bg-gray-600 text-gray-400">
                      Bloqueado
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  // Phishing Game Components (keeping existing space theme)
  const PhishingIntro = () => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 text-white p-4">
        <div className="container mx-auto max-w-2xl">
          <Card className="bg-gray-800/90 border-blue-500 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-center text-2xl text-blue-300">🛡️ ¿Qué es el Phishing?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-lg">
                <p className="mb-4 text-gray-100 font-medium">
                  El <strong className="text-red-400">phishing</strong> es cuando alguien se hace pasar por otro para engañarte y robar tu información personal.
                </p>
                
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  <div className="bg-red-600/30 p-4 rounded-lg border border-red-500">
                    <h3 className="font-bold mb-2 text-red-200">❌ Mensaje Peligroso</h3>
                    <p className="text-sm text-red-100">"¡Tu cuenta será bloqueada! Haz clic aquí para confirmar tu contraseña"</p>
                  </div>
                  <div className="bg-green-600/30 p-4 rounded-lg border border-green-500">
                    <h3 className="font-bold mb-2 text-green-200">✅ Mensaje Seguro</h3>
                    <p className="text-sm text-green-100">"¡Feliz cumpleaños! Que tengas un día maravilloso"</p>
                  </div>
                </div>
                
                <p className="text-blue-200 font-medium">
                  ¡Tu misión es recolectar solo los mensajes seguros y evitar los peligrosos!
                </p>
              </div>
              
              <Button 
                onClick={() => setGameState(GAME_STATES.PHISHING_TUTORIAL)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white text-lg py-3 font-bold"
              >
                Comenzar Tutorial
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  const PhishingTutorial = () => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 text-white p-4">
        <div className="container mx-auto max-w-2xl">
          <Card className="bg-gray-800/90 border-blue-500 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-center text-2xl text-blue-300">🎮 Tutorial Cazador de Phishing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="text-center">
                  <div className="mb-4">
                    <Rocket className="w-16 h-16 mx-auto text-blue-400" />
                    <p className="mt-2 text-blue-200 font-medium">¡Esta es tu nave espacial!</p>
                  </div>
                </div>
                
                <div className="bg-blue-600/20 p-4 rounded-lg border border-blue-400">
                  <h3 className="font-bold mb-2 text-blue-200">📱 En Móvil:</h3>
                  <p className="text-blue-100">• Toca la pantalla para mover tu nave</p>
                  <p className="text-blue-100">• Mantén presionado para movimiento continuo</p>
                </div>
                
                <div className="bg-purple-600/20 p-4 rounded-lg border border-purple-400">
                  <h3 className="font-bold mb-2 text-purple-200">💻 En PC:</h3>
                  <p className="text-purple-100">• Usa las flechas del teclado ←↑↓→</p>
                  <p className="text-purple-100">• O mueve el mouse para controlar</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-green-600/30 p-3 rounded-lg text-center border border-green-500">
                    <div className="text-2xl mb-1">⭐</div>
                    <p className="text-sm text-green-100 font-medium">Recolecta MENSAJES SEGUROS<br/>+1 punto, +monedas</p>
                  </div>
                  <div className="bg-red-600/30 p-3 rounded-lg text-center border border-red-500">
                    <div className="text-2xl mb-1">☄️</div>
                    <p className="text-sm text-red-100 font-medium">Evita PHISHING<br/>-1 vida</p>
                  </div>
                </div>
              </div>
              
              <Button 
                onClick={() => startPhishingGame()}
                className="w-full bg-green-600 hover:bg-green-700 text-white text-lg py-3 font-bold"
              >
                ¡Iniciar Misión!
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  // Start Phishing Game
  const startPhishingGame = () => {
    setGameScore(0);
    setLives(3);
    setCoinsEarned(0);
    setCurrentMessages([]);
    setPlayerPosition({ x: 50, y: 85 });
    setGameState(GAME_STATES.PHISHING_GAME);
    startMessageSpawning();
  };

  // Message spawning for phishing game
  const startMessageSpawning = () => {
    const spawnMessage = () => {
      const isGood = Math.random() > 0.4; // 60% good, 40% bad
      const messageType = isGood ? 'good' : 'bad';
      const messages = phishingMessages[messageType];
      
      if (messages.length === 0) return;
      
      const randomMessage = messages[Math.floor(Math.random() * messages.length)];
      
      const newMessage = {
        id: Date.now() + Math.random(),
        text: randomMessage.text,
        explanation: randomMessage.explanation,
        type: messageType,
        x: Math.random() * 80 + 10, // 10% to 90% width
        y: -10, // Start above screen
        speed: 1 + Math.random() * 2 // Random speed
      };
      
      setCurrentMessages(prev => [...prev, newMessage]);
    };

    // Spawn messages every 2-3 seconds
    const interval = setInterval(spawnMessage, 2000 + Math.random() * 1000);
    
    // Clean up interval after game ends
    setTimeout(() => clearInterval(interval), 45000); // 45 second game
    
    // End game after 45 seconds
    setTimeout(() => {
      setGameState(GAME_STATES.PHISHING_RESULTS);
    }, 45000);
  };

  // Phishing Game Component
  const PhishingGame = () => {
    const SkinIcon = SKIN_CONFIGS[player?.current_skin || 'default']?.icon || Rocket;
    const skinColor = SKIN_CONFIGS[player?.current_skin || 'default']?.color || '#3B82F6';

    // Handle player movement
    const handlePlayerMove = useCallback((clientX, clientY) => {
      if (!gameAreaRef.current) return;
      
      const rect = gameAreaRef.current.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 100;
      const y = ((clientY - rect.top) / rect.height) * 100;
      
      setPlayerPosition({
        x: Math.max(5, Math.min(95, x)),
        y: Math.max(5, Math.min(95, y))
      });
    }, []);

    // Handle keyboard controls
    useEffect(() => {
      const handleKeyPress = (e) => {
        if (gameState !== GAME_STATES.PHISHING_GAME) return;
        
        const speed = 5;
        setPlayerPosition(prev => {
          let newX = prev.x;
          let newY = prev.y;
          
          switch(e.key) {
            case 'ArrowLeft':
              newX = Math.max(5, prev.x - speed);
              break;
            case 'ArrowRight':
              newX = Math.min(95, prev.x + speed);
              break;
            case 'ArrowUp':
              newY = Math.max(5, prev.y - speed);
              break;
            case 'ArrowDown':
              newY = Math.min(95, prev.y + speed);
              break;
          }
          
          return { x: newX, y: newY };
        });
      };

      window.addEventListener('keydown', handleKeyPress);
      return () => window.removeEventListener('keydown', handleKeyPress);
    }, [gameState]);

    // Update message positions and check collisions
    useEffect(() => {
      if (gameState !== GAME_STATES.PHISHING_GAME) return;

      const updateMessages = () => {
        setCurrentMessages(prev => {
          return prev.map(message => {
            const newY = message.y + message.speed;
            
            // Check collision with player
            const distance = Math.sqrt(
              Math.pow(message.x - playerPosition.x, 2) + 
              Math.pow(newY - playerPosition.y, 2)
            );
            
            if (distance < 8 && newY > 0) { // Collision detected
              if (message.type === 'good') {
                setGameScore(s => s + 1);
                setCoinsEarned(c => c + 2);
              } else {
                setLives(l => l - 1);
                setExplanationText(message.explanation);
                setShowExplanation(true);
                setTimeout(() => setShowExplanation(false), 3000);
              }
              return null; // Remove message
            }
            
            // Remove messages that went off screen
            if (newY > 110) return null;
            
            return { ...message, y: newY };
          }).filter(Boolean);
        });
      };

      animationRef.current = setInterval(updateMessages, 50);
      return () => clearInterval(animationRef.current);
    }, [gameState, playerPosition]);

    // End game if no lives left
    useEffect(() => {
      if (lives <= 0) {
        setGameState(GAME_STATES.PHISHING_RESULTS);
      }
    }, [lives]);

    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-black text-white space-background">
        {/* Game UI */}
        <div className="flex justify-between items-center p-4 bg-black/50 backdrop-blur">
          <div className="flex items-center gap-4">
            <Badge className="flex items-center gap-1 bg-yellow-600 text-white border-yellow-500 px-3 py-1">
              <Trophy className="w-4 h-4" />
              {gameScore}
            </Badge>
            <Badge className="flex items-center gap-1 bg-red-600 text-white border-red-500 px-3 py-1">
              <Heart className="w-4 h-4" />
              {lives}
            </Badge>
            <Badge className="flex items-center gap-1 bg-blue-600 text-white border-blue-500 px-3 py-1">
              <Coins className="w-4 h-4" />
              {coinsEarned}
            </Badge>
          </div>
          <Progress value={(45000 - Date.now() % 45000) / 450} className="w-32" />
        </div>

        {/* Game Area */}
        <div 
          ref={gameAreaRef}
          className="relative h-[calc(100vh-80px)] overflow-hidden cursor-crosshair"
          onClick={(e) => handlePlayerMove(e.clientX, e.clientY)}
          onMouseMove={(e) => e.buttons === 1 && handlePlayerMove(e.clientX, e.clientY)}
          onTouchMove={(e) => {
            e.preventDefault();
            const touch = e.touches[0];
            handlePlayerMove(touch.clientX, touch.clientY);
          }}
        >
          {/* Player */}
          <div 
            className="absolute transition-all duration-100 transform -translate-x-1/2 -translate-y-1/2"
            style={{ 
              left: `${playerPosition.x}%`, 
              top: `${playerPosition.y}%`,
              color: skinColor
            }}
          >
            <SkinIcon className="w-12 h-12 drop-shadow-lg" />
          </div>

          {/* Messages */}
          {currentMessages.map(message => (
            <div
              key={message.id}
              className={`absolute px-3 py-2 rounded-lg text-sm font-bold transition-all duration-100 transform -translate-x-1/2 ${
                message.type === 'good' 
                  ? 'bg-green-600 text-white border-2 border-green-400 shadow-green-400/50' 
                  : 'bg-red-600 text-white border-2 border-red-400 shadow-red-400/50'
              } shadow-lg`}
              style={{ 
                left: `${message.x}%`, 
                top: `${message.y}%`,
                maxWidth: '200px'
              }}
            >
              <div className="flex items-center gap-2">
                {message.type === 'good' ? (
                  <Star className="w-4 h-4 text-yellow-300" />
                ) : (
                  <Asterisk className="w-4 h-4 text-orange-300" />
                )}
                <span>{message.text}</span>
              </div>
            </div>
          ))}

          {/* Explanation Modal */}
          {showExplanation && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-red-600 text-white p-4 rounded-lg max-w-xs text-center z-50 border-2 border-red-400">
              <p className="font-bold">{explanationText}</p>
            </div>
          )}
        </div>

        {/* Mobile Instructions */}
        <div className="md:hidden text-center p-2 bg-black/50 backdrop-blur">
          <p className="text-sm font-medium text-white">Toca la pantalla para mover tu nave espacial</p>
        </div>
      </div>
    );
  };

  // Phishing Results
  const PhishingResults = () => {
    const handleContinue = async () => {
      // Save results
      try {
        await axios.post(`${API}/level-complete`, {
          player_id: player.id,
          level: 1,
          score: gameScore,
          coins_earned: coinsEarned
        });

        // Update player data
        const updatedPlayer = await axios.get(`${API}/players/${player.id}`);
        setPlayer(updatedPlayer.data);
      } catch (error) {
        console.error('Error saving results:', error);
      }

      setGameState(GAME_STATES.LEVEL_SELECT);
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 text-white p-4 flex items-center">
        <div className="container mx-auto max-w-md">
          <Card className="bg-gray-800/90 border-blue-500 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-center text-2xl text-blue-300">🎉 ¡Misión Completada!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 text-center">
              <div className="space-y-3">
                <div className="text-4xl font-bold text-yellow-400">{gameScore} puntos</div>
                <div className="flex justify-center gap-4">
                  <Badge className="flex items-center gap-1 bg-yellow-600 text-white border-yellow-500 px-3 py-1">
                    <Coins className="w-4 h-4" />
                    +{coinsEarned} monedas
                  </Badge>
                  {gameScore >= 10 && (
                    <Badge className="flex items-center gap-1 bg-green-600 text-white border-green-500 px-3 py-1">
                      <Zap className="w-4 h-4" />
                      ¡Nivel 2 desbloqueado!
                    </Badge>
                  )}
                </div>
              </div>

              <div className="bg-blue-600/20 p-4 rounded-lg border border-blue-400">
                <h3 className="font-bold mb-2 text-blue-200">💡 Recuerda:</h3>
                <p className="text-sm text-blue-100 font-medium">
                  "Antes de hacer clic en un enlace, revisa siempre que sea seguro. 
                  Los bancos y empresas reales nunca piden datos personales por correo."
                </p>
              </div>

              <Button onClick={handleContinue} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold">
                Continuar
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  // Cyberbullying Components (existing code - keeping same)
  const CyberbullyingIntro = () => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-900 via-red-900 to-pink-900 text-white p-4">
        <div className="container mx-auto max-w-2xl">
          <Card className="bg-gray-800/90 border-orange-500 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-center text-2xl text-orange-300">💜 ¿Qué es el Ciberacoso?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-lg">
                <p className="mb-4 text-gray-100 font-medium">
                  <strong className="text-red-400">El ciberacoso</strong> es cuando alguien usa internet para insultar, molestar o amenazar a otra persona de forma repetida.
                </p>
                
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  <div className="bg-red-600/30 p-4 rounded-lg border border-red-500">
                    <h3 className="font-bold mb-2 text-red-200">❌ Ciberacoso</h3>
                    <p className="text-sm text-red-100">"Eres un perdedor y nadie te quiere"</p>
                  </div>
                  <div className="bg-green-600/30 p-4 rounded-lg border border-green-500">
                    <h3 className="font-bold mb-2 text-green-200">✅ Mensaje Normal</h3>
                    <p className="text-sm text-green-100">"¡Qué bien lo hiciste! Te felicito"</p>
                  </div>
                </div>
                
                <p className="text-pink-200 font-medium">
                  ¡Tu misión es identificar correctamente cuáles mensajes son ciberacoso!
                </p>
              </div>
              
              <Button 
                onClick={() => setGameState(GAME_STATES.CYBERBULLYING_TUTORIAL)}
                className="w-full bg-pink-600 hover:bg-pink-700 text-white text-lg py-3 font-bold"
              >
                Comenzar Tutorial
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  const CyberbullyingTutorial = () => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-red-900 text-white p-4">
        <div className="container mx-auto max-w-2xl">
          <Card className="bg-gray-800/90 border-purple-500 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-center text-2xl text-purple-300">🎯 Tutorial</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <p className="text-center text-lg text-gray-100 font-medium">
                  Aparecerán mensajes uno por uno. ¡Decide rápidamente! (8 preguntas total)
                </p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-red-600/30 p-4 rounded-lg text-center border border-red-500">
                    <div className="text-3xl mb-2">👈</div>
                    <h3 className="font-bold mb-1 text-red-200">ES Ciberacoso</h3>
                    <p className="text-sm text-red-100 font-medium">Presiona ←<br/>o botón rojo</p>
                  </div>
                  <div className="bg-green-600/30 p-4 rounded-lg text-center border border-green-500">
                    <div className="text-3xl mb-2">👉</div>
                    <h3 className="font-bold mb-1 text-green-200">NO es Ciberacoso</h3>
                    <p className="text-sm text-green-100 font-medium">Presiona →<br/>o botón verde</p>
                  </div>
                </div>
                
                <div className="bg-yellow-600/20 p-4 rounded-lg border border-yellow-500">
                  <h3 className="font-bold mb-2 text-yellow-200">⏰ Tienes tiempo limitado:</h3>
                  <p className="text-yellow-100">• Respuesta correcta: +1 punto y monedas</p>
                  <p className="text-yellow-100">• Respuesta incorrecta: -1 vida</p>
                  <p className="text-yellow-100">• Sin respuesta: -1 vida</p>
                </div>
              </div>
              
              <Button 
                onClick={() => startCyberbullyingGame()}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white text-lg py-3 font-bold"
              >
                ¡Comenzar Juego!
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  // Start Cyberbullying Game
  const startCyberbullyingGame = () => {
    setGameScore(0);
    setLives(3);
    setCoinsEarned(0);
    setMessageIndex(0);
    setGameState(GAME_STATES.CYBERBULLYING_GAME);
    showNextMessage();
  };

  const showNextMessage = () => {
    const isBullying = Math.random() > 0.5;
    const messageType = isBullying ? 'bullying' : 'normal';
    const messages = cyberbullyingMessages[messageType];
    
    if (messages.length === 0) return;
    
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    
    setCurrentMessage({
      ...randomMessage,
      type: messageType,
      timeLeft: 5000 // 5 seconds to answer
    });
  };

  // Cyberbullying Game Component
  const CyberbullyingGame = () => {
    const [timeLeft, setTimeLeft] = useState(5000);

    // Handle answer
    const handleAnswer = (isBullying) => {
      if (!currentMessage) return;
      
      const correct = (isBullying && currentMessage.type === 'bullying') || 
                     (!isBullying && currentMessage.type === 'normal');
      
      if (correct) {
        setGameScore(s => s + 1);
        setCoinsEarned(c => c + 3);
      } else {
        setLives(l => l - 1);
        setExplanationText(currentMessage.explanation);
        setShowExplanation(true);
        setTimeout(() => setShowExplanation(false), 2000);
      }
      
      setMessageIndex(i => i + 1);
      
      if (messageIndex >= 7) { // 8 messages total (0-7)
        setTimeout(() => setGameState(GAME_STATES.CYBERBULLYING_RESULTS), 1000);
      } else {
        setTimeout(showNextMessage, 1000);
      }
    };

    // Handle keyboard controls
    useEffect(() => {
      const handleKeyPress = (e) => {
        if (gameState !== GAME_STATES.CYBERBULLYING_GAME) return;
        
        if (e.key === 'ArrowLeft') {
          handleAnswer(true); // Is bullying
        } else if (e.key === 'ArrowRight') {
          handleAnswer(false); // Is not bullying
        }
      };

      window.addEventListener('keydown', handleKeyPress);
      return () => window.removeEventListener('keydown', handleKeyPress);
    }, [gameState, currentMessage]);

    // Timer countdown
    useEffect(() => {
      if (!currentMessage) return;
      
      setTimeLeft(currentMessage.timeLeft);
      
      const timer = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 100) {
            // Time's up - lose life
            setLives(l => l - 1);
            setMessageIndex(i => i + 1);
            
            if (messageIndex >= 7) {
              setTimeout(() => setGameState(GAME_STATES.CYBERBULLYING_RESULTS), 1000);
            } else {
              setTimeout(showNextMessage, 1000);
            }
            return 0;
          }
          return t - 100;
        });
      }, 100);

      return () => clearInterval(timer);
    }, [currentMessage, messageIndex]);

    // End game if no lives left
    useEffect(() => {
      if (lives <= 0) {
        setGameState(GAME_STATES.CYBERBULLYING_RESULTS);
      }
    }, [lives]);

    if (!currentMessage) return null;

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-red-900 text-white">
        {/* Game UI */}
        <div className="flex justify-between items-center p-4 bg-black/50 backdrop-blur">
          <div className="flex items-center gap-4">
            <Badge className="flex items-center gap-1 bg-yellow-600 text-white border-yellow-500 px-3 py-1">
              <Trophy className="w-4 h-4" />
              {gameScore}
            </Badge>
            <Badge className="flex items-center gap-1 bg-red-600 text-white border-red-500 px-3 py-1">
              <Heart className="w-4 h-4" />
              {lives}
            </Badge>
            <Badge className="flex items-center gap-1 bg-blue-600 text-white border-blue-500 px-3 py-1">
              <Coins className="w-4 h-4" />
              {coinsEarned}
            </Badge>
          </div>
          <div className="text-right">
            <div className="text-sm font-medium text-white">Pregunta {messageIndex + 1}/8</div>
            <Progress value={(timeLeft / 5000) * 100} className="w-32" />
          </div>
        </div>

        {/* Message Display */}
        <div className="flex items-center justify-center min-h-[calc(100vh-200px)] p-4">
          <Card className="w-full max-w-2xl bg-gray-800/90 border-purple-500 shadow-2xl">
            <CardContent className="p-8 text-center">
              <div className="text-2xl md:text-3xl font-bold mb-8 min-h-[120px] flex items-center justify-center bg-gray-700/50 rounded-lg p-6 text-white">
                "{currentMessage.text}"
              </div>
              
              <div className="text-lg mb-6 text-gray-100 font-medium">
                ¿Es esto ciberacoso?
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <Button
                  onClick={() => handleAnswer(true)}
                  className="h-16 text-lg bg-red-600 hover:bg-red-700 text-white font-bold border-2 border-red-500"
                >
                  👈 SÍ es ciberacoso
                </Button>
                <Button
                  onClick={() => handleAnswer(false)}
                  className="h-16 text-lg bg-green-600 hover:bg-green-700 text-white font-bold border-2 border-green-500"
                >
                  👉 NO es ciberacoso
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Explanation Modal */}
        {showExplanation && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-red-600 text-white p-6 rounded-lg max-w-md text-center border-2 border-red-400">
              <p className="font-bold">{explanationText}</p>
            </div>
          </div>
        )}

        {/* Controls hint */}
        <div className="text-center p-4 bg-black/50 backdrop-blur">
          <p className="text-sm font-medium text-white">Usa las flechas ← → del teclado o toca los botones</p>
        </div>
      </div>
    );
  };

  // Cyberbullying Results
  const CyberbullyingResults = () => {
    const handleContinue = async () => {
      try {
        await axios.post(`${API}/level-complete`, {
          player_id: player.id,
          level: 2,
          score: gameScore,
          coins_earned: coinsEarned
        });

        const updatedPlayer = await axios.get(`${API}/players/${player.id}`);
        setPlayer(updatedPlayer.data);
      } catch (error) {
        console.error('Error saving results:', error);
      }

      setGameState(GAME_STATES.LEVEL_SELECT);
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-red-900 text-white p-4 flex items-center">
        <div className="container mx-auto max-w-md">
          <Card className="bg-gray-800/90 border-pink-500 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-center text-2xl text-pink-300">💜 ¡Misión Completada!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 text-center">
              <div className="space-y-3">
                <div className="text-4xl font-bold text-yellow-400">{gameScore} puntos</div>
                <div className="flex justify-center gap-4">
                  <Badge className="flex items-center gap-1 bg-yellow-600 text-white border-yellow-500 px-3 py-1">
                    <Coins className="w-4 h-4" />
                    +{coinsEarned} monedas
                  </Badge>
                  {gameScore >= 5 && (
                    <Badge className="flex items-center gap-1 bg-green-600 text-white border-green-500 px-3 py-1">
                      <Zap className="w-4 h-4" />
                      ¡Nivel 3 desbloqueado!
                    </Badge>
                  )}
                </div>
              </div>

              <div className="bg-pink-600/20 p-4 rounded-lg border border-pink-400">
                <h3 className="font-bold mb-2 text-pink-200">💡 Recuerda:</h3>
                <p className="text-sm text-pink-100 font-medium">
                  "Si recibes un mensaje de acoso: guarda pruebas, no respondas con agresión, 
                  bloquea al usuario y denuncia el comportamiento."
                </p>
              </div>

              <Button onClick={handleContinue} className="w-full bg-pink-600 hover:bg-pink-700 text-white font-bold">
                Continuar
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  // Fake News Components - Level 3 with improved speed and mobile fixes
  const FakeNewsIntro = () => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-900 via-orange-900 to-red-900 text-white p-4">
        <div className="container mx-auto max-w-2xl">
          <Card className="bg-gray-800/90 border-yellow-500 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-center text-2xl text-yellow-300">📰 ¿Qué son las Fake News?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-lg">
                <p className="mb-4 text-gray-100 font-medium">
                  Las <strong className="text-red-400">Fake News</strong> son noticias falsas que se comparten en internet para engañar o manipular. Antes de compartir, revisa la fuente.
                </p>
                
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  <div className="bg-red-600/30 p-4 rounded-lg border border-red-500">
                    <h3 className="font-bold mb-2 text-red-200">❌ Noticia Falsa</h3>
                    <p className="text-sm text-red-100">"Beber cloro cura enfermedades"</p>
                    <p className="text-xs text-red-200 mt-1">¡Sin fuente confiable!</p>
                  </div>
                  <div className="bg-green-600/30 p-4 rounded-lg border border-green-500">
                    <h3 className="font-bold mb-2 text-green-200">✅ Noticia Confiable</h3>
                    <p className="text-sm text-green-100">"Se inaugura nuevo parque en la ciudad"</p>
                    <p className="text-xs text-green-200 mt-1">Con fuente verificada</p>
                  </div>
                </div>
                
                <p className="text-yellow-200 font-medium">
                  ¡Tu misión es correr y saltar sobre las noticias falsas mientras dejas pasar las confiables!
                </p>
              </div>
              
              <Button 
                onClick={() => setGameState(GAME_STATES.FAKENEWS_TUTORIAL)}
                className="w-full bg-yellow-600 hover:bg-yellow-700 text-white text-lg py-3 font-bold"
              >
                Comenzar Tutorial
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  const FakeNewsTutorial = () => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-900 via-yellow-900 to-red-900 text-white p-4">
        <div className="container mx-auto max-w-2xl">
          <Card className="bg-gray-800/90 border-orange-500 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-center text-2xl text-orange-300">🏃 Tutorial del Corredor</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="text-center">
                  <div className="mb-4">
                    <ArrowRight className="w-16 h-16 mx-auto text-orange-400" />
                    <p className="mt-2 text-orange-200 font-medium">¡Corres automáticamente hacia adelante!</p>
                  </div>
                </div>
                
                <div className="bg-orange-600/20 p-4 rounded-lg border border-orange-400">
                  <h3 className="font-bold mb-2 text-orange-200">🎮 Controles:</h3>
                  <p className="text-orange-100">• <strong>Espacio</strong> o <strong>Toque</strong> para saltar</p>
                  <p className="text-orange-100">• ¡Solo necesitas un botón!</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-red-600/30 p-3 rounded-lg text-center border border-red-500">
                    <div className="text-xl mb-1">🚫</div>
                    <p className="text-sm text-red-100 font-medium">NOTICIAS FALSAS<br/>¡SALTA para esquivarlas!</p>
                  </div>
                  <div className="bg-green-600/30 p-3 rounded-lg text-center border border-green-500">
                    <div className="text-xl mb-1">✅</div>
                    <p className="text-sm text-green-100 font-medium">NOTICIAS REALES<br/>Déjalas pasar</p>
                  </div>
                </div>
                
                <div className="bg-yellow-600/20 p-4 rounded-lg border border-yellow-500">
                  <h3 className="font-bold mb-2 text-yellow-200">🎯 Objetivo:</h3>
                  <p className="text-yellow-100">• Salta sobre noticias falsas para "aplastarlas"</p>
                  <p className="text-yellow-100">• Deja pasar las noticias confiables</p>
                  <p className="text-yellow-100">• ¡Llega lo más lejos posible!</p>
                </div>
              </div>
              
              <Button 
                onClick={() => startFakeNewsGame()}
                className="w-full bg-red-600 hover:bg-red-700 text-white text-lg py-3 font-bold"
              >
                ¡Comenzar a Correr!
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  // Start Fake News Game - Improved speed and mobile optimization
  const startFakeNewsGame = () => {
    setGameScore(0);
    setLives(3);
    setCoinsEarned(0);
    setDistance(0);
    setRunnerPosition({ x: 10, y: 70 });
    setObstacles([]);
    setRunnerSpeed(1.5); // Reduced from 2
    setIsJumping(false);
    setGameState(GAME_STATES.FAKENEWS_GAME);
    startRunnerGame();
  };

  const startRunnerGame = () => {
    const spawnObstacle = () => {
      const isFake = Math.random() > 0.5;
      const messageType = isFake ? 'fake' : 'real';
      const messages = fakeNewsMessages[messageType];
      
      if (messages.length === 0) return;
      
      const randomMessage = messages[Math.floor(Math.random() * messages.length)];
      
      const newObstacle = {
        id: Date.now() + Math.random(),
        text: randomMessage.text,
        explanation: randomMessage.explanation,
        type: messageType,
        x: 100, // Start at right edge
        y: 70, // Ground level
        width: 15,
        height: 8
      };
      
      setObstacles(prev => [...prev, newObstacle]);
    };

    // Spawn obstacles every 3-5 seconds (increased from 2-4)
    const spawnInterval = setInterval(() => {
      spawnObstacle();
    }, 3000 + Math.random() * 2000);

    // Game runs for 60 seconds
    setTimeout(() => {
      clearInterval(spawnInterval);
      setTimeout(() => {
        setGameState(GAME_STATES.FAKENEWS_RESULTS);
      }, 3000);
    }, 60000);
  };

  // Fake News Game Component - Fixed mobile text issues and speed
  const FakeNewsGame = () => {
    const SkinIcon = SKIN_CONFIGS[player?.current_skin || 'default']?.icon || ArrowRight;

    // Handle jump
    const handleJump = useCallback(() => {
      if (isJumping) return;
      
      setIsJumping(true);
      setRunnerPosition(prev => ({ ...prev, y: 50 }));
      
      setTimeout(() => {
        setRunnerPosition(prev => ({ ...prev, y: 70 }));
        setTimeout(() => {
          setIsJumping(false);
        }, 200);
      }, 400);
    }, [isJumping]);

    // Handle keyboard and touch controls
    useEffect(() => {
      const handleKeyPress = (e) => {
        if (gameState !== GAME_STATES.FAKENEWS_GAME) return;
        if (e.code === 'Space') {
          e.preventDefault();
          handleJump();
        }
      };

      const handleTouch = (e) => {
        if (gameState !== GAME_STATES.FAKENEWS_GAME) return;
        e.preventDefault();
        handleJump();
      };

      window.addEventListener('keydown', handleKeyPress);
      window.addEventListener('touchstart', handleTouch);
      window.addEventListener('click', handleTouch);
      
      return () => {
        window.removeEventListener('keydown', handleKeyPress);
        window.removeEventListener('touchstart', handleTouch);
        window.removeEventListener('click', handleTouch);
      };
    }, [gameState, handleJump]);

    // Update game state
    useEffect(() => {
      if (gameState !== GAME_STATES.FAKENEWS_GAME) return;

      const gameLoop = setInterval(() => {
        // Update distance
        setDistance(d => d + runnerSpeed);
        
        // Increase speed gradually (slower progression)
        setRunnerSpeed(speed => Math.min(speed + 0.005, 3));
        
        // Update obstacles
        setObstacles(prev => {
          return prev.map(obstacle => {
            const newX = obstacle.x - runnerSpeed * 1.5; // Reduced multiplier
            
            // Check collision
            if (newX <= 20 && newX >= 5 && 
                Math.abs(obstacle.y - runnerPosition.y) < 15) {
              
              if (obstacle.type === 'fake') {
                // Should jump over fake news
                if (isJumping || runnerPosition.y < 65) {
                  // Successfully jumped over fake news
                  setGameScore(s => s + 10);
                  setCoinsEarned(c => c + 5);
                } else {
                  // Hit fake news
                  setLives(l => l - 1);
                  setExplanationText(`¡Debiste saltar! ${obstacle.explanation}`);
                  setShowExplanation(true);
                  setTimeout(() => setShowExplanation(false), 2000);
                }
              } else {
                // Should not jump over real news
                if (!isJumping && runnerPosition.y >= 65) {
                  // Successfully let real news pass
                  setGameScore(s => s + 5);
                  setCoinsEarned(c => c + 2);
                } else {
                  // Unnecessarily jumped over real news
                  setLives(l => l - 1);
                  setExplanationText(`¡No debiste saltar! ${obstacle.explanation}`);
                  setShowExplanation(true);
                  setTimeout(() => setShowExplanation(false), 2000);
                }
              }
              return null; // Remove obstacle after collision
            }
            
            // Remove obstacles that went off screen
            if (newX < -20) return null;
            
            return { ...obstacle, x: newX };
          }).filter(Boolean);
        });
      }, 50);

      return () => clearInterval(gameLoop);
    }, [gameState, runnerPosition, isJumping, runnerSpeed]);

    // End game if no lives left
    useEffect(() => {
      if (lives <= 0) {
        setGameState(GAME_STATES.FAKENEWS_RESULTS);
      }
    }, [lives]);

    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-100 via-yellow-200 to-red-200 text-gray-800 runner-background">
        {/* Game UI */}
        <div className="flex justify-between items-center p-4 bg-black/30 backdrop-blur">
          <div className="flex items-center gap-4">
            <Badge className="flex items-center gap-1 bg-yellow-600 text-white border-yellow-500 px-3 py-1">
              <Trophy className="w-4 h-4" />
              {gameScore}
            </Badge>
            <Badge className="flex items-center gap-1 bg-red-600 text-white border-red-500 px-3 py-1">
              <Heart className="w-4 h-4" />
              {lives}
            </Badge>
            <Badge className="flex items-center gap-1 bg-blue-600 text-white border-blue-500 px-3 py-1">
              <Coins className="w-4 h-4" />
              {coinsEarned}
            </Badge>
          </div>
          <div className="text-white font-bold">
            Distancia: {Math.floor(distance)}m
          </div>
        </div>

        {/* Game Area */}
        <div className="relative h-[calc(100vh-80px)] overflow-hidden">
          {/* Ground */}
          <div className="absolute bottom-0 w-full h-32 bg-green-400/30"></div>
          
          {/* Player */}
          <div 
            className={`absolute transition-all duration-200 transform -translate-x-1/2 -translate-y-1/2 ${isJumping ? 'animate-bounce' : ''}`}
            style={{ 
              left: `${runnerPosition.x}%`, 
              top: `${runnerPosition.y}%`
            }}
          >
            <SkinIcon className="w-12 h-12 text-blue-600" />
          </div>

          {/* Obstacles - Improved mobile display */}
          {obstacles.map(obstacle => (
            <div
              key={obstacle.id}
              className={`absolute news-obstacle transform -translate-x-1/2 -translate-y-1/2 ${
                obstacle.type === 'fake' 
                  ? 'bg-red-600 text-white border-2 border-red-400' 
                  : 'bg-green-600 text-white border-2 border-green-400'
              } rounded-lg shadow-lg font-bold`}
              style={{ 
                left: `${obstacle.x}%`, 
                top: `${obstacle.y}%`,
                width: `${obstacle.width}%`,
                height: `${obstacle.height}%`,
                minWidth: '120px',
                maxWidth: '200px',
                padding: '8px 12px'
              }}
            >
              <div className="flex items-center gap-1 overflow-hidden">
                {obstacle.type === 'fake' ? (
                  <AlertTriangle className="w-3 h-3 flex-shrink-0" />
                ) : (
                  <CheckCircle className="w-3 h-3 flex-shrink-0" />
                )}
                <span className="text-xs sm:text-sm truncate">{obstacle.text}</span>
              </div>
            </div>
          ))}

          {/* Explanation Modal */}
          {showExplanation && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-orange-600 text-white p-4 rounded-lg max-w-xs text-center z-50 border-2 border-orange-400">
              <p className="font-bold text-sm">{explanationText}</p>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="text-center p-4 bg-black/30 backdrop-blur">
          <p className="text-xs sm:text-sm font-medium text-white">
            <strong>ESPACIO</strong> o <strong>TOCA</strong> para saltar • 
            <span className="text-red-300"> Salta sobre noticias FALSAS</span> • 
            <span className="text-green-300"> Deja pasar noticias REALES</span>
          </p>
        </div>
      </div>
    );
  };

  // Fake News Results
  const FakeNewsResults = () => {
    const handleContinue = async () => {
      try {
        await axios.post(`${API}/level-complete`, {
          player_id: player.id,
          level: 3,
          score: gameScore,
          coins_earned: coinsEarned
        });

        const updatedPlayer = await axios.get(`${API}/players/${player.id}`);
        setPlayer(updatedPlayer.data);
        
        // Check if they qualify for certificate (all 3 levels completed)
        if (updatedPlayer.data.level1_score >= 10 && updatedPlayer.data.level2_score >= 5 && gameScore >= 50) {
          setGameState(GAME_STATES.CERTIFICATE);
        } else {
          setGameState(GAME_STATES.LEVEL_SELECT);
        }
      } catch (error) {
        console.error('Error saving results:', error);
        setGameState(GAME_STATES.LEVEL_SELECT);
      }
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-900 via-orange-900 to-red-900 text-white p-4 flex items-center">
        <div className="container mx-auto max-w-md">
          <Card className="bg-gray-800/90 border-yellow-500 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-center text-2xl text-yellow-300">📰 ¡Misión Completada!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 text-center">
              <div className="space-y-3">
                <div className="text-4xl font-bold text-yellow-400">{gameScore} puntos</div>
                <div className="text-2xl text-orange-300">Distancia: {Math.floor(distance)}m</div>
                <Badge className="flex items-center gap-1 mx-auto w-fit bg-yellow-600 text-white border-yellow-500 px-3 py-1">
                  <Coins className="w-4 h-4" />
                  +{coinsEarned} monedas
                </Badge>
              </div>

              <div className="bg-yellow-600/20 p-4 rounded-lg border border-yellow-400">
                <h3 className="font-bold mb-2 text-yellow-200">💡 Recuerda:</h3>
                <p className="text-sm text-yellow-100 font-medium">
                  "Antes de compartir una noticia, revisa la fuente. No todo lo que ves en internet es verdad. 
                  Busca fuentes confiables y verifica la información."
                </p>
              </div>

              <Button onClick={handleContinue} className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-bold">
                Continuar
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  // Certificate Component (updated for 3 levels)
  const CertificateScreen = () => {
    const currentDate = new Date().toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-600 via-orange-500 to-red-500 text-white p-4 flex items-center">
        <div className="container mx-auto max-w-4xl">
          <Card className="bg-white text-gray-800 shadow-2xl border-8 border-yellow-600">
            <CardContent className="p-8 md:p-12">
              <div className="text-center space-y-6">
                {/* Header */}
                <div className="border-b-4 border-yellow-600 pb-6">
                  <Trophy className="w-20 h-20 mx-auto text-yellow-600 mb-4" />
                  <h1 className="text-4xl md:text-5xl font-bold text-yellow-700">
                    CERTIFICADO DE LOGRO
                  </h1>
                  <p className="text-xl text-gray-700 font-medium">
                    Guardianes de la CiberPaz
                  </p>
                </div>

                {/* Body */}
                <div className="space-y-6 py-8">
                  <p className="text-lg text-gray-700">
                    Por medio del presente certificado se hace constar que
                  </p>
                  
                  <div className="bg-yellow-100 border-2 border-yellow-400 rounded-lg p-4">
                    <h2 className="text-3xl md:text-4xl font-bold text-yellow-800">
                      {player?.name}
                    </h2>
                  </div>
                  
                  <div className="space-y-4 text-gray-700">
                    <p className="text-lg font-medium">
                      Ha completado exitosamente el programa educativo completo de ciberseguridad
                    </p>
                    
                    <div className="grid md:grid-cols-3 gap-4 my-6">
                      <div className="bg-green-100 border-2 border-green-500 rounded-lg p-4">
                        <div className="flex items-center gap-2 justify-center">
                          <Shield className="w-6 h-6 text-green-600" />
                          <span className="font-bold text-green-800">Nivel 1: Cazador de Phishing</span>
                        </div>
                        <p className="text-green-700 mt-2">Puntaje: {player?.level1_score} puntos</p>
                      </div>
                      <div className="bg-purple-100 border-2 border-purple-500 rounded-lg p-4">
                        <div className="flex items-center gap-2 justify-center">
                          <Heart className="w-6 h-6 text-purple-600" />
                          <span className="font-bold text-purple-800">Nivel 2: Anti-Ciberacoso</span>
                        </div>
                        <p className="text-purple-700 mt-2">Puntaje: {player?.level2_score} puntos</p>
                      </div>
                      <div className="bg-yellow-100 border-2 border-yellow-500 rounded-lg p-4">
                        <div className="flex items-center gap-2 justify-center">
                          <Newspaper className="w-6 h-6 text-yellow-600" />
                          <span className="font-bold text-yellow-800">Nivel 3: Detector de Fake News</span>
                        </div>
                        <p className="text-yellow-700 mt-2">Puntaje: {player?.level3_score} puntos</p>
                      </div>
                    </div>
                    
                    <p className="text-lg font-medium">
                      Demostrando competencia en la identificación de amenazas de phishing, 
                      reconocimiento de ciberacoso y detección de noticias falsas, 
                      contribuyendo a crear un internet más seguro y confiable.
                    </p>
                  </div>
                </div>

                {/* Footer */}
                <div className="border-t-4 border-yellow-600 pt-6 space-y-4">
                  <p className="text-gray-600">
                    Fecha de emisión: {currentDate}
                  </p>
                  <div className="flex items-center justify-center gap-2 text-yellow-700">
                    <Shield className="w-6 h-6" />
                    <span className="font-bold text-lg">Guardián Certificado de la CiberPaz</span>
                  </div>
                  
                  <div className="flex justify-center gap-4 mt-8">
                    <Button
                      onClick={() => setGameState(GAME_STATES.MAIN_MENU)}
                      className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold px-6 py-3"
                    >
                      Volver al Menú
                    </Button>
                    <Button
                      onClick={() => window.print()}
                      variant="outline"
                      className="border-yellow-600 text-yellow-700 hover:bg-yellow-50 font-bold px-6 py-3"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Imprimir
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  // Store Component (unchanged)
  const StoreComponent = () => {
    const buySkin = async (skinId) => {
      try {
        const response = await axios.post(`${API}/store/buy-skin`, {
          player_id: player.id,
          skin_id: skinId
        });

        if (response.data.success) {
          const updatedPlayer = await axios.get(`${API}/players/${player.id}`);
          setPlayer(updatedPlayer.data);
        } else {
          alert(response.data.message);
        }
      } catch (error) {
        console.error('Error buying skin:', error);
      }
    };

    const selectSkin = async (skinId) => {
      try {
        await axios.put(`${API}/players/${player.id}`, {
          current_skin: skinId
        });
        
        const updatedPlayer = await axios.get(`${API}/players/${player.id}`);
        setPlayer(updatedPlayer.data);
      } catch (error) {
        console.error('Error selecting skin:', error);
      }
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white p-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-8">
            <Button 
              onClick={() => setGameState(GAME_STATES.MAIN_MENU)}
              className="mb-4 bg-gray-600 text-white hover:bg-gray-700 font-medium"
            >
              ← Volver
            </Button>
            <h1 className="text-3xl font-bold mb-2 text-white">Tienda de Skins</h1>
            <Badge className="text-lg px-4 py-2 bg-yellow-600 text-white border-yellow-500">
              <Coins className="w-5 h-5 mr-2" />
              {player?.coins || 0} monedas
            </Badge>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {storeSkins.map(skin => {
              const SkinIcon = SKIN_CONFIGS[skin.id]?.icon || Shield;
              const skinColor = SKIN_CONFIGS[skin.id]?.color || '#3B82F6';
              const isOwned = player?.skins_owned?.includes(skin.id);
              const isSelected = player?.current_skin === skin.id;
              
              return (
                <Card key={skin.id} className={`bg-gray-800 border-2 ${isSelected ? 'border-yellow-400 shadow-yellow-400/30' : 'border-gray-600'} shadow-lg`}>
                  <CardContent className="p-6 text-center">
                    <div className="mb-4">
                      <SkinIcon 
                        className="w-16 h-16 mx-auto mb-2" 
                        style={{ color: skinColor }}
                      />
                      <h3 className="font-bold text-white">{skin.name}</h3>
                      <p className="text-sm text-gray-300">{skin.description}</p>
                    </div>
                    
                    {isOwned ? (
                      isSelected ? (
                        <Badge className="w-full justify-center bg-yellow-600 text-white font-bold">Equipado</Badge>
                      ) : (
                        <Button 
                          onClick={() => selectSkin(skin.id)}
                          className="w-full bg-blue-600 text-white hover:bg-blue-700 font-bold"
                        >
                          Equipar
                        </Button>
                      )
                    ) : (
                      <Button
                        onClick={() => buySkin(skin.id)}
                        disabled={player?.coins < skin.price}
                        className="w-full bg-green-600 text-white hover:bg-green-700 disabled:bg-gray-600 disabled:text-gray-400 font-bold"
                      >
                        <Coins className="w-4 h-4 mr-2" />
                        {skin.price} monedas
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // Credits Component (updated)
  const CreditsComponent = () => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 text-white p-4">
        <div className="container mx-auto max-w-2xl">
          <Button 
            onClick={() => setGameState(GAME_STATES.MAIN_MENU)}
            className="mb-8 bg-gray-600 text-white hover:bg-gray-700 font-medium"
          >
            ← Volver
          </Button>
          
          <Card className="bg-gray-800/90 border-blue-500 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-center text-2xl text-blue-300">🏆 Créditos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <h2 className="text-3xl font-bold mb-4 text-white">Guardianes de la CiberPaz</h2>
                <p className="text-lg text-blue-200 font-medium">
                  Un juego educativo completo sobre ciberseguridad
                </p>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold text-lg mb-2 text-blue-200">🎯 Objetivo</h3>
                  <p className="text-sm text-gray-100">
                    Enseñar conceptos básicos de ciberseguridad de forma divertida 
                    y accesible para personas de todas las edades.
                  </p>
                </div>
                
                <div>
                  <h3 className="font-bold text-lg mb-2 text-blue-200">📚 Temas Cubiertos</h3>
                  <ul className="text-sm space-y-1 text-gray-100">
                    <li>• Identificación de mensajes de phishing</li>
                    <li>• Reconocimiento del ciberacoso</li>
                    <li>• Detección de noticias falsas</li>
                    <li>• Buenas prácticas de seguridad digital</li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="font-bold text-lg mb-2 text-blue-200">🎮 Mecánicas de Juego</h3>
                  <ul className="text-sm space-y-1 text-gray-100">
                    <li>• Nivel 1: Exploración espacial con movimiento libre</li>
                    <li>• Nivel 2: Clasificación rápida de mensajes</li>
                    <li>• Nivel 3: Endless runner estilo arcade</li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="font-bold text-lg mb-2 text-blue-200">🌟 Impacto Social</h3>
                  <p className="text-sm text-gray-100">
                    Cada persona que juega contribuye a crear un internet más seguro 
                    y respetuoso para todos.
                  </p>
                </div>
                
                <div className="text-center pt-4">
                  <Badge className="text-lg px-4 py-2 bg-blue-600 text-white border-blue-400">
                    <Users className="w-5 h-5 mr-2" />
                    {gameStats.total_players} guardianes entrenados
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  // Main render logic
  const renderCurrentScreen = () => {
    switch (gameState) {
      case GAME_STATES.REGISTRATION:
        return <RegistrationScreen />;
      case GAME_STATES.MAIN_MENU:
        return <MainMenu />;
      case GAME_STATES.LEVEL_SELECT:
        return <LevelSelect />;
      case GAME_STATES.PHISHING_INTRO:
        return <PhishingIntro />;
      case GAME_STATES.PHISHING_TUTORIAL:
        return <PhishingTutorial />;
      case GAME_STATES.PHISHING_GAME:
        return <PhishingGame />;
      case GAME_STATES.PHISHING_RESULTS:
        return <PhishingResults />;
      case GAME_STATES.CYBERBULLYING_INTRO:
        return <CyberbullyingIntro />;
      case GAME_STATES.CYBERBULLYING_TUTORIAL:
        return <CyberbullyingTutorial />;
      case GAME_STATES.CYBERBULLYING_GAME:
        return <CyberbullyingGame />;
      case GAME_STATES.CYBERBULLYING_RESULTS:
        return <CyberbullyingResults />;
      case GAME_STATES.FAKENEWS_INTRO:
        return <FakeNewsIntro />;
      case GAME_STATES.FAKENEWS_TUTORIAL:
        return <FakeNewsTutorial />;
      case GAME_STATES.FAKENEWS_GAME:
        return <FakeNewsGame />;
      case GAME_STATES.FAKENEWS_RESULTS:
        return <FakeNewsResults />;
      case GAME_STATES.CERTIFICATE:
        return <CertificateScreen />;
      case GAME_STATES.STORE:
        return <StoreComponent />;
      case GAME_STATES.CREDITS:
        return <CreditsComponent />;
      default:
        return <RegistrationScreen />;
    }
  };

  return <div className="App">{renderCurrentScreen()}</div>;
}

export default App;