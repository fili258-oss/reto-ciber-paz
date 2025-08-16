import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import './App.css';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './components/ui/dialog';
import { Progress } from './components/ui/progress';
import { Coins, Heart, Shield, Zap, Crown, Flame, Rainbow, Code, Trophy, Users, Play, ShoppingCart, Info } from 'lucide-react';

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
  CERTIFICATE: 'certificate',
  STORE: 'store',
  CREDITS: 'credits'
};

// Skin configurations
const SKIN_CONFIGS = {
  default: { color: '#3B82F6', icon: Shield },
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
      const [phishingRes, cyberbullyingRes, storeRes] = await Promise.all([
        axios.get(`${API}/phishing-messages`),
        axios.get(`${API}/cyberbullying-messages`),
        axios.get(`${API}/store/skins`)
      ]);
      
      setPhishingMessages(phishingRes.data);
      setCyberbullyingMessages(cyberbullyingRes.data);
      setStoreSkins(storeRes.data.skins);
    } catch (error) {
      console.error('Error loading game content:', error);
    }
  };

  // Registration Component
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
      <div className="min-h-screen bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-blue-800">
              Guardianes de la CiberPaz
            </CardTitle>
            <p className="text-gray-600">¡Aprende ciberseguridad jugando!</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Tu nombre completo:</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ingresa tu nombre"
                onKeyPress={(e) => e.key === 'Enter' && handleRegister()}
              />
            </div>
            <Button 
              onClick={handleRegister} 
              disabled={!name.trim() || isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              {isLoading ? 'Registrando...' : 'Comenzar Aventura'}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  };

  // Main Menu Component
  const MainMenu = () => {
    const SkinIcon = SKIN_CONFIGS[player?.current_skin || 'default']?.icon || Shield;
    
    // Check if player qualifies for certificate
    const qualifiesForCertificate = player?.level1_score >= 10 && player?.level2_score >= 5;
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-2 text-white">Guardianes de la CiberPaz</h1>
            <p className="text-lg text-gray-200">¡Protege el mundo digital!</p>
          </div>

          {/* Player Info */}
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-2">
              <SkinIcon className="w-8 h-8 text-white" />
              <span className="text-xl font-semibold text-white">¡Hola, {player?.name}!</span>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="secondary" className="flex items-center gap-1 bg-yellow-600 text-white border-yellow-500">
                <Coins className="w-4 h-4" />
                {player?.coins || 0}
              </Badge>
              <Badge variant="outline" className="flex items-center gap-1 bg-blue-600 text-white border-blue-400">
                <Users className="w-4 h-4" />
                {gameStats.total_players} jugadores
              </Badge>
            </div>
          </div>

          {/* Certificate notification */}
          {qualifiesForCertificate && (
            <div className="mb-6 p-4 bg-gradient-to-r from-yellow-600 to-yellow-500 rounded-lg text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Trophy className="w-6 h-6 text-white" />
                <span className="text-xl font-bold text-white">¡Felicitaciones!</span>
              </div>
              <p className="text-white mb-3">Has completado todos los niveles. ¡Mereces un certificado!</p>
              <Button
                onClick={() => setGameState(GAME_STATES.CERTIFICATE)}
                className="bg-white text-yellow-600 hover:bg-gray-100 font-bold"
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
              className="h-20 text-xl bg-green-600 hover:bg-green-700 flex items-center gap-3 text-white font-bold"
            >
              <Play className="w-8 h-8" />
              Jugar
            </Button>
            
            <Button
              onClick={() => setGameState(GAME_STATES.STORE)}
              variant="outline"
              className="h-16 text-lg flex items-center gap-3 bg-purple-600 text-white border-purple-400 hover:bg-purple-700"
            >
              <ShoppingCart className="w-6 h-6" />
              Tienda de Skins
            </Button>
            
            <Button
              onClick={() => setGameState(GAME_STATES.CREDITS)}
              variant="outline"
              className="h-16 text-lg flex items-center gap-3 bg-indigo-600 text-white border-indigo-400 hover:bg-indigo-700"
            >
              <Info className="w-6 h-6" />
              Créditos
            </Button>
          </div>
        </div>
      </div>
    );
  };

  // Level Select Component
  const LevelSelect = () => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 text-white p-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-8">
            <Button 
              onClick={() => setGameState(GAME_STATES.MAIN_MENU)}
              variant="outline" 
              className="mb-4"
            >
              ← Volver
            </Button>
            <h1 className="text-3xl font-bold">Selecciona tu Misión</h1>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Level 1 - Phishing */}
            <Card className="bg-green-800/30 border-green-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-300">
                  <Shield className="w-6 h-6" />
                  Nivel 1: Anti-Phishing
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-green-100">
                  Aprende a identificar mensajes peligrosos que intentan robar tu información.
                </p>
                <div className="text-sm text-green-200">
                  <div>Mejor puntaje: {player?.level1_score || 0}</div>
                  <div>Mecánica: Movimiento libre</div>
                </div>
                <Button 
                  onClick={() => setGameState(GAME_STATES.PHISHING_INTRO)}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  Comenzar Misión
                </Button>
              </CardContent>
            </Card>

            {/* Level 2 - Cyberbullying */}
            <Card className={`${player?.level2_unlocked ? 'bg-orange-800/30 border-orange-500' : 'bg-gray-800/30 border-gray-500'}`}>
              <CardHeader>
                <CardTitle className={`flex items-center gap-2 ${player?.level2_unlocked ? 'text-orange-300' : 'text-gray-400'}`}>
                  <Heart className="w-6 h-6" />
                  Nivel 2: Anti-Ciberacoso
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className={player?.level2_unlocked ? 'text-orange-100' : 'text-gray-400'}>
                  Aprende a reconocer y combatir el ciberacoso en línea.
                </p>
                <div className={`text-sm ${player?.level2_unlocked ? 'text-orange-200' : 'text-gray-500'}`}>
                  <div>Mejor puntaje: {player?.level2_score || 0}</div>
                  <div>Mecánica: Clasificación rápida</div>
                </div>
                {player?.level2_unlocked ? (
                  <Button 
                    onClick={() => setGameState(GAME_STATES.CYBERBULLYING_INTRO)}
                    className="w-full bg-orange-600 hover:bg-orange-700"
                  >
                    Comenzar Misión
                  </Button>
                ) : (
                  <div className="text-center">
                    <p className="text-gray-400 text-sm mb-2">
                      Desbloquea con 10+ puntos en Nivel 1
                    </p>
                    <Button disabled className="w-full">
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

  // Phishing Game Components
  const PhishingIntro = () => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-900 via-orange-900 to-yellow-900 text-white p-4">
        <div className="container mx-auto max-w-2xl">
          <Card className="bg-black/30">
            <CardHeader>
              <CardTitle className="text-center text-2xl">🎯 ¿Qué es el Phishing?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-lg">
                <p className="mb-4">
                  <strong>Phishing</strong> es cuando alguien se hace pasar por otro para engañarte y robar tu información personal.
                </p>
                
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  <div className="bg-red-600/30 p-4 rounded">
                    <h3 className="font-bold mb-2 text-red-300">❌ Mensaje Peligroso</h3>
                    <p className="text-sm">"¡Tu cuenta será bloqueada! Haz clic aquí para confirmar tu contraseña"</p>
                  </div>
                  <div className="bg-green-600/30 p-4 rounded">
                    <h3 className="font-bold mb-2 text-green-300">✅ Mensaje Seguro</h3>
                    <p className="text-sm">"¡Feliz cumpleaños! Que tengas un día maravilloso"</p>
                  </div>
                </div>
                
                <p className="text-yellow-200">
                  ¡Tu misión es atrapar solo los mensajes seguros y evitar los peligrosos!
                </p>
              </div>
              
              <Button 
                onClick={() => setGameState(GAME_STATES.PHISHING_TUTORIAL)}
                className="w-full bg-orange-600 hover:bg-orange-700 text-lg py-3"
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
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 text-white p-4">
        <div className="container mx-auto max-w-2xl">
          <Card className="bg-black/30">
            <CardHeader>
              <CardTitle className="text-center text-2xl">🎮 Tutorial</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="text-center">
                  <div className="mb-4">
                    <Shield className="w-16 h-16 mx-auto text-blue-400" />
                    <p className="mt-2">¡Este eres tú, el Guardián!</p>
                  </div>
                </div>
                
                <div className="bg-blue-600/20 p-4 rounded">
                  <h3 className="font-bold mb-2">📱 En Móvil:</h3>
                  <p>• Toca la pantalla para mover al guardián</p>
                  <p>• Mantén presionado para movimiento continuo</p>
                </div>
                
                <div className="bg-purple-600/20 p-4 rounded">
                  <h3 className="font-bold mb-2">💻 En PC:</h3>
                  <p>• Usa las flechas del teclado ←↑↓→</p>
                  <p>• O mueve el mouse para controlar</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-green-600/30 p-3 rounded text-center">
                    <div className="text-2xl mb-1">💚</div>
                    <p className="text-sm">Atrapa VERDES<br/>+1 punto, +monedas</p>
                  </div>
                  <div className="bg-red-600/30 p-3 rounded text-center">
                    <div className="text-2xl mb-1">❤️</div>
                    <p className="text-sm">Evita ROJOS<br/>-1 vida</p>
                  </div>
                </div>
              </div>
              
              <Button 
                onClick={() => startPhishingGame()}
                className="w-full bg-green-600 hover:bg-green-700 text-lg py-3"
              >
                ¡Comenzar Juego!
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
    const SkinIcon = SKIN_CONFIGS[player?.current_skin || 'default']?.icon || Shield;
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
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-blue-900 to-purple-900 text-white">
        {/* Game UI */}
        <div className="flex justify-between items-center p-4 bg-black/30">
          <div className="flex items-center gap-4">
            <Badge className="flex items-center gap-1">
              <Trophy className="w-4 h-4" />
              {gameScore}
            </Badge>
            <Badge variant="destructive" className="flex items-center gap-1">
              <Heart className="w-4 h-4" />
              {lives}
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1">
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
              className={`absolute px-3 py-2 rounded-lg text-sm font-medium transition-all duration-100 transform -translate-x-1/2 ${
                message.type === 'good' 
                  ? 'bg-green-600 text-white border-2 border-green-400' 
                  : 'bg-red-600 text-white border-2 border-red-400'
              }`}
              style={{ 
                left: `${message.x}%`, 
                top: `${message.y}%`,
                maxWidth: '200px'
              }}
            >
              {message.text}
            </div>
          ))}

          {/* Explanation Modal */}
          {showExplanation && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-red-600 text-white p-4 rounded-lg max-w-xs text-center z-50">
              <p className="font-medium">{explanationText}</p>
            </div>
          )}
        </div>

        {/* Mobile Instructions */}
        <div className="md:hidden text-center p-2 bg-black/50">
          <p className="text-sm">Toca la pantalla para mover al guardián</p>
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
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-blue-900 to-purple-900 text-white p-4 flex items-center">
        <div className="container mx-auto max-w-md">
          <Card className="bg-black/30">
            <CardHeader>
              <CardTitle className="text-center text-2xl">🎉 ¡Misión Completada!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 text-center">
              <div className="space-y-3">
                <div className="text-4xl font-bold text-yellow-400">{gameScore} puntos</div>
                <div className="flex justify-center gap-4">
                  <Badge className="flex items-center gap-1">
                    <Coins className="w-4 h-4" />
                    +{coinsEarned} monedas
                  </Badge>
                  {gameScore >= 10 && (
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <Zap className="w-4 h-4" />
                      ¡Nivel 2 desbloqueado!
                    </Badge>
                  )}
                </div>
              </div>

              <div className="bg-blue-600/20 p-4 rounded">
                <h3 className="font-bold mb-2">💡 Recuerda:</h3>
                <p className="text-sm">
                  "Antes de hacer clic en un enlace, revisa siempre que sea seguro. 
                  Los bancos y empresas reales nunca piden datos personales por correo."
                </p>
              </div>

              <Button onClick={handleContinue} className="w-full bg-green-600 hover:bg-green-700">
                Continuar
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  // Cyberbullying Components
  const CyberbullyingIntro = () => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-900 via-red-900 to-pink-900 text-white p-4">
        <div className="container mx-auto max-w-2xl">
          <Card className="bg-black/30">
            <CardHeader>
              <CardTitle className="text-center text-2xl">💜 ¿Qué es el Ciberacoso?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-lg">
                <p className="mb-4">
                  <strong>El ciberacoso</strong> es cuando alguien usa internet para insultar, molestar o amenazar a otra persona de forma repetida.
                </p>
                
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  <div className="bg-red-600/30 p-4 rounded">
                    <h3 className="font-bold mb-2 text-red-300">❌ Ciberacoso</h3>
                    <p className="text-sm">"Eres un perdedor y nadie te quiere"</p>
                  </div>
                  <div className="bg-green-600/30 p-4 rounded">
                    <h3 className="font-bold mb-2 text-green-300">✅ Mensaje Normal</h3>
                    <p className="text-sm">"¡Qué bien lo hiciste! Te felicito"</p>
                  </div>
                </div>
                
                <p className="text-pink-200">
                  ¡Tu misión es identificar correctamente cuáles mensajes son ciberacoso!
                </p>
              </div>
              
              <Button 
                onClick={() => setGameState(GAME_STATES.CYBERBULLYING_TUTORIAL)}
                className="w-full bg-pink-600 hover:bg-pink-700 text-lg py-3"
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
          <Card className="bg-black/30">
            <CardHeader>
              <CardTitle className="text-center text-2xl">🎯 Tutorial</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <p className="text-center text-lg">
                  Aparecerán mensajes uno por uno. ¡Decide rápidamente!
                </p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-red-600/30 p-4 rounded text-center">
                    <div className="text-3xl mb-2">👈</div>
                    <h3 className="font-bold mb-1">ES Ciberacoso</h3>
                    <p className="text-sm">Presiona ←<br/>o botón rojo</p>
                  </div>
                  <div className="bg-green-600/30 p-4 rounded text-center">
                    <div className="text-3xl mb-2">👉</div>
                    <h3 className="font-bold mb-1">NO es Ciberacoso</h3>
                    <p className="text-sm">Presiona →<br/>o botón verde</p>
                  </div>
                </div>
                
                <div className="bg-yellow-600/20 p-4 rounded">
                  <h3 className="font-bold mb-2">⏰ Tienes tiempo limitado:</h3>
                  <p>• Respuesta correcta: +1 punto y monedas</p>
                  <p>• Respuesta incorrecta: -1 vida</p>
                  <p>• Sin respuesta: -1 vida</p>
                </div>
              </div>
              
              <Button 
                onClick={() => startCyberbullyingGame()}
                className="w-full bg-purple-600 hover:bg-purple-700 text-lg py-3"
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
            
            if (messageIndex >= 14) {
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
        <div className="flex justify-between items-center p-4 bg-black/30">
          <div className="flex items-center gap-4">
            <Badge className="flex items-center gap-1">
              <Trophy className="w-4 h-4" />
              {gameScore}
            </Badge>
            <Badge variant="destructive" className="flex items-center gap-1">
              <Heart className="w-4 h-4" />
              {lives}
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1">
              <Coins className="w-4 h-4" />
              {coinsEarned}
            </Badge>
          </div>
          <div className="text-right">
            <div className="text-sm">Pregunta {messageIndex + 1}/15</div>
            <Progress value={(timeLeft / 5000) * 100} className="w-32" />
          </div>
        </div>

        {/* Message Display */}
        <div className="flex items-center justify-center min-h-[calc(100vh-200px)] p-4">
          <Card className="w-full max-w-2xl bg-black/30">
            <CardContent className="p-8 text-center">
              <div className="text-2xl md:text-3xl font-bold mb-8 min-h-[120px] flex items-center justify-center bg-gray-800/50 rounded-lg p-6">
                "{currentMessage.text}"
              </div>
              
              <div className="text-lg mb-6">
                ¿Es esto ciberacoso?
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <Button
                  onClick={() => handleAnswer(true)}
                  className="h-16 text-lg bg-red-600 hover:bg-red-700"
                >
                  👈 SÍ es ciberacoso
                </Button>
                <Button
                  onClick={() => handleAnswer(false)}
                  className="h-16 text-lg bg-green-600 hover:bg-green-700"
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
            <div className="bg-red-600 text-white p-6 rounded-lg max-w-md text-center">
              <p className="font-medium">{explanationText}</p>
            </div>
          </div>
        )}

        {/* Controls hint */}
        <div className="text-center p-4 bg-black/30">
          <p className="text-sm">Usa las flechas ← → del teclado o toca los botones</p>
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
          <Card className="bg-black/30">
            <CardHeader>
              <CardTitle className="text-center text-2xl">💜 ¡Misión Completada!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 text-center">
              <div className="space-y-3">
                <div className="text-4xl font-bold text-yellow-400">{gameScore} puntos</div>
                <Badge className="flex items-center gap-1 mx-auto w-fit">
                  <Coins className="w-4 h-4" />
                  +{coinsEarned} monedas
                </Badge>
              </div>

              <div className="bg-pink-600/20 p-4 rounded">
                <h3 className="font-bold mb-2">💡 Recuerda:</h3>
                <p className="text-sm">
                  "Si recibes un mensaje de acoso: guarda pruebas, no respondas con agresión, 
                  bloquea al usuario y denuncia el comportamiento."
                </p>
              </div>

              <Button onClick={handleContinue} className="w-full bg-pink-600 hover:bg-pink-700">
                Continuar
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  // Store Component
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
              variant="outline" 
              className="mb-4"
            >
              ← Volver
            </Button>
            <h1 className="text-3xl font-bold mb-2">Tienda de Skins</h1>
            <Badge className="text-lg px-4 py-2">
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
                <Card key={skin.id} className={`${isSelected ? 'ring-2 ring-yellow-400' : ''}`}>
                  <CardContent className="p-6 text-center">
                    <div className="mb-4">
                      <SkinIcon 
                        className="w-16 h-16 mx-auto mb-2" 
                        style={{ color: skinColor }}
                      />
                      <h3 className="font-bold">{skin.name}</h3>
                      <p className="text-sm text-gray-400">{skin.description}</p>
                    </div>
                    
                    {isOwned ? (
                      isSelected ? (
                        <Badge className="w-full justify-center">Equipado</Badge>
                      ) : (
                        <Button 
                          onClick={() => selectSkin(skin.id)}
                          variant="outline"
                          className="w-full"
                        >
                          Equipar
                        </Button>
                      )
                    ) : (
                      <Button
                        onClick={() => buySkin(skin.id)}
                        disabled={player?.coins < skin.price}
                        className="w-full"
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

  // Credits Component
  const CreditsComponent = () => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 text-white p-4">
        <div className="container mx-auto max-w-2xl">
          <Button 
            onClick={() => setGameState(GAME_STATES.MAIN_MENU)}
            variant="outline" 
            className="mb-8"
          >
            ← Volver
          </Button>
          
          <Card className="bg-black/30">
            <CardHeader>
              <CardTitle className="text-center text-2xl">🏆 Créditos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <h2 className="text-3xl font-bold mb-4">Guardianes de la CiberPaz</h2>
                <p className="text-lg text-blue-300">
                  Un juego educativo sobre ciberseguridad
                </p>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold text-lg mb-2">🎯 Objetivo</h3>
                  <p className="text-sm">
                    Enseñar conceptos básicos de ciberseguridad de forma divertida 
                    y accesible para personas de todas las edades.
                  </p>
                </div>
                
                <div>
                  <h3 className="font-bold text-lg mb-2">📚 Temas Cubiertos</h3>
                  <ul className="text-sm space-y-1">
                    <li>• Identificación de mensajes de phishing</li>
                    <li>• Reconocimiento del ciberacoso</li>
                    <li>• Buenas prácticas de seguridad digital</li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="font-bold text-lg mb-2">🌟 Impacto Social</h3>
                  <p className="text-sm">
                    Cada persona que juega contribuye a crear un internet más seguro 
                    y respetuoso para todos.
                  </p>
                </div>
                
                <div className="text-center pt-4">
                  <Badge variant="outline" className="text-lg px-4 py-2">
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